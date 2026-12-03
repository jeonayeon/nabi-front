import { useNavigate } from 'react-router-dom';

/**
 * 환불 목록
 * URL: /admin/billing/refunds
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/admin/billing/subscribers", tab: "구독 현황" },
  { on: false, to: "/admin/billing/payments", tab: "결제 내역" },
  { on: false, to: "/admin/billing/membership", tab: "요금제 관리" },
  { on: true, to: "/admin/billing/refunds", tab: "환불 처리" },
];
const TR_LIST = [
  { text: "RF-004", text2: "박지우", text3: "2026.11.22", hasBadge: true, hasBadgeGood: false, hasPrimary: true },
  { text: "RF-003", text2: "정하늘", text3: "2026.11.18", hasBadge: false, hasBadgeGood: true, hasPrimary: false },
];

export default function AdminRefundList() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <rect className="cm-i-fill" height="3" width="18" x="3" y="9" />
                  <rect height="14" rx="2" width="18" x="3" y="5" />
                  <path d="M3 9h18M3 12h18M7 16h4" />
                </svg>
              </span>
              구독·결제 관리
            </h1>
          </div>
          <p>회원 구독 현황과 결제·환불을 관리합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card">
        <div className="cm-section-title">환불 처리</div>
        <table>
          <tbody>
            <tr>
              <th>접수번호</th>
              <th>회원명</th>
              <th>금액</th>
              <th>접수일</th>
              <th>상태</th>
              <th></th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i} className="cm-click" onClick={() => navigate('/admin/billing/refunds/detail')}>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>19,900원</td>
                <td>{it.text3}</td>
                <td>
                  {it.hasBadge && (
                    <span className="cm-badge">요청 접수</span>
                  )}
                  {it.hasBadgeGood && (
                    <span className="cm-badge cm-badge-good">환불 완료</span>
                  )}
                </td>
                <td>
                  {it.hasPrimary && (
                    <button className="cm-btn cm-sm cm-primary">승인</button>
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
