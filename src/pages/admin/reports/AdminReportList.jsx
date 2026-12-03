import { useNavigate } from 'react-router-dom';

/**
 * 오류 신고 목록
 * URL: /admin/reports/list
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const INPUT_LIST = [
  {
    options: [
      { text: "오류 유형 전체" },
      { text: "채점 오류" },
      { text: "문제 인식 오류" },
      { text: "문제 오류" },
      { text: "해설 오류" },
      { text: "기타" },
    ],
  },
  { options: [{ text: "처리 상태 전체" }, { text: "접수" }, { text: "처리 완료" }] },
  { options: [{ text: "접수 기간 전체" }, { text: "최근 7일" }, { text: "최근 30일" }, { text: "최근 3개월" }] },
];
const TR_LIST = [
  {
    desc: "ER-013",
    smallLink: "이차함수 문제 보기 두 개가 같아요",
    text: "문제 오류",
    text2: "정하늘",
    text3: "2026.11.11 10:42",
    hasBadge: true,
    hasBadgeGood: false,
  },
  {
    desc: "ER-012",
    smallLink: "광합성 문제 AI 채점 오답 처리",
    text: "채점 오류",
    text2: "임채원",
    text3: "2026.11.11 10:20",
    hasBadge: true,
    hasBadgeGood: false,
  },
  {
    desc: "ER-011",
    smallLink: "현재완료 문제 해설 오타 신고",
    text: "해설 오류",
    text2: "황지호",
    text3: "2026.11.11 10:15",
    hasBadge: true,
    hasBadgeGood: false,
  },
  {
    desc: "ER-010",
    smallLink: "일차함수 답안 채점 확인 요청",
    text: "채점 오류",
    text2: "김민준",
    text3: "2026.11.11 09:05",
    hasBadge: true,
    hasBadgeGood: false,
  },
  {
    desc: "ER-009",
    smallLink: "일차함수 정답·해설 표기 확인",
    text: "해설 오류",
    text2: "이서연",
    text3: "2026.11.11 08:54",
    hasBadge: false,
    hasBadgeGood: true,
  },
  { desc: "ER-008", smallLink: "학습 플래너가 생성되지 않아요", text: "기타", text2: "최유진", text3: "2026.11.10 17:20", hasBadge: true, hasBadgeGood: false },
  {
    desc: "ER-007",
    smallLink: "약점 분석 결과가 비어 있어요",
    text: "채점 오류",
    text2: "박지우",
    text3: "2026.11.10 14:05",
    hasBadge: false,
    hasBadgeGood: true,
  },
];

export default function AdminReportList() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M6 4h11l-2.5 4L17 12H6z" />
                  <path d="M6 21V4h11l-2.5 4L17 12H6" />
                </svg>
              </span>
              오류 신고 관리
            </h1>
          </div>
          <p>AI 채점·문제 오류 등 오류 신고를 접수하고 처리합니다.</p>
        </div>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>오류 신고 목록</div>
          <span className="cm-badge">전체 7건</span>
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
              <th>접수번호·제목</th>
              <th>오류 유형</th>
              <th>작성자</th>
              <th>접수일</th>
              <th>처리 상태</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>
                  <span className="cm-muted">{it.desc}</span>
                  <div style={{ fontWeight: 600 }}>
                    <span className="cm-small-link" onClick={() => navigate('/admin/reports/detail')}>{it.smallLink}</span>
                  </div>
                </td>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>{it.text3}</td>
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
