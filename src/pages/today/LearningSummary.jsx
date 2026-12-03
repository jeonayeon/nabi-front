/**
 * TOD-02 · 학습 요약 카드 4종
 * URL: /today
 * 정의서: 용택_오늘의 학습 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const STAT_BOX_LIST = [
  { desc: "이번 주 푼 문제", number: "38문제", desc2: "지난주 같은 때보다 +7" },
  { desc: "이번 주 정답률", number: "68%", desc2: "지난주보다 +4%p" },
  { desc: "내신 평균", number: "1.9등급", desc2: "2학기 진행 중 추정 · 5등급제" },
  { desc: "모의고사 평균", number: "2.3등급", desc2: "9월 학력평가 기준" },
];

export default function LearningSummary() {
  return (
    <>
      <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: "16px" }}>
        {STAT_BOX_LIST.map((it, i) => (
          <div key={i} className="cm-stat-box">
            <div className="cm-muted">{it.desc}</div>
            <div className="cm-number">{it.number}</div>
            <div className="cm-muted">{it.desc2}</div>
          </div>
        ))}
      </div>
    </>
  );
}
