
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import MathText from '../../components/common/MathText';
import WrongNoteRetryModal from '../../components/common/WrongNoteRetryModal';
import WrongNoteExplanationModal from '../../components/common/WrongNoteExplanationModal';
import ProblemHead, { problemUrl } from './ProblemHead';
import { getGradingResult } from '../../api/gradingApi';

// ========================================
// 1. 공통 화면 설정
// ========================================
const TAB_LIST = [
  { on: false, tab: '① 업로드' },
  { on: false, tab: '② 인식 확인' },
  { on: true, tab: '③ 결과' },
];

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
    desc: '문항별 결과를 확인하고 틀린 문제를 다시 풀어요.',
  },
];

const REASON_NAMES = {
  BLANK: '미응답',
  ANSWER_MISMATCH: '풀이와 답안 불일치',
  CONCEPT_ERROR: '개념 이해 부족',
  CALCULATION_ERROR: '계산 실수',
  INTERPRETATION_ERROR: '문제 해석 오류',
  FORMULA_ERROR: '공식 적용 오류',
  INSUFFICIENT_EVIDENCE: '원인 판단 보류'
};

// ========================================
// 2. 객관식 보기 번호 변환
// ========================================
function getChoiceLabel(no) {
  const labels = [
    '①', '②', '③', '④', '⑤',
    '⑥', '⑦', '⑧', '⑨', '⑩',
  ];

  return labels[Number(no) - 1] || `${no}.`;
}

