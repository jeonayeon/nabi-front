import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getTodayStatistics } from '../../api/todayApi';
import LearningSummary from './LearningSummary';
import TodayTask from './TodayTask';
import WeeklyLearning from './WeeklyLearning';
import LevelTestBanner from './LevelTestBanner';
import ExamScheduleCard from './ExamScheduleCard';
import WeaknessReview from './WeaknessReview';
import AdmissionGoal from './AdmissionGoal';
import './TodayLearning.css';

/**
 * 오늘의 학습 홈 (TOD-01~07을 모아 보여 줘요)
 * URL: /today
 * 정의서: 용택_오늘의 학습 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

export default function TodayLearning() {
  const navigate = useNavigate();
  // ========================================
  // 학습 통계 상태 관리
  // ========================================

  const [statistics, setStatistics] = useState(null);

  const [statisticsLoading, setStatisticsLoading] =
    useState(true);

  const [statisticsError, setStatisticsError] =
    useState('');

  const [statisticsReload, setStatisticsReload] =
    useState(0);

  // ========================================
  // 학습 통계 조회
  // ========================================

  useEffect(() => {

    const controller = new AbortController();

    let cancelled = false;

    setStatisticsLoading(true);
    setStatisticsError('');

    const fetchStatistics = async () => {

      try {

        const data = await getTodayStatistics(
          controller.signal
        );

        if (cancelled) return;

        setStatistics(data);

      } catch (err) {

        if (
          cancelled ||
          controller.signal.aborted
        ) {
          return;
        }

        console.error('학습 통계 조회 실패', {
          status: err.response?.status,
          code: err.code,
        });

        setStatistics(null);

        setStatisticsError(
          err.response?.status === 401
            ? '로그인이 필요해요.'
            : '학습 통계를 불러오지 못했어요.'
        );

      } finally {

        if (!cancelled) {
          setStatisticsLoading(false);
        }

      }

    };

    fetchStatistics();

    return () => {

      cancelled = true;
      controller.abort();

    };

  }, [statisticsReload]);

  // ========================================
  // 학습 통계 다시 불러오기
  // ========================================

  const handleStatisticsReload = () => {

    setStatisticsReload(prev => prev + 1);

  };
  // 한국 시간 기준 현재 날짜
  const todayLabel = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(new Date());
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-top">
            <span className="cm-badge ph-chip">오늘의 학습</span>
          </div>
          <div className="ph-row">
            <h1 style={{ marginTop: "8px" }}>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <circle className="cm-i-fill" cx="12" cy="12" r="4.5" />
                  <circle cx="12" cy="12" r="4.5" />
                  <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
                </svg>
              </span>
              오늘의 할 일
            </h1>
          </div>
          <p>
            {todayLabel} · 플래너에서 가져온 오늘의 학습
            일정을 확인하고 시작해 보세요.
          </p>
        </div>
        <button className="cm-btn cm-primary" onClick={() => navigate('/problems/naesin/today')}>문제 풀러 가기</button>
      </div>
      <div className="today-dashboard">

        <LevelTestBanner />

        <LearningSummary
          statistics={statistics}
          loading={statisticsLoading}
          error={statisticsError}
          onReload={handleStatisticsReload}
        />

        <div className="today-dashboard-grid">

          {/* 왼쪽 학습 영역 */}
          <div className="today-dashboard-left">

            <TodayTask />

            <div className="today-weekly-area">
              <WeeklyLearning
                statistics={statistics}
                loading={statisticsLoading}
                error={statisticsError}
                onReload={handleStatisticsReload}
              />
            </div>

          </div>

          {/* 오른쪽 정보 영역 */}
          <div className="today-dashboard-right">

            <ExamScheduleCard />

            <WeaknessReview />

            <AdmissionGoal />

          </div>

        </div>

      </div>
    </>
  );
}
