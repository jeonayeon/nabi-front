import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import { modOf, ptOf } from './route-theme';
import { useAtomValue } from 'jotai';
import { tokenAtom } from '../atoms';



/**
 * 기본 틀 — 헤더 + 화면(#cm-view) + 푸터
 * 랜딩(/)은 로그인 전 헤더(guest)로 보여 줘요. 로그인 여부는 나중에 실제 값으로 바꾸세요.
 */

export default function UserLayout() {

  const { pathname } = useLocation();
  const mod = modOf(pathname);
  const pt = ptOf(pathname);
 
  const accessToken = useAtomValue(tokenAtom)
  const isLogin = !!accessToken
  
  const guest = !isLogin 




  return (
    <div className={`cm-app${guest ? ' cm-on-landing' : ''}`} data-pt={pt} data-mod={mod}>
      <Header guest={guest} />
      <div id="cm-view" className={`cm-page cm-${pt}`}>
        <Outlet />
      </div>
      <Footer />
      <div id="cm-modal-root" />
    </div>
  );
}
