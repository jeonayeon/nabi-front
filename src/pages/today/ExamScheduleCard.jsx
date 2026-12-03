import { useNavigate } from 'react-router-dom';

/**
 * TOD-04 · 시험 일정 카드
 * URL: /today
 * 정의서: 용택_오늘의 학습 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

export default function ExamScheduleCard() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-card">
        <div className="cm-flex-between">
          <b>시험 일정</b>
          <span className="cm-small-link" onClick={() => navigate('/naesinPlaner/week')}>시험 일정 →</span>
        </div>
        <div className="cm-card" style={{ background: "var(--accent-soft)", border: "none", marginTop: "10px" }}>
          <span className="cm-badge cm-badge-dark">D-15</span>
          <div style={{ fontWeight: 650, marginTop: "8px" }}>2학기 기말고사</div>
          <div className="cm-muted">12월 3일(목) ~ 4일(금) · 수학·국어·영어·통합과학</div>
        </div>
      </div>
    </>
  );
}
