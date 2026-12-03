import { createPortal } from 'react-dom';

/**
 * 팝업 틀 — 화면 바깥(#cm-modal-root)에 그려요.
 * 사용: {open && <Modal>…팝업 내용…</Modal>}
 * 안쪽 마크업(cm-dialog-bg · cm-dialog)은 각 화면 파일에 있어요.
 */
export default function Modal({ children }) {
  const root = typeof document !== 'undefined' ? document.getElementById('cm-modal-root') : null;
  return root ? createPortal(children, root) : children;
}
