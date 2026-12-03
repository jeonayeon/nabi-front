import { useNavigate } from 'react-router-dom';

/**
 * 합격 인증 관리 · 정의서에 없는 URL(프로토타입에 있음)
 * URL: /admin/certs/list
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const STAT_BOX_LIST = [
  { desc: "대기", hilite: "2건" },
  { desc: "승인", hilite: "2건" },
  { desc: "반려", hilite: "1건" },
];
const INPUT_LIST = [
  { options: [{ text: "검증 상태 전체" }, { text: "대기" }, { text: "승인" }, { text: "반려" }] },
  { options: [{ text: "지원 전형 전체" }, { text: "수시" }, { text: "정시" }] },
  { options: [{ text: "결과 전체" }, { text: "합격" }, { text: "추가합격" }, { text: "불합격" }] },
];
const TR_LIST = [
  {
    desc: "PF-021",
    smallLink: "임채원",
    text: "수시",
    text2: "합격",
    text3: "한양대학교 · 컴퓨터소프트웨어학과",
    text4: "2026.11.28 09:40",
    hasBadgeSoft: true,
    hasBadgeGood: false,
    hasBadgeBad: false,
    hasBadge: true,
    hasBadgeGood2: false,
  },
  {
    desc: "PF-020",
    smallLink: "황지호",
    text: "정시",
    text2: "합격",
    text3: "고려대학교 · 전기전자공학부",
    text4: "2026.11.27 21:05",
    hasBadgeSoft: true,
    hasBadgeGood: false,
    hasBadgeBad: false,
    hasBadge: true,
    hasBadgeGood2: false,
  },
  {
    desc: "PF-019",
    smallLink: "김민준",
    text: "수시",
    text2: "추가합격",
    text3: "성균관대학교 · 소프트웨어학과",
    text4: "2026.11.25 14:12",
    hasBadgeSoft: false,
    hasBadgeGood: true,
    hasBadgeBad: false,
    hasBadge: false,
    hasBadgeGood2: true,
  },
  {
    desc: "PF-018",
    smallLink: "이서연",
    text: "정시",
    text2: "불합격",
    text3: "연세대학교 · 경영학과",
    text4: "2026.11.24 10:33",
    hasBadgeSoft: false,
    hasBadgeGood: true,
    hasBadgeBad: false,
    hasBadge: false,
    hasBadgeGood2: true,
  },
  {
    desc: "PF-017",
    smallLink: "최유진",
    text: "수시",
    text2: "합격",
    text3: "서강대학교 · 컴퓨터공학과",
    text4: "2026.11.20 08:50",
    hasBadgeSoft: false,
    hasBadgeGood: false,
    hasBadgeBad: true,
    hasBadge: true,
    hasBadgeGood2: false,
  },
];

export default function AdminCertList() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M7 4h10v5a5 5 0 0 1-10 0z" />
                  <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8M9 18h6" />
                </svg>
              </span>
              합격 인증 관리
            </h1>
          </div>
          <p>학생이 제출한 합격 증빙을 검증하고 쿠폰 지급 여부를 처리합니다.</p>
        </div>
      </div>
      <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: "16px" }}>
        {STAT_BOX_LIST.map((it, i) => (
          <div key={i} className="cm-stat-box">
            <div className="cm-muted">{it.desc}</div>
            <div className="cm-number">
              <span className="cm-hilite">{it.hilite}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>합격 인증 제출 목록</div>
          <span className="cm-badge">전체 5건</span>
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
              <input className="cm-input" placeholder="제출번호·학생명 검색" style={{ paddingLeft: "36px" }} />
            </div>
          </div>
          <div className="cm-f-row">
            {INPUT_LIST.map((it, i) => (
              <select key={i} className="cm-input">
                {it.options.map((x, xi) => (
                  <option key={xi}>{x.text}</option>
                ))}
              </select>
            ))}
          </div>
        </div>
        <table>
          <tbody>
            <tr>
              <th>제출번호·학생</th>
              <th>지원 전형</th>
              <th>결과</th>
              <th>지원 학교·학과</th>
              <th>제출일</th>
              <th>검증 상태</th>
              <th>쿠폰</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>
                  <span className="cm-muted">{it.desc}</span>
                  <div style={{ fontWeight: 600 }}>
                    <span className="cm-small-link" onClick={() => navigate('/admin/certs/detail')}>{it.smallLink}</span>
                  </div>
                </td>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>{it.text3}</td>
                <td>{it.text4}</td>
                <td>
                  {it.hasBadgeSoft && (
                    <span className="cm-badge cm-badge-soft">대기</span>
                  )}
                  {it.hasBadgeGood && (
                    <span className="cm-badge cm-badge-good">승인</span>
                  )}
                  {it.hasBadgeBad && (
                    <span className="cm-badge cm-badge-bad">반려</span>
                  )}
                </td>
                <td>
                  {it.hasBadge && (
                    <span className="cm-badge">미지급</span>
                  )}
                  {it.hasBadgeGood2 && (
                    <span className="cm-badge cm-badge-good">지급완료</span>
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
