import { Fragment, useState, useEffect, useRef } from 'react';

import Modal from './Modal';
import MathText from './MathText';

import {
  getWrongNoteDetail,
  retryWrongNote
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
    GENERAL: '일반',
    LEVEL_TEST: '레벨테스트'
};

const MAX_ANSWER_LENGTH = 5000;
const MAX_SOLUTION_LENGTH = 10000;

const CONTENT_STYLE = {
  background: 'var(--info-bg)',
  border: 'none',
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

  if (status === 409) {
    return '재풀이 상태가 변경되었어요. 최신 정보를 확인해 주세요.';
  }

  if (status === 504) {
    return 'AI 채점 서버의 응답 시간이 초과되었어요.';
  }

  if (
    error.code === 'ECONNABORTED'
    || error.code === 'ETIMEDOUT'
  ) {
    return '응답 시간이 초과되었어요. 최신 재풀이 상태를 확인해 주세요.';
  }

  return (
    error.response?.data?.message
    || '요청을 처리하지 못했어요.'
  );
}

// ========================================
// 3. 오답노트 재풀이 팝업
// ========================================

export default function WrongNoteRetryModal({
  kind, retryList, onSelect, page = false, onSubmitted, onFinish, finishing,

  wrongNoteId,

  onClose,

  onUpdated

}) {

  // ========================================
  // 3-1. 상태 관리
  // ========================================

  const [detail, setDetail] = useState(null);

  const [loading, setLoading] = useState(true);

  const [loadError, setLoadError] = useState('');

  const [submitError, setSubmitError] = useState('');

  const [reloadCount, setReloadCount] = useState(0);

  const [studentAnswer, setStudentAnswer] = useState('');

  const initializedWrongNoteRef = useRef(null);

  const [studentSolution, setStudentSolution] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const [retryResult, setRetryResult] = useState(null);

  const [showOriginal, setShowOriginal] = useState(true);

  // 최신 재풀이 상태 재조회 필요 여부
  const [needsRefresh, setNeedsRefresh] = useState(false);

  // 중복 제출 요청 방지
  const Wrapper = page ? Fragment : Modal;
  const dirty = useRef(false);
  const leave = action => {
    if (!submitLockRef.current && !finishing && (!page || !dirty.current || window.confirm('작성 중인 답안을 저장하지 않고 이동할까요?'))) action();
  };
  const submitLockRef = useRef(false);

  // ========================================
  // 3-2. 오답 문항 상세 조회
  // ========================================

  useEffect(() => {

    const controller = new AbortController();

    let cancelled = false;

    setLoading(true);
    setLoadError('');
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

        // 최초 제출 답안 기본 선택
        if (
          initializedWrongNoteRef.current !== String(wrongNoteId)
        ) {

          initializedWrongNoteRef.current = String(wrongNoteId);

          const originalAnswer =
            String(result.originalAnswer ?? '').trim();

          const initialChoice =
            result.questionType === 'MULTIPLE_CHOICE'
            && Array.isArray(result.choices)
            && originalAnswer !== ''
              ? result.choices.find(choice =>

                  String(choice.no) === originalAnswer

                  || getChoiceLabel(choice.no) === originalAnswer

                  || `${getChoiceLabel(choice.no)} ${String(choice.text ?? '').trim()}`
                    === originalAnswer

                )
              : null;

          setStudentAnswer(
            initialChoice ? String(initialChoice.no) : ''
          );

        }

        setNeedsRefresh(false);

      } catch (err) {

        if (
          cancelled
          || controller.signal.aborted
        ) {
          return;
        }

        setLoadError(getErrorMessage(err));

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
  // 3-3. 문항 유형 및 재풀이 상태
  // ========================================

  const questionType = detail?.questionType;

  const isMultipleChoice =
    questionType === 'MULTIPLE_CHOICE';

  const isShortAnswer =
    questionType === 'SHORT_ANSWER';

  const isEssay =
    questionType === 'ESSAY';

  const isMath =
    detail?.subjectCode === 'MATH';

  const choices = Array.isArray(detail?.choices)
    ? detail.choices
    : [];

    const originalAnswerText =
  String(detail?.originalAnswer ?? '').trim();

  const originalChoice = isMultipleChoice
    && originalAnswerText !== ''
      ? choices.find(choice =>

          String(choice.no) === originalAnswerText

          || getChoiceLabel(choice.no) === originalAnswerText

          || `${getChoiceLabel(choice.no)} ${String(choice.text ?? '').trim()}`
            === originalAnswerText

        )
      : null;

  const retryCount = detail?.retryCount ?? 0;

  const resolved =
    detail?.resolved === true;

  const canRetry =
    detail?.canRetry === true
    && !resolved;

  const answerLength =
    Array.from(studentAnswer).length;

  const solutionLength =
    Array.from(studentSolution).length;

  const isValidChoice =
    !isMultipleChoice
    || choices.some(
      choice =>
        String(choice.no) === studentAnswer.trim()
    );

  // ========================================
  // 3-4. 제출 가능 여부
  // ========================================

  const canSubmit =

    !loading

    && !submitting

    && !needsRefresh

    && canRetry

    && (
      isMultipleChoice
      || isShortAnswer
      || isEssay
    )

    && studentAnswer.trim() !== ''

    && answerLength <= MAX_ANSWER_LENGTH

    && solutionLength <= MAX_SOLUTION_LENGTH

    && isValidChoice;

  // ========================================
  // 3-5. 답안 표시
  // ========================================

  const renderAnswer = (answer) => {
    // 레벨테스트 모르겠어요 답안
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

    // 레벨테스트 미응답 답안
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
  // 3-6. 최신 재풀이 상태 조회
  // ========================================

  const handleRefresh = () => {

    if (submitLockRef.current) return;

    setSubmitError('');
    setRetryResult(null);
    setNeedsRefresh(true);

    setReloadCount(prev => prev + 1);

    onUpdated?.();

  };

  // ========================================
  // 3-7. 재풀이 답안 제출
  // ========================================

  const handleSubmit = async () => {

    if (
      !canSubmit
      || submitLockRef.current
    ) {
      return;
    }

    submitLockRef.current = true;

    setSubmitting(true);
    setSubmitError('');
    setRetryResult(null);

    try {

      const result = await retryWrongNote(

        wrongNoteId,

        studentAnswer.trim(),

        isMath && isEssay
          ? studentSolution.trim() || null
          : null,

        retryCount

      );

      // 응답 데이터 검증
      if (
        result?.success !== true

        || String(result.wrongNoteId)
          !== String(wrongNoteId)

        || typeof result.isCorrect !== 'boolean'

        || result.retryCount !== retryCount + 1

      ) {

        throw new Error(
          '재풀이 결과를 확인할 수 없어요.'
        );

      }

      // 재풀이 결과 표시
      setRetryResult(result);

      // 재풀이 상태 갱신
      setDetail(prev => ({

        ...prev,

        retryCount: result.retryCount,

        status: result.status,

        resolved: result.resolved,

        canRetry: result.canRetry,

        answerVisible: result.answerVisible

      }));

      // 부모 화면 갱신
      dirty.current = false;
      if (onSubmitted) { onSubmitted(); return; }
      onUpdated?.();

      // 다음 재풀이를 위한 입력 초기화
      setStudentAnswer('');
      setStudentSolution('');

    } catch (err) {

      console.error('오답 문항 재풀이 실패', {
        status: err.response?.status,
        code: err.code
      });

      setSubmitError(getErrorMessage(err));

      // 요청 결과가 불확실하거나
      // 재풀이 횟수가 변경된 경우 재조회 필요
      const status = err.response?.status;

      if (
        !status
        || status === 409
        || status >= 500
      ) {

        setNeedsRefresh(true);

      }

    } finally {

      submitLockRef.current = false;

      setSubmitting(false);

    }

  };

  // ========================================
  // 3-8. 팝업 닫기
  // ========================================

  const handleClose = () => {

    if (submitLockRef.current) {
      return;
    }

    onUpdated?.();

    onClose?.();

  };

  // ========================================
  // 4. 화면 출력
  // ========================================

  return (

    <Wrapper>

      <div data-problem-flow={kind} onChangeCapture={() => { dirty.current = true; }} className={page ? "problem-retry-page" : "cm-dialog-bg cm-show cm-modal-view"}>

        <div
          className={page ? undefined : "cm-dialog cm-modal-view-body"}
          role={page ? "region" : "dialog"}
          aria-modal={page ? undefined : true}
          aria-label="오답 문항 다시 풀기"
          style={page ? undefined : {
            width: retryList ? '1040px' : '760px',
            maxWidth: 'calc(100vw - 32px)',
            maxHeight: '85vh',
            overflowY: 'auto'
          }}
        >

          <button
            type="button"
            hidden={page} className="cm-modal-close"
            disabled={submitting}
            onClick={() => leave(page ? onClose : handleClose)}
            aria-label="팝업 닫기"
          >
            ✕
          </button>

          {/* 문항 조회 중에는 로딩바 없이 안내 */}

          {loading && (
            <div
              role="status"
              className="cm-muted"
              style={{
                padding: '20px 16px',
                textAlign: 'center'
              }}
            >
              오답 문항을 불러오고 있어요.
            </div>
          )}

          {/* 조회 오류 */}

          {!loading && loadError && (

            <div role="alert">

              <h3>문항 조회에 실패했어요.</h3>

              <p className="cm-muted">
                {loadError}
              </p>

              <button
                type="button"
                className="cm-btn cm-primary"
                onClick={handleRefresh}
              >
                다시 불러오기
              </button>

            </div>

          )}

          {/* 실제 재풀이 화면 */}

          {!loading && !loadError && detail && (

            <>

              <div className={retryList ? 'problem-columns' : undefined} data-problem-retry={kind}>
              <div className={page ? "cm-card" : undefined}>
              <div className={page ? 'problem-retry-heading' : undefined}>
                <h3>{detail.title || '문제 다시 풀기'}</h3>
                {!page && <p className="cm-sub">오답노트 · {SUBJECT_NAMES[detail.subjectCode] || '과목 미분류'} · {SOURCE_NAMES[detail.learningType] || '기타'}</p>}
                <div className="cm-flex-between">
                  {!page && <span className={resolved ? 'cm-badge cm-badge-good' : 'cm-badge'}>{resolved ? '해결' : '미해결'}</span>}
                  <b>재풀이 {retryCount}회</b>
                </div>
              </div>

              {/* 공통 지문 */}

              {detail.commonPassage && (

                <>

                  <b>공통 지문</b>

                  <div
                    className="cm-card"
                    style={CONTENT_STYLE}
                  >

                    <MathText
                      text={detail.commonPassage}
                    />

                  </div>

                </>

              )}

              {/* 개별 지문 */}

              {detail.passage && (

                <>

                  <b>지문</b>

                  <div
                    className="cm-card"
                    style={CONTENT_STYLE}
                  >

                    <MathText text={detail.passage} />

                  </div>

                </>

              )}

              {/* 문제 내용 */}

              <b>문제</b>

              <div
                className="cm-card"
                style={CONTENT_STYLE}
              >

                <MathText
                  text={
                    detail.questionText
                    || '문제 내용이 없어요.'
                  }
                />

              </div>

              {/* 최초 제출 답안 확인 */}

              {(!originalChoice || !canRetry) && (

                <>

                  <div
                    className="cm-flex-between"
                    style={{ margin: '16px 0 8px' }}
                  >

                    <b>최초 제출 답안</b>

                    <button
                      type="button"
                      className="cm-btn cm-sm cm-btn-outline"
                      onClick={() =>
                        setShowOriginal(prev => !prev)
                      }
                    >
                      {showOriginal ? '접기' : '보기'}
                    </button>

                  </div>

                  {showOriginal && (

                    <div
                      className="cm-card"
                      style={CONTENT_STYLE}
                    >
                      {renderAnswer(detail.originalAnswer)}
                    </div>

                  )}

                </>

              )}


              {/* 최초 풀이 과정 */}

              {isMath
                && detail.studentSolution
                && (showOriginal || (originalChoice && canRetry))
                && (

                  <>

                    <b>최초 풀이 과정</b>

                    <div
                      className="cm-card"
                      style={CONTENT_STYLE}
                    >

                      <MathText text={detail.studentSolution} />

                    </div>

                  </>

                )}

              {/* 새로운 답안 입력 */}

              {canRetry && (

                <div style={{ marginTop: '20px' }}>

                  <b>새로운 답안</b>

                  {/* 객관식 */}

                  {isMultipleChoice && (

                    <div
                      role="group"
                      aria-label="객관식 보기"
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        marginTop: '10px'
                      }}
                    >

                      {choices.map(choice => {

                        const selected =
                          studentAnswer === String(choice.no);

                        const isOriginal =
                          originalChoice != null
                          && String(originalChoice.no) === String(choice.no);

                        return (

                          <button

                            type="button"

                            key={choice.no}

                            disabled={
                              submitting || needsRefresh
                            }

                            aria-pressed={selected}

                            className="cm-card"

                            onClick={() => {

                              dirty.current = true;
                              setStudentAnswer(
                                String(choice.no)
                              );

                              setSubmitError('');

                            }}

                            style={{
                              margin: 0,
                              padding: '12px',
                              textAlign: 'left',
                              cursor: submitting || needsRefresh
                                ? 'not-allowed'
                                : 'pointer',
                              borderColor: selected
                                ? 'var(--accent, #E58168)'
                                : 'var(--line)',
                              background: selected
                                ? 'var(--accent-soft)'
                                : 'transparent',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '12px',
                              
                            }}

                          >

                            <span style={{ minWidth: 0 }}>

                              {getChoiceLabel(choice.no)}
                              {' '}
                              <MathText text={choice.text} />

                            </span>

                            {isOriginal && (

                              <span style={{
                                flexShrink: 0,
                                padding: '4px 10px',
                                borderRadius: '999px',
                                background: '#FAE5DC',
                                color: '#BF6954',
                                fontSize: '12px',
                                fontWeight: 700,
                                whiteSpace: 'nowrap'
                              }}>
                                최초 답안
                              </span>

                            )}

                          </button>

                        );

                      })}

                    </div>

                  )}

                  {/* 단답형 및 서술형 */}

                  {(isShortAnswer || isEssay) && (

                    <>

                      <textarea

                        className="cm-input"

                        rows={isEssay ? 3 : 2}

                        placeholder="새로운 답안을 입력해 주세요."

                        value={studentAnswer}

                        disabled={
                          submitting || needsRefresh
                        }

                        onChange={e => {

                          setStudentAnswer(e.target.value);

                          setSubmitError('');

                        }}

                        style={{
                          width: '100%',
                          marginTop: '8px',
                          resize: 'vertical'
                        }}

                      />

                      <div
                        className="cm-muted"
                        style={{
                          textAlign: 'right',
                          fontSize: '12px',
                          color:
                            answerLength > MAX_ANSWER_LENGTH
                              ? '#D64545'
                              : undefined
                        }}
                      >

                        {answerLength.toLocaleString()}

                        {' / '}

                        {MAX_ANSWER_LENGTH.toLocaleString()}자

                      </div>

                    </>

                  )}

                  {/* 수학 서술형 풀이 과정 */}

                  {isMath && isEssay && (

                    <div style={{ marginTop: '16px' }}>

                      <b>풀이 과정</b>

                      <textarea

                        className="cm-input"

                        rows={6}

                        placeholder="문제를 해결한 풀이 과정을 입력해 주세요."

                        value={studentSolution}

                        disabled={
                          submitting || needsRefresh
                        }

                        onChange={e => {

                          setStudentSolution(e.target.value);

                          setSubmitError('');

                        }}

                        style={{
                          width: '100%',
                          marginTop: '8px',
                          resize: 'vertical'
                        }}

                      />

                      <div
                        className="cm-muted"
                        style={{
                          textAlign: 'right',
                          fontSize: '12px',
                          color:
                            solutionLength > MAX_SOLUTION_LENGTH
                              ? '#D64545'
                              : undefined
                        }}
                      >

                        {solutionLength.toLocaleString()}

                        {' / '}

                        {MAX_SOLUTION_LENGTH.toLocaleString()}자

                      </div>

                    </div>

                  )}

                  <p
                    className="cm-muted"
                    style={{
                      fontSize: '13px',
                      marginTop: '12px'
                    }}
                  >

                    채점이 정상적으로 완료되면 
                    {isEssay
                      ? ' 서술형 AI 재채점 시 10C가 차감돼요.'
                      : ' 크레딧 차감 없이 다시 풀 수 있어요.'}

                  </p>

                </div>

              )}

              {/* 재풀이 불가능 안내 */}

              {!canRetry && (

                <div
                  className="cm-card"
                  style={{
                    ...CONTENT_STYLE,
                    marginTop: '16px'
                  }}
                >

                  {resolved
                    ? '이미 해결한 문항이에요.'
                    : '현재 재풀이할 수 없는 문항이에요.'
                  }

                </div>

              )}


              {/* 재풀이 결과 */}

              {retryResult && (

                <div
                  role="status"
                  className="cm-card"
                  style={{
                    marginTop: '16px',
                    background: retryResult.isCorrect
                      ? '#EDF7F0'
                      : 'var(--accent-soft)',
                    border: 'none'
                  }}
                >

                  <b
                    style={{
                      color: retryResult.isCorrect
                        ? '#287A45'
                        : '#D64545'
                    }}
                  >

                    {retryResult.isCorrect
                      ? '정답이에요! 오답을 해결했어요.'
                      : '아직 정답이 아니에요.'}

                  </b>

                  {retryResult.feedback && (

                    <div style={{ marginTop: '8px' }}>

                      <MathText
                        text={retryResult.feedback}
                      />

                    </div>

                  )}

                  <p
                    className="cm-muted"
                    style={{ marginBottom: 0 }}
                  >

                    재풀이 {retryCount}회

                  </p>

                </div>

              )}

              {/* 제출 오류 */}

              {submitError && (

                <div
                  role="alert"
                  style={{
                    marginTop: '12px',
                    color: '#D64545',
                    fontSize: '13px'
                  }}
                >

                  {submitError}

                </div>

              )}

              {/* 최신 상태 재조회 */}

              {needsRefresh && (

                <button

                  type="button"

                  className="cm-btn cm-btn-outline"

                  onClick={handleRefresh}

                  disabled={submitting}

                  style={{ marginTop: '12px' }}

                >

                  최신 재풀이 상태 확인

                </button>

              )}

              </div><aside>
              {retryList && <section className="cm-card problem-retry-list">
                <h3>재풀이 문항</h3>
                <div className="problem-status-grid">{retryList.map(q =>
                  <button type="button" className="cm-card" key={q.wrongNoteId} disabled={submitting}
                    aria-pressed={q.wrongNoteId === wrongNoteId} onClick={() => leave(() => onSelect(q.wrongNoteId))}>
                    <b>{q.questionNo}</b><small>× 미해결</small>
                  </button>)}</div>
              </section>}
              <div className={page ? 'problem-retry-actions' : undefined}
                style={page ? undefined : { display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
                {page && canRetry && <button type="button" className="cm-btn cm-primary" onClick={handleSubmit}
                  disabled={!canSubmit}>{submitting ? '채점 중...' : '다시 제출하고 채점하기'}</button>}
                <button type="button" className="cm-btn cm-btn-outline" disabled={submitting}
                  onClick={() => leave(page ? onClose : handleClose)}>{page ? '결과로 돌아가기' : '닫기'}</button>
                {page && <button className="cm-btn cm-btn-outline" disabled={finishing || submitting}
                  onClick={() => leave(onFinish)}>오늘 학습 마치기</button>}
                {!page && canRetry && <button type="button" className="cm-btn cm-primary" onClick={handleSubmit}
                  disabled={!canSubmit}>{submitting ? '채점 중...' : '제출하고 채점하기'}</button>}
              </div>
              </aside></div>
            </>

          )}

        </div>

      </div>

    </Wrapper>

  );

}