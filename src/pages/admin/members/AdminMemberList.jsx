import { useNavigate } from 'react-router-dom';
/**
 * 회원 목록
 * URL: /admin/members/list
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const INPUT_LIST = [
  { text: "전체 학교급", text2: "중학교", text3: "고등학교" },
  { text: "전체 플랜", text2: "무료", text3: "프리미엄" },
  { text: "전체 상태", text2: "정상", text3: "탈퇴" },
];
const TR_LIST = [
  {
    title: "홍길동",
    text: "example@email.com",
    text2: "○○고등학교",
    hasBadgeDark: true,
    hasBadge: false,
    text3: "2026.03.02",
    hasBadgeGood: true,
    hasBadge2: false,
  },
  {
    title: "임채원",
    text: "chaewon@email.com",
    text2: "서울고등학교",
    hasBadgeDark: true,
    hasBadge: false,
    text3: "2026.05.14",
    hasBadgeGood: true,
    hasBadge2: false,
  },
  {
    title: "황지호",
    text: "jiho@email.com",
    text2: "한양중학교",
    hasBadgeDark: false,
    hasBadge: true,
    text3: "2026.06.21",
    hasBadgeGood: true,
    hasBadge2: false,
  },
  {
    title: "김민준",
    text: "minjun@email.com",
    text2: "가산중학교",
    hasBadgeDark: true,
    hasBadge: false,
    text3: "2026.02.09",
    hasBadgeGood: true,
    hasBadge2: false,
  },
  {
    title: "이서연",
    text: "seoyeon@email.com",
    text2: "대치중학교",
    hasBadgeDark: false,
    hasBadge: true,
    text3: "2026.09.11",
    hasBadgeGood: false,
    hasBadge2: true,
  },
  {
    title: "최유진",
    text: "yujin@email.com",
    text2: "경기과학고등학교",
    hasBadgeDark: true,
    hasBadge: false,
    text3: "2026.01.30",
    hasBadgeGood: true,
    hasBadge2: false,
  },
  {
    title: "박지우",
    text: "jiwoo@email.com",
    text2: "안산중학교",
    hasBadgeDark: false,
    hasBadge: true,
    text3: "2026.10.02",
    hasBadgeGood: true,
    hasBadge2: false,
  },
  {
    title: "정하늘",
    text: "haneul@email.com",
    text2: "한국디지털미디어고등학교",
    hasBadgeDark: true,
    hasBadge: false,
    text3: "2026.04.18",
    hasBadgeGood: false,
    hasBadge2: true,
  },
];

export default function AdminMemberList() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <circle className="cm-i-fill" cx="12" cy="8" r="4" />
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21a8 8 0 0 1 16 0" />
                </svg>
              </span>
              회원 관리
            </h1>
          </div>
          <p>가입 회원 정보를 조회하고 플랜·상태를 관리합니다.</p>
        </div>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>회원 목록</div>
          <span className="cm-badge">전체 8명</span>
        </div>
        <div className="cm-f-panel ad-fp">
          <div className="cm-f-top">
            <div className="cm-search-box">
              <span className="cm-ic">
                <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <input className="cm-input" placeholder="이름·이메일 검색" style={{ paddingLeft: "36px" }} />
            </div>
          </div>
          <div className="cm-f-row">
            {INPUT_LIST.map((it, i) => (
              <select key={i} className="cm-input">
                <option>{it.text}</option>
                <option>{it.text2}</option>
                <option>{it.text3}</option>
              </select>
            ))}
          </div>
        </div>
        <table>
          <tbody>
            <tr>
              <th>회원명</th>
              <th>이메일</th>
              <th>학교</th>
              <th>플랜</th>
              <th>가입일</th>
              <th>상태</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i} className="cm-click" onClick={() => navigate('/admin/members/member')}>
                <td>
                  <b>{it.title}</b>
                </td>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>
                  {it.hasBadgeDark && (
                    <span className="cm-badge cm-badge-dark">프리미엄</span>
                  )}
                  {it.hasBadge && (
                    <span className="cm-badge">무료</span>
                  )}
                </td>
                <td>{it.text3}</td>
                <td>
                  {it.hasBadgeGood && (
                    <span className="cm-badge cm-badge-good">정상</span>
                  )}
                  {it.hasBadge2 && (
                    <span className="cm-badge">탈퇴</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <nav aria-label="페이지" className="cm-pager ad-pager">
          <button aria-label="이전" disabled type="button">‹</button>
          <button className="cm-on" type="button">1</button>
          <button type="button">2</button>
          <button type="button">3</button>
          <button type="button">4</button>
          <button aria-label="다음" type="button">›</button>
        </nav>
      </div>
    </>
  );
}
