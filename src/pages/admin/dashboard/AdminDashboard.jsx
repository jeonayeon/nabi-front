import { useAtom } from 'jotai';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';


/**
 * 관리자 대시보드
 * URL: /admin/dashboard
 */




/* ========== 탭 설정 (상수 — 변경 없음) ========== */
const TAB_CONFIG = [
  { key: "inquiry",  title: "미답변 문의",     to: "/admin/inquiries/list" },
  { key: "jokbo",    title: "검수 대기 족보",   to: "/admin/jokbo/list" },
  { key: "problem",  title: "검수 대기 문제",   to: "/admin/problemDb/list" },
  { key: "cert",     title: "대기 합격인증",    to: "/admin/certs/list" },
  { key: "aiError",  title: "AI 오류 미처리",   to: "/admin/aiUsage/errors" },
];

/* ========== AI 기능 그룹 (팀 DB feature_policy 기준) ==========
   ai_call_log.ai_fn_id → feature_policy.feature_code
   AI 호출 기능 17개를 6개 그룹으로 묶어서 도넛 색상 유지.
   (GRADING_*, UPLOAD_* 는 사용 제한 정책이라 AI 호출 로그에 안 쌓임) */
const FEATURE_GROUPS = [
  {
    label: "AI 채점", color: "#C97B6D",
    codes: ["AI_GRADING", "AI_GRADING_DESCRIPTIVE", "AI_GRADING_MATH", "AI_GRADING_OBJECTIVE"],
  },
  {
    label: "이미지·PDF 인식", color: "#3D6FB0",
    codes: ["AI_RECOGNITION"],
  },
  {
    label: "분석", color: "#C9A23D",
    codes: ["AI_WEAKNESS_ANALYSIS", "AI_LEVEL_TEST_ANALYSIS", "AI_JOKBO_ANALYSIS"],
  },
  {
    label: "학습 도우미", color: "#2E9A6E",
    codes: ["AI_ASK", "AI_HINT", "AI_CONCEPT", "AI_EXPLANATION", "AI_PRACTICE"],
  },
  {
    label: "플래너", color: "#8B5FC9",
    codes: ["AI_STUDY_PLAN", "AI_TEXTBOOK_PLAN"],
  },
  {
    label: "입시 컨설팅", color: "#B5602E",
    codes: ["AI_ADMISSION", "AI_ADMISSION_REANALYSIS"],
  },
];

/* 기능 코드별 한글명 (feature_policy.name 기준) — 오류 탭 등 개별 표시용 */
const FEATURE_NAME = {
  AI_ADMISSION: "AI 입시 컨설팅",
  AI_ADMISSION_REANALYSIS: "입시 플래너 재분석",
  AI_ASK: "AI에게 묻기",
  AI_CONCEPT: "AI 개념 카드 생성",
  AI_EXPLANATION: "AI 맞춤 해설 생성",
  AI_GRADING: "AI 채점",
  AI_GRADING_DESCRIPTIVE: "서술형 AI 채점",
  AI_GRADING_MATH: "수학 풀이 과정 AI 채점",
  AI_GRADING_OBJECTIVE: "객관식·단답형 AI 채점",
  AI_HINT: "단계별 AI 힌트",
  AI_JOKBO_ANALYSIS: "족보 경향 분석",
  AI_LEVEL_TEST_ANALYSIS: "레벨테스트 AI 분석",
  AI_PRACTICE: "AI 예제 문제 생성",
  AI_RECOGNITION: "이미지·PDF 문제 인식",
  AI_STUDY_PLAN: "AI 학습 플래너",
  AI_TEXTBOOK_PLAN: "교재 기반 AI 플래너",
  AI_WEAKNESS_ANALYSIS: "AI 심층 약점 분석",
};

/** 기능 코드 → 소속 그룹 (없으면 회색 '기타') */
const getFeatureGroup = (code) =>
  FEATURE_GROUPS.find((g) => g.codes.includes(code)) ?? { label: "기타", color: "#999" };

/* ========== 문제 review_status → 한글 라벨 ========== */
const QUESTION_TYPE_LABEL = {
  MULTIPLE_CHOICE: "객관식",
  SHORT_ANSWER: "단답형",
  ESSAY: "서술형",
};

