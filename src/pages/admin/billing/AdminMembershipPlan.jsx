import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';

/**
 * 요금제 관리
 * URL: /admin/billing/membership
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/admin/billing/subscribers", tab: "구독 현황" },
  { on: false, to: "/admin/billing/payments", tab: "결제 내역" },
  { on: true, to: "/admin/billing/membership", tab: "요금제 관리" },
  { on: false, to: "/admin/billing/refunds", tab: "환불 처리" },
];
const TR_LIST = [
  { text: "무료", text2: "0원" },
  { text: "1개월", text2: "19,900원" },
  { text: "6개월", text2: "101,400원 (월 16,900원)" },
  { text: "12개월", text2: "178,800원 (월 14,900원)" },
];

/* 팝업: ✕ 요금제 추가 새 항목 정보를 입력해 주세요 요금제명 가격 취소 저장 */
function AddModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "440px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>요금제 추가</h3>
          <p className="cm-sub">새 항목 정보를 입력해 주세요</p>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>요금제명</b>
            <input className="cm-input" placeholder="요금제명 입력" defaultValue="" />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>가격</b>
            <input className="cm-input" placeholder="가격 입력" defaultValue="" />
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

/* 팝업: ✕ 요금제 관리 수정 바꿀 값을 고친 뒤 저장해 주세요 요금제명 가격 취 */
function EditModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "440px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>요금제 관리 수정</h3>
          <p className="cm-sub">바꿀 값을 고친 뒤 저장해 주세요</p>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>요금제명</b>
            <input className="cm-input" placeholder="요금제명 입력" defaultValue="무료" />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>가격</b>
            <input className="cm-input" placeholder="가격 입력" defaultValue="0원" />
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

export default function AdminMembershipPlan() {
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
                  <rect className="cm-i-fill" height="3" width="18" x="3" y="9" />
                  <rect height="14" rx="2" width="18" x="3" y="5" />
                  <path d="M3 9h18M3 12h18M7 16h4" />
                </svg>
              </span>
              구독·결제 관리
            </h1>
          </div>
          <p>회원 구독 현황과 결제·환불을 관리합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card">
        <div className="cm-flex-between">
          <div className="cm-section-title" style={{ margin: "0" }}>요금제 관리</div>
          <button className="cm-btn cm-sm cm-btn-outline" onClick={() => setModal('AddModal')}>+ 요금제 추가</button>
        </div>
        <table>
          <tbody>
            <tr>
              <th>요금제명</th>
              <th>가격</th>
              <th>관리</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>
                  <button className="cm-btn cm-sm cm-btn-outline" onClick={() => setModal('EditModal')}>수정</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal === 'AddModal' && <AddModal onClose={() => setModal(null)} />}
      {modal === 'EditModal' && <EditModal onClose={() => setModal(null)} />}
    </>
  );
}
