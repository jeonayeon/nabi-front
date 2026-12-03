import { useNavigate } from 'react-router-dom';

/**
 * 환불 상세 (승인·거절)
 * URL: /admin/billing/refunds/detail
 * 정의서: 정회_관리자 탭 (알림은 정회_알림 탭)
 * 프로토타입에 따로 그려진 화면이 없어서 다른 관리자 화면과 같은 모양으로 만든 기본 틀이에요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, tab: "구독 현황", to: "/admin/billing/subscribers" },
  { on: false, tab: "결제 내역", to: "/admin/billing/payments" },
  { on: false, tab: "요금제 관리", to: "/admin/billing/membership" },
  { on: true, tab: "환불 처리", to: "/admin/billing/refunds" },
];

export default function AdminRefundDetail() {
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
          <p>구독 현황과 결제 내역, 요금제와 환불을 관리합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: '16px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>환불 요청 상세</div>
          <span className="cm-small-link" onClick={() => navigate('/admin/billing/refunds')}>목록으로</span>
        </div>
        <table>
          <tbody>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>요청 번호</td>
              <td>RF-0412</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>회원</td>
              <td>박서연 (seoyeon@email.com)</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>요금제</td>
              <td>프리미엄 · 1개월</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>결제일</td>
              <td>2026.11.03</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>결제 금액</td>
              <td>9,900원</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>사용 기간</td>
              <td>5일 (채점 12회 · 상담 1회)</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>요청 사유</td>
              <td>결제를 잘못 했어요</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>상태</td>
              <td><span className="cm-badge cm-badge-soft">대기</span></td>
            </tr>
          </tbody>
        </table>
        <div className="cm-section-title" style={{ marginTop: '20px' }}>처리</div>
        <div className="cm-row" style={{ gap: '8px', marginBottom: '10px' }}>
          <input className="cm-input" defaultValue="9,900" style={{ maxWidth: '200px' }} />
          <span className="cm-muted" style={{ alignSelf: 'center' }}>원 환불</span>
        </div>
        <textarea className="cm-input" placeholder="거절할 때 사유를 입력하세요" rows="3" />
        <div className="cm-flex-between" style={{ marginTop: '12px' }}>
          <button className="cm-btn cm-sm">거절</button>
          <button className="cm-btn cm-primary">환불 승인</button>
        </div>
      </div>
    </>
  );
}