/* ========== "처리 대기 현황" 리스트에 노출되는 영문 enum 한글화 ==========
   매핑 안 된 값은 원문 그대로 노출 (새 값 추가되면 여기에만 추가하면 됨) */
const labelOrRaw = (map) => (v) => map[v] || v || "-";

// 문의 카테고리 (inquiry.category) — 유저 파트와 동일한 값들
const INQUIRY_CATEGORY_LABEL = labelOrRaw({
  SERVICE: "서비스", BUG: "오류", ACCOUNT: "계정",
  PAYMENT: "결제", PAY: "결제",
  SOLVE: "문제 풀이", PLANNER: "플래너", CONSULT: "상담",
  ETC: "기타",
});

// 합격인증 전형/트랙 (admission_result.adm_type / track) — 알려진 값만, 새 값은 추가해주기
const CERT_ADM_TYPE_LABEL = labelOrRaw({
  SUSI: "수시", JEONGSI: "정시", TRANSFER: "편입", SPECIAL: "특별전형",
});
const CERT_TRACK_LABEL = labelOrRaw({
  EARLY: "조기", REGULAR: "정규", FIRST: "1차", SECOND: "2차",
});

// AI 오류 유형 — AdminAiErrors의 매핑과 동일하게 유지
const AI_ERROR_TYPE_LABEL = labelOrRaw({
  ResourceAccessException: "AI 서버 접속 실패",
  TIMEOUT: "시간 초과",
  RECOGNITION_FAIL: "인식 실패",
  GRADING_MISMATCH: "채점 불일치",
  RATE_LIMIT: "요청 한도 초과",
  INVALID_RESPONSE: "응답 형식 오류",
  UNKNOWN: "알 수 없음",
});


/* ========== SVG 차트 컴포넌트 ========== */

/** 도넛 차트 */
function DonutChart({ data, size = 180 }) {
  // fetch 완료 전(빈 배열) 렌더 시 total=0 → NaN 방지용 가드
  if (!data || data.length === 0) {
    return <div style={{ color: "#bbb", fontSize: 12.5 }}>데이터 없음</div>;
  }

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
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 36 }}>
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
      <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 150 }}>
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

/** 라인 차트 (최근 7일 호출 추이) — data: [{label, value}] */
function LineChart({ data, width = 410, height = 170 }) {
  // fetch 완료 전(빈 배열) 렌더 시 pts[-1].x 참조로 터지는 것 방지용 가드
  if (!data || data.length === 0) {
    return (
      <div style={{ width, height, display: "flex", alignItems: "center", justifyContent: "center", color: "#bbb", fontSize: 12.5 }}>
        데이터 없음
      </div>
    );
  }

  const padL = 36, padR = 16, padT = 16, padB = 28;
  const w = width - padL - padR, h = height - padT - padB;
  const max = Math.max(...data.map(d => d.value));
  const ceil = Math.max(Math.ceil(max / 10) * 10, 10);   // max=0일 때 0으로 나누기 방지

  const pts = data.map((d, i) => ({
    // 데이터가 1개뿐이면 (length-1)=0 → 가운데에 찍기
    x: data.length === 1 ? padL + w / 2 : padL + (i / (data.length - 1)) * w,
    y: padT + h - (d.value / ceil) * h,
    ...d,
  }));

  const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = linePath + ` L${pts[pts.length - 1].x},${padT + h} L${pts[0].x},${padT + h} Z`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map(r => ({
    y: padT + h - r * h,
    label: Math.round(r * ceil),
  }));

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto", display: "block" }}>{/* 카드 폭에 맞춰 늘어남 */}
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
          {/* "2026-12-10" → "12-10"만 표시 (겹침 방지) */}
          <text x={p.x} y={padT + h + 18} textAnchor="middle" fontSize="10.5" fill="#999">{p.label?.slice(5)}</text>
        </g>
      ))}
    </svg>
  );
}




