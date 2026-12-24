import { useState, useEffect } from 'react';

import Modal from './Modal';
import MathText from './MathText';

import {
  getWrongNoteDetail
} from '../../api/wrongNoteApi';

// ========================================
// 1. 공통 설정
// ========================================

const SUBJECT_NAMES = {
  MATH: '수학',
  KOR: '국어',
  ENG: '영어'
};

const SOURCE_NAMES = {
  NAESIN: '내신',
  JEONGSI: '수능',
  GENERAL: '일반'
};

const REASON_NAMES = {
  BLANK: '미응답',
  ANSWER_MISMATCH: '풀이와 답안 불일치',
  CONCEPT_ERROR: '개념 이해 부족',
  CALCULATION_ERROR: '계산 실수',
  INTERPRETATION_ERROR: '문제 해석 오류',
  FORMULA_ERROR: '공식 적용 오류',
  INSUFFICIENT_EVIDENCE: '원인 판단 보류'
};

const CONTENT_STYLE = {
  background: 'var(--info-bg)',
  border: 'none',
  padding: '10px 14px',
  lineHeight: 1.7,
  marginTop: '6px',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere'
};

// ========================================
// 2. 공통 데이터 변환 함수
// ========================================

function getChoiceLabel(no) {

  const labels = [
    '①', '②', '③', '④', '⑤',
    '⑥', '⑦', '⑧', '⑨', '⑩'
  ];

  return labels[Number(no) - 1] || `${no}.`;
}

function getErrorMessage(error) {

  const status = error.response?.status;

  if (status === 401) {
    return '로그인이 필요해요. 다시 로그인해 주세요.';
  }

  if (status === 404) {
    return '조회할 수 있는 오답 문항이 없어요.';
  }

  return (
    error.response?.data?.message
    || '오답 문항의 해설을 불러오지 못했어요.'
  );
}

// ========================================
// 3. 공통 내용 표시 컴포넌트
// ========================================

function ContentSection({
  title,
  text,
  emptyText = '등록된 내용이 없어요.'
}) {

  return (

    <div style={{ marginTop: '16px' }}>

      <b>{title}</b>

      <div
        className="cm-card"
        style={CONTENT_STYLE}
      >

        <MathText
          text={
            text == null || String(text).trim() === ''
              ? emptyText
              : String(text)
          }
        />

      </div>

    </div>

  );

}

// ========================================
// 4. 오답노트 해설 팝업
// ========================================

