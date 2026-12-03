import { useNavigate } from 'react-router-dom';

/**
 * 오류 신고 상세 (답변)
 * URL: /admin/reports/detail
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TR_LIST = [
  { width: "140px", text: "접수번호", text2: "ER-013", hasBadgeSoft: false, hasSmallLink: false },
  { width: null, text: "제목", text2: "이차함수 문제 보기 두 개가 같아요", hasBadgeSoft: false, hasSmallLink: false },
  { width: null, text: "유형", text2: "문제 오류", hasBadgeSoft: false, hasSmallLink: false },
  { width: null, text: "작성자", text2: "정하늘", hasBadgeSoft: false, hasSmallLink: false },
  { width: null, text: "접수일", text2: "2026.11.11 10:42", hasBadgeSoft: false, hasSmallLink: false },
  { width: null, text: "처리 상태", text2: "", hasBadgeSoft: true, hasSmallLink: false },
  { width: null, text: "내용", text2: "3번과 5번 보기가 똑같이 나와요.", hasBadgeSoft: false, hasSmallLink: false },
  { width: null, text: "관련 문제", text2: "", hasBadgeSoft: false, hasSmallLink: true, smallLink: "Q-1041 보기 →" },
  { width: null, text: "관련 AI 로그", text2: "", hasBadgeSoft: false, hasSmallLink: true, smallLink: "AI 로그 보기 →" },
];

export default function AdminReportDetail() {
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
        <div className="cm-flex-between" style={{ marginBottom: "16px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>오류 신고 상세</div>
          <span className="cm-small-link" onClick={() => navigate('/admin/reports/list')}>목록으로</span>
        </div>
        <table>
          <tbody>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td style={{ width: it.width, color: "var(--muted)" }}>{it.text}</td>
                <td>
                  {it.text2}
                  {it.hasBadgeSoft && (
                    <span className="cm-badge cm-badge-soft">접수</span>
                  )}
                  {it.hasSmallLink && (
                    <span className="cm-small-link">{it.smallLink}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="cm-section-title" style={{ marginTop: "20px" }}>답변 및 처리</div>
        <textarea className="cm-input" placeholder="처리 내용을 입력하세요" rows="3" />
        <div className="cm-flex-between" style={{ marginTop: "12px" }}>
          <select className="cm-input" style={{ maxWidth: "200px" }}>
            <option>접수</option>
            <option>처리 완료</option>
          </select>
          <button className="cm-btn cm-primary" onClick={() => navigate('/admin/reports/list')}>처리 완료</button>
        </div>
      </div>
    </>
  );
}
