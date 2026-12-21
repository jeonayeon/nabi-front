import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAtom, useAtomValue } from 'jotai';
import { tokenAtom, memberAtom } from '../atoms';
import { Navigate } from 'react-router-dom';
import Header from '../components/common/Header';
import AdminToast from '../components/common/AdminToast';   // 관리자 공통 토스트 (어느 페이지에서든 adminToastAtom 세팅으로 띄움)
import { kaxios } from '../config';   // 로그아웃 시 백엔드 호출용


/**
 * 관리자 틀 — 왼쪽 메뉴 + 관리자 화면
 * 정의서: 정회_관리자 탭 · /admin 으로 들어오면 /admin/dashboard
 * 메뉴 활성 표시는 주소 앞부분(예: /admin/billing/…)으로 정해요.
 */


const SECTION = {
  '/admin/dashboard': ['/admin/dashboard'],
  '/admin/members/list': ['/admin/members'],
  '/admin/billing/subscribers': ['/admin/billing'],
  '/admin/certs/list': ['/admin/certs'],
  '/admin/settings/limits': ['/admin/settings'],
  '/admin/school/list': ['/admin/school', '/admin/jokbo'],
  '/admin/problemDb/list': ['/admin/problemDb'],
  '/admin/notice/list': ['/admin/notice'],
  '/admin/inquiries/list': ['/admin/inquiries'],
  '/admin/reports/list': ['/admin/reports'],
  '/admin/aiUsage/usage': ['/admin/aiUsage'],
};

export default function AdminLayout() {

  const { pathname } = useLocation();
  const navigate = useNavigate();


  // 로그인 안했거나 role이 ADMIN이 아니면 튕기도록
  // 로그아웃용 setter도 받아옴 (아톰 값 초기화에 필요)
  const [token, setToken] = useAtom(tokenAtom)
  const [member, setMember] = useAtom(memberAtom)

  if (!token || member?.role !== 'ADMIN') {
    return <Navigate to="/login" replace />
  }

  // 로그아웃 — MyPageSidebar와 동일 패턴
  // (1) 아톰 정리 (2) 백엔드에 /logout 호출해서 refreshToken 쿠키 제거 (3) 홈으로 이동
  const logout = () => {
    setMember(null)
    setToken(null)
    kaxios(null, null).get("/logout")
    navigate("/")
  }




  const linkCls = (to) => ((SECTION[to] || [to]).some((p) => pathname.startsWith(p)) ? 'cm-on' : undefined);
  return (
    <>
    <Header />
    <AdminToast />   {/* 전역에 한 번만 마운트 — 각 페이지에서 토스트 띄우면 여기서 렌더링 */}
    <div id="cm-view" className="cm-page">
    <div className="mp-layout ad-layout">
    <div className="mp-side">
      <h4>관리자 페이지</h4>
      <div className="cm-grp">운영 현황</div>
      <Link to="/admin/dashboard" className={linkCls('/admin/dashboard')}>대시보드</Link>
      <div className="cm-grp">회원·결제</div>
      <Link to="/admin/members/list" className={linkCls('/admin/members/list')}>회원 관리</Link>
      <Link to="/admin/billing/subscribers" className={linkCls('/admin/billing/subscribers')}>구독·결제 관리</Link>
      <Link to="/admin/certs/list" className={linkCls('/admin/certs/list')}>합격 인증 관리</Link>
      <div className="cm-grp">운영 설정</div>
      <Link to="/admin/settings/limits" className={linkCls('/admin/settings/limits')}>학습 운영 설정</Link>
      <div className="cm-grp">콘텐츠</div>
      <Link to="/admin/school/list" className={linkCls('/admin/school/list')}>학교·족보 관리</Link>
      <Link to="/admin/problemDb/list" className={linkCls('/admin/problemDb/list')}>문제 DB 관리</Link>
      <Link to="/admin/notice/list" className={linkCls('/admin/notice/list')}>공지사항 관리</Link>
      <div className="cm-grp">고객 지원</div>
      <Link to="/admin/inquiries/list" className={linkCls('/admin/inquiries/list')}>문의 관리</Link>
      <Link to="/admin/reports/list" className={linkCls('/admin/reports/list')}>오류 신고 관리</Link>
      <div className="cm-grp">시스템</div>
      <Link to="/admin/aiUsage/usage" className={linkCls('/admin/aiUsage/usage')}>AI 사용량·오류 관리</Link>

      {/* 로그아웃 — MyPageSidebar와 동일한 디자인/패턴 */}
      <div style={{ borderTop: "1.5px dashed var(--cm-line)", marginTop: "10px", paddingTop: "6px" }}>
        <button className="my-ms-link cm-out" type="button" onClick={logout}>
          <svg aria-hidden="true" className="cm-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
            <path d="M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4M16 17l5-5-5-5M21 12H9" />
          </svg>
          로그아웃
        </button>
      </div>
    </div>
      <div>
        <Outlet />
      </div>
    </div>
    </div>
  </>
  );
}
