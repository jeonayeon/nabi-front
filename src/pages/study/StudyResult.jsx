import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { practiceWord } from '../../components/planner/suggestKind';
import MarkedText from '../../components/common/MarkedText';

/**
 * 학습 3단계 · 채점 결과 + 문제별 해설 (21번 · 22번을 한 화면으로 합침)
 * URL: /study/result/:studyId (?no=3 이면 3번 문제를 연다, 없으면 첫 문제). 옛 주소 /study/review/:studyId도 이 화면을 연다
 * 정의서: 준수_학습 진행_v16 탭
 * 왼쪽은 문제 하나, 오른쪽은 점수·AI 한 줄 진단·문제 번호마다의 채점 결과. 번호를 누르면 왼쪽 문제가 바뀐다.
 * AI에게 묻기는 문제 아래 버튼을 누르면 화면 오른쪽 아래에 창으로 열린다(문제를 보면서 물을 수 있게)
 * /plan/study/review로 문제·정답·해설과 처음 답·마지막 답을, /plan/study/result로 점수·걸린 시간·AI 한 줄 진단을 받는다.
 * 정답은 문제마다 [해설 보기]를 누른 뒤에 보여 준다(그 전에는 다시 풀 수 있게 숨긴다)
 */

/* ---------- AI 오류 신고에서 고를 수 있는 종류 ---------- */
const REPORT_TYPES = ["채점 오류", "문제 인식 오류", "문제 오류", "해설 오류", "기타"];

