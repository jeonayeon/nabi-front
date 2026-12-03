import { useNavigate } from 'react-router-dom';

/**
 * 문의 상세 (답변)
 * URL: /admin/inquiries/detail
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TR_LIST = [
  { width: "140px", text: "접수번호", text2: "IN-245", hasTitle: false, hasBadgeBad: false, hasDesc: false },
  { width: null, text: "제목", text2: "", hasTitle: true, hasBadgeBad: false, hasDesc: false },
  { width: null, text: "작성자", text2: "황지호", hasTitle: false, hasBadgeBad: false, hasDesc: false },
  { width: null, text: "접수일", text2: "2026.11.11 10:30", hasTitle: false, hasBadgeBad: false, hasDesc: false },
  { width: null, text: "처리 상태", text2: "", hasTitle: false, hasBadgeBad: true, hasDesc: false },
  { width: null, text: "첨부 파일", text2: "", hasTitle: false, hasBadgeBad: false, hasDesc: true },
];

export default function AdminInquiryDetail() {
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
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "16px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>문의 상세</div>
          <span className="cm-small-link" onClick={() => navigate('/admin/inquiries/list')}>목록으로</span>
        </div>
        <table>
          <tbody>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td style={{ width: it.width, color: "var(--muted)" }}>{it.text}</td>
                <td>
                  {it.text2}
                  {it.hasTitle && (
                    <b>학습 플래너가 초기화됐어요</b>
                  )}
                  {it.hasBadgeBad && (
                    <span className="cm-badge cm-badge-bad">접수</span>
                  )}
                  {it.hasDesc && (
                    <span className="cm-muted">없음</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="cm-section-title" style={{ marginTop: "20px" }}>문의 내용</div>
        <div style={{ background: "var(--info-bg)", borderRadius: "12px", padding: "14px 16px", lineHeight: 1.7 }}>플래너에 넣어둔 할 일이 다 사라지고 빈 화면으로 떠요.</div>
        <div className="cm-section-title" style={{ marginTop: "20px" }}>답변</div>
        <textarea className="cm-input" placeholder="답변을 입력하세요" rows="5" />
        <div style={{ textAlign: "right", marginTop: "12px" }}>
          <button className="cm-btn cm-primary">답변 등록</button>
        </div>
      </div>
    </>
  );
}
