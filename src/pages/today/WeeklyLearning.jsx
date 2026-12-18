import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * TOD-06 · 이번 주 학습 통계
 * URL: /today
 * 인터랙티브 주간 학습 차트
 */

// ========================================
// 1. 요일 표시 및 초기 데이터
// ========================================

const DAY_LABELS = [
  '월', '화', '수', '목', '금', '토', '일'
];

const EMPTY_WEEKLY_DATA = DAY_LABELS.map(day => ({
  day,
  current: null,
  previous: 0,
  korean: 0,
  math: 0,
  english: 0,
}));


// 과목별 그래프 색상

const SUBJECTS = [
  {
    key: 'korean',
    label: '국어',
    color: '#E58168'
  },
  {
    key: 'math',
    label: '수학',
    color: '#7195C9'
  },
  {
    key: 'english',
    label: '영어',
    color: '#79AF96'
  }
];

// 과목별 누적 막대 색상 계산

function getSubjectBarBackground(item) {

  const parts = SUBJECTS.map(subject => ({
    color: subject.color,
    count: Number(item[subject.key] ?? 0)
  })).filter(part => part.count > 0);

  const subjectTotal = parts.reduce(
    (sum, part) => sum + part.count,
    0
  );

  // 과목 정보가 누락된 기존 데이터 처리
  const remaining = Math.max(
    0,
    Number(item.current ?? 0) - subjectTotal
  );

  if (remaining > 0) {
    parts.push({
      color: '#B9B9B5',
      count: remaining
    });
  }

  const total = subjectTotal + remaining;

  if (total === 0) {
    return 'transparent';
  }

  if (parts.length === 1) {
    return parts[0].color;
  }

  let offset = 0;

  const stops = parts.map(part => {

    const start = offset / total * 100;

    offset += part.count;

    const end = offset / total * 100;

    return `${part.color} ${start}% ${end}%`;

  });

  return `linear-gradient(to top, ${stops.join(', ')})`;
}

// ========================================
// 2. 숫자 카운트업 Hook
// ========================================

function useCountUp(target, duration = 900, decimals = 0) {

  const [value, setValue] = useState(0);

  useEffect(() => {

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (reducedMotion) {
      setValue(target);
      return;
    }

    let frameId;
    let startTime = null;

    const animate = (timestamp) => {

      if (startTime === null) {
        startTime = timestamp;
      }

      const progress = Math.min(
        (timestamp - startTime) / duration,
        1
      );

      const eased = 1 - Math.pow(1 - progress, 3);

      setValue(target * eased);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }

    };

    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);

  }, [target, duration]);

  return Number(value.toFixed(decimals));
}

// ========================================
// 3. 오늘 요일 계산
// 월요일 0 ~ 일요일 6
// ========================================

function getTodayIndex() {

  const weekday = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'Asia/Seoul',
  }).format(new Date());

  return [
    'Mon', 'Tue', 'Wed', 'Thu',
    'Fri', 'Sat', 'Sun'
  ].indexOf(weekday);

}

// ========================================
// 4. WeeklyLearning 컴포넌트
// ========================================

