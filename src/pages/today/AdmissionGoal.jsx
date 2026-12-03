/**
 * TOD-07 · 입시 목표
 * URL: /today
 * 정의서: 용택_오늘의 학습 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CARD_LIST = [
  { text: "△△대학교 컴퓨터공학과" },
  { text: "◎◎대학교" },
  { text: "데이터사이언스학과" },
];

export default function AdmissionGoal() {
  return (
    <>
      <div className="cm-card">
        <b>입시 목표</b>
        <div className="cm-muted" style={{ marginBottom: "8px" }}>11월 11일 상담 기준</div>
        <div className="cm-flex-between" style={{ padding: "6px 0" }}>
          <span>○○대학교 △△학과</span>
          <span className="cm-badge cm-vd vd-try">소신</span>
        </div>
        <div className="cm-flex-between" style={{ padding: "6px 0" }}>
          <span>□□대학교 ◇◇학과</span>
          <span className="cm-badge cm-vd vd-fit">적정</span>
        </div>
        {CARD_LIST.map((it, i) => (
          <div key={i} className="cm-flex-between" style={{ padding: "6px 0" }}>
            <span>{it.text}</span>
            <span className="cm-badge cm-vd vd-none">판정 전</span>
          </div>
        ))}
      </div>
    </>
  );
}
