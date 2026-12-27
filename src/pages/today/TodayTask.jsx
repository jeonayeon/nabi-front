import ExamScheduleCard from './ExamScheduleCard';
import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import SubjectBadge from '../../components/common/SubjectBadge';

import {
  getTodayDate,
  getTodayTasks,
  getTodayTaskDetail,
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
  KOREAN: '국어',
  ENG: '영어',
  ENGLISH: '영어',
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

const VISIBLE_TASK_COUNT = 6;

function parseSteps(value) {
  try {
    const steps = typeof value === 'string' ? JSON.parse(value) : value;
    if (!Array.isArray(steps)) return [];
    return steps
      .map(step => typeof step === 'string' ? { title: step } : step)
      .filter(step => step?.title || step?.desc);
  } catch {
    return [];
  }
}

function TaskDetail({ id, expanded, detail, onRetry }) {
  const steps = detail?.steps ?? [];
  return (
    <div id={id} className="today-task-detail" aria-hidden={!expanded}>
      <div>
        <div className="today-task-content">
          {!detail ? (
            <span role="status">상세 내용을 불러오는 중이에요.</span>
          ) : detail.error ? (
            <div role="alert">
              상세 내용을 불러오지 못했어요.{' '}
              <button type="button" className="cm-small-link" onClick={onRetry}>
                다시 시도
              </button>
            </div>
          ) : (
            <>
              {detail.reason && <div>{detail.reason}</div>}
              {steps.length > 0 && (
                <ol>
                  {steps.map((step, index) => (
                    <li key={index}>
                      {step.title && <b>{step.title}</b>}
                      {step.desc && <div>{step.desc}</div>}
                    </li>
                  ))}
                </ol>
              )}
              {detail.memo && <div>메모 · {detail.memo}</div>}
              {!detail.reason && !steps.length && !detail.memo && '등록된 상세 내용이 없어요.'}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function TaskList({ children }) {
  const listRef = useRef(null);
  const scrollable = children.length > VISIBLE_TASK_COUNT;

  useLayoutEffect(() => {
    if (!scrollable) return;

    const list = listRef.current;
    // 펼친 상세 영역을 제외한 첫 여섯 행의 실제 높이만 합산해요.
    const rows = Array.from(list.querySelectorAll(
      `.today-task-item:nth-child(-n+${VISIBLE_TASK_COUNT}) .today-task-row`
    ));
    const updateHeight = () => {
      const height = rows.reduce((sum, row) => sum + row.getBoundingClientRect().height, 0);
      list.style.maxHeight = Math.ceil(height) + 'px';
    };

    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    rows.forEach(row => observer.observe(row, { box: 'border-box' }));
    return () => {
      observer.disconnect();
      list.style.removeProperty('max-height');
    };
  }, [children.length, scrollable]);

  return (
    <div ref={listRef} className={scrollable ? 'today-task-scroll' : undefined}>
      {children}
    </div>
  );
}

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

  const [expandedId, setExpandedId] = useState(null);
  const [details, setDetails] = useState({});
  const pendingDetails = useRef(new Map());
  const saveLock = useRef(false);

  const mountedRef = useRef(false);

  const today = getTodayDate();

  const config = PLAN_CONFIG[planTab];

  useEffect(() => {

    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      pendingDetails.current.forEach(controller => controller.abort());
      pendingDetails.current.clear();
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
  // 6. 할 일 상세 조회 및 내신·정시 탭 변경
  // ========================================

  const loadDetail = async (studyId) => {
    const key = `${planTab}-${studyId}`;
    const pending = pendingDetails.current;
    if (pending.has(key) || (details[key] && !details[key].error)) return;

    const controller = new AbortController();
    pending.set(key, controller);
    if (details[key]?.error) setDetails(prev => ({ ...prev, [key]: null }));
    try {
      const data = await getTodayTaskDetail(planTab, studyId, controller.signal);
      if (!controller.signal.aborted) {
        const detail = {
          reason: data.reason,
          memo: data.memo,
          steps: parseSteps(data.steps),
        };
        setDetails(prev => ({ ...prev, [key]: detail }));
      }
    } catch {
      if (!controller.signal.aborted) {
        setDetails(prev => ({ ...prev, [key]: { error: true } }));
      }
    } finally {
      pending.delete(key);
    }
  };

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

    setExpandedId(null);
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

      <div className="today-dashboard-grid today-main-grid">
        <div className="today-plan-tasks">

          {/* 플랜 선택 및 학습 진행 현황 */}
          <div className="cm-flex-between today-task-header">

            {/* 내신·정시 탭 */}
            <div className="cm-pill-toggle today-task-tabs">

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

            <span className="cm-muted today-task-header-info">

              {!loading && !error && (
                <span>
                  {completedCount} / {totalCount} 완료
                  {' · '}
                </span>
              )}

              <button
                type="button"
                className="cm-btn cm-sm cm-btn-outline today-task-link"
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

              <TaskList key={planTab}>
                {studyList.map(item => {

                  const completed = item.checked === true;

                  const expanded = expandedId === item.studyId;
                  const detailKey = `${planTab}-${item.studyId}`;
                  const detailId = `today-detail-${detailKey}`;
                  const saving = savingId === item.studyId;

                  // 레벨테스트 기반 학습 여부
                  const isLevelTest =
                      item.category === 'SUGGEST' &&
                      item.originType === 'LEVEL_TEST';

                  const toggleDetail = () => {
                    setExpandedId(expanded ? null : item.studyId);
                    if (!expanded) loadDetail(item.studyId);
                  };

                  return (

                    <div
                      key={item.studyId}
                      className={
                        completed
                          ? 'today-task-item is-completed'
                          : 'today-task-item'
                      }
                    >

                      <div className="today-task-row" onClick={event => {
                        if (!event.target.closest('button, input, a, label')) toggleDetail();
                      }}>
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

                          <SubjectBadge subject={item.subject} />

                          {/* 레벨테스트 출처 배지 */}
                          {isLevelTest && (
                              <span
                                  className="cm-badge"
                                  style={LEVEL_TEST_TAG_STYLE}
                              >
                                  레벨테스트
                              </span>
                          )}

                          <button
                            type="button"
                            className="today-task-title"
                            aria-expanded={expanded}
                            aria-controls={detailId}
                            onClick={toggleDetail}
                          >
                            {item.title}
                          </button>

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

                          <button type="button" className="cm-btn cm-sm cm-btn-outline"
                            aria-label={`${item.title} 상세보기`}
                            onClick={() => navigate(`/${planTab}Planer/study/detail/${item.studyId}`)}>
                            상세보기
                          </button>

                        </div>

                      </div>
                      <TaskDetail
                        id={detailId}
                        expanded={expanded}
                        detail={details[detailKey]}
                        onRetry={() => loadDetail(item.studyId)}
                      />
                    </div>

                  );

                })}
              </TaskList>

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
        <ExamScheduleCard planTab={planTab} />
      </div>
    </div>

  );

}