import { useNavigate } from 'react-router-dom';

/**
 * 포인트 교환 상품
 * URL: /admin/points/products
 * 정의서: 정회_관리자 탭 (알림은 정회_알림 탭)
 * 프로토타입에 따로 그려진 화면이 없어서 다른 관리자 화면과 같은 모양으로 만든 기본 틀이에요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, tab: "목록", to: "/admin/points/list" },
  { on: false, tab: "적립 정책", to: "/admin/points/earnRules" },
  { on: false, tab: "수동 조정", to: "/admin/points/adjust" },
  { on: true, tab: "교환 상품", to: "/admin/points/products" },
  { on: false, tab: "교환 내역", to: "/admin/points/exchanges" },
];
const PRODUCT_LIST = [
  { name: '편의점 3천원 상품권', point: '3,000P', stock: '120', on: true },
  { name: '카페 아메리카노', point: '4,500P', stock: '80', on: true },
  { name: '프리미엄 1개월 할인 쿠폰', point: '5,000P', stock: '무제한', on: false },
];

export default function AdminPointProducts() {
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
        <div className="cm-flex-between" style={{ marginBottom: '14px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>교환 상품</div>
          <button className="cm-btn cm-sm cm-primary">+ 상품 추가</button>
        </div>
        <table>
          <tbody>
            <tr><th>상품명</th><th>필요 포인트</th><th>재고</th><th>노출</th><th></th></tr>
            {PRODUCT_LIST.map((it, i) => (
              <tr key={i}>
                <td><b>{it.name}</b></td>
                <td>{it.point}</td>
                <td>{it.stock}</td>
                <td><span className={`cm-badge${it.on ? ' cm-badge-good' : ''}`}>{it.on ? '노출' : '숨김'}</span></td>
                <td style={{ textAlign: 'right' }}><button className="cm-btn cm-sm">수정</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
