import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { practiceWord } from '../../components/planner/suggestKind';
import MarkedText from '../../components/common/MarkedText';

/**
 * 틀린 문제 보기 + 전체 문제 보기 · 해설 (22번)
 * URL: /study/review/:studyId (?filter=wrong 이면 틀린 문제 탭으로 연다, ?no=3 이면 3번 문제를 바로 연다)
 * 정의서: 준수_학습 진행_v16 탭
 * /plan/study/review로 문제·정답·해설과 처음 답·마지막 답을 받는다.
 * 정답은 문제마다 [해설 보기]를 누른 뒤에 보여 준다(그 전에는 다시 풀 수 있게 숨긴다)
 */

const SUBJECT_NAME = { KOREAN: '국어', ENGLISH: '영어', MATH: '수학' };
const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토'];
function shortDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return `${m}/${d} (${WEEKDAY[new Date(y, m - 1, d).getDay()]})`;
}

const RESULT = {
  CORRECT: { text: '맞았어요', icon: '✓', cls: 'st-res-good' },
  WRONG: { text: '틀렸어요', icon: '✕', cls: 'st-res-bad' },
  UNKNOWN: { text: '모르겠어요', icon: '?', cls: 'st-res-unknown' },
  UNANSWERED: { text: '안 풀었어요', icon: '–', cls: 'st-res-unknown' },
};
// AI에게 바로 물을 질문: 해설을 열기 전에는 푸는 방향만, 연 뒤에는 정답 까닭까지
const CHIPS_HIDDEN = ['어디서부터 시작하면 돼요?', '이 문제 핵심 개념이 뭐예요?', '비슷한 예시로 설명해 줘'];
const CHIPS_OPEN = ['왜 이 답이 정답이에요?', '내 답은 왜 틀렸어요?', '비슷한 예시로 설명해 줘'];

