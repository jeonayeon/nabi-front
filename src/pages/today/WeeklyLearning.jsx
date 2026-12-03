import { useNavigate } from 'react-router-dom';

/**
 * TOD-06 · 이번 주 학습 통계
 * URL: /today
 * 정의서: 용택_오늘의 학습 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const COL_LIST = [
  { height: "33.33333333333333%", hasThis: true, height2: "53.333333333333336%", val: "8" },
  { height: "60%", hasThis: true, height2: "80%", val: "12" },
  { height: "43.333333333333336%", hasThis: true, height2: "40%", val: "6" },
  { height: "66.66666666666666%", hasThis: true, height2: "80%", val: "12" },
  { height: "50%", hasThis: false },
  { height: "23.333333333333332%", hasThis: false },
  { height: "0%", hasThis: false },
];

export default function WeeklyLearning() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "6px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <b>이번 주 학습</b>
            {' '}
            <span style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "13px", color: "var(--ink)" }}>
              <span className="cm-legend-sq cm-this"></span>
              이번 주
            </span>
            {' '}
            <span style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "13px", color: "var(--muted)" }}>
              <span className="cm-legend-sq cm-last"></span>
              지난주
            </span>
          </div>
          <span className="cm-small-link" onClick={() => navigate('/records/history')}>학습 기록 →</span>
        </div>
        <div className="cm-muted" style={{ marginBottom: "16px" }}>
          하루 평균{' '}
          <b style={{ color: "var(--ink)" }}>9.5문제</b>
          {' '}가장 많이 푼 날{' '}
          <b style={{ color: "var(--ink)" }}>화·목</b>
          {' '}지난주 같은 때보다{' '}
          <b style={{ color: "var(--good)" }}>+7문제</b>
        </div>
        <div className="wk-chart-wrap">
          <div className="wk-axis">
            <span>15</span>
            <span>10</span>
            <span>5</span>
            <span>0</span>
          </div>
          <div className="wk-chart">
            {COL_LIST.map((it, i) => (
              <div key={i} className="wk-col">
                <div className="wk-bars">
                  <div className="wk-bar wk-last" style={{ height: it.height }}></div>
                  {it.hasThis && (
                    <div className="wk-bar wk-this" style={{ height: it.height2 }}>
                      <span className="wk-val">{it.val}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="wk-daylabels">
          <div>월</div>
          <div>화</div>
          <div>수</div>
          <div className="cm-today">목 (오늘)</div>
          <div>금</div>
          <div>토</div>
          <div>일</div>
        </div>
      </div>
    </>
  );
}