// ========================================
// 3. 문항별 채점 상태 표시
// ========================================
function getQuestionStatus(question) {
  if (question.status === 'UNGRADABLE') {
    return {
      text: '채점 불가 · 확인이 필요해요',
      shortText: '채점 불가',
      color: '#A87925',
    };
  }

  if (question.status === 'SUCCESS') {
    if (question.isCorrect === true) {
      return {
        text: '✓ 맞혔어요',
        shortText: '정답',
        color: 'var(--good)',
      };
    }

    if (question.isCorrect === false) {

      if (question.resolved === true) {

        return {
          text: '최초 채점 오답 · 재풀이 해결 완료',
          shortText: '오답 · 해결',
          color: 'var(--good)'
        };

      }

      return {
        text: question.canRetry === true
          ? '✗ 틀렸어요 · 재풀이 가능'
          : '✗ 틀렸어요 · 재풀이 불가',
        shortText: '오답',
        color: 'var(--bad)'
      };

    }
  }

  return {
    text: '채점 결과 확인이 필요해요',
    shortText: '확인 필요',
    color: 'var(--muted)',
  };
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
          style={{
            width: '560px',
            maxWidth: 'calc(100vw - 32px)',
          }}
        >
          <span className="cm-modal-close" onClick={onClose}>
            ✕
          </span>

          <span className="gd-badge">
            처음 오셨나요? · 페이지 안내
          </span>

          <h2 className="gd-title">문제풀이, 이렇게 써요</h2>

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
// 5. 문항 상세 페이지
// ========================================
export default function QuestionDetail({ kind = 'naesin' }) {
  const navigate = useNavigate();
  const params = useParams();

  // 기존 attemptId 파라미터 이름도 임시 지원
  const submissionId = params.submissionId ?? params.attemptId;
  const questionId = params.questionId;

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

    const fetchResult = async () => {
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

        if (
          result?.success !== true
          || result.status !== 'SUCCESS'
          || String(result.submissionId) !== String(submissionId)
          || !Array.isArray(result.questions)
          || result.questions.length !== result.questionCount
        ) {
          throw new Error('채점 결과 데이터가 올바르지 않아요.');
        }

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
            || '문항 정보를 불러오지 못했어요.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchResult();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [submissionId, reloadCount]);

  // ========================================
  // 5-3. 현재 문항 조회
  // ========================================
  const questions = gradingResult?.questions ?? [];

  const selectedIndex = questions.findIndex(
    (question) =>
      String(question.questionId) === String(questionId)
  );

  const selectedQuestion =
    selectedIndex >= 0 ? questions[selectedIndex] : null;

  const choices = Array.isArray(selectedQuestion?.choices)
    ? selectedQuestion.choices
    : [];

  const questionStatus = selectedQuestion
    ? getQuestionStatus(selectedQuestion)
    : null;

  const isWrong =
    selectedQuestion?.status === 'SUCCESS'
    && selectedQuestion?.isCorrect === false;

  const isUngradable =
    selectedQuestion?.status === 'UNGRADABLE';

  const retryCount = Number(selectedQuestion?.retryCount ?? 0);
  const maxRetryCount = Number(selectedQuestion?.maxRetryCount ?? 3);

  const isMultipleChoice =
    selectedQuestion?.questionType === 'MULTIPLE_CHOICE';

  // 정답 및 해설 즉시 공개
  const answerVisible =
    selectedQuestion?.answerVisible === true;

  // 해설 조회 가능 여부
  const explanationEnabled = answerVisible;

  // 추후 구현 기능
  const hintEnabled = false;
  const aiQuestionEnabled = false;

  // 오답노트 ID
  const wrongNoteId =
    selectedQuestion?.wrongNoteId ?? null;

  // 오답 해결 여부
  const resolved =
    selectedQuestion?.resolved === true;

  // 재풀이 가능 여부
  const canRetry =
    isWrong
    && wrongNoteId != null
    && selectedQuestion?.canRetry === true
    && !resolved
    && retryCount < maxRetryCount;

  // ========================================
  // 5-4. 채점 결과 목록으로 이동
  // ========================================
  const handleBack = () => {
    if (!submissionId) {
      navigate(problemUrl(kind, 'today'));
      return;
    }

    navigate(
      problemUrl(kind, `/results/${submissionId}`)
    );
  };

  // ========================================
  // 5-5. 문항 이동
  // ========================================
  const handleSelectQuestion = (question) => {
    if (!question?.questionId) return;

    navigate(
      problemUrl(
        kind,
        `/results/${submissionId}/questions/${question.questionId}`
      )
    );
  };

  const handlePrevious = () => {
    if (selectedIndex <= 0) return;

    handleSelectQuestion(questions[selectedIndex - 1]);
  };

  const handleNext = () => {
    if (
      selectedIndex < 0
      || selectedIndex >= questions.length - 1
    ) {
      return;
    }

    handleSelectQuestion(questions[selectedIndex + 1]);
  };

  // ========================================
  // 5-5-1. 재풀이 및 해설 팝업 제어
  // ========================================

  // 재풀이 팝업 열기
  const handleOpenRetry = () => {

    if (!canRetry || !wrongNoteId) return;

    setSelectedWrongNoteId(wrongNoteId);
    setModal('RetryModal');

  };

  // 정답 및 해설 팝업 열기
  const handleOpenExplanation = () => {

    if (!explanationEnabled) return;

    if (wrongNoteId) {

      setSelectedWrongNoteId(wrongNoteId);
      setModal('ExplanationModal');

    } else {

      // 오답노트가 없는 문항은
      // 기존 채점 결과 데이터로 해설 표시
      setModal('GradingExplanationModal');

    }

  };

  // 팝업 닫기
  const handleCloseModal = () => {

    setModal(null);
    setSelectedWrongNoteId(null);

  };

  // 최신 채점 결과 조회
  const handleReload = () => {

    setReloadCount(prev => prev + 1);

  };

  // ========================================
  // 5-6. 학생 답안 출력
  // ========================================
  const renderStudentAnswer = () => {
    const answer = selectedQuestion?.studentAnswer;

    if (answer == null || String(answer).trim() === '') {
      return (
        <span className="cm-muted">답안 없음</span>
      );
    }

    if (isMultipleChoice) {
      const selectedChoice = choices.find(
        (choice) => String(choice.no) === String(answer).trim()
      );

      return (
        <>
          {getChoiceLabel(answer)}
          {' '}
          {selectedChoice && (
            <MathText text={selectedChoice.text} />
          )}
        </>
      );
    }

    return <MathText text={String(answer)} />;
  };

  // ========================================
  // 5-6-1. 정답 출력
  // ========================================

  const renderCorrectAnswer = () => {

    if (!answerVisible) {

      return (
        <span className="cm-muted">
          확인할 수 있는 정답이 없어요.
        </span>
      );

    }

    const answer = selectedQuestion?.correctAnswer;

    if (
      answer == null
      || String(answer).trim() === ''
    ) {

      return (
        <span className="cm-muted">
          등록된 정답이 없어요.
        </span>
      );

    }

    if (isMultipleChoice) {

      const correctChoice = choices.find(
        choice =>
          String(choice.no) === String(answer).trim()
      );

      if (correctChoice) {

        return (
          <>
            {getChoiceLabel(correctChoice.no)}
            {' '}
            <MathText text={correctChoice.text} />
          </>
        );

      }

    }

    return <MathText text={String(answer)} />;

  };

  // ========================================
  // 5-7. 화면 출력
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

      {/* 문항 조회 중 */}
      {loading && (
        <div
          className="cm-card"
          role="status"
          aria-live="polite"
          style={{
            minHeight: '240px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '14px',
          }}
        >
          <h3>문항 정보를 불러오고 있어요.</h3>

          <p className="cm-muted">
            저장된 문제와 답안을 확인하고 있어요.
          </p>

          <progress style={{ width: '60%' }} />
        </div>
      )}

      {/* 조회 오류 */}
      {!loading && error && (
        <div
          className="cm-card"
          role="alert"
          style={{ textAlign: 'center', padding: '30px' }}
        >
          <h3>문항 정보를 불러오지 못했어요.</h3>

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
              채점 결과로 돌아가기
            </button>

            <button
              className="cm-btn cm-primary"
              onClick={() => setReloadCount((prev) => prev + 1)}
            >
              다시 불러오기
            </button>
          </div>
        </div>
      )}

      {/* 잘못된 문항 ID 또는 재풀이 전용 경로 */}
      {!loading && !error && !selectedQuestion && (
        <div
          className="cm-card"
          style={{ textAlign: 'center', padding: '30px' }}
        >
          <h3>
            {questionId
              ? '해당 문항이 존재하지 않아요.'
              : '확인할 문항을 선택해 주세요.'}
          </h3>

          <p className="cm-muted">
            채점 결과 목록에서 확인할 문항을 선택해 주세요.
          </p>

          <button
            className="cm-btn cm-btn-outline"
            onClick={handleBack}
          >
            채점 결과로 돌아가기
          </button>
        </div>
      )}

      {/* 실제 문항 상세 */}
      {!loading && !error && selectedQuestion && (
        <div className="cm-card">

          {/* 문항 제목 */}
          <div
            className="cm-flex-between"
            style={{ flexWrap: 'wrap', gap: '8px' }}
          >
            <b>
              {selectedQuestion.questionNo}번
              {' · '}
              {selectedQuestion.unitName || '단원 미분류'}
            </b>

            <button
              type="button"
              className="cm-small-link"
              style={{ background: 'none', border: 'none' }}
              onClick={handleBack}
            >
              ← 채점 결과
            </button>
          </div>

          {/* 정오답 상태 */}
          <div
            style={{
              color: questionStatus.color,
              marginTop: '8px',
              fontSize: '14px',
            }}
          >
            {questionStatus.text}
          </div>

          {/* 전체 문항 이동 목록 */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(55px, 1fr))',
              gap: '8px',
              maxWidth: '760px',
              marginTop: '16px',
            }}
          >
            {questions.map((question) => {
              const isSelected =
                question.questionId === selectedQuestion.questionId;

              const display = getQuestionStatus(question);

              return (
                <button
                  type="button"
                  key={question.questionId}
                  onClick={() => handleSelectQuestion(question)}
                  aria-pressed={isSelected}
                  title={`${question.questionNo}번 · ${display.shortText}`}
                  style={{
                    minHeight: '50px',
                    borderRadius: '8px',
                    border: isSelected
                      ? '1px solid #E58168'
                      : `1px solid ${display.color}`,
                    background: isSelected
                      ? '#E58168'
                      : 'var(--info-bg)',
                    color: isSelected
                      ? '#FFFFFF'
                      : 'var(--ink)',
                    cursor: 'pointer',
                    fontWeight: 700,
                  }}
                >
                  {question.questionNo}

                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: 400,
                      color: isSelected
                        ? '#FFFFFF'
                        : display.color,
                    }}
                  >
                    {display.shortText}
                  </div>
                </button>
              );
            })}
          </div>

          <hr className="cm-sep" />

          <div className="cm-row" style={{ flexWrap: 'wrap' }}>

            {/* 왼쪽: 문제 및 학생 답안 */}
            <div
              className="cm-col"
              style={{
                flex: '2 1 340px',
                minWidth: 0,
              }}
            >
              {/* 공통 지문 */}
              {selectedQuestion.commonPassage && (
                <>
                  <b>공통 지문</b>

                  <div
                    className="cm-card"
                    style={{
                      background: 'var(--info-bg)',
                      border: 'none',
                      margin: '6px 0 14px',
                      whiteSpace: 'pre-wrap',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    <MathText text={selectedQuestion.commonPassage} />
                  </div>
                </>
              )}

              {/* 개별 지문 */}
              {selectedQuestion.passage && (
                <>
                  <b>지문</b>

                  <div
                    className="cm-card"
                    style={{
                      background: 'var(--info-bg)',
                      border: 'none',
                      margin: '6px 0 14px',
                      whiteSpace: 'pre-wrap',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    <MathText text={selectedQuestion.passage} />
                  </div>
                </>
              )}

              {/* 문제 내용 */}
              <b>문제</b>

              <div
                className="cm-card"
                style={{
                  background: 'var(--info-bg)',
                  border: 'none',
                  margin: '6px 0 14px',
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                }}
              >
                <MathText
                  text={
                    selectedQuestion.questionText
                    || '문제 내용이 존재하지 않아요.'
                  }
                />
              </div>

              {/* 객관식 보기 */}
              {choices.length > 0 && (
                <>
                  <b>보기</b>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px',
                      margin: '12px 0',
                    }}
                  >
                    {choices.map((choice) => {
                      const isSelected =
                        isMultipleChoice
                        && String(selectedQuestion.studentAnswer ?? '').trim()
                          === String(choice.no);

                      return (
                        <div
                          key={choice.no}
                          className={`cm-chip${isSelected ? ' cm-on' : ''}`}
                          style={{
                            cursor: 'default',
                            whiteSpace: 'normal',
                          }}
                        >
                          {getChoiceLabel(choice.no)}
                          {' '}
                          <MathText text={choice.text} />

                          {isSelected && (
                            <span style={{ fontSize: '11px' }}>
                              {' · 내 답'}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* 학생 답안 및 정답 공개 상태 */}
              <div className="cm-row" style={{ flexWrap: 'wrap' }}>
                <div className="cm-col" style={{ minWidth: 0 }}>
                  <b>내 답</b>

                  <div
                    className="cm-card"
                    style={{
                      marginTop: '6px',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {renderStudentAnswer()}
                  </div>
                </div>

                <div className="cm-col" style={{ minWidth: 0 }}>
                  <b>정답</b>

                  <div
                    className="cm-card"
                    style={{
                      marginTop: '6px',
                      whiteSpace: 'pre-wrap',
                      overflowWrap: 'anywhere',
                      background: answerVisible
                        ? '#EDF7F0'
                        : 'var(--info-bg)',
                      color: answerVisible
                        ? 'var(--good)'
                        : 'var(--muted)'
                    }}
                  >

                    {isUngradable
                      ? '채점 결과를 확정하지 못했어요.'
                      : renderCorrectAnswer()}

                  </div>
                </div>
              </div>

              {/* 학생 풀이 과정 */}
              {gradingResult.subjectCode === 'MATH' && (
                <div style={{ marginTop: '14px' }}>
                  <b>학생 풀이 과정</b>

                  <div
                    className="cm-card"
                    style={{
                      marginTop: '6px',
                      background: 'var(--info-bg)',
                      border: 'none',
                      whiteSpace: 'pre-wrap',
                      minHeight: '70px',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    <MathText
                      text={
                        selectedQuestion.studentSolution
                        || '작성된 풀이 과정이 없어요.'
                      }
                    />
                  </div>
                </div>
              )}

              {/* 최초 오답 원인 및 상세 분석 */}
              {isWrong
                && answerVisible
                && (
                  selectedQuestion.reasonType
                  || selectedQuestion.errorAnalysis
                ) && (

                  <div
                    className="cm-card"
                    style={{
                      marginTop: '14px',
                      background: 'var(--info-bg)',
                      border: 'none'
                    }}
                  >

                    {selectedQuestion.reasonType && (

                      <>

                        <b>오답 원인</b>

                        <div style={{ marginTop: '8px' }}>

                          <span className="cm-badge">

                            {REASON_NAMES[selectedQuestion.reasonType]
                              || '기타 원인'}

                          </span>

                        </div>

                      </>

                    )}

                    {selectedQuestion.errorAnalysis && (

                      <div style={{ marginTop: '14px' }}>

                        <b>오답 상세 분석</b>

                        <div
                          style={{
                            marginTop: '8px',
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'anywhere'
                          }}
                        >

                          <MathText
                            text={selectedQuestion.errorAnalysis}
                          />

                        </div>

                      </div>

                    )}

                  </div>

                )}

              {/* 채점 불가 문항 안내 */}
              {isUngradable && (
                <div
                  className="cm-card"
                  style={{
                    marginTop: '14px',
                    background: '#FFF8E8',
                    border: '1px solid #E8D5A5',
                  }}
                >
                  <b style={{ color: '#A87925' }}>
                    채점 결과 확인이 필요해요.
                  </b>

                  <p className="cm-muted">
                    이 문항은 정답률 및 오답 집계에서 제외됐어요.
                  </p>
                </div>
              )}

              {/* 오답 재풀이 상태 */}
              {isWrong && (

                <div
                  className="cm-card"
                  style={{ marginTop: '14px' }}
                >

                  <div className="cm-flex-between">

                    <b>오답 재풀이</b>

                    <span
                      className={
                        resolved
                          ? 'cm-badge cm-badge-good'
                          : 'cm-badge'
                      }
                    >

                      {resolved ? '해결' : '미해결'}

                    </span>

                  </div>

                  <div
                    className="cm-flex-between"
                    style={{
                      marginTop: '12px',
                      fontSize: '13px'
                    }}
                  >

                    <span className="cm-muted">
                      재풀이 횟수
                    </span>

                    <b>
                      {retryCount} / {maxRetryCount}회
                    </b>

                  </div>

                  <progress

                    value={Math.min(retryCount, maxRetryCount)}

                    max={Math.max(1, maxRetryCount)}

                    style={{
                      width: '100%',
                      marginTop: '12px'
                    }}

                  />

                  <p
                    className="cm-muted"
                    style={{ fontSize: '13px' }}
                  >

                    {resolved

                      ? '다시 풀어서 해결한 문항이에요.'

                      : retryCount >= maxRetryCount

                        ? '재풀이 가능 횟수를 모두 사용했어요.'

                        : canRetry

                          ? `정답과 해설은 바로 확인할 수 있어요. 남은 재풀이 횟수는 ${maxRetryCount - retryCount}회예요.`

                          : '현재 재풀이할 수 없는 문항이에요.'

                    }

                  </p>

                  <button

                    type="button"

                    className="cm-btn cm-primary"

                    onClick={handleOpenRetry}

                    disabled={!canRetry}

                    style={{
                      opacity: canRetry ? 1 : 0.5
                    }}

                  >

                    {resolved

                      ? '해결 완료'

                      : retryCount >= maxRetryCount

                        ? '재풀이 완료'

                        : '다시 풀기'

                    }

                  </button>

                </div>

              )}

              {/* 단계별 힌트 */}
              {!isUngradable && (
                <div
                  className="cm-card"
                  style={{ marginTop: '14px' }}
                >
                  <b>필요하면 힌트를 펼쳐보세요</b>

                  <div className="cm-ritem">
                    <span>힌트 1 · 접근 방향</span>

                    <button
                      className="cm-btn cm-sm cm-btn-outline"
                      disabled={!hintEnabled}
                    >
                      힌트 보기
                    </button>
                  </div>

                  <div className="cm-ritem">
                    <span>힌트 2 · 핵심 개념</span>

                    <button
                      className="cm-btn cm-sm cm-btn-outline"
                      disabled={!hintEnabled}
                    >
                      힌트 보기
                    </button>
                  </div>

                  <div
                    className="cm-muted"
                    style={{ fontSize: '12px', marginTop: '8px' }}
                  >
                    단계별 힌트 기능은 준비 중이에요.
                  </div>
                </div>
              )}

              {/* 정답 및 해설 보기 */}
              <div style={{
                textAlign: 'right',
                marginTop: '14px'
              }}>

                <button

                  type="button"

                  className="cm-btn cm-btn-outline"

                  disabled={!explanationEnabled}

                  onClick={handleOpenExplanation}

                >

                  해설·정답 보기

                </button>

              </div>
            </div>

            {/* 오른쪽: AI에게 묻기 */}
            <div
              className="cm-col"
              style={{
                flex: '1 1 220px',
                minWidth: 0,
              }}
            >
              <div className="cm-card">
                <b>AI에게 묻기</b>

                <div
                  className="cm-muted"
                  style={{ marginBottom: '10px' }}
                >
                  이 문제에 대한 학습 도움을 제공해요.
                </div>

                <div
                  className="cm-card"
                  style={{
                    background: 'var(--info-bg)',
                    border: 'none',
                    fontSize: '13px',
                  }}
                >
                  AI 학습 도우미 기능은 준비 중이에요.
                  추후 막힌 부분에 대한 힌트와
                  핵심 개념을 확인할 수 있어요.
                </div>

                <div
                  style={{
                    marginTop: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <button
                    className="cm-badge"
                    disabled={!aiQuestionEnabled}
                    style={{ width: 'fit-content' }}
                  >
                    어디서부터 시작하면 돼요?
                  </button>

                  <button
                    className="cm-badge"
                    disabled={!aiQuestionEnabled}
                    style={{ width: 'fit-content' }}
                  >
                    이 문제 핵심 개념이 뭐예요?
                  </button>
                </div>
              </div>
            </div>
          </div>

          <hr className="cm-sep" />

          {/* 이전·다음 문항 이동 */}
          <div
            className="cm-flex-between"
            style={{
              flexWrap: 'wrap',
              gap: '10px',
              marginTop: '14px',
            }}
          >
            <button
              className="cm-btn cm-btn-outline"
              onClick={handlePrevious}
              disabled={selectedIndex <= 0}
            >
              ← 이전 문항
            </button>

            <span className="cm-muted">
              {selectedIndex + 1} / {questions.length}
            </span>

            <button
              className="cm-btn cm-btn-outline"
              onClick={handleNext}
              disabled={selectedIndex >= questions.length - 1}
            >
              다음 문항 →
            </button>
          </div>
        </div>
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

            onClose={handleCloseModal}

            onUpdated={handleReload}

          />

        )}

        {/* 오답노트 정답 및 해설 팝업 */}
        {modal === 'ExplanationModal'
          && selectedWrongNoteId && (

            <WrongNoteExplanationModal

              key={`explanation-${selectedWrongNoteId}`}

              wrongNoteId={selectedWrongNoteId}

              onClose={handleCloseModal}

            />

          )}

          {/* 오답노트가 없는 문항의 정답 및 해설 */}
          {modal === 'GradingExplanationModal'
            && selectedQuestion
            && answerVisible && (

              <Modal>

                <div className="cm-dialog-bg cm-show cm-modal-view">

                  <div

                    className="cm-dialog cm-modal-view-body"

                    role="dialog"

                    aria-modal="true"

                    aria-label="정답 및 해설"

                    style={{
                      width: '760px',
                      maxWidth: 'calc(100vw - 32px)',
                      maxHeight: '85vh',
                      overflowY: 'auto'
                    }}

                  >

                    <button

                      type="button"

                      className="cm-modal-close"

                      aria-label="팝업 닫기"

                      onClick={handleCloseModal}

                    >
                      ✕
                    </button>

                    <h3>

                      {selectedQuestion.questionNo}번
                      {' · '}
                      {selectedQuestion.unitName || '단원 미분류'}

                    </h3>

                    <p className="cm-sub">
                      정답 및 해설
                    </p>

                    {/* 공통 지문 */}
                    {selectedQuestion.commonPassage && (

                      <>

                        <b>공통 지문</b>

                        <div
                          className="cm-card"
                          style={{
                            background: 'var(--info-bg)',
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'anywhere'
                          }}
                        >

                          <MathText
                            text={selectedQuestion.commonPassage}
                          />

                        </div>

                      </>

                    )}

                    {/* 개별 지문 */}
                    {selectedQuestion.passage && (

                      <>

                        <b>지문</b>

                        <div
                          className="cm-card"
                          style={{
                            background: 'var(--info-bg)',
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'anywhere'
                          }}
                        >

                          <MathText
                            text={selectedQuestion.passage}
                          />

                        </div>

                      </>

                    )}

                    {/* 문제 */}
                    <b>문제</b>

                    <div
                      className="cm-card"
                      style={{
                        background: 'var(--info-bg)',
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'anywhere'
                      }}
                    >

                      <MathText
                        text={selectedQuestion.questionText}
                      />

                    </div>

                    {/* 객관식 보기 */}
                    {choices.length > 0 && (

                      <>

                        <b>보기</b>

                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            margin: '8px 0 16px'
                          }}
                        >

                          {choices.map(choice => (

                            <div
                              key={choice.no}
                              className="cm-card"
                              style={{
                                margin: 0,
                                padding: '12px'
                              }}
                            >

                              {getChoiceLabel(choice.no)}

                              {' '}

                              <MathText text={choice.text} />

                            </div>

                          ))}

                        </div>

                      </>

                    )}

                    {/* 최초 제출 답안 */}
                    <b>최초 제출 답안</b>

                    <div className="cm-card">

                      {renderStudentAnswer()}

                    </div>

                    {/* 정답 */}
                    <b>정답</b>

                    <div
                      className="cm-card"
                      style={{
                        background: '#EDF7F0',
                        color: 'var(--good)',
                        whiteSpace: 'pre-wrap'
                      }}
                    >

                      {renderCorrectAnswer()}

                    </div>

                    {/* 해설 */}
                    <b>해설</b>

                    <div
                      className="cm-card"
                      style={{
                        background: 'var(--info-bg)',
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'anywhere'
                      }}
                    >

                      <MathText
                        text={
                          selectedQuestion.explanation
                          || '등록된 해설이 없어요.'
                        }
                      />

                    </div>

                    {/* 하단 버튼 */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        marginTop: '20px'
                      }}
                    >

                      <button

                        type="button"

                        className="cm-btn cm-btn-outline"

                        onClick={handleCloseModal}

                      >
                        닫기
                      </button>

                    </div>

                  </div>

                </div>

              </Modal>

            )}
    </>
  );
}
