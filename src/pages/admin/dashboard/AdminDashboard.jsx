import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * 관리자 대시보드
 * URL: /admin/dashboard
 */

/* ========== 탭 설정 (상수 — 변경 없음) ========== */
const TAB_CONFIG = [
  { key: "inquiry",  title: "미답변 문의",     to: "/admin/inquiry" },
  { key: "jokbo",    title: "검수 대기 족보",   to: "/admin/jokbo" },
  { key: "problem",  title: "검수 대기 문제",   to: "/admin/problem" },
  { key: "cert",     title: "대기 합격인증",    to: "/admin/cert" },
  { key: "aiError",  title: "AI 오류 미처리",   to: "/admin/aiUsage/errors" },
];

/* ========== 더미 데이터 (나중에 API 연결 시 삭제) ========== */
const DUMMY_STATS = [
  { label: "전체 회원 수", value: "127명" },
  { label: "등록 문제 수", value: "1,842문제" },
  { label: "등록 학교 수", value: "24교" },
  { label: "AI 총 사용 비용", value: "₩18,240" },
];

const DUMMY_DONUT = [
  { label: "AI 채점",       value: 48, color: "#D4968A" },
  { label: "이미지·PDF 인식", value: 32, color: "#E8B4A6" },
  { label: "약점 분석",      value: 18, color: "#A8C5DA" },
  { label: "맞춤 문제 추천",  value: 9,  color: "#B8D4BE" },
  { label: "플래너 생성",     value: 6,  color: "#D4C5A0" },
  { label: "입시 컨설팅",     value: 4,  color: "#C0B0D4" },
];

const DUMMY_DAILY = [
  { day: "12/8",  count: 14 },
  { day: "12/9",  count: 22 },
  { day: "12/10", count: 18 },
  { day: "12/11", count: 31 },
  { day: "12/12", count: 25 },
  { day: "12/13", count: 19 },
  { day: "12/14", count: 27 },
];

const DUMMY_PENDING = {
  inquiry: {
    count: 3,
    items: [
      { id: 12, label: "AI 채점 결과가 이상해요", sub: "박지민 · 프리미엄", date: "12/14 14:22", tag: "AI 오류" },
      { id: 11, label: "플래너 일정 수정이 안됩니다", sub: "이수현 · 베이직", date: "12/13 19:05", tag: "기능 문의" },
      { id: 10, label: "결제했는데 프리미엄 적용이 안돼요", sub: "최유진 · 프리미엄", date: "12/13 11:30", tag: "결제" },
    ],
  },
  jokbo: {
    count: 5,
    items: [
      { id: 44, label: "2026 1학기 수학 기말", sub: "한영고 · 3페이지 · 김OO 등록", date: "12/14 09:41" },
      { id: 43, label: "2026 1학기 영어 중간", sub: "대일고 · 5페이지 · 박OO 등록", date: "12/13 16:12" },
      { id: 42, label: "2026 1학기 국어 기말", sub: "반포고 · 4페이지 · 정OO 등록", date: "12/12 21:33" },
    ],
  },
  problem: {
    count: 12,
    items: [
      { id: 231, label: "미적분 — 함수의 연속성", sub: "수학 · 3문항 · 난이도 상", date: "12/14 10:15", tag: "수학" },
      { id: 228, label: "빈칸추론 모의고사형", sub: "영어 · 5문항 · 난이도 중", date: "12/13 15:48", tag: "영어" },
      { id: 225, label: "비문학 독해 — 과학 지문", sub: "국어 · 4문항 · 난이도 중", date: "12/12 13:20", tag: "국어" },
    ],
  },
  cert: {
    count: 2,
    items: [
      { id: 8, label: "김OO — 서울대 경영학과", sub: "수시 · 합격증 첨부 · 쿠폰 미지급", date: "12/13 17:50" },
      { id: 7, label: "이OO — 연세대 컴퓨터공학과", sub: "정시 · 합격증 첨부 · 쿠폰 미지급", date: "12/11 09:22" },
    ],
  },
  aiError: {
    count: 4,
    items: [
      { id: 97, label: "AI 채점 — 응답 타임아웃", sub: "callId: 97 · 사용자: 박지민 · 비용 ₩280", date: "12/14 14:18", tag: "TIMEOUT" },
      { id: 93, label: "약점 분석 — JSON 파싱 실패", sub: "callId: 93 · 사용자: 이수현 · 비용 ₩360", date: "12/13 18:45", tag: "PARSE_ERROR" },
      { id: 88, label: "이미지 인식 — 외부 API 500", sub: "callId: 88 · 사용자: 최유진 · 비용 ₩120", date: "12/12 11:02", tag: "API_ERROR" },
    ],
  },
};


