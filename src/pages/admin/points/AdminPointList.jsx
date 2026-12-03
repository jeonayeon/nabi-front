import { useNavigate } from 'react-router-dom';

/**
 * 포인트 내역
 * URL: /admin/points/list
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: true, to: "/admin/points/list", tab: "목록" },
  { on: false, to: "/admin/points/earnRules", tab: "적립 정책" },
  { on: false, to: "/admin/points/adjust", tab: "수동 조정" },
  { on: false, tab: "교환 상품", to: "/admin/points/products" },
  { on: false, tab: "교환 내역", to: "/admin/points/exchanges" },
];
const TR_LIST = [
  { text: "홍길동", text2: "족보 구매", color: "var(--bad)", text3: "-800P", text4: "2026.11.20" },
  { text: "임채원", text2: "족보 자료 올리기 적립", color: "var(--good)", text3: "+100P", text4: "2026.11.20" },
  { text: "최유진", text2: "족보 자료 올리기 적립", color: "var(--good)", text3: "+100P", text4: "2026.11.01" },
];

export default function AdminPointList() {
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
        <div className="cm-section-title">포인트 거래 내역</div>
        <table>
          <tbody>
            <tr>
              <th>회원명</th>
              <th>내용</th>
              <th>포인트</th>
              <th>일시</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td style={{ color: it.color, fontWeight: 600 }}>{it.text3}</td>
                <td>{it.text4}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
