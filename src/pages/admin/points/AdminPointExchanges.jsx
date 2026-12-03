import { useNavigate } from 'react-router-dom';

/**
 * 포인트 교환 내역
 * URL: /admin/points/exchanges
 * 정의서: 정회_관리자 탭 (알림은 정회_알림 탭)
 * 프로토타입에 따로 그려진 화면이 없어서 다른 관리자 화면과 같은 모양으로 만든 기본 틀이에요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, tab: "목록", to: "/admin/points/list" },
  { on: false, tab: "적립 정책", to: "/admin/points/earnRules" },
  { on: false, tab: "수동 조정", to: "/admin/points/adjust" },
  { on: false, tab: "교환 상품", to: "/admin/points/products" },
  { on: true, tab: "교환 내역", to: "/admin/points/exchanges" },
];
const EXCHANGE_LIST = [
  { member: '김지우', product: '편의점 3천원 상품권', point: '-3,000P', date: '2026.11.17', done: true },
  { member: '이도윤', product: '카페 아메리카노', point: '-4,500P', date: '2026.11.16', done: false },
  { member: '박서연', product: '편의점 3천원 상품권', point: '-3,000P', date: '2026.11.12', done: true },
];

export default function AdminPointExchanges() {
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
        <div className="cm-section-title">교환 내역</div>
        <table>
          <tbody>
            <tr><th>회원명</th><th>상품</th><th>사용 포인트</th><th>신청일</th><th>상태</th></tr>
            {EXCHANGE_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.member}</td>
                <td>{it.product}</td>
                <td>{it.point}</td>
                <td>{it.date}</td>
                <td><span className={`cm-badge${it.done ? ' cm-badge-good' : ' cm-badge-soft'}`}>{it.done ? '발송 완료' : '발송 대기'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