/* ========== SVG 차트 컴포넌트 ========== */

/** 도넛 차트 */
function DonutChart({ data, size = 180 }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const cx = size / 2, cy = size / 2, r = 68, strokeW = 32;
  let cumulative = 0;
  const circumference = 2 * Math.PI * r;

  const arcs = data.map((d) => {
    const ratio = d.value / total;
    const offset = circumference * (1 - ratio);
    const rotation = (cumulative / total) * 360 - 90;
    cumulative += d.value;
    return { ...d, ratio, offset, rotation };
  });

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {arcs.map((a, i) => (
          <circle
            key={i} cx={cx} cy={cy} r={r} fill="none"
            stroke={a.color} strokeWidth={strokeW}
            strokeDasharray={`${circumference}`}
            strokeDashoffset={a.offset}
            transform={`rotate(${a.rotation} ${cx} ${cy})`}
            style={{ transition: "stroke-dashoffset 0.5s" }}
          />
        ))}
        <text x={cx} y={cy - 6} textAnchor="middle" fontSize="22" fontWeight="700" fill="#222">{total}</text>
        <text x={cx} y={cy + 14} textAnchor="middle" fontSize="11" fill="#aaa">총 호출</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {data.map((d, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "#555" }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: d.color, flexShrink: 0 }} />
            <span>{d.label}</span>
            <span style={{ color: "#aaa", marginLeft: "auto" }}>{Math.round((d.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 라인 차트 (최근 7일 호출 추이) */
function LineChart({ data, width = 380, height = 170 }) {
  const padL = 36, padR = 16, padT = 16, padB = 28;
  const w = width - padL - padR, h = height - padT - padB;
  const max = Math.max(...data.map(d => d.count));
  const ceil = Math.ceil(max / 10) * 10;

  const pts = data.map((d, i) => ({
    x: padL + (i / (data.length - 1)) * w,
    y: padT + h - (d.count / ceil) * h,
    ...d,
  }));

  const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = linePath + ` L${pts[pts.length - 1].x},${padT + h} L${pts[0].x},${padT + h} Z`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map(r => ({
    y: padT + h - r * h,
    label: Math.round(r * ceil),
  }));

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {gridLines.map((g, i) => (
        <g key={i}>
          <line x1={padL} x2={padL + w} y1={g.y} y2={g.y} stroke="#f0f0f0" strokeWidth="1" />
          <text x={padL - 6} y={g.y + 4} textAnchor="end" fontSize="10" fill="#bbb">{g.label}</text>
        </g>
      ))}
      <path d={areaPath} fill="#D4968A" opacity="0.1" />
      <path d={linePath} fill="none" stroke="#D4968A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="4" fill="#fff" stroke="#D4968A" strokeWidth="2" />
          <text x={p.x} y={padT + h + 18} textAnchor="middle" fontSize="10.5" fill="#999">{p.day}</text>
        </g>
      ))}
    </svg>
  );
}


