import { useNavigate } from 'react-router-dom';
import LearningSummary from './LearningSummary';
import TodayTask from './TodayTask';
import WeeklyLearning from './WeeklyLearning';
import LevelTestBanner from './LevelTestBanner';
import ExamScheduleCard from './ExamScheduleCard';
import WeaknessReview from './WeaknessReview';
import AdmissionGoal from './AdmissionGoal';

/**
 * 오늘의 학습 홈 (TOD-01~07을 모아 보여 줘요)
 * URL: /today
 * 정의서: 용택_오늘의 학습 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

export default function TodayLearning() {
  const navigate = useNavigate();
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
          <p>11월 18일 (수) · 플래너에서 가져온 오늘의 학습 일정을 확인하고 시작해 보세요.</p>
        </div>
        <button className="cm-btn cm-primary" onClick={() => navigate('/problems/naesin/today')}>문제 풀러 가기</button>
      </div>
      <LearningSummary />
      <div className="cm-row" style={{ alignItems: "flex-start" }}>
        <div className="cm-col" style={{ flex: 2 }}>
          <TodayTask />
          <WeeklyLearning />
          <LevelTestBanner />
        </div>
        <div className="cm-col">
          <ExamScheduleCard />
          <WeaknessReview />
          <AdmissionGoal />
        </div>
      </div>
    </>
  );
}
