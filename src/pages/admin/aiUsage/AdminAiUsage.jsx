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
  if (!data.length) return null;

  const W = 680, H = 240;
  const L = 62, R = 52, T = 16, B = 48;
  const cW = W - L - R;
  const cH = H - T - B;
  const n = data.length;
  const gW = cW / n;
  const barW = 24;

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
        <text key={i} x={cx(i)} y={H - B + 22} textAnchor="middle" fontSize={11.5} fill="#888" fontFamily="inherit">{label}</text>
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
        setAiUsageList(data);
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
    acc.totalCalls += cur.totalCalls || 0;
    acc.failCount += cur.failCount || 0;
    acc.inputTokens += cur.inputTokens || 0;
    acc.outputTokens += cur.outputTokens || 0;
    acc.totalCost += cur.totalCost || 0;
    return acc;
  }, { totalCalls: 0, failCount: 0, inputTokens: 0, outputTokens: 0, totalCost: 0 });

  const STATS = [
    { label: "전체 AI 호출 수", value: `${stats.totalCalls.toLocaleString()}회` },
    { label: "AI 호출 성공률", value: stats.totalCalls ? `${((stats.totalCalls - stats.failCount) / stats.totalCalls * 100).toFixed(1)}%` : "0%" },
    { label: "AI 오류 건수", value: `${stats.failCount.toLocaleString()}건` },
    { label: "사용 토큰", value: `${(stats.inputTokens + stats.outputTokens).toLocaleString()}` },
    { label: "예상 AI 사용 비용", value: `₩${stats.totalCost.toLocaleString()}` },
  ];



  
  // 차트 데이터: aiUsageList → { cost, calls } 배열로 변환
  const chartData = aiUsageList.map(item => ({
    cost: item.totalCost || 0,
    calls: item.totalCalls || 0,
  }));

  // X축 라벨: API의 name 필드
  const chartLabels = aiUsageList.map(item => item.name);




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
            {aiUsageList.map((row, i) => (
              <tr key={i}>
                <td>{row.name}</td>
                <td>{(row.totalCalls || 0).toLocaleString()}</td>
                <td>{(row.failCount || 0).toLocaleString()}</td>
                <td>{row.totalCalls ? `${(((row.totalCalls - row.failCount) / row.totalCalls) * 100).toFixed(1)}%` : "0%"}</td>
                <td>{(row.inputTokens || 0).toLocaleString()}</td>
                <td>{(row.outputTokens || 0).toLocaleString()}</td>
                <td>₩{(row.totalCost || 0).toLocaleString()}</td>
                <td>₩{row.totalCalls ? (row.totalCost / row.totalCalls).toFixed(1) : "0"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}