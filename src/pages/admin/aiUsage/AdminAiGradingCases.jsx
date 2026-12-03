import { useNavigate } from 'react-router-dom';

/**
 * AI 채점 사례
 * URL: /admin/aiUsage/gradingCases
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/admin/aiUsage/usage", tab: "사용량 현황" },
  { on: false, to: "/admin/aiUsage/errors", tab: "AI 오류 내역" },
  { on: true, to: "/admin/aiUsage/gradingCases", tab: "채점 오류 사례" },
  { on: false, to: "/admin/aiUsage/status", tab: "기능·비용 관리" },
];
const TR_LIST = [
  { text: "Q-1032", text2: "임채원", text3: "엽록체의 틸라코이드", hasBadge: true, hasBadgeGood: false, hasPrimary: true },
  { text: "Q-1028", text2: "김민준", text3: "기울기 2 절편 3", hasBadge: false, hasBadgeGood: true, hasPrimary: false },
];

export default function AdminAiGradingCases() {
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
        <div className="cm-section-title">채점 오류 사례</div>
        <table>
          <tbody>
            <tr>
              <th>문제 ID</th>
              <th>회원</th>
              <th>제출 답안</th>
              <th>AI 판정</th>
              <th>실제 정답</th>
              <th>상태</th>
              <th></th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>{it.text3}</td>
                <td>
                  <span className="cm-badge cm-badge-bad">오답</span>
                </td>
                <td>정답(동일 표현)</td>
                <td>
                  {it.hasBadge && (
                    <span className="cm-badge">미확인</span>
                  )}
                  {it.hasBadgeGood && (
                    <span className="cm-badge cm-badge-good">재채점 완료</span>
                  )}
                </td>
                <td>
                  {it.hasPrimary && (
                    <button className="cm-btn cm-sm cm-primary">재채점</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
