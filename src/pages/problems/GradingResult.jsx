import { updateTodayTaskChecked } from '../../api/todayApi';
import QuestionDetail from './QuestionDetail';
import { ProblemSteps } from './ProblemHead';

import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import AiWaiting from '../../components/common/AiWaiting';
import WrongNoteRetryModal from '../../components/common/WrongNoteRetryModal';
import ProblemHead, { problemUrl } from './ProblemHead';
import { getGradingResult } from '../../api/gradingApi';
import SubjectBadge from "../../components/common/SubjectBadge";

/* ---------- AI 예상 소요시간 ---------- */

// 사용자 안내용 추가 여유 시간
const AI_WAIT_BUFFER = 60;

// 기준 AI 채점 소요시간 (임시값)
const AI_GRADING_SECONDS = 60;

// ========================================
// 1. 공통 화면 설정
// ========================================


const SUBJECT_NAMES = {
  KOR: '국어',
  MATH: '수학',
  ENG: '영어',
};

const LEARNING_TYPE_NAMES = {
  GENERAL: '일반 문제풀이',
  NAESIN: '내신 문제풀이',
  JEONGSI: '정시 문제풀이',
};

const STEPS_LIST = [
  {
    no: '1',
    title: '과목 고르고 문제 올리기',
    desc: '과목을 고른 뒤 문제 사진·PDF를 올리거나 문제를 직접 붙여 넣어요.',
  },
  {
    no: '2',
    title: '인식 결과 확인',
    desc: 'AI가 읽은 문제와 내 답을 확인하고, 틀리게 읽힌 부분은 고쳐요.',
  },
  {
    no: '3',
    title: '채점 결과 보기',
    desc: '문제별 채점 결과와 틀린 단원을 확인하고 오답을 다시 풀어요.',
  },
];

// ========================================
// 2. 문항별 채점 상태 표시
// ========================================
function getQuestionStatus(question) {
  if (question.status === 'UNGRADABLE') {
    return {
      borderColor: '#C99A45',
      color: '#A87925',
      text: '채점 불가',
    };
  }

  if (question.status === 'SUCCESS') {
    if (question.isCorrect === true) {
      return {
        borderColor: 'var(--line)',
        color: 'var(--good)',
        text: '○ 최초 정답',
      };
    }

    if (question.isCorrect === false && question.resolved) {
      return { borderColor: '#DEC3A2', color: '#946D36', text: '△ 재풀이 정답' };
    }
    if (question.isCorrect === false) {
      return {
        borderColor: 'var(--bad)',
        color: 'var(--bad)',
        text: '× 미해결',
      };
    }
  }

  return {
    borderColor: 'var(--line)',
    color: 'var(--muted)',
    text: '확인 필요',
  };
}

// ========================================
// 3. 정답률 표시 형식
// ========================================
function formatAccuracy(accuracy) {
  if (accuracy == null) {
    return '-';
  }

  const value = Number(accuracy);

  if (!Number.isFinite(value)) {
    return '-';
  }

  return `${value.toLocaleString('ko-KR', {
    maximumFractionDigits: 2,
  })}%`;
}

