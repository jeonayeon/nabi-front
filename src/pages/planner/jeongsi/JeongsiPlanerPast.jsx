import { useNavigate } from 'react-router-dom';

/**
 * 정시 지난 플랜 보기 (7번)
 * URL: /jeongsiPlaner/past/:planId
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CARD_LIST = [
  { background: "#d98fa8", title: "국어", width: "85%", desc: "85%" },
  { background: "#a99bd6", title: "영어", width: "76%", desc: "76%" },
  { background: "#8aa3d9", title: "수학", width: "82%", desc: "82%" },
];
const DAYCOL_LIST = [
  {
    title: "월",
    marginBottom: "6px",
    marginTop: null,
    desc: "1/1",
    taskPills: [
      { done: true, hasBadgeSoft: true, text: "✓", background: "#a99bd6", text2: "수특 영어 듣기", desc: "20분" },
    ],
  },
  {
    title: "화",
    marginBottom: "6px",
    marginTop: null,
    desc: "2/2",
    taskPills: [
      { done: true, hasBadgeSoft: true, text: "✓", background: "#a99bd6", text2: "단어 50개 암기", desc: "60분" },
      { done: true, hasBadgeSoft: true, text: "✓", background: "#a99bd6", text2: "단어 50개 암기", desc: "60분" },
    ],
  },
  {
    title: "수",
    marginBottom: "6px",
    marginTop: null,
    desc: "3/3",
    taskPills: [
      { done: true, hasBadgeSoft: false, text: "✓", background: "#8aa3d9", text2: "개념 정리", desc: "40분" },
      { done: true, hasBadgeSoft: false, text: "✓", background: "#a99bd6", text2: "영단어 복습", desc: "20분" },
      { done: true, hasBadgeSoft: true, text: "✓", background: "#d98fa8", text2: "비문학 지문 풀이", desc: "60분" },
    ],
  },
  {
    title: "목",
    marginBottom: "6px",
    marginTop: null,
    desc: "0/1",
    taskPills: [
      { done: false, hasBadgeSoft: false, text: "☐", background: "#a99bd6", text2: "수특 영어 듣기", desc: "30분" },
    ],
  },
  { title: "금", marginBottom: null, marginTop: "10px", desc: "플랜 끝", taskPills: [] },
  { title: "토", marginBottom: null, marginTop: "10px", desc: "플랜 끝", taskPills: [] },
  { title: "일", marginBottom: null, marginTop: "10px", desc: "플랜 끝", taskPills: [] },
];

export default function JeongsiPlanerPast() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-theme-jeongsi">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">정시플랜</span>
              <span className="cm-small-link" onClick={() => navigate('/jeongsiPlaner/week')}>정시 플랜 ›</span>
            </div>
            <div className="ph-row">
              <h1 style={{ display: "inline", marginLeft: "8px" }}>1학기 기말고사까지</h1>
            </div>
            <p>종료 · 8.19 ~ 10.17 · 끝난 플랜 · 읽기만 할 수 있어요</p>
          </div>
        </div>
        <div className="cm-grid3" style={{ marginBottom: "16px" }}>
          <div className="cm-stat-box">
            <div className="cm-muted">전체 체크한 비율</div>
            <div className="cm-number">81%</div>
            <div className="cm-muted">612 / 756개</div>
          </div>
          <div className="cm-stat-box">
            <div className="cm-muted">범위 제안</div>
            <div className="cm-number">20 / 26</div>
            <div className="cm-muted">완료</div>
          </div>
          <div className="cm-stat-hl">
            <div className="cm-muted">플랜 일수</div>
            <div className="cm-number">28 / 28일</div>
            <div className="cm-muted">진행 일수 / 플랜 일수</div>
          </div>
        </div>
        <div className="cm-card" style={{ marginBottom: "16px" }}>
          <div className="cm-section-title" style={{ marginBottom: "10px" }}>과목별로 체크한 비율</div>
          {CARD_LIST.map((it, i) => (
            <div key={i} className="cm-flex-between" style={{ margin: "8px 0" }}>
              <span className="cm-dot" style={{ background: it.background }}></span>
              <b style={{ flex: 1 }}>{it.title}</b>
              <div className="cm-bar-bg" style={{ flex: 3, margin: "0 10px" }}>
                <div className="cm-bar-fill" style={{ width: it.width }}></div>
              </div>
              <span className="cm-muted">{it.desc}</span>
            </div>
          ))}
        </div>
        <div className="cm-flex-between" style={{ marginBottom: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span className="cm-small-link">‹</span>
            <b>5주차 · 마지막 주</b>
            <span className="cm-small-link">›</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span className="cm-muted">이 주 체크</span>
            <b>6 / 7</b>
            <div className="cm-bar-bg" style={{ width: "100px" }}>
              <div className="cm-bar-fill" style={{ width: "85.71428571428571%" }}></div>
            </div>
          </div>
        </div>
        <div className="cm-muted" style={{ marginBottom: "10px", fontSize: "12px" }}>
          <span className="cm-dot" style={{ background: "#d98fa8" }}></span>
          국어{' '}
          <span className="cm-dot" style={{ background: "#a99bd6" }}></span>
          영어{' '}
          <span className="cm-dot" style={{ background: "#8aa3d9" }}></span>
          수학&nbsp; · 지난 플랜은 읽기만 할 수 있어요 · ✓ 체크한 할 일, 빈칸은 체크 안 한 할 일
        </div>
        <div className="cm-row" style={{ alignItems: "flex-start" }}>
          <div className="cm-col" style={{ flex: 3, display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: "8px" }}>
            {DAYCOL_LIST.map((it, i) => (
              <div key={i} className="cm-daycol">
                <b>{it.title}</b>
                <div className="cm-muted" style={{ fontSize: "12px", marginBottom: it.marginBottom, marginTop: it.marginTop }}>{it.desc}</div>
                {it.taskPills.map((x, xi) => (
                  <div key={xi} className={`cm-task-pill${x.done ? ' cm-done' : ''}`}>
                    {x.hasBadgeSoft && (
                      <span className="cm-badge cm-badge-soft" style={{ fontSize: "9.5px" }}>범위 제안</span>
                    )}
                    <div className="cm-flex-between" style={{ gap: "4px", alignItems: "flex-start", marginTop: "2px" }}>
                      <span style={{ flex: 1 }}>
                        {x.text}{' '}
                        <span className="cm-dot" style={{ background: x.background }}></span>
                        {x.text2}
                      </span>
                    </div>
                    <div className="cm-muted" style={{ marginTop: "3px" }}>{x.desc}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="cm-col">
            <div className="cm-card">
              <b>주차별 흐름</b>
              <div className="cm-muted" style={{ margin: "6px 0 10px" }}>5주 · 체크 81%</div>
              <div className="cm-ritem">
                <span>1주차</span>
                <span className="cm-small-link">보기</span>
              </div>
              <div className="cm-ritem">
                <span>2주차</span>
                <span className="cm-small-link">보기</span>
              </div>
              <div className="cm-ritem">
                <span>3주차</span>
                <span className="cm-small-link">보기</span>
              </div>
              <div className="cm-ritem">
                <span>4주차</span>
                <span className="cm-small-link">보기</span>
              </div>
              <div className="cm-ritem">
                <span>5주차 (마지막)</span>
                <span className="cm-muted">보는 중</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
