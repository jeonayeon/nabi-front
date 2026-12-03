import { Outlet } from 'react-router-dom';

/** 로그인·회원가입 틀 — 헤더·푸터 없음 */
export default function AuthLayout() {
  return (
    <div className="cm-app" data-pt="pt-orange" data-mod="auth">
      <div id="cm-view" className="cm-page cm-pt-orange">
        <Outlet />
      </div>
      <div id="cm-modal-root" />
    </div>
  );
}
