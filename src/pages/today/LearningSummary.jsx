import { useState, useEffect } from 'react';
import './LearningSummary.css';
/**
 * TOD-02 · 학습 요약 카드 4종
 * 실제 학습 통계 및 성적 데이터 연동
 */

// ========================================
// 1. 숫자 카운트업 애니메이션
// ========================================

function AnimatedNumber({
  value,
  suffix = '',
  decimals = 0,
  duration = 850,
}) {

  const [displayValue, setDisplayValue] =
    useState(0);

  useEffect(() => {

    if (value === null || value === undefined) {
      return;
    }

    const target = Number(value);

    if (!Number.isFinite(target)) return;

    // 모션 감소 접근성 설정
    if (
      window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
    ) {

      setDisplayValue(target);

      return;
    }

    let frameId;

    const startTime = performance.now();

    setDisplayValue(0);

    const animate = (now) => {

      const progress = Math.min(
        (now - startTime) / duration,
        1
      );

      // 끝으로 갈수록 부드럽게 감속
      const eased =
        1 - Math.pow(1 - progress, 3);

      setDisplayValue(target * eased);

      if (progress < 1) {

        frameId =
          requestAnimationFrame(animate);

      } else {

        setDisplayValue(target);

      }

    };

    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);

  }, [value, duration]);

  return (
    <>
      {displayValue.toLocaleString('ko-KR', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </>
  );
}

// ========================================
// 2. 증감 수치 포맷
// ========================================

const formatDifference = (value, decimals = 0) => {

  if (value === null || value === undefined) {
    return '';
  }

  const number = Number(value);

  return `${number > 0 ? '+' : ''}${
    number.toFixed(decimals)
  }`;
};

// ========================================
// 3. 학습 요약 컴포넌트
// ========================================

export default function LearningSummary({
  statistics,
  loading,
  error,
  onReload,
}) {

  const summary = statistics?.summary;

  const schoolScore = statistics?.schoolScore;

  const mockScore = statistics?.mockScore;

  // ========================================
  // 4. 로딩 상태
  // ========================================

  if (loading) {

    return (

      <div
        className="learning-summary-grid"
        aria-busy="true"
        aria-label="학습 통계 불러오는 중"
      >

        {[0, 1, 2, 3].map(index => (

          <div
            key={index}
            className="cm-stat-box learning-summary-card"
          >

            <div className="ls-skeleton ls-skeleton-label" />

            <div className="ls-skeleton ls-skeleton-value" />

            <div className="ls-skeleton ls-skeleton-desc" />

          </div>

        ))}

      </div>

    );
  }

  // ========================================
  // 5. 오류 상태
  // ========================================

  if (error || !statistics) {

    return (

      <div
        className="cm-card ls-error"
        role="alert"
      >

        <div>

          <b>학습 통계를 불러오지 못했어요.</b>

          <p className="cm-muted">
            {error || '다시 시도해 주세요.'}
          </p>

        </div>

        <button
          type="button"
          className="cm-btn cm-btn-outline"
          onClick={onReload}
        >
          다시 불러오기
        </button>

      </div>

    );
  }

  // ========================================
  // 6. 이번 주 문제 수 안내
  // ========================================

  const solvedDifference =
    summary.solvedDifference;

  const solvedDescription =
    summary.solvedCount === 0 &&
    summary.previousSolvedCount === 0

      ? '첫 번째 학습을 시작해 보세요.'

      : `지난주 같은 기간보다 ${
          formatDifference(solvedDifference)
        }문제`;

  // ========================================
  // 7. 정답률 안내
  // ========================================

  const accuracyDescription =

    summary.accuracy === null

      ? '채점 완료 기록이 없어요.'

      : summary.accuracyDifference === null

        ? `정답 ${summary.correctCount}문제 · 비교 기록 없음`

        : `지난주 같은 기간보다 ${
            formatDifference(
              summary.accuracyDifference,
              1
            )
          }%p`;

  // ========================================
  // 8. 학습 요약 카드 데이터
  // ========================================

  const cards = [

    {
      key: 'solved',

      label: '이번 주 푼 문제',

      value: summary.solvedCount,

      suffix: '문제',

      decimals: 0,

      description: solvedDescription,

      difference: solvedDifference,
    },

    {
      key: 'accuracy',

      label: '이번 주 정답률',

      value: summary.accuracy,

      suffix: '%',

      decimals: 1,

      emptyLabel: '-',

      description: accuracyDescription,

      difference: summary.accuracyDifference,
    },

    {
      key: 'school',

      label: '내신 평균',

      value: schoolScore?.hasData
        ? schoolScore.averageGrade
        : null,

      suffix: '등급',

      decimals: 2,

      emptyLabel: '미등록',

      description: schoolScore?.hasData
        ? '전 학기 학점 가중 평균'
        : '계산 가능한 내신 등급이 없어요.',
    },

    {
      key: 'mock',

      label: '모의고사 평균',

      value: mockScore?.hasData
        ? mockScore.averageGrade
        : null,

      suffix: '등급',

      decimals: 2,

      emptyLabel: '미등록',

      description: mockScore?.hasData
        ? `${mockScore.examName || '최근 모의고사'} 기준`
        : '계산 가능한 모의고사 등급이 없어요.',
    },

  ];

  // ========================================
  // 9. 카드 렌더링
  // ========================================

  return (

    <div className="learning-summary-grid">

      {cards.map(card => (

        <div
          key={card.key}
          className="cm-stat-box learning-summary-card"
        >

          <div className="cm-muted">
            {card.label}
          </div>

          <div
            className={
              card.value === null
                ? 'cm-number ls-empty-number'
                : 'cm-number ls-number'
            }
          >

            {card.value === null ? (

              card.emptyLabel || '-'

            ) : (

              <AnimatedNumber
                value={card.value}
                suffix={card.suffix}
                decimals={card.decimals}
              />

            )}

          </div>

          <div
            className={
              card.difference > 0
                ? 'cm-muted ls-description ls-growth'
                : 'cm-muted ls-description'
            }
          >

            {card.description}

          </div>

        </div>

      ))}

    </div>

  );

}