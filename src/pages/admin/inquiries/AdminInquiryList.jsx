import { useNavigate } from 'react-router-dom';

/**
 * 문의 목록
 * URL: /admin/inquiries/list
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TR_LIST = [
  { desc: "IN-245", smallLink: "학습 플래너가 초기화됐어요", text: "황지호", text2: "2026.11.11 10:30", hasBadge: true, hasBadgeGood: false },
  { desc: "IN-244", smallLink: "AI 힌트가 차감됐는데 답이 안 나와요", text: "강민서", text2: "2026.11.11 10:10", hasBadge: true, hasBadgeGood: false },
  { desc: "IN-243", smallLink: "문제 풀이 기록이 보이지 않아요", text: "윤서준", text2: "2026.11.11 09:55", hasBadge: true, hasBadgeGood: false },
  { desc: "IN-242", smallLink: "오답노트에 문제가 추가되지 않아요", text: "오지민", text2: "2026.11.11 09:48", hasBadge: true, hasBadgeGood: false },
  { desc: "IN-241", smallLink: "결제했는데 프리미엄이 적용되지 않아요", text: "정하늘", text2: "2026.11.11 09:40", hasBadge: false, hasBadgeGood: true },
  { desc: "IN-237", smallLink: "프리미엄 이용권 적용 시점 문의", text: "박지우", text2: "2026.11.10 14:32", hasBadge: false, hasBadgeGood: true },
];

export default function AdminInquiryList() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M4 5h16v11H9l-5 4z" />
                  <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
                </svg>
              </span>
              문의 관리
            </h1>
          </div>
          <p>회원이 접수한 1:1 문의를 확인하고 답변합니다.</p>
        </div>
      </div>
      <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(2,1fr)", marginBottom: "16px" }}>
        <div className="cm-stat-box">
          <div className="cm-muted">접수</div>
          <div className="cm-number">
            <span className="cm-hilite">4건</span>
          </div>
        </div>
        <div className="cm-stat-box">
          <div className="cm-muted">처리 완료</div>
          <div className="cm-number">
            <span className="cm-hilite">2건</span>
          </div>
        </div>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>문의 목록</div>
          <span className="cm-badge">전체 6건</span>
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
              <input className="cm-input" placeholder="접수번호·제목 검색" style={{ paddingLeft: "36px" }} />
            </div>
          </div>
          <div className="cm-f-row">
            <select className="cm-input">
              <option>처리 상태 전체</option>
              <option>접수</option>
              <option>처리 완료</option>
            </select>
            <select className="cm-input">
              <option>접수 기간 전체</option>
              <option>최근 7일</option>
              <option>최근 30일</option>
              <option>최근 3개월</option>
            </select>
          </div>
        </div>
        <table>
          <tbody>
            <tr>
              <th>접수번호·제목</th>
              <th>작성자</th>
              <th>접수일</th>
              <th>처리 상태</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>
                  <span className="cm-muted">{it.desc}</span>
                  <div style={{ fontWeight: 600 }}>
                    <span className="cm-small-link" onClick={() => navigate('/admin/inquiries/detail')}>{it.smallLink}</span>
                  </div>
                </td>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>
                  {it.hasBadge && (
                    <span className="cm-badge">접수</span>
                  )}
                  {it.hasBadgeGood && (
                    <span className="cm-badge cm-badge-good">처리 완료</span>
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
