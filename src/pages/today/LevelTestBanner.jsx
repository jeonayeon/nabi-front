import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { getLevelTestStatus } from '../../api/levelTestApi';

/**
 * TOD-01 · 레벨테스트 안내 배너
 * URL: /today
 * 레벨테스트 미완료 회원에게 안내 배너 표시
 */

export default function LevelTestBanner() {

  const navigate = useNavigate();

  // ========================================
  // 1. 상태 관리
  // ========================================

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [isTestCompleted, setIsTestCompleted] =
    useState(null);

  const [reloadCount, setReloadCount] = useState(0);

  // ========================================
  // 2. 레벨테스트 응시 완료 여부 조회
  // ========================================

  useEffect(() => {

    const controller = new AbortController();

    let cancelled = false;

    setLoading(true);
    setError('');
    setIsTestCompleted(null);

    const fetchLevelTestStatus = async () => {

      try {

        const result = await getLevelTestStatus(
          controller.signal
        );

        if (cancelled) return;

        // 응답 데이터 검증
        if (
          result?.success !== true
          || typeof result.isTestCompleted !== 'boolean'
        ) {

          throw new Error(
            '레벨테스트 응시 정보가 올바르지 않아요.'
          );

        }

        setIsTestCompleted(
          result.isTestCompleted
        );

      } catch (err) {

        if (
          cancelled
          || controller.signal.aborted
        ) {
          return;
        }

        console.error('레벨테스트 상태 조회 실패', {
          status: err.response?.status,
          code: err.code
        });

        const status = err.response?.status;

        if (status === 401) {

          setError(
            '로그인이 필요해요. 다시 로그인해 주세요.'
          );

        } else {

          setError(
            err.response?.data?.message
            || err.message
            || '레벨테스트 정보를 불러오지 못했어요.'
          );

        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    };

    fetchLevelTestStatus();

    return () => {

      cancelled = true;

      controller.abort();

    };

  }, [reloadCount]);

  // ========================================
  // 3. 레벨테스트 페이지 이동
  // ========================================

  const handleLevelTest = () => {

    navigate('/level-test');

  };

  // ========================================
  // 4. 조회 중에는 배너 미표시
  // ========================================

  if (loading) {
    return null;
  }

  // ========================================
  // 5. 조회 오류 화면
  // ========================================

  if (error) {

    return (

      <div className="cm-card lt-card" role="alert">

        <div style={{ flex: 1, minWidth: 0 }}>

          <b>
            레벨테스트 정보를 확인하지 못했어요.
          </b>

          <div
            className="cm-muted"
            style={{ marginTop: '4px' }}
          >
            {error}
          </div>

        </div>

        <button

          type="button"

          className="cm-btn cm-btn-outline"

          onClick={() =>
            setReloadCount(prev => prev + 1)
          }

        >
          다시 불러오기
        </button>

      </div>

    );

  }

  // ========================================
  // 6. 응시 완료 회원 배너 미표시
  // ========================================

  if (isTestCompleted !== false) {
    return null;
  }

  // ========================================
  // 7. 미완료 회원 안내 배너 표시
  // ========================================

  return (
    <div className="cm-card lt-card lt-featured-banner">

      <span className="cm-line-item cm-lg lt-featured-icon">

        <svg
          aria-hidden="true"
          fill="none"
          height="26"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
          viewBox="0 0 24 24"
          width="26"
        >
          <rect x="5" y="4" width="14" height="17" rx="2" />
          <rect x="9" y="2" width="6" height="4" rx="1" />
          <path d="m8 13 3 3 5-6" />
        </svg>

      </span>

      <div className="lt-featured-content">

        <span className="lt-featured-label">
          맞춤 학습의 첫걸음
        </span>

        <b className="lt-featured-title">
          레벨테스트로 나의 학습 수준을 확인해 보세요!
        </b>

        <div className="lt-featured-description">
          과목별 실력과 취약 단원을 분석하고
          나에게 맞는 학습 플랜에 반영해요.
        </div>

        <div className="lt-featured-meta">
          과목당 약 25~30분 · 선택 응시
        </div>

      </div>

      <button
        type="button"
        className="cm-btn cm-primary lt-featured-button"
        onClick={handleLevelTest}
      >
        레벨테스트 보기 →
      </button>

    </div>
  );

}