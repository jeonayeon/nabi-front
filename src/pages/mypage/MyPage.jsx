import { Outlet } from 'react-router-dom';
import MyPageSidebar from './MyPageSidebar';
 
/**
 * 마이페이지 메인 — 사이드바 + 메뉴 화면을 끼워 넣는 틀
 * URL: /mypage (들어오면 /mypage/profile로 보냄)
 * 정의서: 아연_마이페이지 <MyPage.jsx>
 */
export default function MyPage() {
  return (
    <div className="cm-root my-area cm-screen">
      <div className="cm-container cm-main">
        <div className="my-shell">
          <MyPageSidebar />
          <Outlet />
        </div>
      </div>
    </div>
  );
}