/* 팝업: AI 오류 신고 (label 예: 수학 · 예제 결과 진단) */
function ReportModal({ label, onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">{label}</p>
          <div className="pl-lbl" style={{ marginTop: "4px" }}>
            어떤 점이 틀렸나요?{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>하나만 골라 주세요</span>
          </div>
          <div className="pl-chips">
            {REPORT_TYPES.map((t) => (
              <span key={t} className="pl-chip">{t}</span>
            ))}
          </div>
          <div className="pl-lbl">
            자세히 알려 주세요{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>선택</span>
          </div>
          <textarea className="cm-input" placeholder="무엇이 어떻게 틀렸는지 적어 주면 더 빨리 고칠 수 있어요" rows="3" />
          <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "10px" }}>신고한 AI 결과와 그때 입력한 내용이 함께 전송돼요 · 확인되면 알림으로 알려 드려요</div>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary">신고하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

const SUBJECT_NAME = { KOREAN: '국어', ENGLISH: '영어', MATH: '수학' };
const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토'];
function shortDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return `${m}/${d} (${WEEKDAY[new Date(y, m - 1, d).getDay()]})`;
}
// 걸린 시간: 초 → "12분 30초"
function duration(sec) {
  if (sec == null) return '';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}분 ${s}초` : `${s}초`;
}
// 번호 칸 표시: ○ 처음에 맞힘 / △ 다시 풀어서 맞힘 / ✕ 아직 못 맞힘
function markOf(x) {
  if (x.firstStatus === 'CORRECT') return { cls: 'cm-o', mark: '○', text: '처음에 맞힘' };
  if (x.lastStatus === 'CORRECT') return { cls: 'cm-tri', mark: '△', text: '다시 풀어서 맞힘' };
  return { cls: 'cm-x', mark: '✕', text: '아직 못 맞힘' };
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

export default function StudyResult() {
  const navigate = useNavigate();
  const { studyId } = useParams();
  const [params] = useSearchParams();
  const retry = useLocation().state?.retry;      // 방금 다시 풀고 왔으면 { retryNo, total, correct }
  const [token, setToken] = useAtom(tokenAtom);
  const [data, setData] = useState(null);       // { title, subject, studyDate, area, planType, items: [...] }
  const [score, setScore] = useState(null);     // { total, correct, nowCorrect, elapsedSec, diagnosis, attemptId }
  const [modal, setModal] = useState(null);     // 열린 팝업 이름
  const [loadError, setLoadError] = useState(false);
  const [cur, setCur] = useState(0);
  const [opened, setOpened] = useState({});     // { studyProblemId: true } 해설을 연 문제 (새로고침하면 다시 숨긴다)
  const [showSolve, setShowSolve] = useState({}); // { studyProblemId: true } 풀이 과정 펼침
  const [chats, setChats] = useState({});       // { studyProblemId: [{ q, a }] } — 저장하지 않는다
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [askOpen, setAskOpen] = useState(false); // AI에게 묻기 창
  const logRef = useRef(null);                  // 대화창: 정해진 높이 안에서 스크롤, 새 말이 오면 맨 아래로

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chats, cur, askOpen]);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    setData(null);
    setLoadError(false);
    const api = kaxios(token, setToken);
    Promise.all([
      api.post('/plan/study/review', null, { params: { studyId } }),
      api.post('/plan/study/result', null, { params: { studyId } }),
    ])
      .then(([review, result]) => {
        if (!alive) return;
        // 아직 제출 전이면 문제 화면으로
        if (!review.data.submitted) { navigate(`/study/practice/${studyId}`, { replace: true }); return; }
        // ?no=3 이면 그 문제를, 없으면 첫 문제를 연다
        const no = Number(params.get('no'));
        setCur(Math.max(0, review.data.items.findIndex((x) => x.no === no)));
        setScore(result.data);
        setData(review.data);
      })
      .catch((err) => { console.log(err); if (alive) setLoadError(true); });
    return () => { alive = false; };
  }, [token, studyId]);

  const theme = data?.planType === 'JEONGSI' ? 'cm-theme-jeongsi st-jeongsi' : 'cm-theme-naesin';   // st-jeongsi: 정시는 파랑으로 덮는다 (study.css)
  const conceptUrl = `/study/concept/${studyId}`;

  if (loadError) {
    return (
      <div className={theme}>
        <div className="cm-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ marginBottom: '12px' }}>결과를 불러오지 못했어요.</div>
          <button className="cm-btn cm-btn-outline" onClick={() => navigate(conceptUrl)}>← 개념으로 돌아가기</button>
        </div>
      </div>
    );
  }
  if (!data) return null;   // 저장된 값이라 바로 온다

  const list = data.items;
  const idx = Math.min(cur, list.length - 1);
  const p = list[idx];
  const pid = p.studyProblemId;
  const open = !!opened[pid];
  const left = list.filter((x) => x.lastStatus !== 'CORRECT').length;   // 다시 풀기까지 보고도 아직 못 맞힌 문제 → 다시 풀기
  const isMath = data.subject === 'MATH';
  const chat = chats[pid] ?? [];
  const retried = p.retryCount > 0;
  const r = RESULT[p.firstStatus] || RESULT.WRONG;
  const lr = RESULT[p.lastStatus] || RESULT.WRONG;   // 마지막으로 다시 푼 결과
  // AI에게 보낼 '내 답': 가장 최근의 틀린 답(마지막 답이 맞았으면 처음 답). 틀린 답이 없으면 보내지 않는다
  const wrongPick = p.lastStatus === 'WRONG' ? p.lastChoice : p.firstStatus === 'WRONG' ? p.firstChoice : null;
  const rate = score.total ? Math.round((score.correct / score.total) * 100) : 0;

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

  const askBtn = (
    <button type="button" className="cm-btn st-askbtn" aria-expanded={askOpen} onClick={() => setAskOpen(!askOpen)}>✦ AI에게 묻기 {askOpen ? '✕' : '↗'}</button>
  );

  return (
    <div className={theme}>
      <div className="dt-back">
        <span className="cm-small-link" onClick={() => navigate(conceptUrl)}>← 개념으로</span>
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
                {askBtn}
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
                <div style={{ display: "flex", marginTop: "12px" }}>{askBtn}</div>
              </div>
            )}
            {p.inWrongNote && (
              <div className="cm-muted" style={{ fontSize: "12px", marginTop: "10px" }}>📒 오답노트에 담겼어요</div>
            )}
          </div>
        </div>
        <div>
          <div className="cm-card st-score">
            <span className="dt-chip">{practiceWord(data.title)} 결과</span>
            <h2 className="st-h2" style={{ fontSize: "19px" }}>{score.total}문제 중 {score.correct}문제를 맞혔어요</h2>
            <div style={{ color: "var(--accent-text)", fontWeight: 650, fontSize: "13px" }}>
              정답률 {rate}%
              <span className="cm-muted" style={{ fontWeight: 500 }}> · 걸린 시간 {duration(score.elapsedSec)}</span>
            </div>
            {retry ? (
              <div className="st-fixed" style={{ fontSize: "12.5px", marginTop: "4px" }}>다시 풀기 {retry.retryNo}회: {retry.total}문제 중 {retry.correct}문제를 맞혔어요 · 지금 {score.nowCorrect} / {score.total}</div>
            ) : score.nowCorrect > score.correct && (
              <div className="st-fixed" style={{ fontSize: "12.5px", marginTop: "4px" }}>다시 풀어서 지금 {score.nowCorrect} / {score.total}</div>
            )}
            {score.diagnosis && (
              <div className="st-diag">
                <div className="cm-flex-between">
                  <b>AI 한 줄 진단</b>
                  <span className="ai-rep" data-ai-key={`diag-${studyId}-${score.attemptId}`} onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
                </div>
                <div>{score.diagnosis}</div>
              </div>
            )}
            {/* 문제 번호마다 채점 결과(한 줄에 5개). 누르면 왼쪽에 그 문제가 열린다 */}
            <div className="st-ox">
              {list.map((x, i) => {
                const m = markOf(x);
                return (
                  <div key={x.studyProblemId} className={`${m.cls}${i === idx ? ' cm-now' : ''}`} title={`${x.no}번 · ${m.text}`} onClick={() => go(i)}>
                    <span>{x.no}번</span>
                    <b>{m.mark}</b>
                  </div>
                );
              })}
            </div>
            {score.correct < score.total && <div className="cm-muted" style={{ fontSize: "11.5px", margin: "8px 0" }}>○ 처음에 맞힘 · △ 다시 풀어서 맞힘 · ✕ 아직 못 맞힘</div>}
            <div className="cm-muted" style={{ fontSize: "12px", marginTop: "8px" }}>
              {p.no}번 · {p.firstStatus === 'CORRECT' ? '처음에 맞혔어요' : retried ? (p.lastStatus === 'CORRECT' ? `다시 풀기 ${p.retryCount}회째에 맞혔어요` : `${p.retryCount}번 다시 풀었어요`) : '아직 다시 풀지 않았어요'}
              {' · '}{open ? '해설 봄' : '해설 안 봄'}
            </div>
            <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
              <button className="cm-btn cm-btn-outline" disabled={idx === 0} style={{ flex: 1 }} onClick={() => go(idx - 1)}>← 이전 문제</button>
              <button className="cm-btn cm-btn-outline" disabled={idx === list.length - 1} style={{ flex: 1 }} onClick={() => go(idx + 1)}>다음 문제 →</button>
            </div>
            {left > 0 && (
              <button className="cm-btn cm-primary" style={{ width: "100%", marginTop: "12px" }}
                onClick={() => navigate(`/study/practice/${studyId}?mode=retry`)}>틀린 문제 다시 풀기 ({left}) →</button>
            )}
            {/* 다시 풀 문제가 없으면 학습 마치기가 다음 할 일이라 강조 */}
            <button className={`cm-btn ${left > 0 ? 'cm-btn-outline' : 'cm-primary'}`} style={{ width: "100%", marginTop: "8px" }} onClick={() => navigate(`/study/done/${studyId}`)}>오늘 학습 마치기</button>
            <div className="cm-muted" style={{ fontSize: "12px", marginTop: "8px" }}>마치면 오늘의 할 일이 자동으로 체크돼요</div>
          </div>
        </div>
      </div>
      {askOpen && (
        <div className="cm-card st-ask st-askpop" role="dialog" aria-label="AI에게 묻기">
          <div className="cm-flex-between">
            <b className="dt-h" style={{ margin: "0" }}>AI에게 묻기 <span className="cm-muted" style={{ fontSize: "12px", fontWeight: 500 }}>{p.no}번 문제</span></b>
            <button type="button" className="st-askx" aria-label="닫기" onClick={() => setAskOpen(false)}>✕</button>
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
      )}
      {modal === 'ReportModal' && <ReportModal label={`${SUBJECT_NAME[data.subject]} · 예제 결과 진단`} onClose={() => setModal(null)} />}
    </div>
  );
}
