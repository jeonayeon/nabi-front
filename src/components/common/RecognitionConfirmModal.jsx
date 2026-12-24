
import { useState } from 'react';

import Modal from './Modal';


// ========================================
// 1. 인식 결과 최종 확인 팝업
// ========================================

export default function RecognitionConfirmModal({

  questions = [],

  inputType = null,
  requiredCredits, balance, kind,

  onConfirm,

  onClose

}) {

  // 직접 입력 유형 여부
  const isTextInput = inputType === 'TEXT';

  // ========================================
  // 2. 상태 관리
  // ========================================

  // 사용자가 직접 확인한 문항 ID
  const [acknowledgedIds, setAcknowledgedIds] =
    useState([]);


  // 최종 확인 요청 진행 여부
  const [confirming, setConfirming] =
    useState(false);


  // 오류 메시지
  const [error, setError] =
    useState('');


  // ========================================
  // 3. 문항 데이터 분류
  // ========================================

  // GROUP을 제외한 실제 문항
  const actualQuestions = questions.filter(

    question => question.questionType !== 'GROUP'

  );


  // 답안 존재 여부
  const hasAnswer = question =>

    question.studentAnswer != null

    && String(question.studentAnswer).trim() !== '';


  // 확인 필요 문항
  const reviewQuestions = actualQuestions.filter(

    question =>

      question.needsReview === true

      || !hasAnswer(question)

  );


  // 정상 인식 문항 수
  const normalCount =

    actualQuestions.length

    - reviewQuestions.length;


  // 답안 없는 문항 수
  const blankAnswerCount = actualQuestions.filter(

    question => !hasAnswer(question)

  ).length;


  // ========================================
  // 4. 최종 확인 차단 문항 조회
  // ========================================

  const blockedQuestions = questions.filter(

    question => {

      // 재검사 진행 중
      if (question.recognitionRetryInProgress === true) {

        return true;

      }


      // 문제 내용 누락
      if (!question.questionText?.trim()) {

        return true;

      }


      // 공통 지문 인식 오류
      if (question.questionType === 'GROUP') {

        return question.needsReview === true;

      }


      // 인식 불가 또는 불명확한 답안
      return (

        [

          'UNREADABLE',

          'AMBIGUOUS',

          'UNSUPPORTED_MARK'

        ].includes(question.answerStatus)

        && !hasAnswer(question)

      );

    }

  );


  // ========================================
  // 5. 사용자 확인 여부
  // ========================================

  const allAcknowledged = reviewQuestions.every(

    question =>

      acknowledgedIds.includes(

        question.questionId

      )

  );


  // 최종 확인 가능 여부
  const canConfirm =

    actualQuestions.length > 0

    && blockedQuestions.length === 0

    && allAcknowledged

    && !confirming;


  // ========================================
  // 6. 개별 확인 체크 처리
  // ========================================

  const handleAcknowledge = questionId => {

    if (confirming) {

      return;

    }


    setAcknowledgedIds(prev =>

      prev.includes(questionId)

        ? prev.filter(id => id !== questionId)

        : [...prev, questionId]

    );

  };


  // ========================================
  // 7. 확인 필요 사유
  // ========================================

  const getReviewMessage = question => {

    if (!hasAnswer(question)) {

      if (question.answerStatus === 'UNREADABLE') {

        return '학생 답안을 정확하게 읽지 못했어요.';

      }

      if (question.answerStatus === 'AMBIGUOUS') {

        return '선택한 답안이 불명확해요.';

      }

      if (question.answerStatus === 'UNSUPPORTED_MARK') {

        return '답안 표시를 직접 확인해 주세요.';

      }

      return '저장된 답안이 없어요.';

    }


    return (

      question.reviewReason

      || '원본과 인식 내용을 확인해 주세요.'

    );

  };


  // ========================================
  // 8. 최종 확인 요청
  // ========================================

  const handleConfirm = async () => {

    if (!canConfirm) {

      return;

    }


    setConfirming(true);

    setError('');


    try {

      // 실제 문항 ID 전체
      const confirmedQuestionIds =

        actualQuestions.map(

          question => question.questionId

        );


      // 최종 확인 요청
      await onConfirm(

        confirmedQuestionIds,

        acknowledgedIds

      );


    } catch (err) {
        // 민감한 요청 데이터 및 인증 정보 출력 방지
        console.error('인식 결과 최종 확인 실패', {
          status: err.response?.status,
          code: err.code
        });

        setError(
          err.response?.data?.message
          || err.response?.data?.detail
          || err.message
          || '인식 결과를 확인하지 못했어요.'
        );

    } finally {
      setConfirming(false);
    }

  };


  // ========================================
  // 9. 팝업 화면
  // ========================================

  return (

    <Modal>

      <div className="cm-dialog-bg cm-show">

        <div

          className="cm-dialog"

          style={{

            width: '560px',

            maxWidth: '95vw',

            maxHeight: '85vh',

            overflowY: 'auto'

          }}

        >


          {/* 팝업 제목 */}

          <h2 style={{

            marginBottom: '10px',

            textAlign: 'center'

          }}>

            {reviewQuestions.length > 0

              ? '확인이 필요한 문항이 있어요.'

              : '인식 결과를 확인하셨나요?'

            }

          </h2>


          <p

            className="cm-muted"

            style={{ textAlign: 'center' }}

          >

            확인한 문제와 답안을 기준으로

            채점을 진행해요.

          </p>


          {/* 문항 요약 */}

          <div

            className="cm-card"

            style={{

              background: 'var(--info-bg)',

              border: 'none',

              margin: '20px 0',

              padding: '16px',

              display: 'flex',

              flexDirection: 'column',

              gap: '12px'

            }}

          >

            <div className="cm-flex-between">

              <span>전체 문항</span>

              <b>{actualQuestions.length}문제</b>

            </div>


            <div className="cm-flex-between">

              <span>정상 인식</span>

              <b style={{ color: '#287A45' }}>

                {normalCount}문제

              </b>

            </div>


            <div className="cm-flex-between">

              <span>확인 필요</span>

              <b style={{

                color:

                  reviewQuestions.length > 0

                    ? '#D64545'

                    : 'var(--ink)'

              }}>

                {reviewQuestions.length}문제

              </b>

            </div>


            <div className="cm-flex-between">

              <span>답안 없음</span>

              <b>{blankAnswerCount}문제</b>

            </div>

          </div>


          {/* 확인 필요 문항 */}

          {reviewQuestions.length > 0 && (

            <div style={{

              display: 'flex',

              flexDirection: 'column',

              gap: '10px',

              marginBottom: '18px'

            }}>

              <b>문항별 확인</b>


              {reviewQuestions.map(question => (

                <label

                  key={question.questionId}

                  className="cm-card"

                  style={{

                    display: 'flex',

                    alignItems: 'flex-start',

                    gap: '10px',

                    padding: '12px',

                    margin: 0

                  }}

                >

                  <input

                    type="checkbox"

                    disabled={confirming}

                    checked={

                      acknowledgedIds.includes(

                        question.questionId

                      )

                    }

                    onChange={() =>

                      handleAcknowledge(

                        question.questionId

                      )

                    }

                  />


                  <div style={{ flex: 1 }}>

                    <b>

                      문제 {question.questionNo}

                    </b>


                    <div

                      className="cm-muted"

                      style={{

                        fontSize: '13px',

                        marginTop: '5px'

                      }}

                    >

                      {getReviewMessage(question)}

                    </div>


                    <div style={{

                      fontSize: '12px',

                      marginTop: '6px'

                    }}>

                      원본과 인식 결과를 확인했어요.

                    </div>

                  </div>

                </label>

              ))}

            </div>

          )}


          {/* 최종 확인 불가능 안내 */}

          {blockedQuestions.length > 0 && (

            <div

              role="alert"

              style={{

                padding: '12px',

                borderRadius: '8px',

                background: '#FCECEC',

                color: '#D64545',

                fontSize: '13px',

                marginBottom: '16px'

              }}

            >

              최종 확인할 수 없는 문항이 있어요.

              <div style={{ marginTop: '6px' }}>

                대상 문항: {

                  blockedQuestions

                    .map(question => question.questionNo)

                    .join(', ')

                }

              </div>

              이전 화면에서 인식 내용을 확인하거나

              수정해 주세요.

            </div>

          )}


          <section className="grading-confirm-credit" data-problem-flow={kind}>
            <b>채점 크레딧 정보</b>
            <dl className="grading-cost-lines">
              <div><dt>현재 보유 크레딧</dt><dd>{balance == null ? '확인 중' : balance.toLocaleString('ko-KR') + 'C'}</dd></div>
              <div className="grading-deduction"><dt>예상 차감 크레딧</dt><dd>{requiredCredits == null ? '확인 중' : requiredCredits.toLocaleString('ko-KR') + 'C'}</dd></div>
              <div className="grading-after"><dt>예상 잔여 크레딧</dt><dd>{!Number.isFinite(balance) || !Number.isFinite(requiredCredits)
                ? '확인 중' : balance < requiredCredits ? '크레딧 부족' : (balance - requiredCredits).toLocaleString('ko-KR') + 'C'}</dd></div>
            </dl>
          </section>
          <div className="grading-confirm-note"><span aria-hidden="true">ⓘ</span>
            {isTextInput
              ? '최종 확인 이후에는 문제 및 답안을 수정할 수 없어요.'
              : '최종 확인 이후에는 문제 및 답안을 수정하거나 AI 재검사를 요청할 수 없어요.'
            }
          </div>


          {/* 오류 메시지 */}

          {error && (

            <div

              role="alert"

              style={{

                color: '#D64545',

                marginBottom: '14px',

                fontSize: '13px'

              }}

            >

              {error}

            </div>

          )}


          {/* 하단 버튼 */}

          <div style={{

            display: 'flex',

            gap: '10px'

          }}>

            <button

              type="button"

              className="cm-btn cm-btn-outline"

              style={{ flex: 1 }}

              disabled={confirming}

              onClick={onClose}

            >

              돌아가기

            </button>


            <button

              type="button"

              className="cm-btn cm-primary"

              style={{

                flex: 1,

                opacity: canConfirm ? 1 : 0.5

              }}

              disabled={!canConfirm}

              onClick={handleConfirm}

            >

              {confirming

                ? '확인 처리 중...'

                : '확인 및 채점하기'

              }

            </button>

          </div>

        </div>

      </div>

    </Modal>

  );

}
