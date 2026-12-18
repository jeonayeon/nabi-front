import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';



/**
 * AI 사용량 현황
 * URL: /admin/aiUsage/usage
 */


const TAB_LIST = [
  { on: true,  to: "/admin/aiUsage/usage",  tab: "사용량 현황" },
  { on: false, to: "/admin/aiUsage/errors", tab: "AI 오류 관리" },
];


/* ========== AI 기능 코드 → 한글명 (팀 DB feature_policy.name 기준) ==========
   ai_call_log.ai_fn_id = feature_policy.feature_code
   순서 = 표/차트 정렬 순서 (그룹별로 묶어서 나열) */
const FEATURE_NAME = {
  AI_GRADING: "AI 채점",
  AI_GRADING_OBJECTIVE: "객관식·단답형 AI 채점",
  AI_GRADING_DESCRIPTIVE: "서술형 AI 채점",
  AI_GRADING_MATH: "수학 풀이 과정 AI 채점",
  AI_RECOGNITION: "이미지·PDF 문제 인식",
  AI_WEAKNESS_ANALYSIS: "AI 심층 약점 분석",
  AI_LEVEL_TEST_ANALYSIS: "레벨테스트 AI 분석",
  AI_JOKBO_ANALYSIS: "족보 경향 분석",
  AI_ASK: "AI에게 묻기",
  AI_HINT: "단계별 AI 힌트",
  AI_CONCEPT: "AI 개념 카드 생성",
  AI_EXPLANATION: "AI 맞춤 해설 생성",
  AI_PRACTICE: "AI 예제 문제 생성",
  AI_STUDY_PLAN: "AI 학습 플래너",
  AI_TEXTBOOK_PLAN: "교재 기반 AI 플래너",
  AI_ADMISSION: "AI 입시 컨설팅",
  AI_ADMISSION_REANALYSIS: "입시 플래너 재분석",
};
const FEATURE_ORDER = Object.keys(FEATURE_NAME);

/** API의 name 필드가 기능 코드면 한글명으로, 이미 한글명이면 그대로 */
const featureLabel = (name) => FEATURE_NAME[name] ?? name ?? "-";

/** 정렬 키: 코드든 한글명이든 FEATURE_ORDER 위치를 찾고, 모르면 맨 뒤 */
const featureOrder = (name) => {
  const byCode = FEATURE_ORDER.indexOf(name);
  if (byCode >= 0) return byCode;
  const byName = FEATURE_ORDER.findIndex((c) => FEATURE_NAME[c] === name);
  return byName >= 0 ? byName : 999;
};




// ------------------ 이 페이지에서만 쓰는 CSS 디자인 --------------------------
const CORAL = "#D4968A";
const CORAL_SOFT = "rgba(212,150,138,0.72)";
const LINE_CLR = "#555";

/* ── Y축 보기 좋은 간격 ── */
function niceStep(max, ticks) {
  if (max === 0) return 1;
  const rough = max / ticks;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const frac = rough / pow;
  let nice;
  if (frac <= 1.5) nice = 1;
  else if (frac <= 3) nice = 2;
  else if (frac <= 7) nice = 5;
  else nice = 10;
  return nice * pow;
}

