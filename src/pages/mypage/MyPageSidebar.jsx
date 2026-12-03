import { Link, useLocation, useNavigate } from 'react-router-dom';

/**
 * 마이페이지 왼쪽 공통 메뉴 — 정의서: 아연_마이페이지 <MyPageSidebar.jsx>
 * 지금 주소에 맞는 메뉴에 cm-on을 붙여요. 로그아웃은 ${url}/mypage/logout 붙일 자리.
 */
export default function MyPageSidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const linkCls = (path) => 'my-ms-link' + (pathname.startsWith(path) ? ' cm-on' : '');
  return (
    <aside aria-label="마이페이지 메뉴" className="my-side">
      <div className="cm-ttl">마이페이지</div>
      <div>
        <div className="my-ms-group">내 정보</div>
        <Link to="/mypage/profile" className={linkCls('/mypage/profile')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <circle className="cm-i-fill" cx="12" cy="8" r="4" />
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
          </svg>
          내 정보 수정
        </Link>
      </div>
      <div>
        <div className="my-ms-group">성적 · 목표</div>
        <Link to="/mypage/grade" className={linkCls('/mypage/grade')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <rect className="cm-i-fill" height="8" width="3" x="5" y="11" />
            <rect className="cm-i-fill" height="12" width="3" x="14" y="7" />
            <path d="M3 20h18M5 19v-8h3v8M9.5 19V4h3v15M14 19V7h3v12" />
          </svg>
          성적 관리
        </Link>
        <Link to="/mypage/exam" className={linkCls('/mypage/exam')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
            <rect height="16" rx="2" width="18" x="3" y="5" />
            <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
          </svg>
          시험 일정
        </Link>
        <Link to="/mypage/record" className={linkCls('/mypage/record')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <path className="cm-i-fill" d="M14 3v5h5" />
            <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8 13h8M8 17h5" />
          </svg>
          학생부 기록
        </Link>
        <Link to="/mypage/goal" className={linkCls('/mypage/goal')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <circle className="cm-i-fill" cx="12" cy="12" r="5" />
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="5" />
            <circle cx="12" cy="12" r="1.5" />
          </svg>
          목표 · 진로
        </Link>
      </div>
      <div>
        <div className="my-ms-group">이용</div>
        <Link to="/mypage/membership" className={linkCls('/mypage/membership')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <path className="cm-i-fill" d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" />
            <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" />
          </svg>
          이용권
        </Link>
        <Link to="/mypage/payment" className={linkCls('/mypage/payment')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <rect className="cm-i-fill" height="3" width="18" x="3" y="9" />
            <rect height="14" rx="2" width="18" x="3" y="5" />
            <path d="M3 9h18M3 12h18M7 16h4" />
          </svg>
          결제 수단 · 내역
        </Link>
        <Link to="/mypage/point" className={linkCls('/mypage/point')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <circle className="cm-i-fill" cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="9" />
            <path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3" />
          </svg>
          포인트
        </Link>
      </div>
      <div>
        <div className="my-ms-group">알림 · 문의</div>
        <Link to="/mypage/notiList" className={linkCls('/mypage/notiList')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <path className="cm-i-fill" d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          알림 내역
        </Link>
        <Link to="/mypage/notiSetting" className={linkCls('/mypage/notiSetting')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <circle className="cm-i-fill" cx="12" cy="12" r="3" />
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
          </svg>
          알림 설정
        </Link>
        <Link to="/mypage/inquiry" className={linkCls('/mypage/inquiry')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <path className="cm-i-fill" d="M4 5h16v11H9l-5 4z" />
            <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
          </svg>
          1:1 문의
        </Link>
      </div>
      <div>
        <div className="my-ms-group">계정</div>
        <Link to="/mypage/data" className={linkCls('/mypage/data')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <ellipse className="cm-i-fill" cx="12" cy="6" rx="7" ry="3" />
            <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
            <ellipse cx="12" cy="6" rx="7" ry="3" />
          </svg>
          내 데이터 관리
        </Link>
        <Link to="/mypage/withdraw" className={linkCls('/mypage/withdraw')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <path className="cm-i-fill" d="M6 3h10v18H6z" />
            <path d="M6 21V3h10v18M3 21h18M13 12h.01" />
          </svg>
          회원 탈퇴
        </Link>
      </div>
      <div style={{ borderTop: "1.5px dashed var(--cm-line)", marginTop: "10px", paddingTop: "6px" }}>
        <button className="my-ms-link cm-out" type="button" onClick={() => navigate('/')}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <path d="M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4M16 17l5-5-5-5M21 12H9" />
          </svg>
          로그아웃
        </button>
      </div>
    </aside>
  );
}
