import { useNavigate } from 'react-router-dom';

/**
 * AI 오류 관리
 * URL: /admin/aiUsage/errors
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/admin/aiUsage/usage", tab: "사용량 현황" },
  { on: true, to: "/admin/aiUsage/errors", tab: "AI 오류 내역" },
  { on: false, to: "/admin/aiUsage/gradingCases", tab: "채점 오류 사례" },
  { on: false, to: "/admin/aiUsage/status", tab: "기능·비용 관리" },
];
const TR_LIST = [
  { text: "2026.11.11 10:20", text2: "AI 채점", text3: "임채원", badgeBad: "채점 불일치", text4: "AI가 정답을 오답으로 판정함" },
  { text: "2026.11.11 09:05", text2: "AI 채점", text3: "김민준", badgeBad: "채점 불일치", text4: "AI가 정답을 오답으로 판정함" },
  { text: "2026.11.10 21:40", text2: "이미지·PDF 인식", text3: "최유진", badgeBad: "인식 실패", text4: "사진 해상도가 낮아 텍스트 인식 실패" },
  { text: "2026.11.10 15:02", text2: "AI 힌트", text3: "박지우", badgeBad: "타임아웃", text4: "응답 지연으로 힌트 생성 실패" },
];

export default function AdminAiErrors() {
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
        <div className="cm-section-title">AI 오류 내역</div>
        <table>
          <tbody>
            <tr>
              <th>시각</th>
              <th>기능</th>
              <th>회원</th>
              <th>오류 유형</th>
              <th>메시지</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>{it.text3}</td>
                <td>
                  <span className="cm-badge cm-badge-bad">{it.badgeBad}</span>
                </td>
                <td>{it.text4}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