export default function WrongNoteExplanationModal({

  wrongNoteId,

  onClose

}) {

  // ========================================
  // 4-1. 상태 관리
  // ========================================

  const [detail, setDetail] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [reloadCount, setReloadCount] = useState(0);

  // ========================================
  // 4-2. 오답 문항 상세 조회
  // ========================================

  useEffect(() => {

    const controller = new AbortController();

    let cancelled = false;

    setLoading(true);
    setError('');
    setDetail(null);

    const fetchDetail = async () => {

      try {

        const result = await getWrongNoteDetail(
          wrongNoteId,
          controller.signal
        );

        if (cancelled) return;

        if (
          result?.success !== true
          || String(result.wrongNoteId)
            !== String(wrongNoteId)
        ) {

          throw new Error(
            '오답노트 상세 정보가 올바르지 않아요.'
          );

        }

        setDetail(result);

      } catch (err) {

        if (
          cancelled
          || controller.signal.aborted
        ) {
          return;
        }

        console.error('오답 문항 해설 조회 실패', {
          status: err.response?.status,
          code: err.code
        });

        setError(getErrorMessage(err));

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    };

    fetchDetail();

    return () => {

      cancelled = true;

      controller.abort();

    };

  }, [wrongNoteId, reloadCount]);

  // ========================================
  // 4-3. 문항 및 답안 정보
  // ========================================

  const choices = Array.isArray(detail?.choices)
    ? detail.choices
    : [];

  const isMultipleChoice =
    detail?.questionType === 'MULTIPLE_CHOICE';

  const isMath =
    detail?.subjectCode === 'MATH';

  const answerVisible =
    detail?.answerVisible === true;

  const retryCount =
    detail?.retryCount ?? 0;

  const maxRetryCount =
    detail?.maxRetryCount ?? 3;

  // ========================================
  // 4-4. 답안 렌더링
  // ========================================

  const renderAnswer = (answer) => {
    // 레벨테스트 모르겠어요 표시
    if (
        detail?.learningType === 'LEVEL_TEST'
        && answer === 'UNKNOWN'
    ) {
        return (
            <span className="cm-muted">
                모르겠어요
            </span>
        );
    }

    // 레벨테스트 미응답 표시
    if (
        detail?.learningType === 'LEVEL_TEST'
        && (answer == null || String(answer).trim() === '')
    ) {
        return (
            <span className="cm-muted">
                미응답
            </span>
        );
    }

    if (
      answer == null
      || String(answer).trim() === ''
    ) {

      return (
        <span className="cm-muted">
          답안 없음
        </span>
      );

    }

    if (isMultipleChoice) {

      const choice = choices.find(
        item =>
          String(item.no) === String(answer).trim()
      );

      if (choice) {

        return (

          <>
            {getChoiceLabel(choice.no)}
            {' '}
            <MathText text={choice.text} />
          </>

        );

      }

    }

    return <MathText text={String(answer)} />;

  };

  // ========================================
  // 5. 화면 출력
  // ========================================

  return (

    <Modal>

      <div className="cm-dialog-bg cm-show cm-modal-view">

        <div

          className="cm-dialog cm-modal-view-body wrong-explanation"

          role="dialog"

          aria-modal="true"

          aria-label="오답 문항 정답 및 해설"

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

            onClick={onClose}

            aria-label="팝업 닫기"

          >
            ✕
          </button>

          {/* 로딩 */}

          {loading && (

            <div

              role="status"

              style={{
                padding: '40px 16px',
                textAlign: 'center'
              }}

            >

              <h3>해설을 불러오고 있어요.</h3>

              <progress style={{ width: '70%' }} />

            </div>

          )}

          {/* 조회 오류 */}

          {!loading && error && (

            <div role="alert">

              <h3>해설 조회에 실패했어요.</h3>

              <p className="cm-muted">
                {error}
              </p>

              <button

                type="button"

                className="cm-btn cm-primary"

                onClick={() =>
                  setReloadCount(prev => prev + 1)
                }

              >
                다시 불러오기
              </button>

            </div>

          )}

          {/* 실제 해설 데이터 */}

          {!loading && !error && detail && (

            <>

              <h3>
                {detail.title || '정답 및 해설'}
              </h3>

              <p className="cm-sub">

                정답 및 해설

                {' · '}

                {SUBJECT_NAMES[detail.subjectCode]
                  || '과목 미분류'}

                {' · '}

                {SOURCE_NAMES[detail.learningType]
                  || '기타'}

              </p>

              {/* 재풀이 상태 */}

              <div

                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginBottom: '16px'
                }}

              >

                <span

                  className={
                    detail.resolved
                      ? 'cm-badge cm-badge-good'
                      : 'cm-badge'
                  }

                >

                  {detail.resolved ? '해결' : '미해결'}

                </span>

                <span className="cm-badge">

                  재풀이 {retryCount} / {maxRetryCount}회

                </span>

              </div>

              {/* 공통 지문 */}

              {detail.commonPassage && (

                <ContentSection

                  title="공통 지문"

                  text={detail.commonPassage}

                />

              )}

              {/* 개별 지문 */}

              {detail.passage && (

                <ContentSection

                  title="지문"

                  text={detail.passage}

                />

              )}

              {/* 문제 */}

              <ContentSection

                title="문제"

                text={detail.questionText}

                emptyText="문제 내용이 없어요."

              />

              {/* 정답 및 해설 */}

              {answerVisible ? (

                <div

                  className="explanation-summary"

                  style={{ marginTop: '20px' }}

                >

                  

                  {/* 정답 */}

                  <b>정답</b>

                  <div

                    className="cm-card"

                    style={{
                      ...CONTENT_STYLE,
                      padding: '10px 14px',
                      background: '#EDF7F0',
                      color: '#287A45'
                    }}

                  >

                    {renderAnswer(detail.correctAnswer)}

                  </div>

                  {/* 해설 */}

                  <ContentSection

                    title="해설"

                    text={detail.explanation}

                    emptyText="등록된 해설이 없어요."

                  />

                  {/* 오답 원인 */}

                  {detail.reasonType && (

                    <div style={{ marginTop: '16px' }}>

                      <b>오답 원인</b>

                      <div style={{ marginTop: '8px' }}>

                        <span className="cm-badge">

                          {REASON_NAMES[detail.reasonType]
                            || '기타 원인'}

                        </span>

                      </div>

                    </div>

                  )}

                  {/* 상세 분석 */}

                  {detail.errorAnalysis && (

                    <ContentSection

                      title="오답 상세 분석"

                      text={detail.errorAnalysis}

                    />

                  )}

                </div>

              ) : (

                <div

                  className="cm-card"

                  style={{
                    ...CONTENT_STYLE,
                    marginTop: '16px'
                  }}

                >

                  현재 확인할 수 있는 정답 및 해설이 없어요.

                </div>

              )}

              <details className="explanation-review">
                <summary>보기와 최초 제출 답안 확인</summary>
              {/* 객관식 보기 */}

              {choices.length > 0 && (

                <div style={{ marginTop: '16px' }}>

                  <b>보기</b>

                  <div

                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      marginTop: '8px'
                    }}

                  >

                    {choices.map(choice => {

                      const isOriginal =
                        isMultipleChoice
                        && String(
                          detail.originalAnswer ?? ''
                        ).trim() === String(choice.no);

                      const isCorrect =
                        answerVisible
                        && isMultipleChoice
                        && String(
                          detail.correctAnswer ?? ''
                        ).trim() === String(choice.no);

                      return (

                        <div

                          key={choice.no}

                          className="cm-card"

                          style={{
                            margin: 0,
                            padding: '12px',
                            borderColor: isCorrect
                              ? '#287A45'
                              : isOriginal
                                ? '#D64545'
                                : 'var(--line)',
                            background: isCorrect
                              ? '#EDF7F0'
                              : 'transparent'
                          }}

                        >

                          {getChoiceLabel(choice.no)}

                          {' '}

                          <MathText text={choice.text} />

                          {isOriginal && (

                            <span

                              style={{
                                color: '#D64545',
                                fontSize: '12px',
                                marginLeft: '8px'
                              }}

                            >
                              최초 선택 답안
                            </span>

                          )}

                          {isCorrect && (

                            <span

                              style={{
                                color: '#287A45',
                                fontSize: '12px',
                                marginLeft: '8px'
                              }}

                            >
                              정답
                            </span>

                          )}

                        </div>

                      );

                    })}

                  </div>

                </div>

              )}

              {/* 최초 제출 답안 */}

              <div

                style={{ marginTop: '16px' }}

              >

                <b>최초 제출 답안</b>

                <div

                  className="cm-card"

                  style={{ marginTop: '6px' }}

                >

                  {renderAnswer(detail.originalAnswer)}

                </div>

              </div>

              {/* 최초 풀이 과정 */}

              {isMath && (

                <ContentSection

                  title="최초 풀이 과정"

                  text={detail.studentSolution}

                  emptyText="작성된 풀이 과정이 없어요."

                />

              )}

              </details>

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

                  onClick={onClose}

                >
                  닫기
                </button>

              </div>

            </>

          )}

        </div>

      </div>

    </Modal>

  );

}