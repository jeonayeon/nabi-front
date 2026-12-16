import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAtomValue } from 'jotai';

import { memberAtom } from '../../atoms';

import PremiumLock from '../../components/common/PremiumLock';

import {
  getTodayDate,
  getPlanTodayLearning,
  updateTodayTaskChecked,
} from '../../api/todayApi';

import './PlanTodayLearning.css';


// ========================================
// 1. 플랜 유형별 설정
// ========================================

const PLAN_CONFIG = {

  naesin: {
    label: '내신',
    title: '학교 시험 문제풀이',
    plannerPath: '/naesinPlaner/week',
    uploadPath: '/problems/naesin/upload',
  },

  jeongsi: {
    label: '정시',
    title: '수능·모의고사 문제풀이',
    plannerPath: '/jeongsiPlaner/week',
    uploadPath: '/problems/jeongsi/upload',
  },

};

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
// 개발 환경 전용 프리미엄 테스트 설정
// 실제 구독 API 연동 이후 제거 예정
// ========================================

const DEV_PREMIUM_TEST =
  import.meta.env.DEV &&
  import.meta.env.VITE_DEV_PREMIUM_TEST === 'true';


// ========================================
// 2. D-Day 계산
// ========================================

function getDday(targetDate, today) {

  if (!targetDate) return null;

  const target = Date.parse(`${targetDate}T00:00:00Z`);
  const current = Date.parse(`${today}T00:00:00Z`);

  if (!Number.isFinite(target) ||
      !Number.isFinite(current)) {
    return null;
  }

  const days = Math.round(
    (target - current) / 86400000
  );

  if (days === 0) return 'D-DAY';

  return days > 0
    ? `D-${days}`
    : `D+${Math.abs(days)}`;
}


// ========================================
// 3. 예상 학습 시간 표시
// ========================================

function formatMinutes(minutes) {

  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (hours === 0) return `${rest}분`;

  if (rest === 0) return `${hours}시간`;

  return `${hours}시간 ${rest}분`;
}


// ========================================
// 4. 지난 학습 날짜 표시
// ========================================

function formatStudyDate(date) {

  if (!date) return '-';

  const value = new Date(`${date}T00:00:00Z`);

  if (Number.isNaN(value.getTime())) return '-';

  return new Intl.DateTimeFormat('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
    timeZone: 'Asia/Seoul',
  }).format(value);
}

// 레벨테스트 기반 학습 여부
function isLevelTestTask(item) {
    return (
        item.category === 'SUGGEST' &&
        item.originType === 'LEVEL_TEST'
    );
}

// ========================================
// 5. 문제풀이 과제 판별
// ========================================

function isProblemTask(item) {

  const category = String(
    item.category || ''
  ).toUpperCase();

  const supportedSubject = [
    'KOR', 'ENG', 'MATH'
  ].includes(item.subject);

  if (!supportedSubject) return false;

  // 기존 문제풀이 분류 기준
  if (category) {

    return (
      category.includes('PROBLEM') ||
      category.includes('PRACTICE') ||
      category.includes('문제') ||
      category.includes('기출')
    );

  }

  // category가 없는 기존 테스트 과제 대응
  return /문제|기출|모의고사|지문 풀이/.test(
    item.title || ''
  );
}


// ========================================
// 6. 개별 학습 과제
// ========================================

