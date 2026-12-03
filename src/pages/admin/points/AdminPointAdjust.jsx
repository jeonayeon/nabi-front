import { useNavigate } from 'react-router-dom';

/**
 * 포인트 조정
 * URL: /admin/points/adjust
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/admin/points/list", tab: "목록" },
  { on: false, to: "/admin/points/earnRules", tab: "적립 정책" },
  { on: true, to: "/admin/points/adjust", tab: "수동 조정" },
  { on: false, tab: "교환 상품", to: "/admin/points/products" },
  { on: false, tab: "교환 내역", to: "/admin/points/exchanges" },
];

export default function AdminPointAdjust() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <circle className="cm-i-fill" cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="9" />
                  <path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3" />
                </svg>
              </span>
              포인트 관리
            </h1>
          </div>
          <p>포인트 적립·차감 내역과 적립 정책을 관리하고, 필요하면 직접 조정합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card">
        <div className="cm-section-title">포인트 수동 조정</div>
        <div className="cm-row" style={{ marginBottom: "12px" }}>
          <div className="cm-col">
            <b>회원명·이메일</b>
            <input className="cm-input" placeholder="회원을 검색하세요" style={{ marginTop: "6px" }} defaultValue="" />
          </div>
          <div className="cm-col">
            <b>조정 포인트</b>
            <input className="cm-input" placeholder="예: 1000 또는 -500" style={{ marginTop: "6px" }} defaultValue="" />
          </div>
        </div>
        <b>사유</b>
        <textarea className="cm-input" rows="3" style={{ marginTop: "6px" }} />
        <div style={{ textAlign: "right", marginTop: "12px" }}>
          <button className="cm-btn cm-primary">조정 적용</button>
        </div>
      </div>
    </>
  );
}
