import { useAtomValue } from 'jotai';
import { Link, Outlet } from 'react-router-dom';
import { tokenAtom } from '../../atoms';

export default function MemberRoute() {
  const token = useAtomValue(tokenAtom);
  return token ? <Outlet /> : <Link className="cm-btn cm-primary" to="/login">로그인하기</Link>;
}