function StudyTaskItem({
  item,
  overdue = false,
  savingId,
  onCheck,
  onStart,
}) {

  const completed = item.checked === true;

  const saving = savingId === item.studyId;

  return (

    <div
      className={
        `ptl-task-item${completed ? ' is-completed' : ''}`
      }
    >

      <div className="ptl-task-main">

        <input
          type="checkbox"
          checked={completed}
          disabled={savingId !== null}
          aria-label={`${item.title} 완료`}
          onChange={event =>
            onCheck(
              item.studyId,
              event.target.checked
            )
          }
        />

        <div className="ptl-task-content">

          <div className="ptl-task-meta">

            {overdue && (
              <span className="cm-muted">
                {formatStudyDate(item.studyDate)}
              </span>
            )}

            <span className="cm-badge">
                {SUBJECT_LABELS[item.subject]
                    || item.subject
                    || '학습'}
            </span>

            {/* 레벨테스트 출처 배지 */}
            {isLevelTestTask(item) && (
                <span
                    className="cm-badge"
                    style={LEVEL_TEST_TAG_STYLE}
                >
                    레벨테스트
                </span>
            )}

          </div>

          <span className="ptl-task-title">
            {item.title}
          </span>

        </div>

      </div>


      <div className="ptl-task-actions">

        <span className="cm-muted">

          {saving
            ? '저장 중...'
            : `${item.estMinutes ?? 0}분`}

        </span>

        {completed ? (

            <span className="ptl-done">
                ✓ 완료
            </span>

        ) : (isProblemTask(item) || isLevelTestTask(item)) && (

            <button
                type="button"
                className="cm-btn cm-sm cm-primary"
                disabled={savingId !== null}
                onClick={() => onStart(item)}
            >
                {isLevelTestTask(item)
                    ? '학습하기'
                    : overdue
                        ? '풀기'
                        : '시작'}
            </button>

          )}

      </div>

    </div>

  );
}


// ========================================
// 7. 실제 학습 콘텐츠
// ========================================