// ========================================
// 4. 이용 방법 팝업
// ========================================
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div
          className="cm-dialog"
          style={{ width: '560px', maxWidth: 'calc(100vw - 32px)' }}
        >
          <span className="cm-modal-close" onClick={onClose}>
            ✕
          </span>

          <span className="gd-badge">
            처음 오셨나요? · 페이지 안내
          </span>

          <h2 className="gd-title">
            문제풀이, 이렇게 써요
          </h2>

          <p className="gd-sub">
            이 화면에서 할 수 있는 일 3가지예요.
          </p>

          <ol className="gd-steps">
            {STEPS_LIST.map((item) => (
              <li key={item.no}>
                <span className="gd-no">{item.no}</span>
                <div>
                  <b>{item.title}</b>
                  <div className="gd-desc">{item.desc}</div>
                </div>
              </li>
            ))}
          </ol>

          <p className="gd-note">
            안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.
          </p>

          <div className="gd-foot">
            <label className="gd-check">
              <input type="checkbox" />
              {' '}다시 보지 않기
            </label>

            <button
              className="cm-btn cm-primary"
              onClick={onClose}
            >
              시작하기
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ========================================
// 5. 채점 결과 페이지
// ========================================
export default function GradingResult({ kind = 'naesin' }) {
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();

  // 기존 라우터의 attemptId 이름도 임시 지원
  // 실제 URL에 전달되는 값은 submissionId
  const submissionId = params.submissionId ?? params.attemptId;

  const retryPage = location.pathname.includes('/retry/');
  const donePage = location.pathname.includes('/done/');
  // 인식 확인 페이지에서 전달받은 최초 채점 시작 시간
  const gradingStartedAt = location.state?.gradingStartedAt;

  // ========================================
  // 5-1. 상태 관리
  // ========================================
  const [modal, setModal] = useState(null);
  const [gradingResult, setGradingResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);
  const [selectedWrongNoteId, setSelectedWrongNoteId] = useState(null);

  // ========================================
  // 5-2. 실제 채점 결과 조회
  // ========================================
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    setLoading(true);
    setError('');
    setGradingResult(null);

    const fetchGradingResult = async () => {
      try {
        if (
          !submissionId
          || !/^[1-9]\d*$/.test(String(submissionId))
        ) {
          throw new Error('문제 제출 정보가 올바르지 않아요.');
        }

        const result = await getGradingResult(
          submissionId,
          controller.signal
        );

        if (cancelled) return;

        // 응답 데이터 검증
        if (
          result?.success !== true
          || result.status !== 'SUCCESS'
          || String(result.submissionId) !== String(submissionId)
          || !Array.isArray(result.questions)
          || result.questions.length !== result.questionCount
        ) {
          throw new Error('채점 결과 데이터가 올바르지 않아요.');
        }

        // 문항 정렬
        const sortedQuestions = [...result.questions].sort(
          (a, b) => (a.sortNo ?? 0) - (b.sortNo ?? 0)
        );

        setGradingResult({
          ...result,
          questions: sortedQuestions,
        });
      } catch (err) {
        if (cancelled || controller.signal.aborted) return;

        const statusCode = err.response?.status;

        if (statusCode === 401) {
          setError('로그인이 필요해요. 다시 로그인해 주세요.');
        } else if (statusCode === 404) {
          setError('조회할 수 있는 채점 결과가 없어요.');
        } else {
          setError(
            err.response?.data?.message
            || err.message
            || '채점 결과를 불러오지 못했어요.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchGradingResult();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [submissionId, reloadCount, retryPage]);

  // ========================================
  // 5-3. 채점 결과 화면 데이터
  // ========================================
  const questions = gradingResult?.questions ?? [];

  const [selection, setSelection] = useState(null);
  const questionId = selection?.path === location.pathname ? selection.id : params.questionId ?? questions[0]?.questionId;
  const currentIndex = questions.findIndex(q => String(q.questionId) === String(questionId));

  const wrongQuestions = questions.filter(
    (question) =>
      question.status === 'SUCCESS'
      && question.isCorrect === false
  );

  const ungradableQuestions = questions.filter(
    (question) => question.status === 'UNGRADABLE'
  );

  const questionCount = gradingResult?.questionCount ?? 0;
  const gradedCount = gradingResult?.gradedCount ?? 0;
  const correctCount = gradingResult?.correctCount ?? 0;
  const incorrectCount = gradingResult?.incorrectCount ?? 0;
  const ungradableCount = gradingResult?.ungradableCount ?? 0;

  const accuracy = formatAccuracy(gradingResult?.accuracy);

  const subjectName =
    SUBJECT_NAMES[gradingResult?.subjectCode] ?? '과목 미분류';

  const learningTypeName =
    LEARNING_TYPE_NAMES[gradingResult?.learningType]
    ?? '문제풀이';

  // 문항 상세 화면 활성화
  const detailEnabled = true;

  // 자동 저장된 오답노트 존재 여부
  const wrongNoteEnabled = wrongQuestions.some(
    question => question.wrongNoteId != null
  );

  // ========================================
  // 5-4. 결과 다시 조회
  // ========================================
  const handleReload = () => {
    setReloadCount((prev) => prev + 1);
  };

  // ========================================
  // 5-5. 인식 결과 확인 페이지 이동
  // ========================================
  const handleBack = () => {
    if (submissionId) {
      navigate(
        problemUrl(kind, `/recognition/${submissionId}`)
      );
      return;
    }

    navigate(problemUrl(kind, 'today'));
  };

  // ========================================
  // 5-6. 문항 상세 페이지 이동
  // ========================================
  const handleQuestionDetail = (question) => {
    if (!detailEnabled || !question?.questionId) return;

    setSelection({ path: location.pathname, id: question.questionId });
  };

  // ========================================
  // 5-7. 오답 재풀이
  // ========================================

  const retryableQuestions = wrongQuestions.filter(
    question =>
      question.canRetry === true
      && question.wrongNoteId != null
      && question.resolved !== true
  );

  // 재풀이 가능한 문항 존재 여부
  const canRetry = retryableQuestions.length > 0;

  // 재풀이로 해결한 문항 수
  const resolvedCount = wrongQuestions.filter(
    question => question.resolved === true
  ).length;

  const openRetry = id => {
    setSelectedWrongNoteId(id);
    navigate(problemUrl(kind, `/retry/${submissionId}`), { state: { wrongNoteId: id } });
  };
  const backToResult = () => navigate(problemUrl(kind, `/results/${submissionId}`), { replace: true });
  const target = retryableQuestions.find(q => q.wrongNoteId === (selectedWrongNoteId ?? location.state?.wrongNoteId))
    ?? retryableQuestions[0];
  const finishLock = useRef(false);
  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState('');
  const finish = async () => {
    if (finishLock.current) return;
    finishLock.current = true;
    setFinishing(true);
    setFinishError('');
    try {
      const plan = gradingResult.learningType?.toLowerCase();
      if (gradingResult.studyId && ['naesin', 'jeongsi'].includes(plan)) {
        await updateTodayTaskChecked(plan, gradingResult.studyId, true);
      }
      navigate(problemUrl(kind, `/done/${submissionId}`));
    } catch {
      setFinishError('학습 완료를 저장하지 못했어요. 다시 시도해 주세요.');
    } finally {
      finishLock.current = false;
      setFinishing(false);
    }
  };
  if (gradingResult && !loading && donePage) return (
    <section className="cm-card problem-done" data-problem-flow={kind}>
      <strong aria-hidden="true">✓</strong><h2>오늘 학습을 마쳤어요</h2>
      <dl className="problem-done-stats">
        {[
          ['전체 문항', questionCount], ['최초 정답', correctCount, 'correct'], ['최초 오답', incorrectCount, 'wrong'],
          ['재풀이 해결', resolvedCount, 'correct'], ['미해결', incorrectCount - resolvedCount, 'wrong'], ['채점 불가', ungradableCount, 'ungradable'],
        ].map(([label, value, tone]) => <div key={label}><dt>{label}</dt><dd data-tone={tone}>{value}<small>문항</small></dd></div>)}
      </dl>
      <p><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M7 2v4m8-4v4M7 10h6m-6 4h3m3 4 6-6 3 3-6 6-4 1z" />
      </svg>오답노트에 연결된 문항은 총 {wrongQuestions.filter(q => q.wrongNoteId != null).length}개예요.</p>
      <div className="problem-done-links"><button className="cm-btn cm-btn-outline" onClick={() => navigate('/records/history')}>풀이 내역 보기</button>
      <button className="cm-btn cm-primary" onClick={() => navigate('/today')}>오늘의 학습으로 돌아가기</button></div>
    </section>
  );
  if (gradingResult && !loading && retryPage) return (<>
    {finishError && <p role="alert">{finishError}</p>}
    {target ? <WrongNoteRetryModal key={target.wrongNoteId} page kind={kind}
      retryList={retryableQuestions} onSelect={setSelectedWrongNoteId} wrongNoteId={target.wrongNoteId}
      onClose={backToResult} onSubmitted={backToResult} onFinish={finish} finishing={finishing}
      onUpdated={handleReload} /> : <section className="cm-card">재풀이 가능한 문항이 없어요.
      <button className="cm-btn" onClick={backToResult}>결과 보기</button></section>}
  </>);

  // 오답노트 페이지 이동
  const handleGoWrongNote = () => {

    if (!wrongNoteEnabled) return;

    navigate('/records/wrong-notes');

  };

  // ========================================
  // 5-8. 화면 출력
  // ========================================
  return (
    <>
      <ProblemHead
        kind={kind}
        onGuide={() => setModal('GuideModal')}
      />

      {/* 상단 단계 표시 */}
      {!(!loading && !error && gradingResult) && (
        <ProblemSteps
          step={2}
          kind={kind}
          subject={gradingResult?.subjectCode}
        />
      )}        

      {/* AI 채점 결과 조회 로딩 */}
      {loading && (
        gradingStartedAt != null && reloadCount === 0 ? (
          <AiWaiting
            title="AI가 문제를 채점하고 있어요"
            desc="학생 답안과 풀이 과정을 분석하고 있어요."
            steps={[
              "문제 및 학생 답안 확인",
              "문항별 정답 및 풀이 분석",
              "채점 결과 정리"
            ]}
            estSec={AI_GRADING_SECONDS + AI_WAIT_BUFFER}
            variant="overlay"
            jeongsi={kind === "jeongsi"}
            startedAt={gradingStartedAt}
          />
        ) : (
          <AiWaiting
            title="채점 결과를 불러오고 있어요"
            desc="저장된 문항별 결과를 확인하고 있어요."
            estSec={5}
            variant="overlay"
            jeongsi={kind === "jeongsi"}
            delayMs={300}
          />
        )
      )}

      {/* 조회 오류 */}
      {!loading && error && (
        <div
          className="cm-card"
          role="alert"
          style={{
            minHeight: '200px',
            textAlign: 'center',
            padding: '30px',
          }}
        >
          <h3>채점 결과를 불러오지 못했어요.</h3>

          <p className="cm-muted">{error}</p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              marginTop: '16px',
            }}
          >
            <button
              className="cm-btn cm-btn-outline"
              onClick={handleBack}
            >
              이전으로 돌아가기
            </button>

            <button
              className="cm-btn cm-primary"
              onClick={handleReload}
            >
              다시 불러오기
            </button>
          </div>
        </div>
      )}

      {/* 실제 채점 결과 */}
      {!loading && !error && gradingResult && (
        <>
          <div className="problem-columns" data-problem-flow={kind}>
          <QuestionDetail key={questionId} kind={kind} gradingResult={gradingResult} questionId={questionId}
            onRetry={openRetry} />
          <aside className="recognition-sidebar">

            {/* 문제풀이 진행 단계 */}
            <ProblemSteps
              step={2}
              kind={kind}
              subject={gradingResult?.subjectCode}
            />

            {/* 채점 불가 문항 안내 */}
          {ungradableCount > 0 && (
            <div
              className="cm-card"
              style={{
                background: '#FFF8E8',
                border: '1px solid #E8D5A5',
                marginBottom: '16px',
              }}
            >
              <b style={{ color: '#A87925' }}>
                채점 불가 {ungradableCount}문제
              </b>

              <p style={{ marginBottom: '4px' }}>
                일부 문항의 채점 결과를 확정하지 못했어요.
              </p>

              <div className="cm-muted">
                문제 {ungradableQuestions
                  .map((question) => question.questionNo)
                  .join(', ')}
                {' · 정답률 및 오답 집계에서 제외됩니다.'}
              </div>
            </div>
          )}

          {/* 문항별 결과 */}
          <div className="cm-card recognition-question-list">
            <div className="cm-section-title">
              문제별 결과
            </div>

            <div
              className="cm-muted"
              style={{
                marginBottom: '12px',
                fontSize: '13px',
              }}
            >
              최초 정답률 {accuracy} · 현재 해결 {correctCount + resolvedCount}/{questionCount} · 최초 정답 {correctCount}문제
              {' · 최초 오답 '}{incorrectCount}문제
              {ungradableCount > 0
                && ` · 채점 불가 ${ungradableCount}문제`}
            </div>

            <div className="problem-status-grid">
              {questions.map((question) => {
                const display = getQuestionStatus(question);

                return (
                  <button
                    type="button"
                    key={question.questionId}
                    className="cm-card"
                    onClick={() => handleQuestionDetail(question)}
                    aria-pressed={String(question.questionId) === String(questionId)}
                    disabled={!detailEnabled}
                    title={
                      detailEnabled
                        ? `${question.questionNo}번 문제 상세 보기`
                        : '문항 상세 기능 준비 중'
                    }
                    style={{ '--status-border': display.borderColor, '--status-color': display.color }}
                  >
                    <b>{question.questionNo}</b>
                    <small>{display.text}</small>
                  </button>
                );
              })}
            </div>

            
          </div>

          {/* 하단 버튼 */}
          <div className="problem-result-actions">
            <button className="cm-btn cm-btn-outline" onClick={handleBack}>인식 결과 보기</button>
            {canRetry && <button className="cm-btn cm-primary" onClick={() => openRetry(retryableQuestions[0].wrongNoteId)}>
              틀린 문제 다시 풀기 ({retryableQuestions.length})
            </button>}
            {incorrectCount > 0 && <button className="cm-btn cm-btn-outline" disabled={!wrongNoteEnabled}
              onClick={handleGoWrongNote}>오답노트 바로가기</button>}
            <button className="cm-btn cm-btn-outline" disabled={finishing} onClick={finish}>오늘 학습 마치기</button>
          </div>
          {finishError && <p role="alert">{finishError}</p>}

          {incorrectCount > 0 && (
            <p
              className="cm-muted"
              style={{
                textAlign: 'right',
                fontSize: '12px',
                marginTop: '8px',
              }}
            >
              {wrongNoteEnabled
                ? '틀린 문제는 오답노트에 자동으로 저장돼요.'
                : '연결된 오답노트가 없어요.'}
            </p>
          )}
          </aside></div>
        </>
      )}

      {/* 이용 방법 팝업 */}
      {modal === 'GuideModal' && (
        <GuideModal onClose={() => setModal(null)} />
      )}

    </>
  );
}
