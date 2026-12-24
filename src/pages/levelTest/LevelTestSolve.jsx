import { useState, useEffect, useRef, useCallback } from "react";
import SubjectBadge from '../../components/common/SubjectBadge';
import { useNavigate, useParams } from "react-router-dom";
import { getLevelTestSolve, saveLevelTestAnswer, startLevelTestTimer,
  pauseLevelTestTimer, getLevelTestTimer, submitLevelTest, analyzeLevelTest } from "../../api/levelTestApi";
import Modal from "../../components/common/Modal";
import AiWaiting from "../../components/common/AiWaiting";
import katex from "katex";
import "katex/dist/katex.min.css";
import LevelTestCreditNotice from "../../components/levelTest/LevelTestCreditNotice";

// App.jsx의 결과 페이지 Route와 일치해야 합니다.
const resultPath = id => `/level-test/results/${id}`;
const errorText = (e, fallback) => e.response?.data?.message || e.message || fallback;
const formatTime = seconds => {
  const s = Math.max(0, Math.ceil(seconds ?? 0));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

// 일반 문장은 React 텍스트로, 수식만 KaTeX로 렌더링합니다.
function MathText({ text }) {
  const parts = String(text ?? "").split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/g);
  return <span style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
    {parts.map((part, i) => {
      const display = part.startsWith("$$") || part.startsWith("\\[");
      const math = display || part.startsWith("$") || part.startsWith("\\(");
      if (!math || i % 2 === 0) return <span key={i}>{part}</span>;
      const n = display || part.startsWith("\\(") ? 2 : 1;
      try {
        const html = katex.renderToString(part.slice(n, -n), { displayMode: display, throwOnError: false, trust: false });
        return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
      } catch { return <span key={i}>{part}</span>; }
    })}
  </span>;
}

