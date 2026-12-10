import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { getAdmissionGoals } from '../../api/todayApi';

import './AdmissionGoal.css';

/**
 * TOD-07 · 입시 목표
 * 기존 마이페이지 목표 조회 API 연동
 */

// ========================================
// 1. 상수 설정
// ========================================

const GOAL_PAGE_PATH = '/mypage/goal';

const MAX_VISIBLE_GOALS = 4;


// ========================================
// 2. 목표 수정일 표시
// ========================================

function formatUpdatedDate(value) {

  if (typeof value !== 'string') {
    return '';
  }

  const match = value.match(
    /^\d{4}-(\d{2})-(\d{2})/
  );

  if (!match) return '';

  return `${Number(match[1])}월 ${Number(match[2])}일 수정`;

}


// ========================================
// 3. 졸업 모자 아이콘
// ========================================

function GraduationIcon({ size = 24 }) {

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 10 12 5l10 5-10 5-10-5Z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
      <path d="M22 10v6" />
    </svg>
  );

}


// ========================================
// 4. 목표 대학 목록 아이템
// ========================================

function GoalItem({ goal, index }) {

  return (

    <div className="ag-goal-item">

      {/* 목표 우선순위 */}

      <span className="ag-rank">
        {index + 1}
      </span>


      {/* 대학명 및 학과명 */}

      <div className="ag-goal-info">

        <b className="ag-univ-name">
          {goal.univ || '대학 미정'}
        </b>

        <span className="ag-major-name">
          {goal.major || '학과 미정'}
        </span>

      </div>


      {/* 상담 판정 결과 연동 예정 */}

      <span className="ag-verdict ag-verdict-none">
        판정 전
      </span>

    </div>

  );

}


// ========================================
// 5. 입시 목표 컴포넌트
// ========================================

export default function AdmissionGoal() {

  const navigate = useNavigate();

  const [goals, setGoals] = useState([]);

  const [updatedAt, setUpdatedAt] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [reloadCount, setReloadCount] =
    useState(0);


  // ========================================
  // 6. 입시 목표 API 조회
  // ========================================

  useEffect(() => {

    const controller = new AbortController();

    let cancelled = false;

    setLoading(true);
    setError('');

    const fetchGoals = async () => {

      try {

        const data = await getAdmissionGoals(
          controller.signal
        );

        if (cancelled) return;

        setGoals(data.goals);
        setUpdatedAt(data.updatedAt);

      } catch (err) {

        if (
          cancelled ||
          controller.signal.aborted
        ) {
          return;
        }

        console.error('입시 목표 조회 실패', {
          status: err.response?.status,
          code: err.code,
        });

        setGoals([]);
        setUpdatedAt(null);

        setError(
          err.response?.status === 401
            ? '로그인이 필요해요.'
            : '입시 목표를 불러오지 못했어요.'
        );

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    };

    fetchGoals();

    return () => {
      cancelled = true;
      controller.abort();
    };

  }, [reloadCount]);


  // ========================================
  // 7. 표시 데이터 및 이벤트 처리
  // ========================================

  const visibleGoals = goals.slice(
    0,
    MAX_VISIBLE_GOALS
  );

  const updatedDate = formatUpdatedDate(
    updatedAt
  );

  const handleGoGoal = () => {
    navigate(GOAL_PAGE_PATH);
  };

  const handleReload = () => {
    setReloadCount(prev => prev + 1);
  };


  // ========================================
  // 8. 화면 렌더링
  // ========================================

  return (

    <div className="cm-card admission-goal-card">

      {/* 카드 헤더 */}

      <div className="cm-flex-between">

        <b>입시 목표</b>

        <button
          type="button"
          className="cm-small-link ag-link"
          onClick={handleGoGoal}
        >
          목표 관리 →
        </button>

      </div>


      {/* 로딩 상태 */}

      {loading && (

        <div
          className="ag-loading"
          aria-busy="true"
          aria-label="입시 목표 불러오는 중"
        >

          {[0, 1, 2].map(index => (

            <div
              key={index}
              className="ag-skeleton-row"
            >

              <div className="ag-skeleton ag-sk-rank" />

              <div className="ag-skeleton-info">

                <div className="ag-skeleton ag-sk-univ" />

                <div className="ag-skeleton ag-sk-major" />

              </div>

              <div className="ag-skeleton ag-sk-verdict" />

            </div>

          ))}

        </div>

      )}


      {/* 조회 오류 */}

      {!loading && error && (

        <div className="ag-empty" role="alert">

          <b>입시 목표를 확인하지 못했어요.</b>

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


      {/* 입시 목표 미등록 */}

      {!loading &&
        !error &&
        goals.length === 0 && (

        <div className="ag-empty">

          <span className="ag-empty-icon">
            <GraduationIcon size={27} />
          </span>

          <b>아직 등록된 입시 목표가 없어요.</b>

          <p>
            희망하는 대학과 학과를 등록하고
            나만의 목표를 만들어 보세요.
          </p>

          <button
            type="button"
            className="cm-btn cm-primary"
            onClick={handleGoGoal}
          >
            입시 목표 설정하기
          </button>

        </div>

      )}


      {/* 실제 입시 목표 목록 */}

      {!loading &&
        !error &&
        goals.length > 0 && (

        <>

          <div className="ag-summary">

            <span>
              나의 목표 · 총 {goals.length}개
            </span>

            {updatedDate && (
              <span>{updatedDate}</span>
            )}

          </div>


          {/* 우선순위별 목표 목록 */}

          <div className="ag-goal-list">

            {visibleGoals.map((goal, index) => (

              <GoalItem

                key={JSON.stringify([
                  goal.univ,
                  goal.major,
                  index,
                ])}

                goal={goal}

                index={index}

              />

            ))}

          </div>


          {/* 목표가 4개를 초과하는 경우 */}

          {goals.length > MAX_VISIBLE_GOALS && (

            <button
              type="button"
              className="cm-small-link ag-link ag-all-link"
              onClick={handleGoGoal}
            >
              전체 목표 {goals.length}개 보기 →
            </button>

          )}


          {/* 안내 메시지 */}

          <div className="ag-message">

            <GraduationIcon size={20} />

            <span>
              목표 대학을 향해 꾸준히 학습해 보세요.
            </span>

          </div>

        </>

      )}

    </div>

  );

}