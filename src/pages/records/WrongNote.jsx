
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import Modal from '../../components/common/Modal';
import MathText from '../../components/common/MathText';

import {
  getWrongNotes,
  getWrongNoteDetail,
} from '../../api/wrongNoteApi';

// ========================================
// 1. 공통 화면 설정
// ========================================
const TAB_LIST = [
  { on: false, to: '/records/history', tab: '풀이 내역' },
  { on: true, to: '/records/wrong-notes', tab: '오답노트' },
  { on: false, to: '/records/weakness', tab: '약점 분석' },
  { on: false, to: '/records/grades', tab: '성적 분석' },
];

const SOURCE_LIST = [
  { value: 'ALL', label: '전체' },
  { value: 'NAESIN', label: '내신' },
  { value: 'JEONGSI', label: '수능' },
  { value: 'GENERAL', label: '일반' },
];

const SUBJECT_LIST = [
  { value: 'ALL', label: '전체' },
  { value: 'MATH', label: '수학' },
  { value: 'KOR', label: '국어' },
  { value: 'ENG', label: '영어' },
];

const STATUS_LIST = [
  { value: 'ALL', label: '전체' },
  { value: 'ACTIVE', label: '미해결' },
  { value: 'RESOLVED', label: '해결' },
];

const SUBJECT_NAMES = {
  MATH: '수학',
  KOR: '국어',
  ENG: '영어',
};

const SOURCE_NAMES = {
  NAESIN: '내신',
  JEONGSI: '수능',
  GENERAL: '일반',
};

const REASON_NAMES = {
  ANSWER_MISMATCH: '풀이와 답안 불일치',
  CONCEPT_ERROR: '개념 이해 부족',
  CALCULATION_ERROR: '계산 실수',
  INTERPRETATION_ERROR: '문제 해석 오류',
  FORMULA_ERROR: '공식 적용 오류',
  INSUFFICIENT_EVIDENCE: '원인 판단 보류',
};

const STEPS_LIST = [
  {
    no: '1',
    title: '틀린 문제가 자동으로 모여요',
    desc: '채점에서 틀린 문제가 오답노트에 자동으로 저장돼요.',
  },
  {
    no: '2',
    title: '틀린 문제 확인하기',
    desc: '과목과 단원별로 틀린 문제를 확인할 수 있어요.',
  },
  {
    no: '3',
    title: '다시 풀고 해결하기',
    desc: '오답은 3회 재풀이 후 정답과 해설을 확인할 수 있어요.',
  },
];

