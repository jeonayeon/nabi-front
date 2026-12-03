import { useNavigate } from 'react-router-dom';

/**
 * 합격 인증 상세 · 정의서에 없는 URL(프로토타입에 있음)
 * URL: /admin/certs/detail
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TR_LIST = [
  { width: "140px", text: "제출번호", text2: "PF-021", hasSmallLink: false, hasBadgeSoft: false },
  { width: null, text: "학생", text2: "임채원", hasSmallLink: false, hasBadgeSoft: false },
  { width: null, text: "지원 전형", text2: "수시", hasSmallLink: false, hasBadgeSoft: false },
  { width: null, text: "결과", text2: "합격", hasSmallLink: false, hasBadgeSoft: false },
  { width: null, text: "지원 학교·학과", text2: "한양대학교 · 컴퓨터소프트웨어학과", hasSmallLink: false, hasBadgeSoft: false },
  { width: null, text: "입시 연도", text2: "2027", hasSmallLink: false, hasBadgeSoft: false },
  { width: null, text: "제출 당시 내신 등급", text2: "1.8", hasSmallLink: false, hasBadgeSoft: false },
  { width: null, text: "제출 당시 수능 등급", text2: "—", hasSmallLink: false, hasBadgeSoft: false },
  { width: null, text: "증빙 파일", text2: "", hasSmallLink: true, hasBadgeSoft: false },
  { width: null, text: "검증 상태", text2: "", hasSmallLink: false, hasBadgeSoft: true, badgeSoft: "대기" },
  { width: null, text: "쿠폰 지급 상태", text2: "", hasSmallLink: false, hasBadgeSoft: true, badgeSoft: "미지급" },
  { width: null, text: "제출일", text2: "2026.11.28 09:40", hasSmallLink: false, hasBadgeSoft: false },
];

export default function AdminCertDetail() {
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
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "16px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>합격 인증 상세</div>
          <span className="cm-small-link" onClick={() => navigate('/admin/certs/list')}>목록으로</span>
        </div>
        <table>
          <tbody>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td style={{ width: it.width, color: "var(--muted)" }}>{it.text}</td>
                <td>
                  {it.text2}
                  {it.hasSmallLink && (
                    <span className="cm-small-link">hanyang_fin.jpg 보기 →</span>
                  )}
                  {it.hasBadgeSoft && (
                    <span className="cm-badge cm-badge-soft">{it.badgeSoft}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="cm-section-title" style={{ marginTop: "20px" }}>검증 처리</div>
        <textarea className="cm-input" placeholder="반려 시 사유를 입력하세요" rows="3" />
        <div className="cm-flex-between" style={{ marginTop: "12px" }}>
          <button className="cm-btn cm-sm" onClick={() => navigate('/admin/certs/list')}>반려</button>
          <button className="cm-btn cm-primary" onClick={() => navigate('/admin/certs/list')}>승인 및 쿠폰 지급</button>
        </div>
      </div>
    </>
  );
}
