import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAtomValue } from 'jotai';
import { tokenAtom, memberAtom } from '../atoms';
import { Navigate } from 'react-router-dom';
import Header from '../components/common/Header'; 


/**
 * 관리자 틀 — 왼쪽 메뉴 + 관리자 화면
 * 정의서: 정회_관리자 탭 · /admin 으로 들어오면 /admin/dashboard
 * 메뉴 활성 표시는 주소 앞부분(예: /admin/billing/…)으로 정해요.
 */


const SECTION = {
  '/admin/dashboard': ['/admin/dashboard'],
  '/admin/members/list': ['/admin/members'],
  '/admin/billing/subscribers': ['/admin/billing'],
  '/admin/points/list': ['/admin/points'],
  '/admin/certs/list': ['/admin/certs'],
  '/admin/settings/policies': ['/admin/settings'],
  '/admin/school/list': ['/admin/school', '/admin/jokbo'],
  '/admin/problemDb/list': ['/admin/problemDb'],
  '/admin/notice/list': ['/admin/notice'],
  '/admin/notifications/list': ['/admin/notifications'],
  '/admin/inquiries/list': ['/admin/inquiries'],
  '/admin/reports/list': ['/admin/reports'],
  '/admin/aiUsage/usage': ['/admin/aiUsage'],
};

export default function AdminLayout() {

  const { pathname } = useLocation();


  // 로그인 안했거나 role이 ADMIN이 아니면 튕기도록
  const token = useAtomValue(tokenAtom)
  const member = useAtomValue(memberAtom)

  if (!token || member?.role !== 'ADMIN') {
    return <Navigate to="/login" replace />
  }






  const linkCls = (to) => ((SECTION[to] || [to]).some((p) => pathname.startsWith(p)) ? 'cm-on' : undefined);
  return (
    <>
    <Header />
    <div id="cm-view" className="cm-page">
    <div className="mp-layout ad-layout">
    <div className="mp-side">
      <h4>관리자 페이지</h4>
      <div className="cm-grp">운영 현황</div>
      <Link to="/admin/dashboard" className={linkCls('/admin/dashboard')}>대시보드</Link>
      <div className="cm-grp">회원·결제</div>
      <Link to="/admin/members/list" className={linkCls('/admin/members/list')}>회원 관리</Link>
      <Link to="/admin/billing/subscribers" className={linkCls('/admin/billing/subscribers')}>구독·결제 관리</Link>
      <Link to="/admin/points/list" className={linkCls('/admin/points/list')}>포인트 관리</Link>
      <Link to="/admin/certs/list" className={linkCls('/admin/certs/list')}>합격 인증 관리</Link>
      <div className="cm-grp">운영 설정</div>
      <Link to="/admin/settings/policies" className={linkCls('/admin/settings/policies')}>학습 운영 설정</Link>
      <div className="cm-grp">콘텐츠</div>
      <Link to="/admin/school/list" className={linkCls('/admin/school/list')}>학교·족보 관리</Link>
      <Link to="/admin/problemDb/list" className={linkCls('/admin/problemDb/list')}>문제 DB 관리</Link>
      <Link to="/admin/notice/list" className={linkCls('/admin/notice/list')}>공지사항 관리</Link>
      <Link to="/admin/notifications/list" className={linkCls('/admin/notifications/list')}>알림 관리</Link>
      <div className="cm-grp">고객 지원</div>
      <Link to="/admin/inquiries/list" className={linkCls('/admin/inquiries/list')}>문의 관리</Link>
      <Link to="/admin/reports/list" className={linkCls('/admin/reports/list')}>오류 신고 관리</Link>
      <div className="cm-grp">시스템</div>
      <Link to="/admin/aiUsage/usage" className={linkCls('/admin/aiUsage/usage')}>AI 사용량·오류 관리</Link>
    </div>
      <div>
        <Outlet />
      </div>
    </div>
    </div>
  </>
  );
}
