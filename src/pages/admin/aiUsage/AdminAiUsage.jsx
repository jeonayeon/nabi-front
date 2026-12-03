import { useNavigate } from 'react-router-dom';

/**
 * AI 사용량 (비용 상한)
 * URL: /admin/aiUsage/usage
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: true, to: "/admin/aiUsage/usage", tab: "사용량 현황" },
  { on: false, to: "/admin/aiUsage/errors", tab: "AI 오류 내역" },
  { on: false, to: "/admin/aiUsage/gradingCases", tab: "채점 오류 사례" },
  { on: false, to: "/admin/aiUsage/status", tab: "기능·비용 관리" },
];
const CHIP_LIST = [
  { on: true, chip: "오늘" },
  { on: false, chip: "최근 7일" },
  { on: false, chip: "최근 30일" },
  { on: false, chip: "최근 3개월" },
  { on: false, chip: "최근 6개월" },
  { on: false, chip: "올해" },
];
const STAT_BOX_LIST = [
  { desc: "전체 AI 호출 수", number: "2,850회" },
  { desc: "AI 호출 성공률", number: "98.4%" },
  { desc: "AI 오류 건수", number: "45건" },
  { desc: "사용 토큰", number: "6.8M" },
  { desc: "예상 AI 사용 비용", number: "₩14,420" },
];
const TR_LIST = [
  { text: "AI 채점", text2: "1,248", text3: "17", text4: "98.6%", text5: "1.5M", text6: "374K", text7: "₩6,160", text8: "₩5" },
  { text: "이미지·PDF 인식", text2: "864", text3: "19", text4: "97.8%", text5: "1.7M", text6: "259K", text7: "₩2,712", text8: "₩3" },
  { text: "약점 분석", text2: "426", text3: "4", text4: "99.1%", text5: "1.3M", text6: "511K", text7: "₩3,008", text8: "₩7" },
  { text: "맞춤 문제 추천", text2: "176", text3: "2", text4: "98.9%", text5: "211K", text6: "141K", text7: "₩744", text8: "₩4" },
  { text: "플래너 생성", text2: "102", text3: "2", text4: "98.0%", text5: "408K", text6: "204K", text7: "₩1,208", text8: "₩12" },
];

export default function AdminAiUsage() {
  const navigate = useNavigate();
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
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card">
        <div style={{ display: "flex", gap: "8px", marginBottom: "18px", flexWrap: "wrap" }}>
          {CHIP_LIST.map((it, i) => (
            <span key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</span>
          ))}
        </div>
        <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(5,1fr)", marginBottom: "18px" }}>
          {STAT_BOX_LIST.map((it, i) => (
            <div key={i} className="cm-stat-box">
              <div className="cm-muted">{it.desc}</div>
              <div className="cm-number">{it.number}</div>
            </div>
          ))}
        </div>
        <div className="cm-section-title">기능별 AI 사용량</div>
        <table>
          <tbody>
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
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>{it.text3}</td>
                <td>{it.text4}</td>
                <td>{it.text5}</td>
                <td>{it.text6}</td>
                <td>{it.text7}</td>
                <td>{it.text8}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
