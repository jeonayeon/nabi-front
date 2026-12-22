
import { useState, useEffect } from 'react';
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
const TAB_LIST = [
  { on: false, tab: '① 업로드' },
  { on: false, tab: '② 인식 확인' },
  { on: true, tab: '③ 결과' },
];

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
        text: '✓ 정답',
      };
    }

    if (question.isCorrect === false) {
      return {
        borderColor: 'var(--bad)',
        color: 'var(--bad)',
        text: '✗ 오답',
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
  }, [submissionId, reloadCount]);

  // ========================================
  // 5-3. 채점 결과 화면 데이터
  // ========================================
  const questions = gradingResult?.questions ?? [];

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

    navigate(
      problemUrl(
        kind,
        `/results/${submissionId}/questions/${question.questionId}`
      )
    );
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

  // 재풀이 팝업 열기
  const handleRetryWrongQuestions = () => {

    if (!canRetry) return;

    setSelectedWrongNoteId(
      retryableQuestions[0].wrongNoteId
    );

    setModal('RetryModal');
  };

  // 재풀이 팝업 닫기
  const handleCloseRetryModal = () => {

    setModal(null);
    setSelectedWrongNoteId(null);

  };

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
      <div className="cm-tabbar">
        {TAB_LIST.map((item, index) => (
          <div
            key={index}
            className={`cm-tab${item.on ? ' cm-on' : ''}`}
          >
            {item.tab}
          </div>
        ))}
      </div>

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
          {/* 채점 완료 안내 */}
          <div
            className="cm-card"
            style={{
              background: 'var(--accent-soft)',
              border: 'none',
            }}
          >
            <div
              className="cm-flex-between"
              style={{
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px'
              }}
            >
              <div>
                <b>채점이 완료되었어요!</b>

                <div className="cm-muted">
                  <SubjectBadge subject={subjectName} /> · {learningTypeName}
                </div>
              </div>

              <button
                type="button"
                className="cm-btn cm-btn-outline"
                onClick={handleBack}
                style={{
                  background: '#FFFFFF',
                  fontWeight: 600
                }}
              >
                ← 인식 확인으로 돌아가기
              </button>
            </div>
          </div>

          {/* 채점 결과 통계 */}
          <div
            className="cm-row"
            style={{
              margin: '16px 0',
              flexWrap: 'wrap',
            }}
          >
            <div
              className="cm-col cm-stat-hl"
              style={{ flex: 1.3, minWidth: '180px' }}
            >
              <div className="cm-muted">최초 채점 정답률</div>
              <div className="cm-number">{accuracy}</div>

              <div className="cm-muted">
                {gradedCount}문제 중 {correctCount}문제 정답
              </div>

              {ungradableCount > 0 && (
                <div
                  className="cm-muted"
                  style={{ fontSize: '12px', marginTop: '4px' }}
                >
                  전체 {questionCount}문제 · 채점 불가 {ungradableCount}문제 제외
                </div>
              )}
            </div>

            <div
              className="cm-col cm-stat-box"
              style={{ minWidth: '180px' }}
            >
              <div className="cm-muted">
                최초 채점 오답
              </div>

              <div
                className="cm-number"
                style={{ color: 'var(--bad)' }}
              >
                {incorrectCount}문제
              </div>

              <div className="cm-muted">
                {incorrectCount > 0
                  ? '정답과 해설을 바로 확인하고 다시 풀 수 있어요.'
                  : '틀린 문제가 없어요!'}
              </div>

              {incorrectCount > 0 && (
                <div
                  style={{
                    marginTop: '10px',
                    fontSize: '13px'
                  }}
                >

                  <span style={{ color: 'var(--good)' }}>
                    해결 {resolvedCount}문제
                  </span>

                  {' · '}

                  <span className="cm-muted">
                    재풀이 가능 {retryableQuestions.length}문제
                  </span>

                </div>
              )}
            </div>
          </div>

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
          <div className="cm-card">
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
              전체 {questionCount}문제 · 정답 {correctCount}문제
              {' · 오답 '}{incorrectCount}문제
              {ungradableCount > 0
                && ` · 채점 불가 ${ungradableCount}문제`}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(10, minmax(0, 1fr))',
                gap: '8px',
                marginBottom: '14px',
                overflowX: 'auto',
                paddingBottom: '4px',
              }}
            >
              {questions.map((question) => {
                const display = getQuestionStatus(question);

                return (
                  <button
                    type="button"
                    key={question.questionId}
                    className="cm-card"
                    onClick={() => handleQuestionDetail(question)}
                    disabled={!detailEnabled}
                    title={
                      detailEnabled
                        ? `${question.questionNo}번 문제 상세 보기`
                        : '문항 상세 기능 준비 중'
                    }
                    style={{
                      textAlign: 'center',
                      padding: '12px 4px',
                      minWidth: '0',
                      margin: 0,
                      opacity: 1,
                      cursor: detailEnabled ? 'pointer' : 'default',
                      borderColor: display.borderColor,
                      background: 'var(--card, #FFFFFF)',
                    }}
                  >
                    <b>{question.questionNo}</b>

                    <div
                      style={{
                        color: display.color,
                        fontSize: '12px',
                        marginTop: '4px',
                      }}
                    >
                      {display.text}
                    </div>
                    {/* 재풀이 해결 상태 */}
                    {question.isCorrect === false
                      && question.resolved === true && (

                        <div
                          style={{
                            color: 'var(--good)',
                            fontSize: '11px',
                            marginTop: '4px'
                          }}
                        >
                          해결 완료
                        </div>

                      )}
                  </button>
                );
              })}
            </div>

            {/* 오답 문항 학습 단원 */}
            <div className="cm-muted">틀린 단원</div>

            <div style={{ marginTop: '6px' }}>
              {wrongQuestions.length > 0 ? (
                wrongQuestions.map((question) => (
                  <div
                    key={question.questionId}
                    className="cm-flex-between"
                    style={{
                      padding: '7px 0',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}
                  >
                    <span>{question.questionNo}번 문제</span>

                    <span className="cm-badge">
                      {question.unitName || '단원 미분류'}
                    </span>
                  </div>
                ))
              ) : (
                <div
                  className="cm-muted"
                  style={{ padding: '10px 0' }}
                >
                  {gradedCount > 0
                    ? '틀린 문제가 없어요.'
                    : '정상적으로 채점된 문항이 없어요.'}
                </div>
              )}
            </div>
          </div>

          {/* 하단 버튼 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              flexWrap: 'wrap',
              gap: '10px',
              marginTop: '14px',
            }}
          >
            <button
              className="cm-btn cm-btn-outline"
              onClick={handleBack}
            >
              인식 결과 보기
            </button>

            {incorrectCount > 0 && (
              <>
                <button
                  type="button"
                  className="cm-btn cm-btn-outline"
                  disabled={!wrongNoteEnabled}
                  onClick={handleGoWrongNote}
                  title={
                    wrongNoteEnabled
                      ? '자동 저장된 오답노트 확인'
                      : '연결된 오답노트가 없어요.'
                  }
                >
                  오답노트 바로가기
                </button>

                <button
                  type="button"
                  className="cm-btn cm-primary"
                  onClick={handleRetryWrongQuestions}
                  disabled={!canRetry}
                  title={
                    canRetry
                      ? '틀린 문제 다시 풀기'
                      : '재풀이 가능한 문항이 없어요.'
                  }
                >

                  {canRetry
                    ? '틀린 문제 다시 풀기 →'
                    : '재풀이 가능 문항 없음'}

                </button>
              </>
            )}
          </div>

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
        </>
      )}

      {/* 이용 방법 팝업 */}
      {modal === 'GuideModal' && (
        <GuideModal onClose={() => setModal(null)} />
      )}

      {/* 오답노트 재풀이 팝업 */}
      {modal === 'RetryModal'
        && selectedWrongNoteId && (

          <WrongNoteRetryModal

            key={`retry-${selectedWrongNoteId}`}

            wrongNoteId={selectedWrongNoteId}

            onClose={handleCloseRetryModal}

            onUpdated={handleReload}

          />

        )}
    </>
  );
}
