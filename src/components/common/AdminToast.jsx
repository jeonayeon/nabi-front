import { useEffect } from 'react';
import { useAtom } from 'jotai';
import { adminToastAtom } from '../../atoms';

/**
 * 관리자 공통 토스트
 * - adminToastAtom 값이 { type, message } 이면 화면 우상단에 잠깐 떴다가 사라짐
 * - type: 'success' | 'error' | 'info'
 * - AdminLayout에 <AdminToast /> 한 번만 마운트해두면, 어느 페이지에서든
 *   useSetAtom(adminToastAtom)({ type:'success', message:'저장 완료' }) 로 호출 가능
 * - 2초 뒤 자동으로 null 로 돌려서 사라짐
 */
export default function AdminToast() {
  const [toast, setToast] = useAtom(adminToastAtom);

  // 토스트가 뜨면 2초 후 자동으로 닫음 — 타이머는 cleanup으로 정리
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(t);
  }, [toast, setToast]);

  if (!toast) return null;

  return (
    <div className={`ad-toast ad-toast-${toast.type || 'info'}`} role="status">
      {toast.message}
    </div>
  );
}
