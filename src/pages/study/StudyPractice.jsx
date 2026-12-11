import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import AiWaiting from '../../components/common/AiWaiting';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import MarkedText from '../../components/common/MarkedText';

/**
 * 학습 2단계 · 문제 풀기 (20번) · ?mode=retry 이면 틀린 문제 다시 풀기
 * URL: /study/practice/:studyId
 * 정의서: 준수_학습 진행_v16 탭
 * 예제 풀기(main)는 /plan/study/problems로 불러오고 /plan/study/submit으로 제출·채점한다.
 * 다시 풀기(retry)는 /plan/study/retry로 마지막 제출에서 틀린 문제를 불러오고 /plan/study/retry/submit으로 제출한다(정답은 해설 보기에서).
 */

/* 다시 풀기에서 AI에게 바로 물을 수 있는 질문 */
const CHIP_LIST = ["어디서부터 시작하면 돼요?", "이 문제 핵심 개념이 뭐예요?", "비슷한 예시로 설명해 줘"];

/* ---------- AI 오류 신고에서 고를 수 있는 종류 ---------- */
const REPORT_TYPES = ["채점 오류", "문제 인식 오류", "문제 오류", "해설 오류", "기타"];

/* 팝업: AI 오류 신고 (label 예: 수학 · 3번 문제) */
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
          <textarea className="cm-input" placeholder="예) 2번과 4번이 둘 다 맞는 것 같아요" rows="3" />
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

