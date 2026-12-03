import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';

/**
 * AI 상태 (기능·비용 관리)
 * URL: /admin/aiUsage/status
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/admin/aiUsage/usage", tab: "사용량 현황" },
  { on: false, to: "/admin/aiUsage/errors", tab: "AI 오류 내역" },
  { on: false, to: "/admin/aiUsage/gradingCases", tab: "채점 오류 사례" },
  { on: true, to: "/admin/aiUsage/status", tab: "기능·비용 관리" },
];
const TR_LIST = [
  { text: "AI 채점", checked: true, text2: "사용", text3: "₩300,000", text4: "₩186,000" },
  { text: "이미지·PDF 인식", checked: true, text2: "사용", text3: "₩150,000", text4: "₩81,000" },
  { text: "약점 분석", checked: true, text2: "사용", text3: "₩100,000", text4: "₩90,000" },
  { text: "AI 플래너 생성", checked: true, text2: "사용", text3: "₩50,000", text4: "₩36,000" },
  { text: "학습 챗봇", checked: false, text2: "중지", text3: "₩80,000", text4: "₩0" },
];

/* 팝업: ✕ 기능·비용 관리 수정 바꿀 값을 고친 뒤 저장해 주세요 AI 기능 월 */
function EditModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "440px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>기능·비용 관리 수정</h3>
          <p className="cm-sub">바꿀 값을 고친 뒤 저장해 주세요</p>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>AI 기능</b>
            <input className="cm-input" placeholder="AI 기능 입력" defaultValue="AI 채점" />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>월 예산</b>
            <input className="cm-input" placeholder="월 예산 입력" defaultValue="₩300,000" />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>현재 사용액</b>
            <input className="cm-input" placeholder="현재 사용액 입력" defaultValue="₩186,000" />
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

export default function AdminAiStatus() {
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
                  <rect className="cm-i-fill" height="12" rx="2" width="12" x="6" y="6" />
                  <rect height="12" rx="2" width="12" x="6" y="6" />
                  <path d="M9.5 9.5h5v5h-5zM9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3" />
                </svg>
              </span>
              AI 사용량·오류 관리
            </h1>
          </div>
          <p>AI 기능별 호출량·비용·오류를 모니터링하고 기능을 제어합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card">
        <div className="cm-section-title">기능·비용 관리</div>
        <table>
          <tbody>
            <tr>
              <th>AI 기능</th>
              <th>활성화</th>
              <th>월 예산</th>
              <th>현재 사용액</th>
              <th></th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>
                  <label>
                    <input defaultChecked={it.checked} type="checkbox" />
                    {' '}{it.text2}
                  </label>
                </td>
                <td>{it.text3}</td>
                <td>{it.text4}</td>
                <td>
                  <button className="cm-btn cm-sm cm-btn-outline" onClick={() => setModal('EditModal')}>수정</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal === 'EditModal' && <EditModal onClose={() => setModal(null)} />}
    </>
  );
}
