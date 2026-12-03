import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';

/**
 * 학습 운영 설정 · 입시 컨설팅
 * URL: /admin/settings/consulting
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/admin/settings/policies", tab: "이용 한도 설정" },
  { on: false, to: "/admin/settings/wrongNote", tab: "오답노트 설정" },
  { on: false, to: "/admin/settings/jokbo", tab: "족보 운영 설정" },
  { on: true, to: "/admin/settings/consulting", tab: "입시 컨설팅 설정" },
  { on: false, to: "/admin/settings/levelTest", tab: "레벨테스트 설정" },
  { on: false, to: "/admin/settings/aiFunctions", tab: "AI 기능 설정" },
];
const TR_LIST = [
  { text: "AI 입시 분석 횟수", hasBadgeBad: true, text2: "", text3: "3 회/월" },
  { text: "입시 로드맵 생성", hasBadgeBad: true, text2: "", text3: "2 회/월" },
  { text: "입시 챗봇 대화", hasBadgeBad: false, text2: "1 회/일", text3: "30 회/일" },
];

/* 팝업: ✕ 플랜별 이용 한도 수정 바꿀 값을 고친 뒤 저장해 주세요 기능명 무료 */
function EditModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "440px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>플랜별 이용 한도 수정</h3>
          <p className="cm-sub">바꿀 값을 고친 뒤 저장해 주세요</p>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>기능명</b>
            <input className="cm-input" placeholder="기능명 입력" defaultValue="AI 입시 분석 횟수" />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>무료</b>
            <input className="cm-input" placeholder="무료 입력" defaultValue="미제공" />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>프리미엄</b>
            <input className="cm-input" placeholder="프리미엄 입력" defaultValue="3 회/월" />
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

export default function AdminSettingConsulting() {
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
                  <circle className="cm-i-fill" cx="12" cy="12" r="3" />
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
                </svg>
              </span>
              학습 운영 설정
            </h1>
          </div>
          <p>무료·프리미엄 회원별 학습 한도와 AI 기능 제공 범위를 설정합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card">
        <div className="cm-section-title">접근 가능 플랜</div>
        <table>
          <tbody>
            <tr>
              <th>설정 항목</th>
              <th>현재 값</th>
              <th>관리</th>
            </tr>
            <tr>
              <td>입시 컨설팅 접근 가능 학교급</td>
              <td>
                <select className="cm-input">
                  <option>고등학교 전용</option>
                  <option>중·고등학교</option>
                </select>
              </td>
              <td>
                <span className="cm-badge cm-badge-soft">자동 저장</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="cm-card">
        <div className="cm-section-title">플랜별 이용 한도</div>
        <table>
          <tbody>
            <tr>
              <th>기능명</th>
              <th>무료</th>
              <th>프리미엄</th>
              <th>관리</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>
                  {it.hasBadgeBad && (
                    <span className="cm-badge cm-badge-bad">미제공</span>
                  )}
                  {it.text2}
                </td>
                <td>{it.text3}</td>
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