const STEPS_LIST = [
  { no: "1", title: "답 고르기", desc: "보기를 골라 답해요. 번호를 눌러 다른 문항으로 옮겨 갈 수 있어요." },
  { no: "2", title: "모르겠어요", desc: "모르는 문제는 [모르겠어요]를 눌러요. 틀린 것으로 보고 약점 분석에 반영돼요." },
  { no: "3", title: "제출하기", desc: "다 풀면 제출해요. 안 푼 문항이 있으면 한 번 더 알려 드려요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 레벨테스트 풀기, 이렇게 써요 이 화 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">레벨테스트 풀기, 이렇게 써요</h2>
          <p className="gd-sub">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="gd-steps">
            {STEPS_LIST.map((it, i) => (
              <li key={i}>
                <span className="gd-no">{it.no}</span>
                <div>
                  <b>{it.title}</b>
                  <div className="gd-desc">{it.desc}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="gd-note">안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.</p>
          <div className="gd-foot">
            <label className="gd-check">
              <input type="checkbox" />
              {' '}다시 보지 않기
            </label>
            <button className="cm-btn cm-primary" onClick={onClose}>시작하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function PopupModal({
  onClose,
  onSubmit,
  unanswered,
  questions,
  sessionId
}) {
  const answered = questions.filter(q => q.answered && !q.unknown);
  const unknown = questions.filter(q => q.unknown);

  const allUnknown =
    questions.length > 0 &&
    unknown.length === questions.length;

  const allUnanswered =
    questions.length > 0 &&
    unanswered.length === questions.length;

  const noAnswered = answered.length === 0;

  const hasWarning =
    unknown.length > 0 || unanswered.length > 0;

  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">

          <span className="cm-modal-close" onClick={onClose}>
            ✕
          </span>

          <h3>제출할까요?</h3>

          {/* 응답 상태별 안내 */}
          {hasWarning ? (
            <div style={{
              background: "#FFF7E5",
              border: "1px solid #EBD5A6",
              borderRadius: 12,
              padding: "14px 16px",
              margin: "12px 0"
            }}>
              <div style={{
                fontSize: 14,
                fontWeight: 700,
                color: "#B7791F",
                marginBottom: 6
              }}>
                {allUnknown
                  ? "모든 문항을 모르겠어요로 선택했어요."
                  : allUnanswered
                    ? "아직 작성한 답안이 없어요."
                    : noAnswered
                      ? "실제로 작성한 답안이 없어요."
                      : "답안을 다시 확인해 주세요."}
              </div>

              <div style={{
                fontSize: 13,
                lineHeight: 1.6,
                color: "#946A2B"
              }}>
                {noAnswered
                  ? "작성한 답안이 없어 정확한 학습 수준 분석이 어려울 수 있어요."
                  : "모르겠어요 및 미응답 문항은 오답으로 처리돼요."}
              </div>
            </div>
          ) : (
            <p className="cm-sub">
              모든 문항의 답안을 작성했어요.
              제출 후에는 답안을 변경할 수 없어요.
            </p>
          )}

          {/* 답안 상태 요약 카드 */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 8,
            margin: "14px 0"
          }}>
            {[
              {
                label: "답안 완료",
                count: answered.length,
                background: "#FDF0EB",
                border: "1px solid #EAC5B8",
                color: "var(--cm-pt-d)"
              },
              {
                label: "모르겠어요",
                count: unknown.length,
                background: "#FFF7E5",
                border: "1px dashed #D6A348",
                color: "#B7791F"
              },
              {
                label: "미응답",
                count: unanswered.length,
                background: "#FFFFFF",
                border: "1px solid #D6D3CC",
                color: "#777777"
              }
            ].map(item => (
              <div
                key={item.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  padding: "12px 4px",
                  borderRadius: 10,
                  background: item.background,
                  border: item.border,
                  color: item.color
                }}
              >
                <span style={{
                  fontSize: 12,
                  fontWeight: 600
                }}>
                  {item.label}
                </span>

                <strong style={{
                  fontSize: 20,
                  fontWeight: 700,
                  lineHeight: 1.2
                }}>
                  {item.count}
                </strong>
              </div>
            ))}
          </div>

          {/* 모르겠어요 및 미응답 문항 번호 */}
          {[
            {
              label: "모르겠어요 문항",
              items: unknown,
              background: "#FFF7E5",
              border: "1px dashed #D6A348",
              color: "#B7791F"
            },
            {
              label: "미응답 문항",
              items: unanswered,
              background: "#FFFFFF",
              border: "1px solid #D6D3CC",
              color: "#777777"
            }
          ].filter(group =>
            group.items.length > 0 &&
            group.items.length !== questions.length
          )
            .map(group => (
              <div
                key={group.label}
                style={{ marginBottom: 14 }}
              >
                <div style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: group.color,
                  marginBottom: 8
                }}>
                  {group.label} {group.items.length}개
                </div>

                <div style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 6
                }}>
                  {group.items.map(q => (
                    <span
                      key={q.sessionQuestionId}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minWidth: 36,
                        height: 26,
                        padding: "0 8px",
                        boxSizing: "border-box",
                        borderRadius: 6,
                        background: group.background,
                        border: group.border,
                        color: group.color,
                        fontSize: 12,
                        fontWeight: 600
                      }}
                    >
                      {q.questionOrder}번
                    </span>
                  ))}
                </div>
              </div>
            ))}

          {/* 기존 크레딧 안내 */}
          <LevelTestCreditNotice
            sessionId={sessionId}
            compact={true}
          />

          {/* 하단 버튼 */}
          <div style={{
            display: "flex",
            gap: 10,
            marginTop: 18
          }}>
            <button
              className="cm-btn cm-btn-outline"
              style={{ flex: 1 }}
              onClick={onClose}
            >
              계속 풀기
            </button>

            <button
              className="cm-btn cm-primary"
              style={{ flex: 1 }}
              onClick={onSubmit}
            >
              {hasWarning ? "그대로 제출하기" : "제출하기"}
            </button>
          </div>

        </div>
      </div>
    </Modal>
  );
}