// ========================================
// 2. 공통 데이터 변환 함수
// ========================================
function formatDate(value) {
  if (!value) return '-';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

function getChoiceLabel(no) {
  const labels = [
    '①', '②', '③', '④', '⑤',
    '⑥', '⑦', '⑧', '⑨', '⑩',
  ];

  return labels[Number(no) - 1] || `${no}.`;
}

function getErrorMessage(error) {
  const status = error.response?.status;

  if (status === 401) {
    return '로그인이 필요해요. 다시 로그인해 주세요.';
  }

  if (status === 404) {
    return '조회할 수 있는 오답노트가 없어요.';
  }

  return (
    error.response?.data?.message
    || error.message
    || '오답노트를 불러오지 못했어요.'
  );
}

// ========================================
// 3. 이용 방법 팝업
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
          <span
            className="cm-modal-close"
            onClick={onClose}
          >
            ✕
          </span>

          <span className="gd-badge">
            처음 오셨나요? · 페이지 안내
          </span>

          <h2 className="gd-title">
            오답노트, 이렇게 써요
          </h2>

          <p className="gd-sub">
            이 화면에서 할 수 있는 일 3가지예요.
          </p>

          <ol className="gd-steps">
            {STEPS_LIST.map((item) => (
              <li key={item.no}>
                <span className="gd-no">
                  {item.no}
                </span>

                <div>
                  <b>{item.title}</b>

                  <div className="gd-desc">
                    {item.desc}
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <p className="gd-note">
            안내는 페이지 맨 위 [이용 방법]으로
            언제든 다시 볼 수 있어요.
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
// 4. 오답노트 상세 팝업
// ========================================
function WrongNoteDetailModal({
  wrongNoteId,
  onClose,
}) {

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  // ========================================
  // 4-1. 오답 문항 상세 조회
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

  const choices = Array.isArray(detail?.choices)
    ? detail.choices
    : [];

  const retryCount = detail?.retryCount ?? 0;
  const maxRetryCount = detail?.maxRetryCount ?? 3;

  const answerVisible =
    detail?.answerVisible === true;

  // ========================================
  // 4-2. 답안 렌더링
  // ========================================
  const renderAnswer = (answer) => {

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

    if (detail?.questionType === 'MULTIPLE_CHOICE') {

      const selectedChoice = choices.find(
        (choice) =>
          String(choice.no) === String(answer).trim()
      );

      if (selectedChoice) {
        return (
          <>
            {getChoiceLabel(selectedChoice.no)}
            {' '}
            <MathText text={selectedChoice.text} />
          </>
        );
      }
    }

    return <MathText text={String(answer)} />;
  };

  // ========================================
  // 4-3. 상세 팝업 화면
  // ========================================
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div
          className="cm-dialog cm-modal-view-body"
          style={{
            width: '760px',
            maxWidth: 'calc(100vw - 32px)',
            maxHeight: '85vh',
            overflowY: 'auto',
          }}
        >

          <span
            className="cm-modal-close"
            onClick={onClose}
          >
            ✕
          </span>

          {/* 로딩 */}
          {loading && (
            <div
              role="status"
              style={{
                textAlign: 'center',
                padding: '40px 16px',
              }}
            >
              <h3>오답노트를 불러오고 있어요.</h3>
              <progress style={{ width: '70%' }} />
            </div>
          )}

          {/* 오류 */}
          {!loading && error && (
            <div
              role="alert"
              style={{ padding: '24px' }}
            >
              <h3>문항 조회에 실패했어요.</h3>

              <p className="cm-muted">
                {error}
              </p>

              <button
                className="cm-btn cm-primary"
                onClick={() =>
                  setReloadCount((prev) => prev + 1)
                }
              >
                다시 불러오기
              </button>
            </div>
          )}

          {/* 실제 상세 데이터 */}
          {!loading && !error && detail && (
            <>
              <h3>{detail.title}</h3>

              <p className="cm-sub">
                오답노트
                {' · '}
                {SUBJECT_NAMES[detail.subjectCode]
                  || '과목 미분류'}
                {' · '}
                {SOURCE_NAMES[detail.learningType]
                  || '기타'}
              </p>

              {/* 상태 및 재풀이 횟수 */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '16px',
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
                <>
                  <b>공통 지문</b>

                  <div
                    className="cm-card"
                    style={{
                      background: 'var(--info-bg)',
                      border: 'none',
                      marginTop: '6px',
                      whiteSpace: 'pre-wrap',
                    }}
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
                    style={{
                      background: 'var(--info-bg)',
                      border: 'none',
                      marginTop: '6px',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    <MathText text={detail.passage} />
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
                  marginTop: '6px',
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                }}
              >
                <MathText
                  text={
                    detail.questionText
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
                      gap: '8px',
                      margin: '10px 0 16px',
                    }}
                  >
                    {choices.map((choice) => {

                      const isSelected =
                        detail.questionType
                          === 'MULTIPLE_CHOICE'
                        && String(
                          detail.originalAnswer ?? ''
                        ).trim() === String(choice.no);

                      return (
                        <div
                          key={choice.no}
                          className="cm-card"
                          style={{
                            padding: '10px 12px',
                            margin: 0,
                            borderColor: isSelected
                              ? 'var(--bad)'
                              : 'var(--line)',
                          }}
                        >
                          {getChoiceLabel(choice.no)}
                          {' '}

                          <MathText text={choice.text} />

                          {isSelected && (
                            <span
                              style={{
                                color: 'var(--bad)',
                                fontSize: '12px',
                                marginLeft: '8px',
                              }}
                            >
                              최초 선택 답안
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* 최초 학생 답안 */}
              <b>최초 제출 답안</b>

              <div
                className="cm-card"
                style={{ marginTop: '6px' }}
              >
                {renderAnswer(detail.originalAnswer)}
              </div>

              {/* 최초 학생 풀이 과정 */}
              {detail.subjectCode === 'MATH' && (
                <>
                  <b>최초 풀이 과정</b>

                  <div
                    className="cm-card"
                    style={{
                      background: 'var(--info-bg)',
                      border: 'none',
                      marginTop: '6px',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    <MathText
                      text={
                        detail.studentSolution
                        || '작성된 풀이 과정이 없어요.'
                      }
                    />
                  </div>
                </>
              )}

              {/* 재풀이 및 정답 공개 제한 */}
              <div
                className="cm-card"
                style={{ marginTop: '16px' }}
              >
                <div className="cm-flex-between">
                  <b>정답 및 해설 공개 상태</b>

                  <span className="cm-badge">
                    {retryCount} / {maxRetryCount}회
                  </span>
                </div>

                <progress
                  value={
                    Math.min(retryCount, maxRetryCount)
                  }
                  max={Math.max(1, maxRetryCount)}
                  style={{
                    width: '100%',
                    marginTop: '12px',
                  }}
                />

                {!answerVisible && (
                  <p className="cm-muted">
                    정답과 해설은 {maxRetryCount}회
                    재풀이 후 확인할 수 있어요.
                  </p>
                )}

                {answerVisible && (
                  <div style={{ marginTop: '12px' }}>

                    <b>정답</b>

                    <div
                      className="cm-card"
                      style={{ marginTop: '6px' }}
                    >
                      {renderAnswer(detail.correctAnswer)}
                    </div>

                    <b>해설</b>

                    <div
                      className="cm-card"
                      style={{
                        marginTop: '6px',
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      <MathText
                        text={
                          detail.explanation
                          || '등록된 해설이 없어요.'
                        }
                      />
                    </div>

                    {detail.reasonType && (
                      <>
                        <b>오답 원인</b>

                        <p>
                          {REASON_NAMES[detail.reasonType]
                            || detail.reasonType}
                        </p>
                      </>
                    )}

                    {detail.errorAnalysis && (
                      <>
                        <b>오답 상세 분석</b>

                        <div
                          className="cm-card"
                          style={{
                            marginTop: '6px',
                            whiteSpace: 'pre-wrap',
                          }}
                        >
                          <MathText
                            text={detail.errorAnalysis}
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* 재풀이 기능 준비 중 */}
              {!detail.resolved && (
                <div
                  className="cm-muted"
                  style={{ fontSize: '13px' }}
                >
                  답안을 제출하고 다시 채점하는 기능은
                  준비 중이에요.
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '8px',
                  marginTop: '16px',
                }}
              >
                <button
                  className="cm-btn cm-btn-outline"
                  onClick={onClose}
                >
                  닫기
                </button>

                {!detail.resolved && (
                  <button
                    className="cm-btn cm-primary"
                    disabled
                    title="재풀이 기능 준비 중"
                  >
                    제출하고 채점하기
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}

// ========================================
// 5. 오답노트 메인 페이지
// ========================================
export default function WrongNote() {

  const navigate = useNavigate();

  // ========================================
  // 5-1. 상태 관리
  // ========================================
  const [modal, setModal] = useState(null);

  const [selectedWrongNoteId, setSelectedWrongNoteId] =
    useState(null);

  const [keyword, setKeyword] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  const [learningType, setLearningType] =
    useState('ALL');

  const [subjectCode, setSubjectCode] =
    useState('ALL');

  const [status, setStatus] =
    useState('ALL');

  const [wrongNotes, setWrongNotes] = useState([]);

  const [summary, setSummary] = useState({
    totalCount: 0,
    unresolvedCount: 0,
    resolvedCount: 0,
    filteredCount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  // ========================================
  // 5-2. 검색어 입력 지연 처리
  // ========================================
  useEffect(() => {

    const timer = setTimeout(() => {
      setSearchKeyword(keyword.trim());
    }, 350);

    return () => clearTimeout(timer);

  }, [keyword]);

  // ========================================
  // 5-3. 오답노트 목록 조회
  // ========================================
  useEffect(() => {

    const controller = new AbortController();
    let cancelled = false;

    setLoading(true);
    setError('');

    const fetchWrongNotes = async () => {

      try {

        const filters = {};

        if (searchKeyword) {
          filters.keyword = searchKeyword;
        }

        if (learningType !== 'ALL') {
          filters.learningType = learningType;
        }

        if (subjectCode !== 'ALL') {
          filters.subjectCode = subjectCode;
        }

        if (status !== 'ALL') {
          filters.status = status;
        }

        const result = await getWrongNotes(
          filters,
          controller.signal
        );

        if (cancelled) return;

        if (
          result?.success !== true
          || !Array.isArray(result.wrongNotes)
        ) {
          throw new Error(
            '오답노트 목록 데이터가 올바르지 않아요.'
          );
        }

        setWrongNotes(result.wrongNotes);

        setSummary({
          totalCount: result.totalCount ?? 0,
          unresolvedCount: result.unresolvedCount ?? 0,
          resolvedCount: result.resolvedCount ?? 0,
          filteredCount: result.filteredCount ?? 0,
        });

      } catch (err) {

        if (
          cancelled
          || controller.signal.aborted
        ) {
          return;
        }

        setWrongNotes([]);
        setError(getErrorMessage(err));

      } finally {

        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchWrongNotes();

    return () => {
      cancelled = true;
      controller.abort();
    };

  }, [
    searchKeyword,
    learningType,
    subjectCode,
    status,
    reloadCount,
  ]);

  // ========================================
  // 5-4. 문항 상세 팝업 열기
  // ========================================
  const handleOpenDetail = (wrongNoteId) => {

    if (!wrongNoteId) return;

    setSelectedWrongNoteId(wrongNoteId);
    setModal('DetailModal');
  };

  // ========================================
  // 5-5. 팝업 닫기
  // ========================================
  const handleCloseModal = () => {

    setModal(null);
    setSelectedWrongNoteId(null);
  };

  // ========================================
  // 5-6. 필터 초기화
  // ========================================
  const handleResetFilters = () => {

    setKeyword('');
    setSearchKeyword('');
    setLearningType('ALL');
    setSubjectCode('ALL');
    setStatus('ALL');
  };

  // ========================================
  // 5-7. 메인 화면
  // ========================================
  return (
    <>
      {/* 페이지 헤더 */}
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-top">
            <span className="cm-badge ph-chip">
              학습 기록
            </span>
          </div>

          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg
                  aria-hidden="true"
                  fill="none"
                  height="22"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                  width="22"
                >
                  <rect
                    className="cm-i-fill"
                    height="5"
                    rx="1"
                    width="14"
                    x="5"
                    y="4"
                  />

                  <rect
                    height="17"
                    rx="2"
                    width="14"
                    x="5"
                    y="4"
                  />

                  <path d="M9 2.5h6v3H9zM8.5 12.5h7M8.5 16h4.5" />
                </svg>
              </span>

              오답노트
            </h1>

            <button
              className="cm-helpbtn"
              onClick={() => setModal('GuideModal')}
            >
              <span className="cm-qicon">?</span>
              이용 방법
            </button>
          </div>

          <p>
            {error
              ? '오답노트 조회 오류'
              : loading
                ? '오답노트를 불러오는 중이에요.'
                : `미해결 ${summary.unresolvedCount} · 해결 ${summary.resolvedCount}`}
          </p>
        </div>
      </div>

      <div className="cm-card rec-wrap">

        {/* 학습 기록 메뉴 */}
        <div className="cm-tabbar">
          {TAB_LIST.map((item) => (
            <div
              key={item.to}
              className={
                `cm-tab${item.on ? ' cm-on' : ''}`
              }
              onClick={() => navigate(item.to)}
            >
              {item.tab}
            </div>
          ))}
        </div>

        {/* 검색 및 필터 */}
        <div className="cm-f-panel">
          <div className="cm-f-top">

            <div className="cm-search-box">
              <span className="cm-ic">
                <svg
                  aria-hidden="true"
                  fill="none"
                  height="16"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  width="16"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>

              <input
                className="cm-input"
                placeholder="문제 제목, 단원으로 검색"
                style={{ paddingLeft: '36px' }}
                value={keyword}
                maxLength={200}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
          </div>

          <div
            className="cm-f-row"
            style={{
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >

            {/* 출처 */}
            <span className="cm-f-k">출처</span>

            <div className="cm-f-chips">
              {SOURCE_LIST.map((item) => (
                <button
                  type="button"
                  key={item.value}
                  className={
                    `cm-chip${
                      learningType === item.value
                        ? ' cm-on'
                        : ''
                    }`
                  }
                  onClick={() =>
                    setLearningType(item.value)
                  }
                  aria-pressed={
                    learningType === item.value
                  }
                  style={{ cursor: 'pointer' }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* 과목 */}
            <span
              className="cm-f-k"
              style={{ marginLeft: '12px' }}
            >
              과목
            </span>

            <select
              className="cm-input"
              value={subjectCode}
              onChange={(e) =>
                setSubjectCode(e.target.value)
              }
            >
              {SUBJECT_LIST.map((item) => (
                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </option>
              ))}
            </select>

            {/* 플랜: 추후 연동 */}
            <span
              className="cm-f-k"
              style={{ marginLeft: '12px' }}
            >
              플랜
            </span>

            <select
              className="cm-input"
              value="ALL"
              disabled
              title="플랜 필터 연동 준비 중"
            >
              <option value="ALL">전체</option>
            </select>

            {/* 상태 */}
            <span
              className="cm-f-k"
              style={{ marginLeft: '12px' }}
            >
              상태
            </span>

            <select
              className="cm-input"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value)
              }
            >
              {STATUS_LIST.map((item) => (
                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </option>
              ))}
            </select>

            <button
              className="cm-btn cm-sm cm-btn-outline"
              onClick={handleResetFilters}
            >
              초기화
            </button>
          </div>
        </div>

        {/* 목록 개수 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '10px',
          }}
        >
          <b style={{ fontSize: '15px' }}>
            오답{' '}

            <span
              className="cm-muted"
              style={{ fontWeight: 400 }}
            >
              {loading || error
                ? '· -'
                : `· ${summary.filteredCount}개`}
            </span>
          </b>
        </div>

        {/* 로딩 화면 */}
        {loading && (
          <div
            className="cm-card"
            role="status"
            style={{
              minHeight: '180px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
            }}
          >
            <b>오답노트를 불러오고 있어요.</b>

            <progress style={{ width: '50%' }} />
          </div>
        )}

        {/* 오류 화면 */}
        {!loading && error && (
          <div
            className="cm-card"
            role="alert"
            style={{
              textAlign: 'center',
              padding: '30px',
            }}
          >
            <h3>
              오답노트를 불러오지 못했어요.
            </h3>

            <p className="cm-muted">
              {error}
            </p>

            <button
              className="cm-btn cm-primary"
              onClick={() =>
                setReloadCount((prev) => prev + 1)
              }
            >
              다시 불러오기
            </button>
          </div>
        )}

        {/* 데이터 없음 */}
        {!loading
          && !error
          && wrongNotes.length === 0 && (
            <div
              className="cm-card"
              style={{
                textAlign: 'center',
                padding: '40px 20px',
              }}
            >
              <h3>
                {summary.totalCount === 0
                  ? '아직 저장된 오답이 없어요.'
                  : '조건에 해당하는 오답이 없어요.'}
              </h3>

              <p className="cm-muted">
                {summary.totalCount === 0
                  ? '문제풀이에서 틀린 문제가 자동으로 저장돼요.'
                  : '검색어 또는 필터를 변경해 보세요.'}
              </p>

              {summary.totalCount > 0 && (
                <button
                  className="cm-btn cm-btn-outline"
                  onClick={handleResetFilters}
                >
                  필터 초기화
                </button>
              )}
            </div>
          )}

        {/* 실제 오답노트 카드 */}
        {!loading
          && !error
          && wrongNotes.length > 0 && (

            <div className="cm-grid3">

              {wrongNotes.map((note) => {

                const retryCount =
                  note.retryCount ?? 0;

                const maxRetryCount =
                  note.maxRetryCount ?? 3;

                const answerVisible =
                  note.answerVisible === true;

                const sourceBadgeClass =
                  note.learningType === 'NAESIN'
                    ? 'cm-badge cm-badge-good'
                    : note.learningType === 'JEONGSI'
                      ? 'cm-badge cm-badge-soft'
                      : 'cm-badge';

                return (
                  <div
                    key={note.wrongNoteId}
                    className="cm-card"
                    style={{ position: 'relative' }}
                  >

                    {/* 출처 및 날짜 */}
                    <div className="cm-flex-between">

                      <span className={sourceBadgeClass}>
                        {SOURCE_NAMES[note.learningType]
                          || '기타'}
                      </span>

                      <span className="cm-muted">
                        {formatDate(note.createdAt)}
                      </span>
                    </div>

                    {/* 제목 */}
                    <div
                      style={{
                        fontWeight: 650,
                        margin: '8px 0 2px',
                        cursor: 'pointer',
                      }}
                      onClick={() =>
                        handleOpenDetail(note.wrongNoteId)
                      }
                    >
                      {note.title || '오답 문항'}
                    </div>

                    {/* 과목 및 단원 */}
                    <div className="cm-muted">
                      {SUBJECT_NAMES[note.subjectCode]
                        || '과목 미분류'}
                      {' › '}
                      {note.unitName || '단원 미분류'}
                    </div>

                    {/* 상태 배지 */}
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '4px',
                        margin: '8px 0',
                      }}
                    >
                      <span
                        className={
                          note.resolved
                            ? 'cm-badge cm-badge-good'
                            : 'cm-badge'
                        }
                      >
                        {note.resolved
                          ? '해결'
                          : '미해결'}
                      </span>

                      {answerVisible
                        && note.reasonType && (
                          <span className="cm-badge">
                            {REASON_NAMES[note.reasonType]
                              || note.reasonType}
                          </span>
                        )}
                    </div>

                    {/* 재풀이 횟수 */}
                    <div
                      className="cm-flex-between"
                      style={{
                        fontSize: '12px',
                        marginTop: '12px',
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
                      value={
                        Math.min(retryCount, maxRetryCount)
                      }
                      max={Math.max(1, maxRetryCount)}
                      style={{
                        width: '100%',
                        margin: '6px 0 12px',
                      }}
                    />

                    {/* 카드 하단 버튼 */}
                    <div
                      style={{
                        display: 'flex',
                        gap: '8px',
                      }}
                    >
                      <button
                        className="cm-btn cm-sm cm-primary"
                        style={{ flex: 1 }}
                        onClick={() =>
                          handleOpenDetail(
                            note.wrongNoteId
                          )
                        }
                      >
                        문제 보기
                      </button>

                      <button
                        className="cm-btn cm-sm cm-btn-outline"
                        style={{ flex: 1 }}
                        disabled={!answerVisible}
                        onClick={() =>
                          handleOpenDetail(
                            note.wrongNoteId
                          )
                        }
                        title={
                          answerVisible
                            ? '정답 및 해설 보기'
                            : '3회 재풀이 후 공개'
                        }
                      >
                        해설 보기
                      </button>
                    </div>

                    {!answerVisible && (
                      <div
                        className="cm-muted"
                        style={{
                          fontSize: '11px',
                          marginTop: '8px',
                        }}
                      >
                        {maxRetryCount}회 재풀이 후
                        정답과 해설이 공개돼요.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
      </div>

      {/* 이용 방법 팝업 */}
      {modal === 'GuideModal' && (
        <GuideModal onClose={handleCloseModal} />
      )}

      {/* 실제 문항 상세 팝업 */}
      {modal === 'DetailModal'
        && selectedWrongNoteId && (
          <WrongNoteDetailModal
            key={selectedWrongNoteId}
            wrongNoteId={selectedWrongNoteId}
            onClose={handleCloseModal}
          />
        )}
    </>
  );
}
