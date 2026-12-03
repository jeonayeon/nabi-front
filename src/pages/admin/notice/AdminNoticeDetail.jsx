import { useNavigate } from 'react-router-dom';

/**
 * 공지사항 상세 (삭제) · 정의서 비고: 수정·삭제가 같은 POST라 확인 필요
 * URL: /admin/notice/detail
 * 정의서: 정회_관리자 탭 (알림은 정회_알림 탭)
 * 프로토타입에 따로 그려진 화면이 없어서 다른 관리자 화면과 같은 모양으로 만든 기본 틀이에요.
 */

/* ---------- 더미 데이터 ---------- */
const NOTICE_BODY = '12월 3일(목) 새벽 2시부터 4시까지 서버 점검이 있어요.\n점검 중에는 로그인과 문제 채점을 쓸 수 없어요.';

export default function AdminNoticeDetail() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M4 10v4h3l8 4V6l-8 4z" />
                  <path d="M4 10v4h3l8 4V6l-8 4zM7 14l1 5h3l-1-4M18 9a3 3 0 0 1 0 6" />
                </svg>
              </span>
              공지사항 관리
            </h1>
          </div>
          <p>서비스 공지를 등록하고 수정합니다.</p>
        </div>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: '16px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>공지 상세</div>
          <span className="cm-small-link" onClick={() => navigate('/admin/notice/list')}>목록으로</span>
        </div>
        <table>
          <tbody>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>제목</td>
              <td><b>12월 정기 점검 안내</b></td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>분류</td>
              <td><span className="cm-badge">점검</span></td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>상단 고정</td>
              <td>예</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>등록일</td>
              <td>2026.11.20</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>조회수</td>
              <td>1,284</td>
            </tr>
          </tbody>
        </table>
        <div className="cm-card" style={{ background: 'var(--info-bg)', border: 'none', marginTop: '14px', whiteSpace: 'pre-line' }}>
          {NOTICE_BODY}
        </div>
        <div className="cm-flex-between" style={{ marginTop: '16px' }}>
          <button className="cm-btn cm-sm">삭제</button>
          <button className="cm-btn cm-primary" onClick={() => navigate('/admin/notice/edit')}>수정</button>
        </div>
      </div>
    </>
  );
}
