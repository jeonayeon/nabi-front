import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import { modOf, ptOf } from './route-theme';

/**
 * 기본 틀 — 헤더 + 화면(#cm-view) + 푸터
 * 랜딩(/)은 로그인 전 헤더(guest)로 보여 줘요. 로그인 여부는 나중에 실제 값으로 바꾸세요.
 */
const IS_LOGGED_IN = true; // 더미

export default function UserLayout() {
  const { pathname } = useLocation();
  const mod = modOf(pathname);
  const pt = ptOf(pathname);
  const landing = mod === 'landing' && !IS_LOGGED_IN;
  const guest = mod === 'landing'; // 프로토타입 랜딩은 로그인 전 모습
  return (
    <div className={`cm-app${guest ? ' cm-on-landing' : ''}${landing ? '' : ''}`} data-pt={pt} data-mod={mod}>
      <Header guest={guest} />
      <div id="cm-view" className={`cm-page cm-${pt}`}>
        <Outlet />
      </div>
      <Footer />
      <div id="cm-modal-root" />
    </div>
  );
}