/* 팝업: 안 푼 문제가 남았을 때 제출 확인 */
function SubmitConfirmModal({ left, onSubmit, onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>아직 안 푼 문제가 {left}개 있어요</h3>
          <p className="cm-sub">안 푼 문제는 틀린 것으로 채점돼요. 그래도 제출할까요?</p>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>계속 풀기</button>
            <button className="cm-btn cm-primary" onClick={onSubmit}>그대로 제출하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 화면 상태: retry — 마지막 제출에서 맞히지 못한 문제만 다시 푼다. 힌트 3단계와 AI에게 묻기를 쓸 수 있다 */
function StudyPracticeRetry({ studyId }) {
  const navigate = useNavigate();
  const [token, setToken] = useAtom(tokenAtom);
  const [data, setData] = useState(null);     // { title, subject, studyDate, area, planType, retryNo, problems: [{ studyProblemId, no, passage, q, sub, opts, hints, prevChoice, prevStatus, prevMistake }] }
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);    // [남은 문제 다시 풀기]를 누르면 다시 불러온다
  const [cur, setCur] = useState(0);
  const [picks, setPicks] = useState({});     // { studyProblemId: 0~4 또는 '?' }
  const [hints, setHints] = useState({});     // { studyProblemId: 연 힌트 수 0~3 }
  const [chats, setChats] = useState({});     // { studyProblemId: [{ q, a }] } — 저장하지 않는다
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [modal, setModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // 제출 뒤 { retryNo, total, correct, remaining, items }
  const startedAt = useRef(null);
  const logRef = useRef(null);                // 대화창: 정해진 높이 안에서 스크롤, 새 말이 오면 맨 아래로

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chats, cur]);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    setData(null); setLoadError(false); setCur(0); setPicks({}); setHints({}); setChats({}); setResult(null);
    kaxios(token, setToken)
      .post('/plan/study/retry', null, { params: { studyId } })
      .then((res) => {
        if (!alive) return;
        // 아직 처음 풀기를 안 냈으면 예제 풀기로, 다시 풀 문제가 없으면 결과로
        if (!res.data.submitted) { navigate(`/study/practice/${studyId}`, { replace: true }); return; }
        if (!res.data.problems?.length) { navigate(`/study/result/${studyId}`, { replace: true }); return; }
        startedAt.current = Date.now();
        setData(res.data);
      })
      .catch((err) => { console.log(err); if (alive) setLoadError(true); });
    return () => { alive = false; };
  }, [token, studyId, reload]);

  const theme = data?.planType === 'JEONGSI' ? 'cm-theme-jeongsi' : 'cm-theme-naesin';
  const resultUrl = `/study/result/${studyId}`;
  const reviewUrl = `/study/review/${studyId}`;

  if (loadError) {
    return (
      <div className={theme}>
        <div className="cm-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ marginBottom: '12px' }}>다시 풀 문제를 불러오지 못했어요.</div>
          <button className="cm-btn cm-btn-outline" onClick={() => navigate(resultUrl)}>← 예제 결과로</button>
        </div>
      </div>
    );
  }
  if (!data) return null;   // 저장된 문제라 바로 온다

  const problems = data.problems;
  const total = problems.length;
  const p = problems[cur];
  const pid = p.studyProblemId;
  const answered = problems.filter((x) => picks[x.studyProblemId] !== undefined).length;
  const isMath = data.subject === 'MATH';
  const opened = hints[pid] ?? 0;
  const chat = chats[pid] ?? [];

  const steps = (
    <div className="st-steps">
      <div className="st-step cm-done"><span>✓</span><b>개념 정리</b></div>
      <i className="cm-done"></i>
      <div className="st-step cm-done"><span>✓</span><b>예제 풀기</b></div>
      <i className="cm-done"></i>
      <div className="st-step cm-cur"><span>3</span><b>틀린 문제 확인</b></div>
    </div>
  );
  const head = (
    <>
      <div className="dt-back">
        <span className="cm-small-link" onClick={() => navigate(resultUrl)}>← 예제 결과로</span>
      </div>
      <div className="cm-card st-head st-wideflow">
        <div className="cm-flex-between">
          <b>{SUBJECT_NAME[data.subject]} · {data.title}</b>
          <span className="cm-muted" style={{ fontSize: "12.5px" }}>{shortDate(data.studyDate)}</span>
        </div>
        {steps}
      </div>
    </>
  );

  // 다시 제출한 결과: 처음 결과 화면과 같은 모양. 맞았는지와 고른 답의 실수만 보여 준다(정답은 해설 보기에서)
  if (result) {
    const items = result.items;
    const left = result.remaining;
    const rate = result.total ? Math.round((result.correct / result.total) * 100) : 0;
    const sec = result.elapsedSec ?? 0;
    const took = sec < 60 ? `${sec}초` : `${Math.floor(sec / 60)}분${sec % 60 ? ` ${sec % 60}초` : ''}`;
    const hintUsed = items.reduce((n, it) => n + (it.hintLevel || 0), 0);
    return (
      <>
        <div className={theme}>
          {head}
          <div className="st-wide st-g2">
            <div>
              <div className="cm-card st-score">
                <span className="dt-chip">다시 풀기 {result.retryNo}회 결과</span>
                {' '}
                <span className="dt-chip cm-line">{data.area}</span>
                <h2 className="st-h2">{result.total}문제 중 {result.correct}문제를 맞혔어요</h2>
                <div style={{ color: "var(--accent-text)", fontWeight: 650, fontSize: "13px" }}>다시 푼 문제 정답률 {rate}%</div>
                <div className="st-ox">
                  {items.map((it) => (
                    <div key={it.no} className={it.isCorrect ? 'cm-o' : 'cm-x'} style={{ cursor: "pointer" }} onClick={() => navigate(`${reviewUrl}?no=${it.no}`)}>
                      <span>{it.no}번</span>
                      <b>{it.isCorrect ? '○' : '✕'}</b>
                    </div>
                  ))}
                </div>
              </div>
              <div className="cm-card">
                <div className="cm-flex-between">
                  <b className="dt-h" style={{ margin: "0" }}>문제별 결과</b>
                  <span className="cm-muted" style={{ fontSize: "12px" }}>누르면 그 문제의 해설을 봐요</span>
                </div>
                {items.map((it) => {
                  const r = RETRY_RESULT[it.status] || RETRY_RESULT.WRONG;
                  const sub = [
                    it.myChoice != null ? `내 답 ${it.myChoice + 1}${!it.isCorrect && it.mistake ? ` · ${it.mistake}에서 나오는 답이에요` : ''}` : null,
                    it.hintLevel > 0 ? `힌트 ${it.hintLevel}개 봄` : null,
                  ].filter(Boolean).join(' · ');
                  return (
                    <div key={it.no} className="dt-step st-rowlink" onClick={() => navigate(`${reviewUrl}?no=${it.no}`)}>
                      <span className="cm-n">{it.no}</span>
                      <div style={{ flex: 1 }}>
                        <b className={`st-res ${r.cls}`}><span className="st-res-ic">{r.icon}</span>{r.text}</b>
                        {sub && <div className="cm-muted" style={{ fontSize: "12px" }}>{sub}</div>}
                      </div>
                      <span className="cm-muted" style={{ marginLeft: "8px" }}>해설 ›</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div>
              <div className="cm-card">
                <b className="dt-h">이번 다시 풀기</b>
                <div className="cm-flex-between" style={{ fontSize: "13px", padding: "8px 0", borderTop: "1px solid var(--line)", marginTop: "8px" }}>
                  <span className="cm-muted">다시 푼 문제 정답률</span>
                  <b>{rate}%</b>
                </div>
                <div className="cm-flex-between" style={{ fontSize: "13px", padding: "8px 0", borderTop: "1px solid var(--line)" }}>
                  <span className="cm-muted">본 힌트</span>
                  <b>{hintUsed}개</b>
                </div>
                <div className="cm-flex-between" style={{ fontSize: "13px", padding: "8px 0", borderTop: "1px solid var(--line)" }}>
                  <span className="cm-muted">걸린 시간</span>
                  <b>{took}</b>
                </div>
                <div className="cm-muted" style={{ fontSize: "12px" }}>약점 분석에는 풀이 내역과 함께 반영돼요.</div>
              </div>
              <div className="cm-card">
                <b className="dt-h">{left > 0 ? `아직 못 맞힌 문제가 ${left}개 있어요` : '틀렸던 문제를 모두 맞혔어요'}</b>
                <div className="cm-muted" style={{ fontSize: "12.5px", margin: "4px 0 12px" }}>
                  {left > 0 ? '정답을 보기 전에 힌트를 더 열어 보거나 AI에게 물어보며 한 번 더 풀어 보세요' : '해설로 풀이를 한 번 더 확인하고 오늘 학습을 마치면 돼요'}
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button className="cm-btn cm-btn-outline" style={{ flex: 1 }} onClick={() => navigate(reviewUrl)}>전체 문제 보기</button>
                  {left > 0 && (
                    <button className="cm-btn cm-btn-outline" style={{ flex: 1 }} onClick={() => navigate(`${reviewUrl}?filter=wrong`)}>틀린 문제 보기</button>
                  )}
                </div>
                {left > 0 && (
                  <button className="cm-btn cm-primary" style={{ width: "100%", marginTop: "8px" }}
                    onClick={() => { setReload((n) => n + 1); window.scrollTo(0, 0); }}>남은 {left}문제 다시 풀기 →</button>
                )}
              </div>
              <div className="cm-card">
                <b className="dt-h">체크는 자동으로 돼요</b>
                <div className="dt-p">해설을 보고 [오늘 학습 마치기]를 누르면 오늘의 할 일이 체크돼요. 지금 나가도 결과는 풀이 내역에 저장돼 있어요.</div>
                {/* 처음 풀기를 낸 뒤에는 어느 화면에서든 학습을 마칠 수 있게 */}
                <button className="cm-btn cm-btn-outline" style={{ width: "100%", marginTop: "10px" }} onClick={() => navigate(`/study/done/${studyId}`)}>오늘 학습 마치기</button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  const pick = (v) => setPicks({ ...picks, [pid]: v });
  const openHint = () => setHints({ ...hints, [pid]: Math.min(3, opened + 1) });

  // AI에게 묻기: 정답은 알려 주지 않는다. 고른 답이 있으면 함께 보낸다
  const ask = (text) => {
    const q = (text ?? question).trim();
    if (!q || asking) return;
    const v = picks[pid];
    // 이 문제에서 나눈 최근 대화 4쌍을 같이 보낸다 (실패한 답은 빼고)
    const history = chat.filter((m) => m.a && !m.err).slice(-4).map(({ q: hq, a }) => ({ q: hq, a }));
    setAsking(true);
    setQuestion('');
    setChats((prev) => ({ ...prev, [pid]: [...(prev[pid] ?? []), { q, a: null }] }));
    const put = (a, err = false) => setChats((prev) => {
      const list = [...(prev[pid] ?? [])];
      list[list.length - 1] = { q, a, err };
      return { ...prev, [pid]: list };
    });
    kaxios(token, setToken)
      .post('/plan/study/problem/ask', { question: q, pick: typeof v === 'number' ? v : null, history }, { params: { studyId, studyProblemId: pid } })
      .then((res) => put(res.data.answer))
      .catch((err) => { console.log(err); put('지금은 답하기 어려워요. 잠시 뒤에 다시 물어봐 주세요.', true); })
      .finally(() => setAsking(false));
  };

  const submit = () => {
    setModal(null);
    setSubmitting(true);
    const answers = problems
      .filter((x) => picks[x.studyProblemId] !== undefined)
      .map((x) => ({ studyProblemId: x.studyProblemId, choice: picks[x.studyProblemId] === '?' ? null : picks[x.studyProblemId] }));
    const hintLevels = Object.fromEntries(problems.map((x) => [String(x.studyProblemId), hints[x.studyProblemId] ?? 0]));
    const elapsedSec = startedAt.current ? Math.round((Date.now() - startedAt.current) / 1000) : null;
    kaxios(token, setToken)
      .post('/plan/study/retry/submit', { answers, hintLevels, elapsedSec }, { params: { studyId } })
      .then((res) => { setResult({ ...res.data, elapsedSec }); window.scrollTo(0, 0); })
      .catch((err) => { console.log(err); alert('제출하지 못했어요. 잠시 뒤에 다시 눌러 주세요.'); })
      .finally(() => setSubmitting(false));
  };

  const prev = p.prevChoice != null
    ? `지난번에 ${p.prevChoice + 1}번을 골랐어요${p.prevMistake ? ` · ${p.prevMistake}에서 나오는 답이었어요` : ''}`
    : p.prevStatus === 'UNKNOWN' ? '지난번에 모르겠어요를 골랐어요' : '지난번에 풀지 않은 문제예요';

  return (
    <>
      <div className={theme}>
        {head}
        <div className="st-wide st-g2">
          <div className="cm-card st-qcard">
            <div className="cm-flex-between">
              <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                <span className="dt-chip">다시 풀기 {cur + 1} / {total}</span>
                <span className="dt-chip cm-line">{p.no}번 · {data.area}</span>
                <span className="st-lockchip">다시 제출하면 맞았는지 알려 줘요</span>
              </div>
              <span className="ai-rep" data-ai-key={`q-${studyId}-${p.no}`} onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
            </div>
            <div className="st-solo">
              <div className="st-prev">{prev}</div>
              {p.passage && (
                <div className="st-pbox">
                  <div className="st-pq-h"><span>{isMath ? '조건' : '지문'}</span></div>
                  <div className="st-pbox-body" style={{ whiteSpace: 'pre-line' }}><MarkedText text={p.passage} /></div>
                </div>
              )}
              <div className="st-q" style={{ marginTop: p.passage ? "18px" : "10px" }}>{p.q}</div>
              {p.sub && (
                <div className="st-pbox" style={{ marginTop: "10px" }}>
                  <div className="st-pbox-body" style={{ whiteSpace: 'pre-line' }}><MarkedText text={p.sub} /></div>
                </div>
              )}
              <div className="st-optlist">
                {(p.opts || []).map((opt, i) => (
                  <div key={i} className={`st-opt${picks[pid] === i ? ' cm-on' : ''}`} onClick={() => pick(i)}>
                    <span>{i + 1}</span>
                    <div style={{ flex: 1 }}>{opt}</div>
                    {p.prevChoice === i && <em className="cm-no">지난번 고른 답</em>}
                  </div>
                ))}
                <div className={`st-opt${picks[pid] === '?' ? ' cm-on' : ''}`} onClick={() => pick('?')}>
                  <span>?</span>
                  모르겠어요
                </div>
              </div>
              {opened > 0 && (
                <div className="st-hbox">
                  {p.hints.slice(0, opened).map((h, i) => (
                    <div key={i} style={{ marginTop: i ? "8px" : 0 }}>
                      <b style={{ color: "#2f6b45" }}>힌트 {i + 1}</b>
                      <div style={{ marginTop: "2px" }}>{h}</div>
                    </div>
                  ))}
                </div>
              )}
              {opened < 3 && (
                <div className="st-htog" onClick={openHint}>
                  <span>💡 {opened === 0 ? '막히면 힌트를 열어 보세요' : '아직 막히면 다음 힌트를 열어 보세요'}</span>
                  <span className="st-htog-btn">힌트 {opened + 1} 보기 ▾</span>
                </div>
              )}
            </div>
          </div>
          <div>
            <div className="cm-card">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>틀린 문제</b>
                <span style={{ fontSize: "12.5px", fontWeight: 650, color: "var(--accent-text)" }}>{answered} / {total} 답함</span>
              </div>
              <div className="st-nums">
                {problems.map((x, i) => (
                  <span key={x.studyProblemId} className={i === cur ? 'cm-cur' : picks[x.studyProblemId] !== undefined ? 'cm-ans' : ''}
                    onClick={() => setCur(i)}>{x.no}</span>
                ))}
              </div>
              <div className="cm-muted" style={{ fontSize: "12px" }}>번호는 예제의 문제 번호예요. [이전 문제]·[다음 문제]로 옮겨 가며 답을 바꿀 수 있어요.</div>
              <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                <button className="cm-btn cm-btn-outline" disabled={cur === 0} style={{ flex: 1 }} onClick={() => setCur(cur - 1)}>← 이전 문제</button>
                <button className="cm-btn cm-btn-outline" disabled={cur === total - 1} style={{ flex: 1 }} onClick={() => setCur(cur + 1)}>다음 문제 →</button>
              </div>
              <div style={{ fontSize: "12.5px", margin: "12px 0 8px" }}>
                {total - answered > 0 ? `${total - answered}문제가 남았어요` : '모두 답했어요'}
              </div>
              <button className="cm-btn cm-primary" style={{ width: "100%" }} disabled={submitting}
                onClick={() => (answered < total ? setModal('SubmitConfirmModal') : submit())}>
                {submitting ? '채점하고 있어요…' : '다시 제출하고 채점하기'}
              </button>
              {/* 다시 풀기 중에도 학습을 마칠 수 있게. 내지 않은 답은 저장되지 않으니 확인한다 */}
              <button className="cm-btn cm-btn-outline" style={{ width: "100%", marginTop: "8px" }} disabled={submitting}
                onClick={() => {
                  if (answered > 0 && !window.confirm('다시 푼 답은 제출하지 않으면 저장되지 않아요. 학습을 마칠까요?')) return;
                  navigate(`/study/done/${studyId}`);
                }}>오늘 학습 마치기</button>
            </div>
            <div className="cm-card st-ask">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>AI에게 묻기</b>
                <span className="cm-muted" style={{ fontSize: "12px" }}>{p.no}번 문제</span>
              </div>
              <div className="cm-muted" style={{ fontSize: "12px", margin: "2px 0 10px" }}>스스로 풀 수 있게 도와요 · 이 문제를 보고 답해요</div>
              <div className="st-chatlog" ref={logRef}>
                <div className="st-bub cm-ai">정답을 바로 말하기보다 막힌 부분을 같이 찾아 줄게요. 답을 골랐다면 그 답도 같이 보고 답해요.</div>
                {chat.map((m, i) => (
                  <div key={i}>
                    <div className="st-bub cm-mine">{m.q}</div>
                    <div className="st-bub cm-ai">{m.a ?? <span className="aiw-dots" aria-label="답을 쓰고 있어요"><i></i><i></i><i></i></span>}</div>
                  </div>
                ))}
                {chat.length === 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-start", margin: "8px 0" }}>
                    {CHIP_LIST.map((c) => (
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
      {submitting && <AiWaiting jeongsi={data.planType === 'JEONGSI'} title="채점하고 있어요" steps={['답 저장하고 채점하기']} estSec={2} delayMs={400} />}
      {modal === 'SubmitConfirmModal' && <SubmitConfirmModal left={total - answered} onSubmit={submit} onClose={() => setModal(null)} />}
      {modal === 'ReportModal' && <ReportModal label={`${SUBJECT_NAME[data.subject]} · ${p.no}번 문제`} onClose={() => setModal(null)} />}
    </>
  );
}

const RETRY_RESULT = {
  CORRECT: { text: '맞았어요', icon: '✓', cls: 'st-res-good' },
  WRONG: { text: '틀렸어요', icon: '✕', cls: 'st-res-bad' },
  UNKNOWN: { text: '모르겠어요', icon: '?', cls: 'st-res-unknown' },
  UNANSWERED: { text: '안 풀었어요', icon: '–', cls: 'st-res-unknown' },
};

const SUBJECT_NAME = { KOR: '국어', ENG: '영어', MATH: '수학' };
const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토'];
// "2026-12-09" → "12/9 (수)"
function shortDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return `${m}/${d} (${WEEKDAY[new Date(y, m - 1, d).getDay()]})`;
}

export default function StudyPractice() {
  const navigate = useNavigate();
  const { studyId } = useParams();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [params] = useSearchParams();
  const [token, setToken] = useAtom(tokenAtom);
  const [data, setData] = useState(null);     // { title, studyDate, area, planType, problems: [{ no, level, passage, sub, q, opts }] }
  const [loadError, setLoadError] = useState(false);
  const [cur, setCur] = useState(0);          // 보고 있는 문제 칸 번호(0부터)
  const [picks, setPicks] = useState({});     // { 문제 번호: 고른 칸(0~4) 또는 '?' } — 제출할 때 한 번에 보낸다(새로고침하면 사라짐)
  const [submitting, setSubmitting] = useState(false);
  const startedAt = useRef(null);             // 문제를 받은 시각: 걸린 시간 계산용
  const view = params.get('mode') === 'retry' ? 'retry' : 'main'; // ?mode=retry 이면 틀린 문제 다시 풀기

  useEffect(() => {
    if (!token || view === 'retry') return;
    let alive = true;
    setData(null);
    setLoadError(false);
    setCur(0);
    setPicks({});
    // 처음 열 때는 AI가 문제 5개를 만들어 저장해서 30초쯤 걸린다. 두 번째부터는 저장된 문제를 바로 준다
    kaxios(token, setToken)
      .post('/plan/study/problems', null, { params: { studyId } })
      .then((res) => {
        if (!alive) return;
        // 처음 풀기는 한 번만: 이미 제출했으면 결과 화면으로
        if (res.data.submitted) {
          navigate(`/study/result/${studyId}`, { replace: true });
          return;
        }
        startedAt.current = Date.now();
        setData(res.data);
      })
      .catch((err) => {
        console.log(err);
        if (alive) setLoadError(true);
      });
    return () => { alive = false; };
  }, [token, studyId, view]);

  if (view === 'retry') return <StudyPracticeRetry studyId={studyId} />;

  // 내신·정시 공통 화면: 응답의 planType으로 테마를 고른다 (불러오기 전에는 내신 테마)
  const theme = data?.planType === 'JEONGSI' ? 'cm-theme-jeongsi' : 'cm-theme-naesin';
  const conceptUrl = `/study/concept/${studyId}`;

  if (loadError) {
    return (
      <div className={theme}>
        <div className="cm-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ marginBottom: '12px' }}>문제를 불러오지 못했어요.</div>
          <button className="cm-btn cm-btn-outline" onClick={() => navigate(conceptUrl)}>← 개념으로 돌아가기</button>
        </div>
      </div>
    );
  }
  if (!data) {
    // 저장된 문제는 1초 안에 오므로, 그 안에는 아무것도 띄우지 않는다
    return (
      <AiWaiting variant="card" delayMs={600} title="예제 문제를 만들고 있어요" desc="처음 열 때만 AI가 만들고, 다음부터는 바로 열려요"
        steps={['개념 카드의 문제 설계 읽기', '문제 5개 만들기', '정답을 다시 풀어 확인하기']} estSec={35} />
    );
  }

  const problems = data.problems || [];
  const total = problems.length;
  const p = problems[cur];
  const answered = problems.filter((x) => picks[x.no] !== undefined).length;
  const isMath = data.subject === 'MATH';
  const pick = (v) => setPicks({ ...picks, [p.no]: v });

  // 제출·채점: 고른 답만 보낸다(choice null = 모르겠어요, 안 고른 문제는 빼서 '안 풂'으로 채점)
  const submit = () => {
    setModal(null);
    setSubmitting(true);
    const answers = problems
      .filter((x) => picks[x.no] !== undefined)
      .map((x) => ({ studyProblemId: x.studyProblemId, choice: picks[x.no] === '?' ? null : picks[x.no] }));
    const elapsedSec = startedAt.current ? Math.round((Date.now() - startedAt.current) / 1000) : null;
    kaxios(token, setToken)
      .post('/plan/study/submit', { answers, elapsedSec }, { params: { studyId } })
      .then(() => navigate(`/study/result/${studyId}`))
      .catch((err) => {
        console.log(err);
        setSubmitting(false);
        alert('제출하지 못했어요. 잠시 뒤에 다시 눌러 주세요.');
      });
  };

  return (
    <>
      <div className={theme}>
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate(conceptUrl)}>← 개념으로 돌아가기</span>
        </div>
        <div className="cm-card st-head st-wideflow">
          <div className="cm-flex-between">
            <b>{SUBJECT_NAME[data.subject]} · {data.title}</b>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>{shortDate(data.studyDate)}</span>
          </div>
          <div className="st-steps">
            <div className="st-step cm-done">
              <span>✓</span>
              <b>개념 정리</b>
            </div>
            <i className="cm-done"></i>
            <div className="st-step cm-cur">
              <span>2</span>
              <b>예제 풀기</b>
            </div>
            <i></i>
            <div className="st-step">
              <span>3</span>
              <b>틀린 문제 확인</b>
            </div>
          </div>
        </div>
        <div className="st-wide st-g2">
          <div className="cm-card st-qcard">
            <div className="cm-flex-between">
              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                <span className="dt-chip">예제 {cur + 1} / {total}</span>
                <span className="dt-chip cm-line">{data.area}</span>
              </div>
              <span style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <span className="ai-rep" data-ai-key={`q-${studyId}-${p.no}`} onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
              </span>
            </div>
            <div className="st-solo">
              {p.passage && (
                <div className="st-pbox">
                  <div className="st-pq-h">
                    <span>{isMath ? '조건' : '지문'}</span>
                  </div>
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
                  <div key={i} className={`st-opt${picks[p.no] === i ? ' cm-on' : ''}`} onClick={() => pick(i)}>
                    <span>{i + 1}</span>
                    {opt}
                  </div>
                ))}
                <div className={`st-opt${picks[p.no] === '?' ? ' cm-on' : ''}`} onClick={() => pick('?')}>
                  <span>?</span>
                  모르겠어요 (찍지 않고 모르는 문제로 표시해요)
                </div>
              </div>
            </div>
          </div>
          <div>
            <div className="cm-card">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>문제 목록</b>
                <span style={{ fontSize: "12.5px", fontWeight: 650, color: "var(--accent-text)" }}>{answered} / {total} 답함</span>
              </div>
              <div className="st-nums">
                {problems.map((x, i) => (
                  <span key={x.no} className={i === cur ? 'cm-cur' : picks[x.no] !== undefined ? 'cm-ans' : ''} onClick={() => setCur(i)}>{i + 1}</span>
                ))}
              </div>
              <div className="cm-muted" style={{ fontSize: "12px" }}>번호나 [이전 문제]·[다음 문제]로 옮겨 가며 답을 바꿀 수 있어요.</div>
              <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                <button className="cm-btn cm-btn-outline" disabled={cur === 0} style={{ flex: 1 }} onClick={() => setCur(cur - 1)}>← 이전 문제</button>
                <button className="cm-btn cm-btn-outline" disabled={cur === total - 1} style={{ flex: 1 }} onClick={() => setCur(cur + 1)}>다음 문제 →</button>
              </div>
              <div style={{ fontSize: "12.5px", margin: "12px 0 8px" }}>
                {total - answered > 0 ? `${total - answered}문제가 남았어요` : '모두 답했어요'}
              </div>
              <button className="cm-btn cm-primary" style={{ width: "100%" }} disabled={submitting}
                onClick={() => (answered < total ? setModal('SubmitConfirmModal') : submit())}>
                {submitting ? '채점하고 있어요…' : '제출하고 채점하기'}
              </button>
            </div>
            <div className="cm-card">
              <b className="dt-h">점검 중에는 이렇게 해요</b>
              <div className="dt-p">AI 힌트는 쓰지 않아요. 채점이 끝난 뒤 틀린 문제에서 AI에게 물어볼 수 있어요.</div>
            </div>
          </div>
        </div>
      </div>
      {submitting && <AiWaiting jeongsi={data.planType === 'JEONGSI'} title="채점하고 있어요"
        steps={['답 저장하고 채점하기', 'AI가 결과 살펴보기']} estSec={6} />}
      {modal === 'SubmitConfirmModal' && <SubmitConfirmModal left={total - answered} onSubmit={submit} onClose={() => setModal(null)} />}
      {modal === 'ReportModal' && <ReportModal label={`${SUBJECT_NAME[data.subject]} · ${p.no}번 문제`} onClose={() => setModal(null)} />}
    </>
  );
}