export default function StudyReview() {
  const navigate = useNavigate();
  const { studyId } = useParams();
  const [params] = useSearchParams();
  const [token, setToken] = useAtom(tokenAtom);
  const [data, setData] = useState(null);       // { title, subject, studyDate, area, planType, items: [...] }
  const [loadError, setLoadError] = useState(false);
  const [tab, setTab] = useState(params.get('filter') === 'wrong' ? 'wrong' : 'all');
  const [cur, setCur] = useState(0);
  const [opened, setOpened] = useState({});     // { studyProblemId: true } 해설을 연 문제 (새로고침하면 다시 숨긴다)
  const [showSolve, setShowSolve] = useState({}); // { studyProblemId: true } 풀이 과정 펼침
  const [chats, setChats] = useState({});       // { studyProblemId: [{ q, a }] } — 저장하지 않는다
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const logRef = useRef(null);                  // 대화창: 정해진 높이 안에서 스크롤, 새 말이 오면 맨 아래로

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chats, cur, tab]);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    setData(null);
    setLoadError(false);
    kaxios(token, setToken)
      .post('/plan/study/review', null, { params: { studyId } })
      .then((res) => {
        if (!alive) return;
        if (!res.data.submitted) { navigate(`/study/practice/${studyId}`, { replace: true }); return; }
        setData(res.data);
        // 결과 화면에서 번호를 누르고 왔으면(?no=3) 전체 탭에서 그 문제를 연다
        const no = Number(params.get('no'));
        const at = no ? (res.data.items ?? []).findIndex((x) => x.no === no) : -1;
        if (at >= 0) { setTab('all'); setCur(at); }
      })
      .catch((err) => { console.log(err); if (alive) setLoadError(true); });
    return () => { alive = false; };
  }, [token, studyId]);

  const theme = data?.planType === 'JEONGSI' ? 'cm-theme-jeongsi' : 'cm-theme-naesin';
  const resultUrl = `/study/result/${studyId}`;

  if (loadError) {
    return (
      <div className={theme}>
        <div className="cm-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ marginBottom: '12px' }}>해설을 불러오지 못했어요.</div>
          <button className="cm-btn cm-btn-outline" onClick={() => navigate(resultUrl)}>← 결과로</button>
        </div>
      </div>
    );
  }
  if (!data) return null;   // 저장된 값이라 바로 온다

  const all = data.items;
  const wrongs = all.filter((x) => x.lastStatus !== 'CORRECT');   // 틀린 문제 = 다시 풀기까지 보고도 아직 못 맞힌 문제
  const list = tab === 'wrong' && wrongs.length ? wrongs : all;
  const idx = Math.min(cur, list.length - 1);
  const p = list[idx];
  const pid = p.studyProblemId;
  const open = !!opened[pid];
  const left = wrongs.length;   // 아직 못 맞힌 문제 → 다시 풀기
  const isMath = data.subject === 'MATH';
  const chat = chats[pid] ?? [];
  const retried = p.retryCount > 0;
  const r = RESULT[p.firstStatus] || RESULT.WRONG;
  const lr = RESULT[p.lastStatus] || RESULT.WRONG;   // 마지막으로 다시 푼 결과
  // AI에게 보낼 '내 답': 가장 최근의 틀린 답(마지막 답이 맞았으면 처음 답). 틀린 답이 없으면 보내지 않는다
  const wrongPick = p.lastStatus === 'WRONG' ? p.lastChoice : p.firstStatus === 'WRONG' ? p.firstChoice : null;
  const listName = tab === 'wrong' && wrongs.length ? '틀린 문제' : '문제';

  const goTab = (t) => { setTab(t); setCur(0); setQuestion(''); };
  const go = (i) => { setCur(i); setQuestion(''); window.scrollTo(0, 0); };

  // 선택지 옆 표시: 해설 전에는 내가 고른 답만, 해설 뒤에는 정답과 틀린 내 답에 색
  const optTags = (i) => {
    const tags = [];
    if (open && i === p.correctChoice) tags.push(<em key="ok" className="cm-ok">정답</em>);
    if (p.firstChoice === i) tags.push(<em key="f" className="cm-no">{retried ? '처음 고른 답' : '내 답'}</em>);
    if (retried && p.lastChoice === i && p.lastChoice !== p.firstChoice) tags.push(<em key="l" className="cm-no">다시 푼 답</em>);
    return tags;
  };
  const optCls = (i) => {
    if (!open) return '';
    if (i === p.correctChoice) return ' cm-ans';
    if (i === p.firstChoice || i === p.lastChoice) return ' cm-mine';
    return '';
  };

  const ask = (text) => {
    const q = (text ?? question).trim();
    if (!q || asking) return;
    // 이 문제에서 나눈 최근 대화 4쌍을 같이 보낸다 (실패한 답은 빼고)
    const history = chat.filter((m) => m.a && !m.err).slice(-4).map(({ q: hq, a }) => ({ q: hq, a }));
    setAsking(true);
    setQuestion('');
    setChats((prev) => ({ ...prev, [pid]: [...(prev[pid] ?? []), { q, a: null }] }));
    const put = (a, err = false) => setChats((prev) => {
      const l = [...(prev[pid] ?? [])];
      l[l.length - 1] = { q, a, err };
      return { ...prev, [pid]: l };
    });
    kaxios(token, setToken)
      .post('/plan/study/problem/ask', { question: q, pick: wrongPick, reveal: open, history }, { params: { studyId, studyProblemId: pid } })
      .then((res) => put(res.data.answer))
      .catch((err) => { console.log(err); put('지금은 답하기 어려워요. 잠시 뒤에 다시 물어봐 주세요.', true); })
      .finally(() => setAsking(false));
  };

  const myLine = (choice, status, mistake) => {
    if (choice == null) return status === 'UNKNOWN' ? '모르겠어요를 골랐어요' : '풀지 않았어요';
    return `${choice + 1}번을 골랐어요${status !== 'CORRECT' && mistake ? ` · ${mistake}에서 나오는 답이에요` : ''}`;
  };

  return (
    <div className={theme}>
      <div className="dt-back">
        <span className="cm-small-link" onClick={() => navigate(resultUrl)}>← 결과로</span>
      </div>
      <div className="cm-card st-head st-wideflow">
        <div className="cm-flex-between">
          <b>{SUBJECT_NAME[data.subject]} · {data.title}</b>
          <span className="cm-muted" style={{ fontSize: "12.5px" }}>{shortDate(data.studyDate)}</span>
        </div>
        <div className="st-steps">
          <div className="st-step cm-done"><span>✓</span><b>개념 정리</b></div>
          <i className="cm-done"></i>
          <div className="st-step cm-done"><span>✓</span><b>{practiceWord(data.title)} 풀기</b></div>
          <i className="cm-done"></i>
          <div className="st-step cm-cur"><span>3</span><b>틀린 문제 확인</b></div>
        </div>
      </div>
      <div className="st-wide st-g2">
        <div className="cm-card st-qcard">
          <div className="cm-flex-between">
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
              <span className="dt-chip">{practiceWord(data.title)} {p.no}</span>
              <span className="dt-chip cm-line">{data.area}</span>
            </div>
          </div>
          <div className="st-solo">
            {p.passage && (
              <div className="st-pbox">
                <div className="st-pq-h"><span>{isMath ? '조건' : '지문'}</span></div>
                <div className="st-pbox-body" style={{ whiteSpace: 'pre-line' }}><MarkedText text={p.passage} /></div>
              </div>
            )}
            <div className="st-q" style={{ marginTop: p.passage ? "18px" : 0 }}>{p.q}</div>
            {p.sub && (
              <div className="st-pbox" style={{ marginTop: "10px" }}>
                <div className="st-pbox-body" style={{ whiteSpace: 'pre-line' }}><MarkedText text={p.sub} /></div>
              </div>
            )}
            <div className="st-optlist">
              {(p.opts || []).map((opt, i) => (
                <div key={i} className={`st-opt${optCls(i)}`} style={{ cursor: 'default' }}>
                  <span>{i + 1}</span>
                  <div style={{ flex: 1 }}>{opt}</div>
                  {optTags(i)}
                </div>
              ))}
            </div>
            {/* 처음 결과와 다시 푼 결과 */}
            <div className="st-notebox st-mine">
              <div>
                <span className="st-mine-k">처음</span>
                <span className="st-mine-v">
                  <b className={`st-res ${r.cls}`}><span className="st-res-ic">{r.icon}</span>{r.text}</b>
                  <span className="cm-muted">{myLine(p.firstChoice, p.firstStatus, p.firstMistake)}</span>
                </span>
              </div>
              {retried && (
                <div>
                  <span className="st-mine-k">다시 풀기 {p.retryCount}회</span>
                  <span className="st-mine-v">
                    <b className={`st-res ${lr.cls}`}><span className="st-res-ic">{lr.icon}</span>{lr.text}</b>
                    <span className="cm-muted">{myLine(p.lastChoice, p.lastStatus, p.lastMistake)}</span>
                  </span>
                </div>
              )}
            </div>
            {!open ? (
              <div className="st-notebox" style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                <button className="cm-btn cm-primary" onClick={() => setOpened({ ...opened, [pid]: true })}>해설 보기</button>
                <span className="cm-muted" style={{ fontSize: "12.5px" }}>
                  {p.lastStatus !== 'CORRECT' ? '해설을 열면 정답이 보여요. 먼저 다시 풀어 봐도 좋아요' : '정답과 풀이 근거를 확인해 보세요'}
                </span>
              </div>
            ) : (
              <div className="st-exp">
                <div className="st-exp-ans">정답 <b>{p.correctChoice + 1}번</b></div>
                {p.why && <div className="st-exp-sec"><b>정답인 까닭</b><div>{p.why}</div></div>}
                {p.wn && <div className="st-exp-sec"><b>많이 헷갈리는 까닭</b><div>{p.wn}</div></div>}
                {p.tip && <div className="st-exp-sec st-exp-tip"><b>💡 기억할 점</b><div>{p.tip}</div></div>}
                {p.solve && (
                  <div className="st-exp-sec">
                    <span className="cm-small-link" style={{ fontSize: "12.5px" }} onClick={() => setShowSolve({ ...showSolve, [pid]: !showSolve[pid] })}>
                      {showSolve[pid] ? '풀이 과정 접기 ▴' : '풀이 과정 자세히 ▾'}
                    </span>
                    {showSolve[pid] && <div style={{ marginTop: "6px" }}>{p.solve}</div>}
                  </div>
                )}
              </div>
            )}
            {p.inWrongNote && (
              <div className="cm-muted" style={{ fontSize: "12px", marginTop: "10px" }}>📒 오답노트에 담겼어요</div>
            )}
          </div>
        </div>
        <div>
          <div className="cm-card">
            <div className="cm-flex-between">
              <b className="dt-h" style={{ margin: "0" }}>문제 목록</b>
              <span style={{ fontSize: "12.5px", fontWeight: 650, color: "var(--accent-text)" }}>{listName} {idx + 1} / {list.length}</span>
            </div>
            <div className="st-tabs">
              <span className={tab === 'all' || !wrongs.length ? 'cm-on' : ''} onClick={() => goTab('all')}>전체 문제 {all.length}</span>
              <span className={tab === 'wrong' && wrongs.length ? 'cm-on' : wrongs.length ? '' : 'cm-off'}
                onClick={() => wrongs.length && goTab('wrong')}>틀린 문제 {wrongs.length}</span>
            </div>
            {/* 예제 풀기·다시 풀기와 같은 번호 칸: 보는 문제는 채운 칸, 해설 본 문제는 연한 칸 */}
            <div className="st-nums">
              {list.map((x, i) => (
                <span key={x.studyProblemId} className={i === idx ? 'cm-cur' : opened[x.studyProblemId] ? 'cm-ans' : ''} onClick={() => go(i)}>{x.no}</span>
              ))}
            </div>
            <div className="cm-muted" style={{ fontSize: "12px" }}>
              {p.no}번 · {p.firstStatus === 'CORRECT' ? '처음에 맞혔어요' : retried ? (p.lastStatus === 'CORRECT' ? `다시 풀기 ${p.retryCount}회째에 맞혔어요` : `${p.retryCount}번 다시 풀었어요`) : '아직 다시 풀지 않았어요'}
              {' · '}{open ? '해설 봄' : '해설 안 봄'}
            </div>
            <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
              <button className="cm-btn cm-btn-outline" disabled={idx === 0} style={{ flex: 1 }} onClick={() => go(idx - 1)}>← 이전 문제</button>
              <button className="cm-btn cm-btn-outline" disabled={idx === list.length - 1} style={{ flex: 1 }} onClick={() => go(idx + 1)}>다음 문제 →</button>
            </div>
            {left > 0 && (
              <button className="cm-btn cm-btn-outline" style={{ width: "100%", marginTop: "12px" }}
                onClick={() => navigate(`/study/practice/${studyId}?mode=retry`)}>틀린 문제 다시 풀기 ({left}) →</button>
            )}
            <button className="cm-btn cm-primary" style={{ width: "100%", marginTop: "8px" }} onClick={() => navigate(`/study/done/${studyId}`)}>오늘 학습 마치기</button>
          </div>
          <div className="cm-card st-ask">
            <div className="cm-flex-between">
              <b className="dt-h" style={{ margin: "0" }}>AI에게 묻기</b>
              <span className="cm-muted" style={{ fontSize: "12px" }}>{p.no}번 문제</span>
            </div>
            <div className="cm-muted" style={{ fontSize: "12px", margin: "2px 0 10px" }}>
              {open ? '해설을 열었으니 정답도 알려 줘요 · 이 문제를 보고 답해요' : '해설을 열기 전에는 정답 대신 푸는 방향을 알려 줘요'}
            </div>
            <div className="st-chatlog" ref={logRef}>
              <div className="st-bub cm-ai">{open ? '틀린 이유부터 같이 볼까요? 궁금한 걸 눌러 보세요.' : '막힌 부분을 같이 찾아 줄게요. 정답이 궁금하면 [해설 보기]를 눌러요.'}</div>
              {chat.map((m, i) => (
                <div key={i}>
                  <div className="st-bub cm-mine">{m.q}</div>
                  <div className="st-bub cm-ai">{m.a ?? <span className="aiw-dots" aria-label="답을 쓰고 있어요"><i></i><i></i><i></i></span>}</div>
                </div>
              ))}
              {chat.length === 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-start", margin: "8px 0" }}>
                  {(open ? CHIPS_OPEN.map((c) => (c === '내 답은 왜 틀렸어요?' && wrongPick == null ? '다른 선택지는 왜 틀렸어요?' : c)) : CHIPS_HIDDEN).map((c) => (
                    <span key={c} className="pl-chip" style={{ cursor: asking ? 'default' : 'pointer' }} onClick={() => ask(c)}>{c}</span>
                  ))}
                </div>
              )}
            </div>
            <div className="pl-quick">
              <input className="cm-input" placeholder="현재 문제에 대해 질문하기" maxLength={200}
                value={question} onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) ask(); }} />
              <button className="cm-btn cm-sm cm-btn-outline" disabled={asking || !question.trim()} onClick={() => ask()}>전송</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
