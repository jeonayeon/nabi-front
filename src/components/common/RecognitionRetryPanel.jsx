
// ========================================
// 개별 문항 AI 재검사 컴포넌트
// ========================================

export default function RecognitionRetryPanel({

  question,

  retrying = false,

  disabled = false,

  error = '',

  onRetry

}) {

  // ========================================
  // 1. 재검사 대상 검증
  // ========================================

  if (
    !question
    || question.questionType === 'GROUP'
    || question.fileId == null
  ) {

    return null;
  }


  // 확인이 필요한 문항만 표시
  if (!question.needsReview && !retrying) {

    return null;
  }


  // ========================================
  // 2. 재검사 횟수 계산
  // ========================================

  const MAX_RETRY_COUNT = 3;

  const retryCount = Math.max(
    0,
    Number(question.recognitionRetryCount) || 0
  );

  const remainingCount = Math.max(
    0,
    MAX_RETRY_COUNT - retryCount
  );


  // ========================================
  // 3. 재검사 가능 여부
  // ========================================

  const canRetry =

    question.needsReview === true

    && remainingCount > 0

    && question.reviewedAt == null

    && !question.recognitionRetryInProgress

    && !retrying

    && !disabled;


  // ========================================
  // 4. 확인 필요 안내
  // ========================================

  const reviewReason =

    question.reviewReason

    || '인식 결과를 확인해 주세요.';


  // ========================================
  // 5. 화면 출력
  // ========================================

  return (

    <div

      className="cm-card"

      style={{

        background: 'var(--accent-soft)',

        border: '1px solid #E5816860',

        marginBottom: '14px',

        padding: '16px'

      }}

    >


      {/* 확인 필요 안내 */}

      <b style={{ color: '#D64545' }}>

        확인이 필요해요.

      </b>


      <div style={{

        marginTop: '8px',

        lineHeight: 1.6,

        whiteSpace: 'pre-wrap'

      }}>

        {reviewReason}

      </div>


      {/* 구분선 */}

      <div style={{

        height: '1px',

        background: 'var(--line)',

        margin: '14px 0'

      }} />


      {/* 재검사 횟수 및 버튼 */}

      <div style={{

        display: 'flex',

        alignItems: 'center',

        justifyContent: 'space-between',

        flexWrap: 'wrap',

        gap: '12px'

      }}>


        {/* 남은 재검사 횟수 */}

        <div>

          <span

            className="cm-muted"

            style={{ fontSize: '12px' }}

          >

            남은 재검사 횟수

          </span>


          <div style={{

            display: 'flex',

            alignItems: 'center',

            gap: '6px',

            marginTop: '8px'

          }}>


            {/* 횟수 표시 막대 */}

            {Array.from({

              length: MAX_RETRY_COUNT

            }).map((_, index) => (

              <div

                key={index}

                style={{

                  width: '24px',

                  height: '7px',

                  borderRadius: '6px',

                  background:

                    index < remainingCount

                      ? '#E58168'

                      : 'var(--line)'

                }}

              />

            ))}


            <b style={{

              fontSize: '14px',

              marginLeft: '4px'

            }}>

              {remainingCount}/{MAX_RETRY_COUNT}회

            </b>

          </div>

        </div>


        {/* AI 재검사 버튼 */}

        <button

          type="button"

          className="cm-btn cm-btn-outline"

          disabled={!canRetry}

          onClick={onRetry}

          style={{

            opacity: canRetry ? 1 : 0.5,

            cursor: canRetry
              ? 'pointer'
              : 'not-allowed'

          }}

        >

          {retrying || question.recognitionRetryInProgress

            ? '재검사 중...'

            : '↻ AI 재검사'

          }

        </button>

      </div>


      {/* 재검사 진행 안내 */}

      {(retrying
        || question.recognitionRetryInProgress) && (

        <div

          role="status"

          aria-live="polite"

          style={{ marginTop: '14px' }}

        >

          <progress style={{ width: '100%' }} />


          <div

            className="cm-muted"

            style={{

              fontSize: '12px',

              marginTop: '6px'

            }}

          >

            AI가 선택한 문항을 다시 확인하고 있어요.

          </div>

        </div>

      )}


      {/* 재검사 횟수 초과 안내 */}

      {remainingCount === 0
        && !retrying
        && !question.recognitionRetryInProgress
        && (

          <div style={{

            marginTop: '12px',

            color: '#D64545',

            fontSize: '13px',

            lineHeight: 1.5

          }}>

            재검사 가능 횟수를 모두 사용했어요.
            인식 결과를 확인해 주세요.

          </div>

        )

      }


      {/* 재검사 오류 안내 */}

      {error && (

        <div

          role="alert"

          style={{

            color: '#D64545',

            fontSize: '13px',

            marginTop: '12px'

          }}

        >

          {error}

        </div>

      )}


      {/* 사용량 안내 */}

      <div

        className="cm-muted"

        style={{

          marginTop: '12px',

          fontSize: '12px'

        }}

      >

        AI 재검사는 일일 문제 사용량에
        포함되지 않아요.

      </div>

    </div>

  );
}
