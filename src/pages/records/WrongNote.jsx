  import { useState, useEffect } from 'react';
  import SubjectBadge from '../../components/common/SubjectBadge';
  import {
      useNavigate,
      useLocation
  } from 'react-router-dom';

  import Modal from '../../components/common/Modal';
  import WrongNoteRetryModal from '../../components/common/WrongNoteRetryModal';
  import WrongNoteExplanationModal from '../../components/common/WrongNoteExplanationModal';

  import {
    getWrongNotes,
  } from '../../api/wrongNoteApi';

  // ========================================
  // 1. 공통 화면 설정
  // ========================================
  const TAB_LIST = [
    { on: false, to: '/records/history', tab: '풀이 내역' },
    { on: true, to: '/records/wrong-notes', tab: '오답노트' },
    { on: false, to: '/records/weakness', tab: '약점 분석' },
    { on: false, to: '/level-test', tab: '레벨테스트' },
  ];

  const SOURCE_LIST = [
      { value: 'ALL', label: '전체' },
      { value: 'NAESIN', label: '내신' },
      { value: 'JEONGSI', label: '수능' },
      { value: 'GENERAL', label: '일반' },
      { value: 'LEVEL_TEST', label: '레벨테스트' },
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

  const PAGE_SIZE = 9;

  const SUBJECT_NAMES = {
    MATH: '수학',
    KOR: '국어',
    ENG: '영어',
    KOREAN: '국어',
    ENGLISH: '영어',
  };

  const SOURCE_NAMES = {
      NAESIN: '내신',
      JEONGSI: '수능',
      GENERAL: '일반',
      LEVEL_TEST: '레벨테스트',
  };

  const REASON_NAMES = {
    BLANK: '미응답',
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
      desc: '정답과 해설을 바로 확인할 수 있고, 틀린 문제는 횟수 제한 없이 다시 풀 수 있어요.',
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
  // 5. 오답노트 메인 페이지
  // ========================================
  export default function WrongNote() {

    const navigate = useNavigate();
    const location = useLocation();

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
      useState(() =>
          ['MATH', 'KOR', 'ENG'].includes(
              location.state?.subjectCode
          )
              ? location.state.subjectCode
              : 'ALL'
      );

    const [status, setStatus] =
      useState(() =>
          ['ACTIVE', 'RESOLVED'].includes(
              location.state?.status
          )
              ? location.state.status
              : 'ALL'
      );  

    const [wrongNotes, setWrongNotes] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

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
  // 외부 페이지에서 전달받은 상태 처리
  // 풀이내역 / 약점 분석
  // ========================================
  useEffect(() => {

      const incomingState = location.state;

      if (!incomingState) {
          return;
      }

      const nextState = { ...incomingState };

      let handled = false;


      // ========================================
      // 1. 약점 분석에서 전달된 과목
      // ========================================
      if (
          ['MATH', 'KOR', 'ENG'].includes(
              incomingState.subjectCode
          )
      ) {

          setPage(0);
          setSubjectCode(
              incomingState.subjectCode
          );

          delete nextState.subjectCode;

          handled = true;
      }


      // ========================================
      // 2. 약점 분석에서 전달된 해결 상태
      // ========================================
      if (
          ['ACTIVE', 'RESOLVED'].includes(
              incomingState.status
          )
      ) {

          setPage(0);
          setStatus(
              incomingState.status
          );

          delete nextState.status;

          handled = true;
      }


      // ========================================
      // 3. 풀이내역에서 전달된 오답노트 ID
      // ========================================
      const wrongNoteId =
          Number(incomingState.wrongNoteId);

      if (
          Number.isSafeInteger(wrongNoteId)
          && wrongNoteId > 0
      ) {

          setSelectedWrongNoteId(wrongNoteId);

          setModal('ExplanationModal');

          delete nextState.wrongNoteId;

          handled = true;
      }


      // ========================================
      // 4. 처리한 이동 상태 제거
      // ========================================
      if (handled) {

          navigate(
              {
                  pathname: location.pathname,
                  search: location.search,
                  hash: location.hash
              },
              {
                  replace: true,
                  state:
                      Object.keys(nextState).length > 0
                          ? nextState
                          : null
              }
          );
      }

  }, [
      location.state,
      location.pathname,
      location.search,
      location.hash,
      navigate
  ]);

    // ========================================
    // 5-2. 검색어 입력 지연 처리
    // ========================================
    useEffect(() => {

      const timer = setTimeout(() => {
        const nextKeyword = keyword.trim();
        if (nextKeyword !== searchKeyword) {
          setPage(0);
          setSearchKeyword(nextKeyword);
        }
      }, 350);

      return () => clearTimeout(timer);

    }, [keyword, searchKeyword]);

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

          const filters = { page, size: PAGE_SIZE };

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
            || !Number.isSafeInteger(result.page)
            || !Number.isSafeInteger(result.totalPages)
            || result.page < 0 || result.totalPages < 0
          ) {
            throw new Error(
              '오답노트 목록 데이터가 올바르지 않아요.'
            );
          }

          setWrongNotes(result.wrongNotes);
          setTotalPages(result.totalPages);
          // 마지막 페이지의 오답을 해결·필터링하면 서버가 유효한 페이지로 보정
          if (result.page !== page) setPage(result.page);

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
      page,
    ]);

  // ========================================
  // 5-4. 재풀이 및 해설 팝업 열기
  // ========================================

  // 재풀이 팝업 열기
  const handleOpenRetry = (wrongNoteId) => {

    if (!wrongNoteId) return;

    setSelectedWrongNoteId(wrongNoteId);
    setModal('RetryModal');
  };

  // 정답 및 해설 팝업 열기
  const handleOpenExplanation = (wrongNoteId) => {

    if (!wrongNoteId) return;

    setSelectedWrongNoteId(wrongNoteId);
    setModal('ExplanationModal');
  };

  // ========================================
  // 5-4-1. 재풀이 결과 반영
  // ========================================
  const handleWrongNoteUpdated = () => {

    setReloadCount(prev => prev + 1);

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

      setPage(0);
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
                  ? ''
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
                    onClick={() => {
                      setPage(0);
                      setLearningType(item.value);
                    }}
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
                onChange={(e) => {
                  setPage(0);
                  setSubjectCode(e.target.value);
                }}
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
                onChange={(e) => {
                  setPage(0);
                  setStatus(e.target.value);
                }}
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

                  const answerVisible =
                    note.answerVisible === true;

                  // 재풀이 가능 여부
                  const canRetry =
                    note.canRetry === true
                    && note.resolved !== true;

                  const sourceBadgeClass =
                    note.learningType === 'NAESIN'
                      ? 'cm-badge cm-badge-good'
                      : note.learningType === 'JEONGSI'
                        ? 'cm-badge cm-badge-soft'
                        : 'cm-badge';
                  
                  const isLevelTest = note.learningType === 'LEVEL_TEST';

                  return (
                    <div
                      key={note.wrongNoteId}
                      className="cm-card"
                      style={{ position: 'relative' }}
                    >

                      {/* 출처 및 날짜 */}
                      <div className="cm-flex-between">

                        <span
                          className={sourceBadgeClass}
                          style={isLevelTest ? {
                              backgroundColor: '#F0EAF9',
                              color: '#7555A5',
                              borderColor: '#DDD0EF'
                          } : undefined}
                      >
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
                          handleOpenExplanation(note.wrongNoteId)
                        }
                      >
                        {note.title || '오답 문항'}
                      </div>

                      {/* 과목 및 단원 */}
                      <div className="cm-muted">
                          <SubjectBadge subject={note.subjectCode} />
                          {" · "}
                          {note.unitName || '-'}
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
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'flex-end',
                          gap: '8px',
                          fontSize: '12px',
                          marginTop: '12px',
                        }}
                      >
                        <span className="cm-muted">
                          재풀이 횟수
                        </span>

                        <b
                          style={{
                            background: '#F3F1EC',
                            padding: '3px 10px',
                            borderRadius: '999px',
                            fontSize: '12px',
                          }}
                        >
                          {retryCount}회
                        </b>
                      </div>

                      {/* 카드 하단 버튼 */}
                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          marginTop: '12px',
                        }}
                      >

                        {/* 재풀이 버튼 */}
                        <button
                          type="button"
                          className="cm-btn cm-sm cm-primary"

                          disabled={!canRetry}

                          style={{
                            flex: 1,
                            opacity: canRetry ? 1 : 0.5,
                            cursor: canRetry ? 'pointer' : 'not-allowed',
                          }}

                          onClick={() =>
                            handleOpenRetry(note.wrongNoteId)
                          }

                          title={
                            note.resolved
                              ? '이미 해결된 문항이에요.'
                              : canRetry
                                ? '문제 다시 풀기'
                                : '현재 재풀이할 수 없는 문항이에요.'
                          }
                        >

                          {note.resolved
                            ? '해결 완료'
                            : '다시 풀기'}

                        </button>

                        {/* 정답 및 해설 버튼 */}
                        <button
                          type="button"
                          className="cm-btn cm-sm cm-btn-outline"

                          style={{ flex: 1 }}

                          disabled={!answerVisible}

                          onClick={() =>
                            handleOpenExplanation(note.wrongNoteId)
                          }

                          title={
                            answerVisible
                              ? '정답 및 해설 보기'
                              : '확인할 수 있는 해설이 없어요.'
                          }
                        >
                          해설 보기
                        </button>

                      </div>

                      {/* 재풀이 상태 안내 */}
                      {(note.resolved || !canRetry) && (
                        <div
                          className="cm-muted"
                          style={{
                            fontSize: '11px',
                            marginTop: '8px',
                          }}
                        >

                          {note.resolved
                            ? '다시 풀어서 해결한 문항이에요.'
                            : '현재 재풀이할 수 없는 문항이에요.'}

                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

          {/* 족보 공통 페이징 UI */}
          {/* 페이지 선택 */}
          {!loading && !error && totalPages > 0 && (
            <nav
              aria-label="오답노트 페이지 이동"
              className="cm-pager"
            >

              {/* 첫 페이지 */}
              <button
                type="button"
                aria-label="첫 페이지"
                title="첫 페이지"
                disabled={page === 0}
                onClick={() => setPage(0)}
              >
                «
              </button>

              {/* 이전 페이지 */}
              <button
                type="button"
                aria-label="이전 페이지"
                disabled={page === 0}
                onClick={() => setPage(p => Math.max(0, p - 1))}
              >
                ‹
              </button>

              {/* 페이지 번호 최대 9개 */}
              {Array.from(
                { length: Math.min(9, totalPages) },
                (_, i) =>
                  Math.max(
                    0,
                    Math.min(page - 4, totalPages - 9)
                  ) + i
              ).map(p => (
                <button
                  type="button"
                  key={p}
                  className={p === page ? 'cm-on' : ''}
                  aria-current={p === page ? 'page' : undefined}
                  onClick={() => setPage(p)}
                >
                  {p + 1}
                </button>
              ))}

              {/* 다음 페이지 */}
              <button
                type="button"
                aria-label="다음 페이지"
                disabled={page >= totalPages - 1}
                onClick={() =>
                  setPage(p => Math.min(totalPages - 1, p + 1))
                }
              >
                ›
              </button>

              {/* 마지막 페이지 */}
              <button
                type="button"
                aria-label="마지막 페이지"
                title="마지막 페이지"
                disabled={page >= totalPages - 1}
                onClick={() => setPage(totalPages - 1)}
              >
                »
              </button>

            </nav>
          )}
        </div>

        {/* 이용 방법 팝업 */}
        {modal === 'GuideModal' && (
          <GuideModal onClose={handleCloseModal} />
        )}

        {/* 오답노트 재풀이 팝업 */}
        {modal === 'RetryModal'
          && selectedWrongNoteId && (

            <WrongNoteRetryModal

              key={`retry-${selectedWrongNoteId}`}

              wrongNoteId={selectedWrongNoteId}

              onClose={handleCloseModal}

              onUpdated={handleWrongNoteUpdated}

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
      </>
    );
  }
