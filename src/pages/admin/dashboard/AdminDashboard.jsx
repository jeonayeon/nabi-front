import { useNavigate } from 'react-router-dom';

/**
 * 관리자 대시보드
 * URL: /admin/dashboard
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const STAT_BOX_LIST = [
  { desc: "전체 회원 수", hilite: "4,281명", desc2: "+38 이번 주" },
  { desc: "활성 구독자", hilite: "1,562명", desc2: "프리미엄 전환율 36.5%" },
  { desc: "이번 달 매출", hilite: "₩29,432,800", desc2: "전월 대비 +6.2%" },
  { desc: "오늘 신규 가입", hilite: "27명", desc2: "레벨테스트 완료 19명" },
];
const TR_LIST = [
  { text: "DAU (일 활성 회원)", text2: "512명", text3: "455명", text4: "+8.4%" },
  { text: "평균 문제풀이 수", text2: "6.2문제/인", text3: "5.8문제/인", text4: "+3.1%" },
  { text: "AI 채점 호출 수", text2: "1,248회", text3: "1,120회", text4: "+9.7%" },
  { text: "신규 가입 전환율", text2: "62%", text3: "58%", text4: "+2.0%p" },
];
const TR_LIST_2 = [
  { text: "AI 채점", text2: "1,248회", text3: "₩6,160" },
  { text: "이미지·PDF 인식", text2: "864회", text3: "₩2,712" },
  { text: "약점 분석", text2: "426회", text3: "₩3,008" },
  { text: "맞춤 문제 추천", text2: "176회", text3: "₩744" },
  { text: "플래너 생성", text2: "102회", text3: "₩1,208" },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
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
      <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: "16px" }}>
        {STAT_BOX_LIST.map((it, i) => (
          <div key={i} className="cm-stat-box">
            <div className="cm-muted">{it.desc}</div>
            <div className="cm-number">
              <span className="cm-hilite">{it.hilite}</span>
            </div>
            <div className="cm-muted">{it.desc2}</div>
          </div>
        ))}
      </div>
      <div className="cm-row">
        <div className="cm-col cm-card" style={{ flex: 1.6 }}>
          <div className="cm-section-title">일별 활성 회원 추이 (최근 7일)</div>
          <svg className="cm-chart" viewBox="0 0 620 180">
            <line stroke="#ECE8E0" x1="34" x2="610" y1="10" y2="10" />
            <line stroke="#ECE8E0" x1="34" x2="610" y1="85" y2="85" />
            <line stroke="#ECE8E0" x1="34" x2="610" y1="160" y2="160" />
            <polyline fill="none" points="34,55.040760869565204 130,48.41711956521739 226,57.84307065217391 322,44.08627717391304 418,40.26494565217391 514,33.13179347826085 610,29.565217391304333" stroke="var(--ch-main)" strokeWidth="2.5" />
            <circle cx="34" cy="55.040760869565204" fill="var(--ch-main)" r="4" stroke="#fff" strokeWidth="2" />
            <circle cx="130" cy="48.41711956521739" fill="var(--ch-main)" r="4" stroke="#fff" strokeWidth="2" />
            <circle cx="226" cy="57.84307065217391" fill="var(--ch-main)" r="4" stroke="#fff" strokeWidth="2" />
            <circle cx="322" cy="44.08627717391304" fill="var(--ch-main)" r="4" stroke="#fff" strokeWidth="2" />
            <circle cx="418" cy="40.26494565217391" fill="var(--ch-main)" r="4" stroke="#fff" strokeWidth="2" />
            <circle cx="514" cy="33.13179347826085" fill="var(--ch-main)" r="4" stroke="#fff" strokeWidth="2" />
            <circle cx="610" cy="29.565217391304333" fill="var(--ch-main)" r="4" stroke="#fff" strokeWidth="2" />
            <text fill="#6B675F" fontSize="10" x="20" y="178">11/12</text>
            <text fill="#6B675F" fontSize="10" x="116" y="178">11/13</text>
            <text fill="#6B675F" fontSize="10" x="212" y="178">11/14</text>
            <text fill="#6B675F" fontSize="10" x="308" y="178">11/15</text>
            <text fill="#6B675F" fontSize="10" x="404" y="178">11/16</text>
            <text fill="#6B675F" fontSize="10" x="500" y="178">11/17</text>
            <text fill="#6B675F" fontSize="10" x="596" y="178">11/18</text>
          </svg>
          <div className="cm-callout">
            최근 7일 평균보다{' '}
            <b>+12.5%</b>
            {' '}높은 추세예요. 이번 주 목표 달성 가능성이 높아요.
          </div>
        </div>
        <div className="cm-col cm-card" style={{ textAlign: "center" }}>
          <div className="cm-section-title" style={{ textAlign: "left" }}>플랜 비율</div>
          <div style={{ width: "140px", height: "140px", borderRadius: "50%", margin: "10px auto 16px", background: "conic-gradient(var(--ch-main) 0% 36.5%, var(--pt-fill) 36.5% 100%)" }}></div>
          <div style={{ textAlign: "left", fontSize: "13px" }}>
            <div className="cm-flex-between" style={{ marginBottom: "6px" }}>
              <span>
                <span style={{ color: "var(--ch-main)" }}>●</span>
                프리미엄
              </span>
              <b>36.5%</b>
            </div>
            <div className="cm-flex-between">
              <span>
                <span style={{ color: "var(--pt-fill)" }}>●</span>
                무료
              </span>
              <b>63.5%</b>
            </div>
          </div>
        </div>
      </div>
      <div className="cm-card" style={{ marginTop: "18px" }}>
        <div className="cm-section-title">주요 지표</div>
        <table>
          <tbody>
            <tr>
              <th>지표</th>
              <th>오늘</th>
              <th>최근 7일 평균</th>
              <th>전월 대비</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>{it.text3}</td>
                <td>{it.text4}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between">
          <div className="cm-section-title" style={{ margin: "0" }}>AI 기능별 비용 (오늘)</div>
          <span className="cm-small-link" onClick={() => navigate('/admin/aiUsage/usage')}>자세히 보기 →</span>
        </div>
        <table>
          <tbody>
            <tr>
              <th>AI 기능</th>
              <th>호출 수</th>
              <th>예상 비용</th>
            </tr>
            {TR_LIST_2.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>{it.text3}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
