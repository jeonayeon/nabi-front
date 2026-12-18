import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { getWeakness } from '../../api/weaknessApi';

import WrongNoteRetryModal
  from '../../components/common/WrongNoteRetryModal';

import './WeaknessReview.css';

/**
 * TOD-05 · 취약 단원 및 오답 재풀이
 * 실제 약점 분석 API 연동
 */

// ========================================
// 1. 과목명 변환
// ========================================

const SUBJECT_LABELS = {
  KOR: '국어',
  ENG: '영어',
  MATH: '수학',
};

const getSubjectLabel = (subjectCode) => {

  return SUBJECT_LABELS[subjectCode]
    || subjectCode
    || '기타';

};


// ========================================
// 2. 정답률 상태 구분
// ========================================

const getAccuracyType = (accuracy) => {

  if (accuracy < 50) {
    return 'danger';
  }

  if (accuracy < 70) {
    return 'warning';
  }

  return 'good';

};


// ========================================
// 3. 정답률 표시 형식
// ========================================

const formatAccuracy = (accuracy) => {

  const value = Number(accuracy);

  return Number.isFinite(value)
    ? `${Number(value.toFixed(1))}%`
    : '-';

};


// ========================================
// 4. 취약 단원 카드
// ========================================

function WeaknessUnitCard({
  unit,
  onRetry,
}) {

  const [progress, setProgress] = useState(0);

  const accuracy = Math.max(
    0,
    Math.min(100, Number(unit.accuracy) || 0)
  );

  const accuracyType = getAccuracyType(
    accuracy
  );

  const retryableIds = Array.isArray(
    unit.retryableWrongNoteIds
  )
    ? unit.retryableWrongNoteIds
    : [];

  const canRetry =
    unit.retryableCount > 0 &&
    retryableIds.length > 0;


  // ========================================
  // 정답률 프로그레스 바 애니메이션
  // ========================================

  useEffect(() => {

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (reducedMotion) {

      setProgress(accuracy);

      return;

    }

    setProgress(0);

    let firstFrame;
    let secondFrame;

    firstFrame = requestAnimationFrame(() => {

      secondFrame = requestAnimationFrame(() => {

        setProgress(accuracy);

      });

    });

    return () => {

      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);

    };

  }, [accuracy]);


  // ========================================
  // 단원 카드 렌더링
  // ========================================

  return (

    <div className="wr-unit-card">

      {/* 과목명 / 단원명 / 정답률 */}

      <div className="wr-unit-header">

        <span
          className="wr-subject-chip"
          data-subject={unit.subjectCode}
        >

          {getSubjectLabel(unit.subjectCode)}

        </span>

        <b className="wr-unit-name">

          {unit.unitName}

        </b>

        <span
          className={
            `wr-accuracy wr-${accuracyType}`
          }
        >

          {formatAccuracy(unit.accuracy)}

        </span>

      </div>


      {/* 정답률 진행 바 */}

      <div
        className="wr-progress-track"
        role="progressbar"
        aria-label={`${unit.unitName} 정답률`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={accuracy}
      >

        <div
          className={
            `wr-progress-fill wr-fill-${accuracyType}`
          }
          style={{
            width: `${progress}%`,
          }}
        />

      </div>


      {/* 미해결 오답 및 재풀이 버튼 */}

      <div className="wr-unit-footer">

        <span className="wr-unresolved">

          미해결 오답 {unit.unresolvedCount}개

        </span>

        <button
          type="button"
          className="cm-btn cm-sm cm-btn-outline wr-retry-btn"
          disabled={!canRetry}
          onClick={() =>
            onRetry(retryableIds[0])
          }
        >

          {canRetry
            ? `오답 ${unit.retryableCount}문제 풀기 →`
            : '재풀이 횟수 소진'}

        </button>

      </div>

    </div>

  );

}


// ========================================
// 5. 약점 보완 컴포넌트
// ========================================

