import { useNavigate } from 'react-router-dom';



/**
 * 요금제 관리
 * URL: /admin/billing/membership
 */



const TAB_LIST = [
  { on: false, to: "/admin/billing/subscribers", tab: "구독·결제 현황" },
  { on: true, to: "/admin/billing/membership", tab: "요금제 관리" },
  { on: false, to: "/admin/billing/refunds", tab: "환불 처리" },
];



const PLAN_LIST = [
  { name: "무료",   price: "0원",       monthly: "",            desc: "기본 제공",     credit: "2,000C",  sale: "" },
  { name: "1개월",  price: "19,900원",  monthly: "월 19,900원", desc: "월 단위 구독",  credit: "10,000C", sale: "" },
  { name: "6개월",  price: "101,400원", monthly: "월 16,900원", desc: "6개월 선결제",  credit: "10,000C", sale: "15% 할인" },
  { name: "12개월", price: "178,800원", monthly: "월 14,900원", desc: "12개월 선결제", credit: "10,000C", sale: "25% 할인" },
];



export default function AdminMembershipPlan() {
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
        <div className="cm-section-title" style={{ margin: "0 0 16px 0" }}>요금제 관리</div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "14px"
        }}>
          {PLAN_LIST.map((plan, i) => (
            <div key={i} style={{
              border: "1px solid var(--border)",
              borderRadius: "10px",
              padding: "20px 18px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: "6px"
            }}>
              <span className="cm-badge cm-badge-dark" style={{ marginBottom: "4px" }}>{plan.name}</span>

              <strong style={{ fontSize: "20px" }}>{plan.price}</strong>

              {plan.monthly && (
                <span className="cm-muted" style={{ fontSize: "13px" }}>{plan.monthly}</span>
              )}

              {plan.sale && (
                <span className="cm-badge cm-badge-good" style={{ fontSize: "12px" }}>{plan.sale}</span>
              )}

              {plan.desc && (
                <span className="cm-muted" style={{ fontSize: "13px" }}>{plan.desc}</span>
              )}

              <div style={{
                marginTop: "auto",
                paddingTop: "14px",
                borderTop: "1px solid var(--border)",
                width: "100%",
                fontSize: "13px"
              }}>
                <span className="cm-muted">월 AI 크레딧 </span>
                <strong>{plan.credit}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}