/* ── 듀얼 축 차트 (막대 = 비용, 선 = 호출수) ── */
function DualChart({ data, labels }) {
  if (!data.length) {
    return <div style={{ padding: "40px 0", textAlign: "center", color: "#bbb", fontSize: 12.5 }}>데이터 없음</div>;
  }

  const W = 680, H = 240;
  const L = 62, R = 52, T = 16, B = 48;
  const cW = W - L - R;
  const cH = H - T - B;
  const n = data.length;
  const gW = cW / n;
  const barW = Math.min(24, gW * 0.6);           // 기능이 많아져도 막대가 겹치지 않게
  const labelSize = n > 8 ? 9.5 : 11.5;          // 기능이 많으면 라벨 글자 축소

  const rawCostMax = Math.max(...data.map(d => d.cost));
  const rawCallMax = Math.max(...data.map(d => d.calls));
  const costStep = niceStep(rawCostMax * 1.15, 4);
  const callStep = niceStep(rawCallMax * 1.15, 4);
  const costMax  = Math.ceil((rawCostMax * 1.15) / costStep) * costStep || 1;
  const callMax  = Math.ceil((rawCallMax * 1.15) / callStep) * callStep || 1;

  const costY = (v) => T + cH - (v / costMax) * cH;
  const callY = (v) => T + cH - (v / callMax) * cH;
  const cx    = (i) => L + gW * i + gW / 2;

  const gridN = 4;
  const grids = [];
  for (let i = 0; i <= gridN; i++) {
    const cv = Math.round((costMax / gridN) * i);
    const av = Math.round((callMax / gridN) * i);
    grids.push({
      y: costY(cv),
      cLabel: cv >= 1000 ? `₩${(cv / 1000).toFixed(cv % 1000 ? 1 : 0)}K` : `₩${cv}`,
      aLabel: av.toLocaleString(),
    });
  }

  const pts = data.map((d, i) => `${cx(i)},${callY(d.calls)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block" }}>
      {/* 그리드 */}
      {grids.map((g, i) => (
        <g key={i}>
          <line x1={L} x2={W - R} y1={g.y} y2={g.y} stroke="#ececec" strokeWidth={1} />
          {i > 0 && <text x={L - 10} y={g.y + 3.5} textAnchor="end" fontSize={10} fill="#bbb" fontFamily="inherit">{g.cLabel}</text>}
          {i > 0 && <text x={W - R + 10} y={g.y + 3.5} textAnchor="start" fontSize={10} fill="#bbb" fontFamily="inherit">{g.aLabel}</text>}
        </g>
      ))}

      {/* 막대 */}
      {data.map((d, i) => {
        const x = cx(i) - barW / 2;
        const h = Math.max((d.cost / costMax) * cH, 3);
        const y = T + cH - h;
        const r = 4;
        const path = `M${x},${y + r} Q${x},${y} ${x + r},${y} L${x + barW - r},${y} Q${x + barW},${y} ${x + barW},${y + r} L${x + barW},${T + cH} L${x},${T + cH} Z`;
        return (
          <path key={`b${i}`} d={path} fill={CORAL_SOFT}>
            <title>{labels[i]}: ₩{d.cost.toLocaleString()}</title>
          </path>
        );
      })}

      {/* 선 */}
      <polyline points={pts} fill="none" stroke={LINE_CLR} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      {data.map((d, i) => (
        <g key={`d${i}`}>
          <circle cx={cx(i)} cy={callY(d.calls)} r={5.5} fill="#fff" />
          <circle cx={cx(i)} cy={callY(d.calls)} r={4} fill={LINE_CLR}>
            <title>{labels[i]}: {d.calls.toLocaleString()}회</title>
          </circle>
        </g>
      ))}

      {/* X축 */}
      {labels.map((label, i) => (
        <text key={i} x={cx(i)} y={H - B + 22} textAnchor="middle" fontSize={labelSize} fill="#888" fontFamily="inherit">{label}</text>
      ))}
    </svg>
  );
}

/* ── 스타일 ── */
const S = {
  statGrid: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14, marginBottom: 32 },
  statCard: {
    background: "#fff", borderRadius: 12, padding: "20px 16px", textAlign: "center",
    border: "1px solid #eee", boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
  },
  statLabel: { fontSize: 12, color: "#aaa", marginBottom: 8, letterSpacing: 0.3 },
  statValue: { fontSize: 22, fontWeight: 700, color: "#222" },
  chartHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 10 },
  chartTitle: { fontSize: 15, fontWeight: 600, color: "#333" },
  legendWrap: { display: "inline-flex", alignItems: "center", gap: 14, marginLeft: 16 },
  legendItem: { display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11.5, color: "#999" },
  sectionTitle: { fontSize: 14, fontWeight: 600, color: "#333", marginTop: 32, marginBottom: 14 },
  codeSub: { display: "block", fontSize: 10.5, color: "#bbb", marginTop: 2 },
};


// ----------------------------------------------------------------------------



/* ── 메인 ── */
export default function AdminAiUsage() {

  const [token, setToken] = useAtom(tokenAtom);
  const [aiUsageList, setAiUsageList] = useState([]);
  const navigate = useNavigate();

  const submit = () => {
    kaxios(token, setToken).post("/admin/aiUsageList", null)
      .then(res => res.data)
      .then(data => {
        // 팀 DB 기능 순서(채점 → 인식 → 분석 → 학습 → 플래너 → 입시)로 정렬
        const sorted = [...(data ?? [])].sort((a, b) => featureOrder(a.name) - featureOrder(b.name));
        setAiUsageList(sorted);
      })
      .catch(err => {
        console.log(err);
      });
  };

  useEffect(() => {
    submit();
  }, []);


  // 요약 통계: reduce로 합산
  const stats = aiUsageList.reduce((acc, cur) => {
    acc.totalCalls += Number(cur.totalCalls) || 0;
    acc.failCount += Number(cur.failCount) || 0;
    acc.inputTokens += Number(cur.inputTokens) || 0;
    acc.outputTokens += Number(cur.outputTokens) || 0;
    acc.totalCost += Number(cur.totalCost) || 0;
    return acc;
  }, { totalCalls: 0, failCount: 0, inputTokens: 0, outputTokens: 0, totalCost: 0 });

  const STATS = [
    { label: "전체 AI 호출 수", value: `${stats.totalCalls.toLocaleString()}회` },
    { label: "AI 호출 성공률", value: stats.totalCalls ? `${((stats.totalCalls - stats.failCount) / stats.totalCalls * 100).toFixed(1)}%` : "0%" },
    { label: "AI 오류 건수", value: `${stats.failCount.toLocaleString()}건` },
    { label: "사용 토큰", value: `${(stats.inputTokens + stats.outputTokens).toLocaleString()}` },
    { label: "예상 AI 사용 비용", value: `₩${Math.round(stats.totalCost).toLocaleString()}` },
  ];




  // 차트 데이터: aiUsageList → { cost, calls } 배열로 변환
  const chartData = aiUsageList.map(item => ({
    cost: Number(item.totalCost) || 0,
    calls: Number(item.totalCalls) || 0,
  }));

  // X축 라벨: 기능 코드 → 한글명
  const chartLabels = aiUsageList.map(item => featureLabel(item.name));




  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <rect className="cm-i-fill" height="12" rx="2" width="12" x="6" y="6" />
                  <rect height="12" rx="2" width="12" x="6" y="6" />
                  <path d="M9.5 9.5h5v5h-5zM9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3" />
                </svg>
              </span>
              AI 사용량·오류 관리
            </h1>
          </div>
          <p>AI 기능별 호출량·비용·오류를 모니터링하고 기능을 제어합니다.</p>
        </div>
      </div>

      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => navigate(it.to)}>{it.tab}</div>
        ))}
      </div>

      <div className="cm-card">
        {/* 요약 통계 */}
        <div style={S.statGrid}>
          {STATS.map((s, i) => (
            <div key={i} style={S.statCard}>
              <div style={S.statLabel}>{s.label}</div>
              <div style={S.statValue}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* 차트 헤더 */}
        <div style={S.chartHeader}>
          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
            <span style={S.chartTitle}>기능별 비용·호출 추이</span>
            <span style={S.legendWrap}>
              <span style={S.legendItem}>
                <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: CORAL_SOFT }} /> 비용
              </span>
              <span style={S.legendItem}>
                <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: LINE_CLR }} /> 호출수
              </span>
            </span>
          </div>
        </div>

        {/* 차트 */}
        <DualChart data={chartData} labels={chartLabels} />

        {/* 테이블 */}
        <div style={S.sectionTitle}>기능별 상세</div>
        <table>
          <thead>
            <tr>
              <th>AI 기능</th>
              <th>호출 수</th>
              <th>실패 수</th>
              <th>성공률</th>
              <th>입력 토큰</th>
              <th>출력 토큰</th>
              <th>예상 비용</th>
              <th>호출당 비용</th>
            </tr>
          </thead>
          <tbody>
            {aiUsageList.map((row, i) => {
              const calls = Number(row.totalCalls) || 0;
              const fails = Number(row.failCount) || 0;
              const cost  = Number(row.totalCost) || 0;
              return (
                <tr key={row.name ?? i}>
                  <td>
                    {featureLabel(row.name)}
                    {FEATURE_NAME[row.name] && <span style={S.codeSub}>{row.name}</span>}
                  </td>
                  <td>{calls.toLocaleString()}</td>
                  <td>{fails.toLocaleString()}</td>
                  <td>{calls ? `${(((calls - fails) / calls) * 100).toFixed(1)}%` : "0%"}</td>
                  <td>{(Number(row.inputTokens) || 0).toLocaleString()}</td>
                  <td>{(Number(row.outputTokens) || 0).toLocaleString()}</td>
                  <td>₩{Math.round(cost).toLocaleString()}</td>
                  <td>₩{calls ? (cost / calls).toFixed(1) : "0"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