export default function LevelTestSolve() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [solveData, setSolveData] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPausing, setIsPausing] = useState(false);
  const [phase, setPhase] = useState("solve"); // solve, submitting, analyzing, submitted, complete
  const [errorMessage, setErrorMessage] = useState("");
  const [modal, setModal] = useState(null);
  const [reload, setReload] = useState(0);
  const savingRef = useRef(false);
  const pausingRef = useRef(false);
  const submittingRef = useRef(false);
  const deadlineRef = useRef(null);
  const autoAttemptRef = useRef(false);
  const mountedRef = useRef(false);
  const currentQuestion = questions[currentIndex];
  const unanswered = questions.filter(q => !q.answered && !q.unknown);
  const progressRate = questions.length ? Math.round((questions.length - unanswered.length) / questions.length * 100) : 0;
  const busy = isSaving || isPausing || phase !== "solve";
  const locked = busy || remainingSeconds === null || remainingSeconds <= 0;

  useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false; }; }, []);

  // 제출 API는 이미 제출된 세션의 기존 결과도 반환합니다.
  const finishTest = useCallback(async () => {
    if (savingRef.current || pausingRef.current || submittingRef.current) return;
    submittingRef.current = true;
    setModal(null);
    setErrorMessage("");
    setPhase("submitting");
    let submitted = false;
    try {
      const score = await submitLevelTest(sessionId);
      if (!score.success) throw new Error("제출에 실패했습니다.");
      submitted = true;
      deadlineRef.current = null;
      if (!mountedRef.current) return;
      setRemainingSeconds(score.remainingSeconds ?? 0);
      setPhase("analyzing");
      const analysis = await analyzeLevelTest(sessionId);
      if (!analysis.success) throw new Error("AI 분석에 실패했습니다.");
      if (!mountedRef.current) return;
      setPhase("complete");
      navigate(resultPath(sessionId), { replace: true, state: { sessionId, score: score.score, weakUnits: score.weakUnits, analysis: analysis.analysis, submitResult: score } });
    } catch (e) {
      if (!mountedRef.current) return;
      setPhase(submitted ? "submitted" : "solve");
      setErrorMessage(errorText(e, submitted ? "채점 결과는 저장됐어요. AI 분석을 다시 시도해 주세요." : "제출하지 못했습니다. 다시 시도해 주세요."));
    } finally { submittingRef.current = false; }
  }, [sessionId, navigate]);

  useEffect(() => {
    let cancelled = false;
    deadlineRef.current = null;
    autoAttemptRef.current = false;
    setIsLoading(true);
    setErrorMessage("");
    setQuestions([]);
    setSolveData(null);
    setRemainingSeconds(null);
    setPhase("solve");
    async function load() {
      try {
        // 완료된 세션은 startTimer가 409를 반환하므로 결과 복구 분기로 처리합니다.
        const timer = await startLevelTestTimer(sessionId);
        if (cancelled) return;
        setTimeLimitMinutes(timer.timeLimitMinutes);
        setRemainingSeconds(timer.remainingSeconds);
        if (timer.expired) return;
        if (!timer.timerRunning) throw new Error("시험 시간을 시작할 수 없습니다.");
        deadlineRef.current = performance.now() + timer.remainingSeconds * 1000;
        const data = await getLevelTestSolve(sessionId);
        if (cancelled) return;
        if (!data.success || !data.questions?.length) throw new Error("출제 문항이 없습니다.");
        setSolveData(data);
        setQuestions(data.questions);
        const idx = data.questions.findIndex(q => q.questionOrder === data.resumeQuestionOrder);
        setCurrentIndex(Math.max(0, idx));
      } catch (e) {
        if (cancelled) return;
        const msg = errorText(e, "문제를 불러오지 못했습니다.");
        if (e.response?.status === 409 && /종료|제출|응시할 수 없는/.test(msg)) {
          // 이미 제출됐거나 시간이 끝난 시험: 학생에게 결과 복구 버튼 제공.
          setPhase("submitted");
          deadlineRef.current = null;
        }
        setErrorMessage(msg);
      } finally { if (!cancelled) setIsLoading(false); }
    }
    load();
    return () => { cancelled = true; };
  }, [sessionId, reload]);

  // 브라우저의 표시 시간은 단조 시계로 계산하고 서버 시간으로 주기적으로 보정합니다.
  useEffect(() => {
    if (isLoading || phase !== "solve" || isPausing || deadlineRef.current === null) return;
    let cancelled = false, syncing = false;
    const tick = () => {
      if (deadlineRef.current !== null) setRemainingSeconds(Math.max(0, Math.ceil((deadlineRef.current - performance.now()) / 1000)));
    };
    const sync = async () => {
      if (syncing || submittingRef.current || pausingRef.current) return;
      syncing = true;
      try {
        const data = await getLevelTestTimer(sessionId);
        if (cancelled || submittingRef.current || pausingRef.current) return;
        if (data.expired) { deadlineRef.current = null; setRemainingSeconds(0); }
        else if (data.timerRunning) { deadlineRef.current = performance.now() + data.remainingSeconds * 1000; tick(); }
        else { deadlineRef.current = null; setErrorMessage("시험이 일시정지됐어요. 다시 입장해 주세요."); setRemainingSeconds(null); }
      } catch (e) {
        if (!cancelled && e.response?.status === 409) { deadlineRef.current = null; setRemainingSeconds(0); }
      } finally { syncing = false; }
    };
    tick();
    const ticker = setInterval(tick, 250);
    const poll = setInterval(sync, 15000);
    const onVisible = () => { if (!document.hidden) sync(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { cancelled = true; clearInterval(ticker); clearInterval(poll); document.removeEventListener("visibilitychange", onVisible); };
  }, [sessionId, isLoading, phase, isPausing]);

  useEffect(() => {
    if (isLoading || isSaving || isPausing || phase !== "solve" || remainingSeconds !== 0 || autoAttemptRef.current) return;
    autoAttemptRef.current = true;
    const verify = async () => {
      try {
        const data = await getLevelTestTimer(sessionId);
        if (data.expired) { await finishTest(); }
        else if (data.timerRunning && data.remainingSeconds > 0) {
          deadlineRef.current = performance.now() + data.remainingSeconds * 1000;
          setRemainingSeconds(data.remainingSeconds);
          autoAttemptRef.current = false;
        } else {
          deadlineRef.current = null;
          setRemainingSeconds(null);
          setErrorMessage("시험이 일시정지됐어요. 다시 입장해 주세요.");
        }
      } catch (e) {
        if (e.response?.status === 409) await finishTest();
        else setErrorMessage(errorText(e, "시험 종료 상태를 확인하지 못했습니다. 결과 확인을 다시 시도해 주세요."));
      }
    };
    verify();
  }, [sessionId, remainingSeconds, isLoading, isSaving, isPausing, phase, finishTest]);

  const handleSaveAnswer = async answer => {
    if (!currentQuestion || locked || savingRef.current || submittingRef.current || pausingRef.current) return;
    savingRef.current = true;
    setIsSaving(true);
    setErrorMessage("");
    try {
      const response = await saveLevelTestAnswer(sessionId, currentQuestion.sessionQuestionId, String(answer));
      if (!response.success) throw new Error("답안 저장 실패");
      setQuestions(prev => prev.map(q => q.sessionQuestionId === response.sessionQuestionId ? { ...q, studentAnswer: response.studentAnswer, answered: response.answered, unknown: response.unknown } : q));
    } catch (e) {
      const msg = errorText(e, "답안을 저장하지 못했습니다.");
      setErrorMessage(msg);
      if (e.response?.status === 409 && /종료|제출/.test(msg)) { deadlineRef.current = null; setRemainingSeconds(0); }
    } finally { savingRef.current = false; setIsSaving(false); }
  };
  const handleMoveQuestion = idx => { if (!busy && !savingRef.current && idx >= 0 && idx < questions.length) setCurrentIndex(idx); };
  const handlePause = async () => {
    if (locked || savingRef.current || submittingRef.current || pausingRef.current) return;
    pausingRef.current = true;
    setIsPausing(true);
    setErrorMessage("");
    try {
      const data = await pauseLevelTestTimer(sessionId);
      if (!data.success || data.timerRunning) throw new Error("중간 저장에 실패했습니다.");
      deadlineRef.current = null;
      setRemainingSeconds(data.remainingSeconds);
      if (!data.expired) navigate("/level-test", { replace: true });
    } catch (e) {
      const msg = errorText(e, "중간 저장에 실패했습니다.");
      setErrorMessage(msg);
      if (e.response?.status === 409 && /종료|제출/.test(msg)) { deadlineRef.current = null; setRemainingSeconds(0); }
    } finally { pausingRef.current = false; setIsPausing(false); }
  };

  if (isLoading || phase === "submitting" || phase === "analyzing" || phase === "complete") {
    return <AiWaiting variant="overlay" title={isLoading ? "레벨테스트를 불러오고 있어요" : phase === "submitting" ? "답안을 채점하고 있어요" : "AI가 학습 수준을 분석하고 있어요"} desc="잠시만 기다려 주세요." steps={isLoading ? ["시험 시간 확인", "출제 문항 불러오기"] : ["채점 결과 확인", "학습 강점과 약점 분석", "추천 학습 방향 정리"]} timeout={0} cancelable={false} />;
  }
  if (phase === "submitted" || !currentQuestion || remainingSeconds === 0 || remainingSeconds === null) {
    return <div className="cm-card" role="status">
      <h3>{phase === "submitted" ? "레벨테스트 결과 확인" : remainingSeconds === 0 ? "시험 시간이 종료됐어요" : remainingSeconds === null && currentQuestion ? "시험이 일시정지됐어요" : "문항을 불러올 수 없어요"}</h3>
      <p className="cm-sub">{errorMessage || "시험 결과를 확인해 주세요."}</p>
      {phase === "submitted" && (
        <LevelTestCreditNotice
          sessionId={sessionId}
          refreshKey={errorMessage}
        />
      )}
      <div style={{ display: "flex", gap: 10 }}>
        <button className="cm-btn cm-btn-outline" onClick={() => navigate("/level-test")}>레벨테스트 홈</button>
        {phase === "submitted" || remainingSeconds === 0 ? <button className="cm-btn cm-primary" onClick={finishTest}>결과 확인 / 분석 재시도</button> : <button className="cm-btn cm-primary" onClick={() => setReload(x => x + 1)}>다시 불러오기</button>}
      </div>
    </div>;
  }
  const accent = "#E68066";
  return <>
    <div className="cm-flex-between" style={{ marginBottom: 4 }}>
      <div className="lt-solve-tags">
      <span className="pl-tag cm-lt pd-lt">
        레벨테스트
      </span>

      <SubjectBadge subject={currentQuestion.subjectName} />

      <span className="cm-badge">
        {solveData?.gradeName}·{solveData?.goalName}
      </span>
    </div>
      <button className="cm-helpbtn" onClick={() => setModal("GuideModal")}><span className="cm-qicon">?</span> 이용 방법</button>
    </div>
    <div className="cm-flex-between" style={{ margin: "10px 0 4px" }}>
      <b>{currentQuestion.questionOrder} / {questions.length}</b>
      <span className="cm-muted" style={{ color: remainingSeconds <= 60 ? "#C83232" : remainingSeconds <= 300 ? "#A96916" : undefined }}>제한 {formatTime(timeLimitMinutes * 60)} · 남은 시간 {formatTime(remainingSeconds)}</span>
    </div>
    <div className="cm-bar-bg" style={{ marginBottom: 6 }}><div className="cm-bar-fill" style={{ width: `${progressRate}%` }} /></div>
    
    {errorMessage && <p role="alert" style={{ color: "#C83232" }}>{errorMessage}</p>}
    <div className="cm-row" style={{ alignItems: "flex-start" }}>
      <div className="cm-col" style={{ flex: 2, minWidth: 0 }}>
        <div className="cm-card">
          <div className="cm-flex-between" style={{ marginBottom: 10 }}><span className="cm-badge cm-badge-dark">{currentQuestion.questionOrder}번</span><span className="cm-badge cm-badge-soft">{currentQuestion.unitName}</span></div>
          {currentQuestion.passage && <div style={{ background: "#faf9f6", padding: 14, borderRadius: 8, marginBottom: 16 }}><MathText text={currentQuestion.passage} /></div>}
          <div style={{ fontWeight: 600, marginBottom: 18, lineHeight: 1.6 }}><MathText text={currentQuestion.questionText} /></div>
          {(currentQuestion.choices ?? []).map(choice => {
            const selected = currentQuestion.answered && String(currentQuestion.studentAnswer) === String(choice.value);
            return <button type="button" key={choice.value} className="cm-card" aria-pressed={!!selected} disabled={locked} onClick={() => handleSaveAnswer(choice.value)} style={{ width: "100%", textAlign: "left", padding: "12px 16px", marginBottom: 8, cursor: locked ? "default" : "pointer", border: `1.5px solid ${selected ? accent : "var(--line)"}`, background: selected ? "#FDF0EB" : "#fff", color: "var(--ink)" }}><span style={{ marginRight: 10 }}>{choice.value}.</span><MathText text={choice.text} /></button>;
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14 }}>
          <button
            type="button"
            className="cm-btn cm-btn-outline"
            aria-pressed={!!currentQuestion.unknown}
            disabled={locked}
            onClick={() => handleSaveAnswer("UNKNOWN")}
            style={{
              background: currentQuestion.unknown ? "#FFF7E5" : undefined,
              borderColor: currentQuestion.unknown ? "#D6A348" : undefined,
              color: currentQuestion.unknown ? "#B7791F" : undefined
            }}
          >
            {currentQuestion.unknown ? "모르겠어요" : "모르겠어요"}
          </button>
          <div style={{ display: "flex", gap: 10 }}><button className="cm-btn cm-btn-outline lt-back" disabled={busy || currentIndex === 0} onClick={() => handleMoveQuestion(currentIndex - 1)}>이전</button><button className="cm-btn cm-primary lt-next" disabled={busy || currentIndex === questions.length - 1} onClick={() => handleMoveQuestion(currentIndex + 1)}>다음</button></div>
        </div>
        {isSaving && <p className="cm-muted" role="status">답안 저장 중…</p>}
      </div>
      <div className="cm-col"><div className="cm-card">
        <div className="cm-flex-between" style={{ alignItems: "center", gap: 8 }}>
        <b>문항목록</b>

        <button
          type="button"
          className="cm-btn cm-btn-outline"
          disabled={locked}
          onClick={handlePause}
          style={{
            height: 30,
            minHeight: 30,
            padding: "0 10px",
            fontSize: 12,
            whiteSpace: "nowrap"
          }}
        >
          {isPausing ? "저장 중…" : "중간 저장하고 나가기"}
        </button>
      </div>
        <div className="cm-muted" style={{ marginTop: 6, fontSize: 13 }}>응답 {questions.length - unanswered.length} / {questions.length} · {progressRate}%</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 6, margin: "12px 0" }}>
          {questions.map((q, idx) => <button key={q.sessionQuestionId} type="button" aria-current={idx === currentIndex ? "step" : undefined} aria-label={`${q.questionOrder}번 ${q.unknown ? "모르겠어요" : q.answered ? "응답 완료" : "미응답"}`} disabled={busy} onClick={() => handleMoveQuestion(idx)} style={{ textAlign: "center", padding: "8px 0", borderRadius: 8, cursor: "pointer", fontSize: 15, border: `1px ${q.unknown ? "dashed" : "solid"} ${q.unknown ? "#D6A348" : "var(--line)"}`, outline: idx === currentIndex ? `2px solid ${accent}` : "none", outlineOffset: 1, background: q.unknown ? "#FFF7E5" : q.answered ? "#FDF0EB" : "#fff",
color: q.unknown ? "#B7791F" : q.answered ? "var(--cm-pt-d)" : "var(--muted)" }}>{q.questionOrder}</button>)}
        </div>
        <div
          className="cm-muted"
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            fontSize: 13,
            lineHeight: 1.7
          }}
        >
          {/* 푼 문항 */}
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <span style={{
              width: 11,
              height: 11,
              background: "#FDF0EB",
              border: "1px solid var(--cm-pt-d)",
              borderRadius: 2,
              boxSizing: "border-box"
            }} />
            푼 문항
          </span>

          {/* 남은 문항 */}
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <span style={{
              width: 11,
              height: 11,
              background: "#fff",
              border: "1px solid #999",
              borderRadius: 2,
              boxSizing: "border-box"
            }} />
            남은 문항
          </span>

          {/* 모르겠어요 */}
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <span style={{
              width: 11,
              height: 11,
              background: "#FFF7E5",
              border: "1px dashed #D6A348",
              borderRadius: 2,
              boxSizing: "border-box"
            }} />
            모르겠어요
          </span>
        </div>
        <button className="cm-btn cm-primary" style={{ width: "100%", marginTop: 14 }} disabled={locked} onClick={() => setModal("PopupModal")}>제출하기</button>
      </div></div>
    </div>
    {modal === "GuideModal" && <GuideModal onClose={() => setModal(null)} />}
    {modal === "PopupModal" && (
      <PopupModal
        unanswered={unanswered}
        questions={questions}
        sessionId={sessionId}
        onClose={() => setModal(null)}
        onSubmit={finishTest}
      />
    )}
  </>;
}
