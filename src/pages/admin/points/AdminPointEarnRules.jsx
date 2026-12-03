import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';

/**
 * 포인트 적립 규칙
 * URL: /admin/points/earnRules
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/admin/points/list", tab: "목록" },
  { on: true, to: "/admin/points/earnRules", tab: "적립 정책" },
  { on: false, to: "/admin/points/adjust", tab: "수동 조정" },
  { on: false, tab: "교환 상품", to: "/admin/points/products" },
  { on: false, tab: "교환 내역", to: "/admin/points/exchanges" },
];

/* 팝업: ✕ 정책 추가 새 항목 정보를 입력해 주세요 정책명 적립 포인트 제한 취 */
function AddModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "440px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>정책 추가</h3>
          <p className="cm-sub">새 항목 정보를 입력해 주세요</p>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>정책명</b>
            <input className="cm-input" placeholder="정책명 입력" defaultValue="" />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>적립 포인트</b>
            <input className="cm-input" placeholder="적립 포인트 입력" defaultValue="" />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>제한</b>
            <input className="cm-input" placeholder="제한 입력" defaultValue="" />
          </div>
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline cm-sm" style={{ marginRight: "6px" }} onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary cm-sm" onClick={onClose}>저장</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 적립 정책 수정 바꿀 값을 고친 뒤 저장해 주세요 정책명 적립 포인트 */
function EditModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "440px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>적립 정책 수정</h3>
          <p className="cm-sub">바꿀 값을 고친 뒤 저장해 주세요</p>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>정책명</b>
            <input className="cm-input" placeholder="정책명 입력" defaultValue="족보 자료 올리기" />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>적립 포인트</b>
            <input className="cm-input" placeholder="적립 포인트 입력" defaultValue="+100P" />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>제한</b>
            <input className="cm-input" placeholder="제한 입력" defaultValue="검수 통과 시 건당 1회" />
          </div>
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline cm-sm" style={{ marginRight: "6px" }} onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary cm-sm" onClick={onClose}>저장</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function AdminPointEarnRules() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <circle className="cm-i-fill" cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="9" />
                  <path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3" />
                </svg>
              </span>
              포인트 관리
            </h1>
          </div>
          <p>포인트 적립·차감 내역과 적립 정책을 관리하고, 필요하면 직접 조정합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card">
        <div className="cm-flex-between">
          <div className="cm-section-title" style={{ margin: "0" }}>적립 정책</div>
          <button className="cm-btn cm-sm cm-btn-outline" onClick={() => setModal('AddModal')}>+ 정책 추가</button>
        </div>
        <table>
          <tbody>
            <tr>
              <th>정책명</th>
              <th>적립 포인트</th>
              <th>제한</th>
              <th></th>
            </tr>
            <tr>
              <td>족보 자료 올리기</td>
              <td>+100P</td>
              <td>검수 통과 시 건당 1회</td>
              <td>
                <button className="cm-btn cm-sm cm-btn-outline" onClick={() => setModal('EditModal')}>수정</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      {modal === 'AddModal' && <AddModal onClose={() => setModal(null)} />}
      {modal === 'EditModal' && <EditModal onClose={() => setModal(null)} />}
    </>
  );
}