export default function WeeklyLearning({
  statistics,
  loading,
  error,
  onReload,
}) {

  const navigate = useNavigate();

  // 서버 날짜 기준 오늘 요일 확인
  const serverTodayIndex =
    statistics?.weekly?.findIndex(
      item => item.date === statistics.today
    ) ?? -1;

  const todayIndex = serverTodayIndex >= 0
    ? serverTodayIndex
    : getTodayIndex();

  // ========================================
  // 5. 선택한 요일 및 애니메이션 상태
  // ========================================

  const [selectedDay, setSelectedDay] =
    useState(todayIndex);

  const [hoveredDay, setHoveredDay] =
    useState(null);

  const [animationKey, setAnimationKey] =
    useState(0);

  const [chartStarted, setChartStarted] =
    useState(false);

  // 차트 데이터 조회 완료 후 애니메이션 실행
  useEffect(() => {

    setChartStarted(false);

    if (loading || error || !statistics) {
      return;
    }

    let frameId;
    let secondFrameId;

    frameId = requestAnimationFrame(() => {

      secondFrameId = requestAnimationFrame(() => {
        setChartStarted(true);
      });

    });

    return () => {

      cancelAnimationFrame(frameId);
      cancelAnimationFrame(secondFrameId);

    };

  }, [animationKey, statistics, loading, error]);


// 새로운 통계 데이터 조회 시 오늘 요일 선택
useEffect(() => {

  setSelectedDay(todayIndex);
  setHoveredDay(null);

}, [todayIndex, statistics]);

  // ========================================
// 6. 실제 학습 통계 계산
// ========================================

const elapsedDays = todayIndex + 1;

const summary = statistics?.summary;


const currentWeekData =
  Array.isArray(statistics?.weekly) &&
  statistics.weekly.length === 7

    ? statistics.weekly.map((item, index) => ({

        day: DAY_LABELS[index],

        date: item.date,

        current: item.current === null
          ? null
          : Number(item.current ?? 0),

        previous: Number(item.previous ?? 0),

        // 과목별 학습 문제 수

        korean: Number(item.korean ?? 0),

        math: Number(item.math ?? 0),

        english: Number(item.english ?? 0),

      }))

    : EMPTY_WEEKLY_DATA;


// 이번 주 전체 문제 수

const total = Number(
  summary?.solvedCount ?? 0
);


// 지난주 동일 기간 문제 수

const previousTotal = Number(
  summary?.previousSolvedCount ?? 0
);


// 하루 평균 문제 수

const average = elapsedDays > 0
  ? total / elapsedDays
  : 0;


// 지난주 동일 기간 대비 증감

const difference = Number(
  summary?.solvedDifference ?? 0
);


// 가장 많이 푼 문제 수

const maxCurrent = Math.max(

  0,

  ...currentWeekData.map(
    item => item.current ?? 0
  )

);


// 가장 많이 푼 요일

const bestDays = maxCurrent > 0

  ? currentWeekData

      .filter(
        item => item.current === maxCurrent
      )

      .map(item => item.day)

      .join('·')

  : '-';

  // ========================================
  // 7. Y축 최대값 자동 계산
  // ========================================

  // 그래프 표시 최대 문항 수
const MAX_CHART_VALUE = 150;

const maxValue = Math.max(
  ...currentWeekData.flatMap(item => [
    item.current ?? 0,
    item.previous
  ]),
  5
);

// Y축 간격 자동 계산 및 상한 적용
const axisStep = Math.min(
  MAX_CHART_VALUE / 3,
  Math.max(
    10,
    Math.ceil(maxValue / 30) * 10
  )
);

const chartMax = axisStep * 3;

const axisValues = [
  chartMax,
  axisStep * 2,
  axisStep,
  0,
];

  // ========================================
  // 8. 숫자 카운트업
  // ========================================

  const animatedTotal = useCountUp(
    chartStarted ? total : 0
  );

  const animatedAverage = useCountUp(
    chartStarted ? average : 0,
    900,
    1
  );

  const animatedDifference = useCountUp(
    chartStarted ? difference : 0
  );

  // ========================================
  // 9. 선택한 요일 데이터
  // ========================================

  const activeDay = hoveredDay ?? selectedDay;

  const selectedData =
    currentWeekData[activeDay] ??
    currentWeekData[todayIndex] ??
    EMPTY_WEEKLY_DATA[0];

  const selectedDifference =
    selectedData.current === null

      ? null

      : selectedData.current -
        selectedData.previous;

  // ========================================
  // 10. 숫자 표시 형식
  // ========================================

  const formatDifference = (value) => {

    if (value > 0) {
      return `+${value}`;
    }

    return `${value}`;

  };

  // ========================================
  // 11. 동기부여 메시지
  // ========================================

  const getMotivationMessage = () => {

    if (total === 0 && previousTotal === 0) {

      return {
        title: '나만의 학습 기록을 만들어 보세요!',
        description:
          '문제 한 개부터 시작해도 충분해요.',
      };

    }

    if (total === 0) {

      return {
        title: '이번 주 학습을 시작해 볼까요?',
        description:
          '오늘의 작은 실천이 새로운 기록이 돼요.',
      };

    }

    if (previousTotal === 0) {

      return {
        title: '이번 주 학습의 첫걸음을 내디뎠어요!',
        description:
          '꾸준히 나만의 학습 기록을 쌓아 보세요.',
      };

    }

    if (difference > 0) {

      return {
        title: '지난주보다 한 걸음 더 성장했어요!',
        description:
          `같은 기간보다 ${difference}문제를 더 풀었어요. 지금처럼 이어가 보세요.`,
      };

    }

    if (difference === 0) {

      return {
        title: '꾸준한 학습 습관을 유지하고 있어요!',
        description:
          '오늘도 나만의 속도로 학습을 이어가 보세요.',
      };

    }

    return {
      title: '오늘부터 다시 차근차근 이어가 볼까요?',
      description:
        '작은 실천을 쌓아 이번 주 학습 기록을 채워 보세요.',
    };

  };

  const motivation = getMotivationMessage();

  // ========================================
  // 12. 애니메이션 다시 재생
  // ========================================

  const handleReplay = () => {

    setChartStarted(false);

    setAnimationKey(prev => prev + 1);

  };

  // ========================================
  // 13. 화면 렌더링
  // ========================================
  // ========================================
// 학습 통계 로딩 상태
// ========================================

if (loading) {

  return (

    <div
      className="cm-card today-weekly-card"
      aria-busy="true"
    >

      <b>이번 주 학습</b>

      <div className="today-task-loading">

        <span className="today-task-spinner" />

        <span>
          학습 통계를 불러오는 중이에요.
        </span>

      </div>

    </div>

  );

}


// ========================================
// 학습 통계 조회 오류
// ========================================

  if (error || !statistics) {

    return (

      <div className="cm-card today-weekly-card">

        <b>이번 주 학습</b>

        <div
          className="today-task-empty"
          role="alert"
        >

          <b>학습 통계를 불러오지 못했어요.</b>

          <p>
            {error || '다시 시도해 주세요.'}
          </p>

          <button
            type="button"
            className="cm-btn cm-btn-outline"
            onClick={onReload}
          >
            다시 불러오기
          </button>

        </div>

      </div>

    );

  }

  return (

    <div className="cm-card today-weekly-card">

      {/* 상단 제목 */}

      <div className="tw-header">

        <b>이번 주 학습</b>

        <div className="tw-header-actions">

          <button
            type="button"
            className="tw-replay-button"
            onClick={handleReplay}
            aria-label="차트 애니메이션 다시 재생"
            title="차트 효과 다시 보기"
          >

            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 1 1 3 6.7" />
              <path d="M3 5v7h7" />
            </svg>

            다시 보기

          </button>

          <button
            type="button"
            className="cm-small-link tw-history-link"
            onClick={() => navigate('/records/history')}
          >
            학습 기록 →
          </button>

        </div>

      </div>

      {/* 학습 통계 요약 */}

      <div className="tw-stats">

        <div className="tw-stat">

          <span className="tw-stat-label">
            이번 주 푼 문제
          </span>

          <div className="tw-stat-value">
            {animatedTotal}
            <span>문제</span>
          </div>

        </div>

        <div className="tw-stat">

          <span className="tw-stat-label">
            하루 평균
          </span>

          <div className="tw-stat-value">
            {animatedAverage.toFixed(1)}
            <span>문제</span>
          </div>

        </div>

        <div className={
          `tw-stat ${difference > 0 ? 'tw-stat-growth' : ''}`
        }>

          <span className="tw-stat-label">
            지난주 같은 기간 대비
          </span>

          <div className="tw-stat-value">

            {formatDifference(animatedDifference)}

            <span>문제</span>

          </div>

        </div>

      </div>

      {/* 차트 범례 및 최고 학습 요일 */}

      <div className="tw-chart-header">

        <div className="tw-best-day">

          가장 많이 푼 날

          <b>{bestDays}</b>

        </div>

        <div className="tw-legend">

          {SUBJECTS.map(subject => (

            <span key={subject.key}>

              <i style={{
                background: subject.color
              }} />

              {subject.label}

            </span>

          ))}

          <span>
            <i className="tw-legend-previous" />
            지난주
          </span>

          {currentWeekData.some(item =>
            Number(item.current ?? 0) >
            item.korean + item.math + item.english
          ) && (
            <span>
              <i style={{ background: '#B9B9B5' }} />
              미분류
            </span>
          )}

        </div>

      </div>

      {/* 인터랙티브 막대그래프 */}

      <div className="tw-chart-container">

        {/* Y축 */}

        <div className="tw-chart-axis">

          {axisValues.map(value => (

            <div
              key={value}
              className="tw-axis-line"
            >

              <span>{value}</span>

            </div>

          ))}

        </div>

        {/* 요일별 막대그래프 */}

        <div
          className={
            `tw-chart-columns ${
              chartStarted ? 'tw-chart-started' : ''
            }`
          }
          key={animationKey}
        >

          {currentWeekData.map((item, index) => {

            const isToday = index === todayIndex;

            const isActive = index === activeDay;

            return (

              <button
                type="button"
                key={item.day}
                className={[
                  'tw-day-column',
                  isToday ? 'tw-is-today' : '',
                  isActive ? 'tw-is-active' : '',
                ].filter(Boolean).join(' ')}
                style={{
                  '--bar-delay': `${index * 85}ms`,
                }}
                onMouseEnter={() =>
                  setHoveredDay(index)
                }
                onMouseLeave={() =>
                  setHoveredDay(null)
                }
                onClick={() =>
                  setSelectedDay(index)
                }
                onFocus={() =>
                  setHoveredDay(index)
                }
                onBlur={() =>
                  setHoveredDay(null)
                }
                aria-pressed={
                  selectedDay === index
                }
                aria-label={
                  `${item.day}요일, 이번 주 ${
                    item.current === null
                      ? '예정'
                      : `${item.current}문제`
                  }, 지난주 ${item.previous}문제`
                }
              >

                <div className="tw-day-bars">

                  {/* 지난주 막대 */}

                  <div
                    className="tw-bar tw-bar-previous"
                    style={{
                      height:
                        `${Math.min(item.previous / chartMax * 100, 100)}%`,
                    }}
                    title={`지난주 ${item.previous}문제${
                      item.previous > chartMax ? ' · 표시 상한 초과' : ''
                    }`}
                  />

                  {/* 이번 주 과목별 누적 막대 */}

                  {item.current !== null && (

                    <div
                      className="tw-bar tw-bar-current"
                      style={{
                        height:
                          `${Math.min(item.current / chartMax * 100, 100)}%`,

                        background:
                          getSubjectBarBackground(item),
                      }}

                      title={
                        `국어 ${item.korean}문제 · ` +
                        `수학 ${item.math}문제 · ` +
                        `영어 ${item.english}문제`
                      }
                    >

                      <span
                        className="tw-bar-value"
                        style={{ whiteSpace: 'nowrap' }}
                      >
                        {item.current}
                        {item.current > chartMax ? ' ↑' : ''}
                      </span>

                    </div>

                  )}

                </div>

                <div className="tw-day-label">

                  {item.day}

                  {isToday && (
                    <span>오늘</span>
                  )}

                </div>

              </button>

            );

          })}

        </div>

      </div>

      {maxValue > chartMax && (
      <div
        className="cm-muted"
        style={{
          fontSize: '12px',
          textAlign: 'right',
          marginBottom: '12px'
        }}
      >
        표시 상한 {chartMax}문제 · 초과 문항은 실제 수치로 표시
      </div>
    )}

      {/* 선택한 요일 상세 정보 */}

      <div
        className="tw-day-detail"
        aria-live="polite"
      >

        <div>

          <b className="tw-detail-title">

            {selectedData.day}요일

            {activeDay === todayIndex && (
              <span> · 오늘</span>
            )}

          </b>

          <div className="tw-detail-description">

            {selectedData.current === null
              ? `아직 다가오지 않은 날짜예요 · 지난주 ${selectedData.previous}문제`
              : `이번 주 ${selectedData.current}문제 · 지난주 ${selectedData.previous}문제`
            }

          </div>

        </div>


        {selectedDifference !== null && (

          <div
            className={
              selectedDifference > 0
                ? 'tw-detail-difference tw-positive'
                : 'tw-detail-difference'
            }
          >
            {formatDifference(selectedDifference)}문제
          </div>

        )}


        {/* 과목별 학습량 */}

        <div className="tw-subject-detail">

          {SUBJECTS.map(subject => (

            <div
              className="tw-subject-item"
              key={subject.key}
            >

              <div className="tw-subject-label">

                <i style={{
                  background: subject.color
                }} />

                {subject.label}

              </div>

              <div className="tw-subject-value">

                {selectedData.current === null
                  ? '—'
                  : (selectedData[subject.key] ?? 0)
                }

                <span>문제</span>

              </div>

            </div>

          ))}

          {selectedData.current !== null &&
            selectedData.current >
              selectedData.korean +
              selectedData.math +
              selectedData.english && (

            <div className="tw-subject-other">

              미분류 과목 {
                selectedData.current -
                selectedData.korean -
                selectedData.math -
                selectedData.english
              }문제

            </div>

          )}

        </div>

      </div>

      {/* 학습 동기부여 메시지 */}

      <div className="tw-motivation">

        <span className="tw-motivation-icon">

          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3 14.5 9.5 21 12 14.5 14.5 12 21 9.5 14.5 3 12 9.5 9.5Z" />
            <path d="M20 2v4M18 4h4" />
          </svg>

        </span>

        <div>

          <b>{motivation.title}</b>

          <p>{motivation.description}</p>

        </div>

      </div>

    </div>

  );

}