/* ========== 메인 컴포넌트 ========== */
export default function AdminDashboard() {

  const [token, setToken] = useAtom(tokenAtom)

  const [memberCount, setMemberCount] = useState(0)
  const [questionCount, setQuestionCount] = useState(0)
  const [schoolCount, setSchoolCount] = useState(0)
  const [aiCost, setAiCost] = useState(0)

  const [donutData, setDonutData] = useState([])
  const [lineData, setLineData] = useState([])

  const [inquiryPending, setInquiryPending] = useState([])
  const [jokboPending, setJokboPending] = useState([])
  const [questionPending, setQuestionPending] = useState([])
  const [certPending, setCertPending] = useState([])
  const [aiErrorPending, setAiErrorPending] = useState([])

  // 탭 뱃지 카운트 — 별도 API에서 가져옴 (findTop3 리스트 length 아님)
  const [pendingCounts, setPendingCounts] = useState({
    inquiry: 0, jokbo: 0, problem: 0, cert: 0, aiError: 0,
  });

  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(0);
  const currentTab = TAB_CONFIG[activeTab];


  useEffect(() => {
    const fetchAll = async () => {
      const [member, question, school, cost, donut, line, aiError, inquiry, jokbo, questionPendingRes, cert, counts] =
        await Promise.all([
          kaxios(token, setToken).get("/admin/dashboard/memberCount"),
          kaxios(token, setToken).get("/admin/dashboard/questionCount"),
          kaxios(token, setToken).get("/admin/dashboard/schoolCount"),
          kaxios(token, setToken).get("/admin/dashboard/aiCallLogCost"),
          kaxios(token, setToken).get("/admin/dashboard/aiCallLogDonutChart"),
          kaxios(token, setToken).get("/admin/dashboard/aiCallLogLineChart"),
          kaxios(token, setToken).get("/admin/dashboard/aiCallLogError"),
          kaxios(token, setToken).get("/admin/dashboard/inquiryPending"),
          kaxios(token, setToken).get("/admin/dashboard/jokboPending"),
          kaxios(token, setToken).get("/admin/dashboard/questionPending"),
          kaxios(token, setToken).get("/admin/dashboard/admissionResultPending"),
          kaxios(token, setToken).get("/admin/dashboard/pendingCounts"),
        ]);

      setMemberCount(member.data)
      setQuestionCount(question.data)
      setSchoolCount(school.data)
      setAiCost(cost.data)

      // 도넛: 백엔드는 {label: ai_fn_id, value: 개수}만 줌
      // → 같은 그룹끼리 합산 + 한글 라벨/색상 입히기 (FEATURE_GROUPS 순서 유지)
      const grouped = {};
      donut.data.forEach((d) => {
        const g = getFeatureGroup(d.label);
        if (!grouped[g.label]) grouped[g.label] = { label: g.label, color: g.color, value: 0 };
        grouped[g.label].value += Number(d.value) || 0;
      });
      const order = [...FEATURE_GROUPS.map((g) => g.label), "기타"];
      setDonutData(
        Object.values(grouped)
          .filter((g) => g.value > 0)
          .sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label))
      )
      setLineData(line.data.slice(-7))   // 최근 7개만 사용 (x축 겹침 방지)

      setInquiryPending(inquiry.data)
      setJokboPending(jokbo.data)
      setQuestionPending(questionPendingRes.data)
      setCertPending(cert.data)
      setAiErrorPending(aiError.data)

      // 처리 대기 건수 — DB count 쿼리 결과 (리스트 length 아님)
      if (counts.data) setPendingCounts(counts.data);
    };
    fetchAll();
  }, []);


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
        <div style={S.statCard}>
          <div style={S.statLabel}>전체 회원 수</div>
          <div style={S.statValue}>{memberCount.toLocaleString()}명</div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>등록 문제 수</div>
          <div style={S.statValue}>{questionCount.toLocaleString()}문제</div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>등록 학교 수</div>
          <div style={S.statValue}>{schoolCount.toLocaleString()}교</div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>AI 총 사용 비용</div>
          <div style={S.statValue}>{aiCost.toLocaleString()}원</div>
        </div>
      </div>

      {/* ── 2행: 도넛차트 + 라인차트 ── */}
      <div style={S.chartRow}>
        <div style={S.chartCard}>
          <div style={S.chartTitle}>AI 기능별 사용 비율</div>
          <DonutChart data={donutData} />
        </div>
        <div style={S.chartCard}>
          <div style={S.chartTitle}>최근 7일 AI 호출 추이</div>
          <LineChart data={lineData} />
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
              onClick={() => setActiveTab(i)}
              onMouseEnter={() => setActiveTab(i)}   // 마우스만 올려도 해당 목록 표시
            >
              <div style={{ ...S.tabCount, color: activeTab === i ? "#D4968A" : "#333" }}>
                {pendingCounts[tab.key] ?? 0}
              </div>
              <div style={{ ...S.tabLabel, color: activeTab === i ? "#D4968A" : "#555" }}>
                {tab.title}
              </div>
            </div>
          ))}
        </div>

        {/* 선택된 탭의 리스트 — 탭별로 DTO가 달라서 각자 따로 렌더 */}
        <div style={S.listArea}>

          {currentTab.key === "inquiry" && inquiryPending.map((item, i) => (
            <div key={item.inquiryId ?? i} style={{ ...(i < inquiryPending.length - 1 ? S.listItem : S.listItemLast), cursor: "pointer" }}
                 onClick={() => navigate(`/admin/inquiries/detail?inquiryId=${item.inquiryId}`)}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={S.listLabel}>{item.title}</div>
                <div style={S.listSub}>{item.content}</div>
              </div>
              <span style={S.listTag}>{INQUIRY_CATEGORY_LABEL(item.category)}</span>
              <span style={S.listDate}>{item.createdAt}</span>
            </div>
          ))}

          {currentTab.key === "jokbo" && jokboPending.map((item, i) => (
            <div key={item.jokboId ?? i} style={{ ...(i < jokboPending.length - 1 ? S.listItem : S.listItemLast), cursor: "pointer" }}
                 onClick={() => navigate(`/admin/jokbo/detail?jokboId=${item.jokboId}`)}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={S.listLabel}>{item.subject}</div>
                <div style={S.listSub}>{item.fileName}</div>
              </div>
              {/* <span style={S.listTag}>{item.???}</span> */}
              <span style={S.listDate}>{item.createdAt}</span>
            </div>
          ))}

          {/* 문제 — QuestionDto: title, questionText, subjectCode, createdAt */}
          {currentTab.key === "problem" && questionPending.map((item, i) => (
            <div key={item.questionId ?? i} style={{ ...(i < questionPending.length - 1 ? S.listItem : S.listItemLast), cursor: "pointer" }}
                 onClick={() => navigate(`/admin/problemDb/problem?questionId=${item.questionId}`)}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={S.listLabel}>{item.title}</div>
                <div style={S.listSub}>{item.questionText}</div>
              </div>
              <span style={S.listTag}>
                {QUESTION_TYPE_LABEL[item.questionType] ?? item.subjectCode}
              </span>
              <span style={S.listDate}>{item.createdAt}</span>
            </div>
          ))}

          {/* 합격인증 — AdmissionResultDto: univName, majorName, admType, createdAt */}
          {currentTab.key === "cert" && certPending.map((item, i) => (
            <div key={item.proofId ?? i} style={{ ...(i < certPending.length - 1 ? S.listItem : S.listItemLast), cursor: "pointer" }}
                 onClick={() => navigate(`/admin/certs/detail?proofId=${item.proofId}`)}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={S.listLabel}>{item.univName} · {item.majorName}</div>
                <div style={S.listSub}>{CERT_ADM_TYPE_LABEL(item.admType)}</div>
              </div>
              <span style={S.listTag}>{CERT_TRACK_LABEL(item.track)}</span>
              <span style={S.listDate}>{item.createdAt}</span>
            </div>
          ))}

          {/* AI 오류 — AiCallLogDto: aiFnId, errorType, errorMessage, createdAt */}
          {currentTab.key === "aiError" && aiErrorPending.map((item, i) => (
            <div key={item.callId ?? i} style={{ ...(i < aiErrorPending.length - 1 ? S.listItem : S.listItemLast), cursor: "pointer" }}
                 onClick={() => navigate(`/admin/aiUsage/errors`)}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={S.listLabel}>{FEATURE_NAME[item.aiFnId] ?? item.aiFnId}</div>
                <div style={S.listSub}>{item.errorMessage}</div>
              </div>
              <span style={S.listTag}>{AI_ERROR_TYPE_LABEL(item.errorType)}</span>
              <span style={S.listDate}>{item.createdAt}</span>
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
