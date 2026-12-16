import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  getTodayDate,
  getTodayTasks,
  updateTodayTaskChecked,
} from '../../api/todayApi';

/**
 * TOD-03 · 내신·정시 플랜 / 오늘 할 일
 * 기존 플래너 API 기반 실제 학습 과제 연동
 */

// ========================================
// 1. 과목 코드 변환
// ========================================

const SUBJECT_LABELS = {
  KOR: '국어',
  ENG: '영어',
  MATH: '수학',
};

// 레벨테스트 학습 제안 배지
const LEVEL_TEST_TAG_STYLE = {
    background: '#EFE8F8',
    color: '#7953A4',
    borderColor: '#D9C8ED',
    whiteSpace: 'nowrap'
};

// ========================================
// 2. 플랜 유형별 화면 설정
// ========================================

const PLAN_CONFIG = {
  naesin: {
    label: '내신',
    plannerPath: '/naesinPlaner/week',
    problemPath: '/problems/naesin/today',
  },
  jeongsi: {
    label: '정시',
    plannerPath: '/jeongsiPlaner/week',
    problemPath: '/problems/jeongsi/today',
  },
};

export default function TodayTask() {

  const navigate = useNavigate();

  // ========================================
  // 3. 상태 관리
  // ========================================

  const [planTab, setPlanTab] = useState('naesin');

  const [studyList, setStudyList] = useState([]);

  const [hasActivePlan, setHasActivePlan] =
    useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [saveError, setSaveError] = useState('');

  const [savingId, setSavingId] = useState(null);

  const [reloadCount, setReloadCount] = useState(0);

  const saveLock = useRef(false);

  const mountedRef = useRef(false);

  const today = getTodayDate();

  const config = PLAN_CONFIG[planTab];

  useEffect(() => {

    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };

  }, []);

  // ========================================
  // 4. 오늘의 학습 과제 조회
  // ========================================

  useEffect(() => {

    const controller = new AbortController();

    let cancelled = false;

    setLoading(true);
    setError('');
    setStudyList([]);
    setHasActivePlan(null);

    const fetchTodayTasks = async () => {

      try {

        const result = await getTodayTasks(
          planTab,
          today,
          controller.signal
        );

        if (cancelled) return;

        setHasActivePlan(result.hasActivePlan);
        setStudyList(result.studyList);

      } catch (err) {

        if (
          cancelled ||
          controller.signal.aborted
        ) {
          return;
        }

        console.error('오늘의 학습 조회 실패', {
          status: err.response?.status,
          code: err.code,
        });

        setError(
          err.response?.status === 401
            ? '로그인이 필요해요.'
            : '오늘의 학습 정보를 불러오지 못했어요.'
        );

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    };

    fetchTodayTasks();

    return () => {

      cancelled = true;
      controller.abort();

    };

  }, [planTab, today, reloadCount]);

  // ========================================
  // 5. 학습 진행률 계산
  // ========================================

  const totalCount = studyList.length;

  const completedCount = studyList.filter(
    item => item.checked === true
  ).length;

  const progress = totalCount > 0
    ? Math.round(completedCount / totalCount * 100)
    : 0;

  const allCompleted =
    totalCount > 0 &&
    completedCount === totalCount;

  // ========================================
  // 6. 내신·정시 탭 변경
  // ========================================

  const handleTabChange = (nextTab) => {

    if (
      saveLock.current ||
      nextTab === planTab
    ) {
      return;
    }

    setLoading(true);
    setError('');
    setSaveError('');
    setStudyList([]);
    setHasActivePlan(null);

    setPlanTab(nextTab);
  };

  // ========================================
  // 7. 학습 완료 및 완료 취소
  // ========================================

  const handleCheckedChange = async (
    studyId,
    checked
  ) => {

    if (saveLock.current || loading || error) {
      return;
    }

    saveLock.current = true;

    setSavingId(studyId);
    setSaveError('');

    try {

      await updateTodayTaskChecked(
        planTab,
        studyId,
        checked
      );

      if (!mountedRef.current) return;

      // 서버 저장 성공 후 화면 상태 변경
      setStudyList(prev =>

        prev.map(item =>

          item.studyId === studyId
            ? { ...item, checked }
            : item

        )

      );

    } catch (err) {

      if (!mountedRef.current) return;

      console.error('학습 완료 상태 저장 실패', {
        status: err.response?.status,
        code: err.code,
      });

      setSaveError(
        '학습 상태를 저장하지 못했어요. 최신 정보를 다시 확인합니다.'
      );

      // 서버 저장 여부가 불확실할 수 있으므로 재조회
      setLoading(true);
      setReloadCount(prev => prev + 1);

    } finally {

      saveLock.current = false;

      if (mountedRef.current) {
        setSavingId(null);
      }

    }

  };

  // ========================================
  // 8. 다시 불러오기
  // ========================================

  const handleReload = () => {

    if (saveLock.current) return;

    setLoading(true);
    setError('');
    setSaveError('');
    setReloadCount(prev => prev + 1);

  };

  // ========================================
  // 9. 플래너 페이지 이동
  // ========================================

  const handleGoPlanner = () => {

    navigate(config.plannerPath);

  };

  // ========================================
  // 10. 학습 시작
  // ========================================

  const handleStartStudy = (item) => {

    // 레벨테스트 기반 학습은 플랜 학습 상세로 이동
    if (
        item.category === 'SUGGEST' &&
        item.originType === 'LEVEL_TEST'
    ) {
        const plannerBase = planTab === 'naesin'
            ? '/naesinPlaner'
            : '/jeongsiPlaner';

        navigate(
            `${plannerBase}/study/detail/${item.studyId}`
        );

        return;
    }

    // 기존 문제풀이 이동 방식 유지
    navigate(config.problemPath, {
        state: {
            studyId: item.studyId,
            subjectCode: item.subject,
            title: item.title,
            planTab,
        },
    });

  };

  // 문제풀이 관련 과제의 시작 버튼 표시
  const isProblemTask = (item) => {

    const category = String(
      item.category || ''
    ).toUpperCase();

    return (
      category.includes('PROBLEM') ||
      category.includes('PRACTICE') ||
      category.includes('문제') ||
      category.includes('기출')
    );

  };

  // ========================================
  // 11. 화면 렌더링
  // ========================================

  return (

    <div
      className="cm-card today-task-card"
      data-plan={planTab}
    >

      {/* 내신·정시 탭 */}

      <div
        className="cm-pill-toggle today-task-tabs"
        style={{ marginBottom: '14px' }}
      >

        <button
          type="button"
          className={
            planTab === 'naesin'
              ? 'today-task-tab is-active'
              : 'today-task-tab'
          }
          disabled={savingId !== null}
          aria-pressed={planTab === 'naesin'}
          onClick={() => handleTabChange('naesin')}
        >
          내신 플랜
        </button>

        <button
          type="button"
          className={
            planTab === 'jeongsi'
              ? 'today-task-tab is-active'
              : 'today-task-tab'
          }
          disabled={savingId !== null}
          aria-pressed={planTab === 'jeongsi'}
          onClick={() => handleTabChange('jeongsi')}
        >
          정시 플랜
        </button>

      </div>

      {/* 학습 제목 및 플래너 이동 */}

      <div className="cm-flex-between today-task-header">

        <b>
          {config.label} 플랜 · 오늘의 할 일
        </b>

        <span className="cm-muted today-task-header-info">

          {!loading && !error && (
            <span>
              {completedCount} / {totalCount} 완료
              {' · '}
            </span>
          )}

          <button
            type="button"
            className="cm-small-link today-task-link"
            onClick={handleGoPlanner}
            disabled={savingId !== null}
          >
            플래너에서 보기 →
          </button>

        </span>

      </div>

      {/* 조회 중 */}

      {loading && (

        <div className="today-task-loading">

          <span className="today-task-spinner" />

          <span>
            오늘의 학습 과제를 불러오는 중이에요.
          </span>

        </div>

      )}

      {/* 조회 오류 */}

      {!loading && error && (

        <div className="today-task-empty" role="alert">

          <b>학습 정보를 불러오지 못했어요.</b>

          <p>{error}</p>

          <button
            type="button"
            className="cm-btn cm-btn-outline"
            onClick={handleReload}
          >
            다시 불러오기
          </button>

        </div>

      )}

      {/* 정상 조회 */}

      {!loading && !error && (

        <>

          {/* 학습 진행률 */}

          <div className="today-task-progress">

            <div
              className="cm-bar-bg"
              role="progressbar"
              aria-label="오늘의 학습 진행률"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >

              <div
                className="cm-bar-fill today-task-fill"
                style={{ width: `${progress}%` }}
              />

            </div>

            <b>{progress}%</b>

          </div>

          {/* 플랜 미등록 상태 */}

          {hasActivePlan === false && (

            <div className="today-task-empty">

              <span className="today-task-empty-icon">

                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect
                    x="3"
                    y="5"
                    width="18"
                    height="16"
                    rx="3"
                  />
                  <path d="M8 3v4M16 3v4M3 10h18" />
                  <path d="M12 13v5M9.5 15.5h5" />
                </svg>

              </span>

              <b>
                아직 진행 중인 {config.label} 플랜이 없어요.
              </b>

              <p>
                나에게 맞는 학습 계획을 만들고
                오늘의 학습을 시작해 보세요.
              </p>

              <button
                type="button"
                className="cm-btn cm-primary"
                onClick={handleGoPlanner}
              >
                {config.label} 플랜 만들기
              </button>

            </div>

          )}

          {/* 플랜은 있지만 오늘 학습 과제 없음 */}

          {hasActivePlan === true &&
            totalCount === 0 && (

            <div className="today-task-empty">

              <span className="today-task-empty-icon">
                ✓
              </span>

              <b>오늘 예정된 학습 과제가 없어요.</b>

              <p>
                플래너에서 다음 학습 일정을 확인해 보세요.
              </p>

              <button
                type="button"
                className="cm-btn cm-btn-outline"
                onClick={handleGoPlanner}
              >
                플래너 확인하기
              </button>

            </div>

          )}

          {/* 학습 과제 목록 */}

          {studyList.map(item => {

            const completed = item.checked === true;

            const saving = savingId === item.studyId;

            // 레벨테스트 기반 학습 여부
            const isLevelTest =
                item.category === 'SUGGEST' &&
                item.originType === 'LEVEL_TEST';

            return (

              <div
                key={item.studyId}
                className={
                  completed
                    ? 'cm-ritem today-task-item is-completed'
                    : 'cm-ritem today-task-item'
                }
              >

                <div className="today-task-main">

                  <input
                    type="checkbox"
                    checked={completed}
                    disabled={savingId !== null}
                    aria-label={`${item.title} 완료`}
                    onChange={event =>
                      handleCheckedChange(
                        item.studyId,
                        event.target.checked
                      )
                    }
                  />

                  <span className="cm-badge">

                      {SUBJECT_LABELS[item.subject]
                          || item.subject
                          || '학습'}

                  </span>

                  {/* 레벨테스트 출처 배지 */}
                  {isLevelTest && (
                      <span
                          className="cm-badge"
                          style={LEVEL_TEST_TAG_STYLE}
                      >
                          레벨테스트
                      </span>
                  )}

                  <span className="today-task-title">

                      {item.title}

                  </span>

                  <span className="today-task-title">

                    {item.title}

                  </span>

                </div>

                <div className="today-task-actions">

                  {saving ? (

                    <span className="cm-muted">
                      저장 중...
                    </span>

                  ) : (

                    <span className="cm-muted">
                      {item.estMinutes}분
                    </span>

                  )}

                  {!completed && (isProblemTask(item) || isLevelTest) && (

                    <button
                      type="button"
                      className="cm-btn cm-sm cm-btn-outline"
                      disabled={savingId !== null}
                      onClick={() =>
                        handleStartStudy(item)
                      }
                    >
                      시작
                    </button>

                  )}

                </div>

              </div>

            );

          })}

          {/* 완료 상태 저장 오류 */}

          {saveError && (

            <div
              className="today-task-save-error"
              role="alert"
            >
              {saveError}
            </div>

          )}

          {/* 모든 학습 완료 */}

          {allCompleted && (

            <div className="today-task-achievement">

              <span className="today-task-achievement-icon">

                <svg
                  width="25"
                  height="25"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 3h8v6a4 4 0 0 1-8 0z" />
                  <path d="M8 5H4v2a4 4 0 0 0 4 4" />
                  <path d="M16 5h4v2a4 4 0 0 1-4 4" />
                  <path d="M12 13v6M8 21h8M10 19h4" />
                </svg>

              </span>

              <div>

                <b>
                  오늘의 학습 목표를 모두 달성했어요!
                </b>

                <p>
                  오늘도 한 걸음 성장했어요. 정말 잘했어요!
                </p>

              </div>

            </div>

          )}

        </>

      )}

    </div>

  );

}