export default function WeaknessReview() {

  const navigate = useNavigate();

  const [data, setData] = useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [reloadCount, setReloadCount] =
    useState(0);

  const [selectedWrongNoteId,
    setSelectedWrongNoteId] = useState(null);


  // ========================================
  // 6. 약점 분석 API 조회
  // ========================================

  useEffect(() => {

    const controller = new AbortController();

    let cancelled = false;

    setLoading(true);
    setError('');

    const fetchWeakness = async () => {

      try {

        const result = await getWeakness(
          controller.signal
        );

        if (cancelled) return;

        setData(result);

      } catch (err) {

        if (
          cancelled ||
          controller.signal.aborted
        ) {
          return;
        }

        console.error('약점 분석 조회 실패', {
          status: err.response?.status,
          code: err.code,
        });

        setData(null);

        setError(
          err.response?.status === 401
            ? '로그인이 필요해요.'
            : '약점 정보를 불러오지 못했어요.'
        );

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    };

    fetchWeakness();

    return () => {

      cancelled = true;
      controller.abort();

    };

  }, [reloadCount]);


  // ========================================
  // 7. 취약 단원 최대 3개 선택
  // ========================================

  const weakUnits = ['KOR', 'ENG', 'MATH']

  .map(subjectCode =>

    (data?.units ?? []).find(unit =>

      unit.subjectCode === subjectCode
      && unit.unresolvedCount > 0

    )

  )

  .filter(Boolean);


  const totalSolvedCount =
    data?.totalSolvedCount ?? 0;

  const totalUnresolvedCount =
    data?.totalUnresolvedCount ?? 0;

  const totalRetryableCount =
    data?.totalRetryableCount ?? 0;


  // ========================================
  // 8. 이벤트 처리
  // ========================================

  const handleReload = () => {

    setReloadCount(prev => prev + 1);

  };


  const handleOpenRetry = (wrongNoteId) => {

    if (!wrongNoteId) return;

    setSelectedWrongNoteId(wrongNoteId);

  };


  const handleCloseRetry = () => {

    setSelectedWrongNoteId(null);

    handleReload();

  };


  const handleRetryUpdated = () => {

    handleReload();

  };


  const handleGoWeakness = () => {

    navigate('/records/weakness');

  };


  const handleGoWrongNote = () => {

    navigate('/records/wrong-notes');

  };


  // ========================================
  // 9. 화면 렌더링
  // ========================================

  return (

    <>

      <div className="cm-card weakness-review-card">

        {/* 카드 헤더 */}

        <div className="cm-flex-between">

          <b>약점 보완</b>

          <button
            type="button"
            className="cm-small-link wr-link"
            onClick={handleGoWeakness}
          >

            약점 분석 →

          </button>

        </div>


        <div className="wr-description">

          정답률이 낮은 단원부터
          차근차근 복습해 보세요.

        </div>


        {/* 로딩 상태 */}

        {loading && (

        <div
          className="wr-loading"
          aria-busy="true"
          aria-label="약점 정보 불러오는 중"
        >

          {/* 상단 요약 통계 스켈레톤 */}
          <div className="wr-loading-summary">

            {[0, 1].map(index => (

              <div
                key={index}
                className="wr-loading-stat"
              >
                <div className="wr-skeleton wr-sk-stat-label" />
                <div className="wr-skeleton wr-sk-stat-value" />
              </div>

            ))}

          </div>

          {/* 단원별 약점 카드 스켈레톤 */}
          {[0, 1, 2].map(index => (

            <div
              key={index}
              className="wr-skeleton-card"
            >
              <div className="wr-skeleton wr-sk-title" />

              <div className="wr-skeleton wr-sk-bar" />

              <div className="wr-skeleton wr-sk-footer" />
            </div>

          ))}

          {/* 전체 오답노트 보기 영역 */}
          <div className="wr-loading-bottom">
            <div className="wr-skeleton wr-sk-link" />
          </div>

        </div>

      )}


        {/* 오류 상태 */}

        {!loading && error && (

          <div className="wr-empty" role="alert">

            <b>약점 정보를 확인하지 못했어요.</b>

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


        {/* 단원별 학습 기록 없음 */}

        {!loading &&
          !error &&
          totalSolvedCount === 0 && (

          <div className="wr-empty">

            <span className="wr-empty-icon">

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

                <circle cx="12" cy="12" r="9" />

                <circle cx="12" cy="12" r="5" />

                <circle cx="12" cy="12" r="1" />

              </svg>

            </span>

            <b>아직 분석할 단원이 없어요.</b>

            <p>
              문제를 풀고 채점을 완료하면
              취약 단원을 확인할 수 있어요.
            </p>

            <button
              type="button"
              className="cm-btn cm-primary"
              onClick={() =>
                navigate('/problems/naesin/today')
              }
            >

              문제 풀러 가기

            </button>

          </div>

        )}


        {/* 집계 대상 미해결 오답 없음 */}

        {!loading &&
          !error &&
          totalSolvedCount > 0 &&
          totalUnresolvedCount === 0 && (

          <div className="wr-empty">

            <span className="wr-empty-icon wr-success-icon">

              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >

                <circle cx="12" cy="12" r="9" />

                <path d="m8 12 3 3 5-6" />

              </svg>

            </span>

            <b>보완할 단원 오답이 없어요!</b>

            <p>
              현재 분석된 단원에는
              미해결 오답이 없어요.
            </p>

            <button
              type="button"
              className="cm-btn cm-btn-outline"
              onClick={handleGoWrongNote}
            >

              오답노트 보기

            </button>

          </div>

        )}


        {/* 실제 취약 단원 */}

        {!loading &&
          !error &&
          weakUnits.length > 0 && (

          <>

            {/* 전체 약점 보완 통계 */}

            <div className="wr-summary">

              <div className="wr-summary-item">

                <span>미해결 오답</span>

                <strong>

                  {totalUnresolvedCount}

                  <small> 문제</small>

                </strong>

              </div>

              <div className="wr-summary-item wr-summary-accent">

                <span>재풀이 가능</span>

                <strong>

                  {totalRetryableCount}

                  <small> 문제</small>

                </strong>

              </div>

            </div>


            {/* 취약 단원 목록 */}

            <div className="wr-unit-list">

              {['KOR', 'ENG', 'MATH'].map(subjectCode => {

                const unit = weakUnits.find(
                  item => item.subjectCode === subjectCode
                );

                if (!unit) {

                  return (

                    <div
                      key={subjectCode}
                      className="wr-unit-card"
                    >

                      <div className="wr-unit-header">

                        <span
                          className="wr-subject-chip"
                          data-subject={subjectCode}
                        >
                          {getSubjectLabel(subjectCode)}
                        </span>

                        <b className="wr-unit-name">
                          미해결 오답 없음
                        </b>

                      </div>

                      <p className="cm-muted">
                        복습이 필요한 단원이 없어요.
                      </p>

                    </div>

                  );

                }

                return (

                  <WeaknessUnitCard
                    key={JSON.stringify([
                      unit.subjectCode,
                      unit.unitName
                    ])}
                    unit={unit}
                    onRetry={handleOpenRetry}
                  />

                );

              })}

            </div>


            {/* 전체 오답노트 이동 */}

            <button
              type="button"
              className="cm-small-link wr-link wr-all-link"
              onClick={handleGoWrongNote}
            >

              전체 오답노트 보기 →

            </button>

          </>

        )}

      </div>


      {/* 기존 오답노트 재풀이 팝업 재사용 */}

      {selectedWrongNoteId !== null && (

        <WrongNoteRetryModal

          key={selectedWrongNoteId}

          wrongNoteId={selectedWrongNoteId}

          onClose={handleCloseRetry}

          onUpdated={handleRetryUpdated}

        />

      )}

    </>

  );

}