function PlanLearningContent({ kind }) {

  const navigate = useNavigate();

  const config = PLAN_CONFIG[kind];

  const today = getTodayDate();

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [saveError, setSaveError] = useState('');

  const [savingId, setSavingId] = useState(null);

  const [reloadCount, setReloadCount] = useState(0);

  const saveLock = useRef(false);

  const mountedRef = useRef(false);


  useEffect(() => {

    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };

  }, []);


  // ========================================
  // 8. 학습 정보 조회
  // ========================================

  useEffect(() => {

    const controller = new AbortController();

    let cancelled = false;

    setLoading(true);
    setError('');

    const fetchData = async () => {

      try {

        const result = await getPlanTodayLearning(
          kind,
          today,
          controller.signal
        );

        if (cancelled) return;

        setData(result);

      } catch (err) {

        if (cancelled ||
            controller.signal.aborted) return;

        setData(null);

        setError(
          err.response?.status === 401
            ? '로그인이 필요해요.'
            : '학습 정보를 불러오지 못했어요.'
        );

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    };

    fetchData();

    return () => {
      cancelled = true;
      controller.abort();
    };

  }, [kind, today, reloadCount]);


  // ========================================
  // 9. 학습 현황 계산
  // ========================================

  const todayTasks = data?.todayTasks ?? [];

  const overdueTasks = data?.overdueTasks ?? [];

  const totalCount = todayTasks.length;

  const completedCount = todayTasks.filter(
    item => item.checked === true
  ).length;

  const totalMinutes = todayTasks.reduce(
    (sum, item) =>
      sum + (Number(item.estMinutes) || 0),
    0
  );

  const progress = totalCount > 0
    ? Math.round(completedCount / totalCount * 100)
    : 0;

  const dDay = getDday(
    data?.endExamDate || data?.planEndDate,
    today
  );


  // ========================================
  // 10. 완료 체크 및 완료 취소
  // ========================================

  const handleCheck = async (studyId, checked) => {

    if (saveLock.current || loading || error) return;

    saveLock.current = true;

    setSavingId(studyId);
    setSaveError('');

    try {

      await updateTodayTaskChecked(
        kind,
        studyId,
        checked
      );

      if (!mountedRef.current) return;

      setData(previous => ({

        ...previous,

        todayTasks: previous.todayTasks.map(item =>

          item.studyId === studyId
            ? { ...item, checked }
            : item

        ),

        overdueTasks: previous.overdueTasks.filter(
          item => item.studyId !== studyId || !checked
        ),

      }));

    } catch {

      if (!mountedRef.current) return;

      setSaveError(
        '저장 상태를 확인하지 못했어요. 최신 정보를 다시 불러옵니다.'
      );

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
  // 11. 문제 업로드 이동
  // ========================================

  const handleStart = (item) => {

    if (saveLock.current) return;

    // 레벨테스트 기반 학습은 플랜 학습 상세로 이동
    if (isLevelTestTask(item)) {

        const plannerBase = kind === 'naesin'
            ? '/naesinPlaner'
            : '/jeongsiPlaner';

        navigate(
            `${plannerBase}/study/detail/${item.studyId}`
        );

        return;
    }

    // 기존 문제 업로드 이동 유지
    navigate(
        `${config.uploadPath}/${item.studyId}`,
        {
            state: {
                studyId: item.studyId,
                subjectCode: item.subject,
                title: item.title,
            },
        }
    );

  };

  const handleGoPlanner = () => {

    if (saveLock.current) return;

    navigate(config.plannerPath);

  };

  const handleReload = () => {

    if (saveLock.current) return;

    setLoading(true);
    setSaveError('');
    setReloadCount(prev => prev + 1);

  };


  // ========================================
  // 12. 화면 렌더링
  // ========================================

  return (

    <div className="ptl-page">

      {/* 페이지 헤더 */}

      <div className="cm-pagehead">

        <div className="ph-main">

          <div className="ph-top">
            <span className="cm-badge ph-chip">
              문제풀이
            </span>
          </div>

          <div className="ph-row">

            <h1 style={{ marginTop: '8px' }}>

              <span className="cm-icon">

                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M15 4l5 5L9 20H4v-5zM13 6l5 5" />
                </svg>

              </span>

              {config.title}

            </h1>

          </div>

          <p>
            {config.label} 플랜 · 플래너에서 가져온
            오늘의 할 일을 확인하고 바로 풀어보세요.
          </p>

        </div>

        <button
          type="button"
          className="cm-btn cm-btn-soft"
          disabled={savingId !== null}
          onClick={handleGoPlanner}
        >
          플래너 보기
        </button>

      </div>


      {/* 로딩 */}

      {loading && (

        <div className="cm-card ptl-empty"
          aria-busy="true">

          <span className="ptl-spinner" />

          <p>학습 정보를 불러오는 중이에요.</p>

        </div>

      )}


      {/* 오류 */}

      {!loading && error && (

        <div className="cm-card ptl-empty" role="alert">

          <b>학습 정보를 확인하지 못했어요.</b>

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


      {/* 플랜 없음 */}

      {!loading && !error && data &&
        !data.hasActivePlan && (

        <div className="cm-card ptl-empty">

          <span className="ptl-empty-icon">＋</span>

          <b>아직 진행 중인 {config.label} 플랜이 없어요.</b>

          <p>
            나에게 맞는 학습 계획을 만들고
            문제풀이를 시작해 보세요.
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


      {/* 정상 조회 */}

      {!loading && !error && data?.hasActivePlan && (

        <>

          {/* 진행 중인 플랜 */}

          <div className="cm-card ptl-card">

            <div className="cm-flex-between">

              <b>진행 중인 플랜</b>

              {dDay && (
                <span className="cm-badge cm-badge-dark">
                  {dDay}
                </span>
              )}

            </div>

            <div className="ptl-plan-name">
              {data.planName}
            </div>


            {/* 학습 요약 */}

            <div className="ptl-summary">

              <div className="ptl-stat">

                <span>전체 학습</span>

                <strong>{totalCount}<small>개</small></strong>

              </div>

              <div className="ptl-stat">

                <span>완료 학습</span>

                <strong>
                  {completedCount}<small>개</small>
                </strong>

              </div>

              <div className="ptl-stat">

                <span>예상 학습 시간</span>

                <strong>{formatMinutes(totalMinutes)}</strong>

              </div>

            </div>


            {/* 진행률 */}

            <div className="cm-flex-between ptl-progress-label">

              <span className="cm-muted">
                오늘의 학습 진행률
              </span>

              <b>{progress}%</b>

            </div>

            <div
              className="cm-bar-bg"
              role="progressbar"
              aria-label="오늘의 학습 진행률"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >

              <div
                className="cm-bar-fill ptl-progress-fill"
                style={{ width: `${progress}%` }}
              />

            </div>

          </div>


          {/* 오늘의 할 일 */}

          <div className="cm-card ptl-card">

            <div className="cm-flex-between">

              <b>오늘의 할 일</b>

              <span className="cm-muted">
                {completedCount}/{totalCount} 완료
              </span>

            </div>

            {todayTasks.length === 0 ? (

              <div className="ptl-empty ptl-empty-small">

                <b>오늘 예정된 학습이 없어요.</b>

                <p>
                  플래너에서 다음 학습 일정을 확인해 보세요.
                </p>

              </div>

            ) : (

              todayTasks.map(item => (

                <StudyTaskItem
                  key={item.studyId}
                  item={item}
                  savingId={savingId}
                  onCheck={handleCheck}
                  onStart={handleStart}
                />

              ))

            )}


            {/* 학습 목표 달성 */}

            {totalCount > 0 && progress === 100 && (

              <div className="ptl-achievement">

                <span className="ptl-achievement-icon">
                  ✓
                </span>

                <div>

                  <b>오늘의 학습을 모두 완료했어요!</b>

                  <p>오늘도 한 걸음 성장했어요.</p>

                </div>

              </div>

            )}

          </div>


          {/* 최근 3일 미완료 과제 */}

          <div className="cm-card ptl-card">

            <div className="cm-flex-between">

              <b>최근 3일간 못한 일</b>

              <span className="cm-muted">
                {overdueTasks.length}개
              </span>

            </div>

            {overdueTasks.length === 0 ? (

              <div className="ptl-empty ptl-empty-small">

                <span className="ptl-done">
                  ✓ 미완료 과제 없음
                </span>

                <p>최근 3일간 밀린 학습이 없어요.</p>

              </div>

            ) : (

              overdueTasks.map(item => (

                <StudyTaskItem
                  key={item.studyId}
                  item={item}
                  overdue
                  savingId={savingId}
                  onCheck={handleCheck}
                  onStart={handleStart}
                />

              ))

            )}

          </div>

        </>

      )}


      {/* 저장 오류 */}

      {saveError && (

        <div className="ptl-error" role="alert">
          {saveError}
        </div>

      )}


      {/* 안내 */}

      <div className="ptl-guide">

        실제 풀이 결과는 학습 기록에 남고,
        할 일 완료 여부는 체크박스로 따로 관리해요.

      </div>

    </div>

  );

}


// ========================================
// 13. 프리미엄 회원 접근 처리
// ========================================

export default function PlanTodayLearning({ kind }) {

  const navigate = useNavigate();

  const member = useAtomValue(memberAtom);

  const config = PLAN_CONFIG[kind];

  // 실제 DB 값 확인 후 최종 확정
  const membership = String(
    member?.membership ?? ''
  ).trim().toUpperCase();

  const isPremium =
  DEV_PREMIUM_TEST ||
  membership === 'PREMIUM' ||
  membership === 'PREMINUM';

  if (!member) {

    return (

      <div className="cm-card ptl-empty">

        <b>로그인이 필요해요.</b>

        <button
          type="button"
          className="cm-btn cm-primary"
          onClick={() => navigate('/login')}
        >
          로그인하기
        </button>

      </div>

    );

  }

  // 무료 회원에게 실제 학습 API를 호출하지 않음
  if (!isPremium) {

    return (

      <PremiumLock
        locked={true}
        title={config.title}
      >

        <div className="ptl-page">

          <div className="cm-card ptl-lock-preview">
            <h1>{config.title}</h1>
          </div>

          <div className="cm-card ptl-lock-preview">
            진행 중인 플랜
          </div>

          <div className="cm-card ptl-lock-preview">
            오늘의 할 일
          </div>

          <div className="cm-card ptl-lock-preview">
            최근 3일간 못한 일
          </div>

        </div>

      </PremiumLock>

    );

  }

  return (

    <PlanLearningContent
      key={`${member.memberId}-${kind}`}
      kind={kind}
    />

  );

}