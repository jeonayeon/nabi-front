import { useState } from 'react';
import Modal from '../../components/common/Modal';
import MathText from '../../components/common/MathText';
import WrongNoteExplanationModal from '../../components/common/WrongNoteExplanationModal';

// ========================================
// 1. 공통 화면 설정
// ========================================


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
export default function QuestionDetail({ gradingResult, questionId, onRetry }) {
  const [modal, setModal] = useState(null);
  const [selectedWrongNoteId, setSelectedWrongNoteId] = useState(null);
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

  const isMultipleChoice =
    selectedQuestion?.questionType === 'MULTIPLE_CHOICE';

  // 정답 및 해설 즉시 공개
  const answerVisible =
    selectedQuestion?.answerVisible === true;

  // 해설 조회 가능 여부
  const explanationEnabled = answerVisible;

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
    && !resolved;

  // ========================================
  // 5-4. 채점 결과 목록으로 이동
  // ========================================
  // 재풀이 팝업 열기
  const handleOpenRetry = () => {

    if (!canRetry || !wrongNoteId) return;

    onRetry(wrongNoteId);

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
      {selectedQuestion ? (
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

          <hr className="cm-sep" />

          <div style={{ width: '100%', minWidth: 0 }}>

            {/* 문제 및 학생 답안 */}
            <div style={{ width: '100%', minWidth: 0 }}>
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
                      flexDirection: 'column',
                      alignItems: 'stretch',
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
                            display: 'block',
                            width: '100%',
                            boxSizing: 'border-box',
                            textAlign: 'left',
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'anywhere',
                            height: 'auto',
                            padding: '12px 14px',
                            borderRadius: '12px',
                            lineHeight: 1.6,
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
                  <b>최초 답안</b>

                  <div
                    className="cm-card"
                    style={{
                      marginTop: '6px',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {renderStudentAnswer()}
                    {retryCount > 0 && <div><b>최근 재풀이 답안 · {retryCount}회</b><br />
                      <MathText text={selectedQuestion.latestRetryAnswer ?? '기록 없음'} /></div>}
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

          </div>

          <hr className="cm-sep" />

        </div>
      ) : <div className="cm-card" role="alert">해당 문항을 찾을 수 없어요.</div>}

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