/* ========== 스타일 ========== */
const S = {
  statGrid: {
    display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24,
  },
  statCard: {
    background: "#fff", borderRadius: 12, padding: "22px 16px", textAlign: "center",
    border: "1px solid #eee", boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
  },
  statLabel: { fontSize: 12, color: "#aaa", marginBottom: 10, letterSpacing: 0.3 },
  statValue: { fontSize: 22, fontWeight: 700, color: "#222" },

  chartRow: {
    display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18,
  },
  chartCard: {
    background: "#fff", borderRadius: 12, padding: "18px 20px",
    border: "1px solid #eee", boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
  },
  chartTitle: { fontSize: 13.5, fontWeight: 600, color: "#444", marginBottom: 14 },

  /* 처리 대기 — 탭 + 리스트 */
  pendingSection: { marginBottom: 8 },
  tabRow: {
    display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 0, marginBottom: 0,
  },
  tab: {
    padding: "14px 0", textAlign: "center", cursor: "pointer",
    borderBottom: "2px solid transparent", transition: "all 0.15s",
  },
  tabActive: {
    padding: "14px 0", textAlign: "center", cursor: "pointer",
    borderBottom: "2px solid #D4968A", background: "#fdf8f7",
  },
  tabCount: { fontSize: 22, fontWeight: 700, marginBottom: 4 },
  tabLabel: { fontSize: 12 },
  listArea: {
    background: "#fafafa", borderRadius: "0 0 8px 8px", padding: "14px 18px",
    minHeight: 130,
  },
  listItem: {
    display: "flex", alignItems: "center", gap: 10,
    padding: "10px 0", borderBottom: "1px solid #eee",
  },
  listItemLast: {
    display: "flex", alignItems: "center", gap: 10,
    padding: "10px 0",
  },
  listLabel: { fontSize: 13.5, fontWeight: 500, color: "#333", marginBottom: 2 },
  listSub: { fontSize: 11.5, color: "#999" },
  listTag: {
    fontSize: 10.5, color: "#D4968A", background: "#fdf0ed",
    borderRadius: 4, padding: "2px 8px", whiteSpace: "nowrap", fontWeight: 500,
  },
  listDate: { fontSize: 11, color: "#bbb", whiteSpace: "nowrap" },
  listMore: {
    display: "block", textAlign: "center", fontSize: 12.5, color: "#D4968A",
    marginTop: 12, cursor: "pointer", padding: "4px 0",
  },
};


/* ========== 메인 컴포넌트 ========== */
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);

  /* ── state: 나중에 API 연결 시 useEffect로 교체 ── */
  const [stats] = useState(DUMMY_STATS);
  const [donutData] = useState(DUMMY_DONUT);
  const [dailyCalls] = useState(DUMMY_DAILY);
  const [pendingData] = useState(DUMMY_PENDING);

  const currentTab = TAB_CONFIG[activeTab];
  const currentPending = pendingData[currentTab.key];

  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <rect className="cm-i-fill" height="8" width="3" x="5" y="11" />
                  <rect className="cm-i-fill" height="12" width="3" x="14" y="7" />
                  <path d="M3 20h18M5 19v-8h3v8M9.5 19V4h3v15M14 19V7h3v12" />
                </svg>
              </span>
              대시보드
            </h1>
          </div>
          <p>서비스 전체 운영 현황을 한눈에 확인합니다.</p>
        </div>
      </div>

      {/* ── 1행: 핵심 지표 카드 ── */}
      <div style={S.statGrid}>
        {stats.map((s, i) => (
          <div key={i} style={S.statCard}>
            <div style={S.statLabel}>{s.label}</div>
            <div style={S.statValue}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* ── 2행: 도넛차트 + 라인차트 ── */}
      <div style={S.chartRow}>
        <div style={S.chartCard}>
          <div style={S.chartTitle}>AI 기능별 사용 비율</div>
          <DonutChart data={donutData} />
        </div>
        <div style={S.chartCard}>
          <div style={S.chartTitle}>최근 7일 AI 호출 추이</div>
          <LineChart data={dailyCalls} />
        </div>
      </div>

      {/* ── 3행: 처리 대기 현황 (탭 + 리스트) ── */}
      <div className="cm-card" style={S.pendingSection}>
        <div className="cm-section-title">처리 대기 현황</div>

        {/* 탭 5개 */}
        <div style={S.tabRow}>
          {TAB_CONFIG.map((tab, i) => (
            <div
              key={tab.key}
              style={activeTab === i ? S.tabActive : S.tab}
              onMouseEnter={() => setActiveTab(i)}
            >
              <div style={{ ...S.tabCount, color: activeTab === i ? "#D4968A" : "#333" }}>
                {pendingData[tab.key]?.count ?? 0}
              </div>
              <div style={{ ...S.tabLabel, color: activeTab === i ? "#D4968A" : "#555" }}>
                {tab.title}
              </div>
            </div>
          ))}
        </div>

        {/* 선택된 탭의 리스트 */}
        <div style={S.listArea}>
          {currentPending?.items.map((item, ii) => (
            <div key={item.id} style={ii < currentPending.items.length - 1 ? S.listItem : S.listItemLast}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={S.listLabel}>{item.label}</div>
                <div style={S.listSub}>{item.sub}</div>
              </div>
              {item.tag && <span style={S.listTag}>{item.tag}</span>}
              <span style={S.listDate}>{item.date}</span>
            </div>
          ))}
          <span style={S.listMore} onClick={() => navigate(currentTab.to)}>
            전체 보기 →
          </span>
        </div>
      </div>
    </>
  );
}