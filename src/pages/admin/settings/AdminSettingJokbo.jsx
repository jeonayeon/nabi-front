import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';

/**
 * 학습 운영 설정 · 족보
 * URL: /admin/settings/jokbo
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/admin/settings/policies", tab: "이용 한도 설정" },
  { on: false, to: "/admin/settings/wrongNote", tab: "오답노트 설정" },
  { on: true, to: "/admin/settings/jokbo", tab: "족보 운영 설정" },
  { on: false, to: "/admin/settings/consulting", tab: "입시 컨설팅 설정" },
  { on: false, to: "/admin/settings/levelTest", tab: "레벨테스트 설정" },
  { on: false, to: "/admin/settings/aiFunctions", tab: "AI 기능 설정" },
];
const TR_LIST = [
  { text: "중학교", text2: "최대 5개", text3: "최근 3년" },
  { text: "고등학교", text2: "최대 10개", text3: "최근 5년" },
];
const TR_LIST_2 = [
  { text: "학교별 족보 열람", hasBadgeSoft: true, hasBadgeBad: false, hasBadgeSoft2: true, hasBadgeGood: false },
  { text: "출제 경향 분석 리포트", hasBadgeSoft: false, hasBadgeBad: true, hasBadgeSoft2: false, hasBadgeGood: true },
  { text: "족보 기반 오답 경향 분석", hasBadgeSoft: false, hasBadgeBad: true, hasBadgeSoft2: false, hasBadgeGood: true },
];

/* 팝업: ✕ 학교급별 족보 업로드 정책 수정 바꿀 값을 고친 뒤 저장해 주세요 학 */
function EditModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "440px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>학교급별 족보 업로드 정책 수정</h3>
          <p className="cm-sub">바꿀 값을 고친 뒤 저장해 주세요</p>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>학교급</b>
            <input className="cm-input" placeholder="학교급 입력" defaultValue="중학교" />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>학교당 최대 족보 수</b>
            <input className="cm-input" placeholder="학교당 최대 족보 수 입력" defaultValue="최대 5개" />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>출제경향 분석 범위 (년)</b>
            <input className="cm-input" placeholder="출제경향 분석 범위 (년) 입력" defaultValue="최근 3년" />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>출제경향 분석</b>
            <input className="cm-input" placeholder="출제경향 분석 입력" defaultValue="활성" />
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

export default function AdminSettingJokbo() {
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
        <div className="cm-section-title">학교급별 족보 업로드 정책</div>
        <table>
          <tbody>
            <tr>
              <th>학교급</th>
              <th>학교당 최대 족보 수</th>
              <th>출제경향 분석 범위 (년)</th>
              <th>출제경향 분석</th>
              <th>관리</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>{it.text3}</td>
                <td>
                  <span className="cm-badge cm-badge-good">활성</span>
                </td>
                <td>
                  <button className="cm-btn cm-sm cm-btn-outline" onClick={() => setModal('EditModal')}>수정</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="cm-card">
        <div className="cm-section-title">족보 기반 기능 제공 범위</div>
        <div className="cm-muted" style={{ marginBottom: "10px" }}>족보 개별 열람은 구독과 별개로 포인트 구매로 운영돼요.</div>
        <table>
          <tbody>
            <tr>
              <th>기능</th>
              <th>무료</th>
              <th>프리미엄</th>
            </tr>
            {TR_LIST_2.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>
                  {it.hasBadgeSoft && (
                    <span className="cm-badge cm-badge-soft">포인트로 구매</span>
                  )}
                  {it.hasBadgeBad && (
                    <span className="cm-badge cm-badge-bad">미제공</span>
                  )}
                </td>
                <td>
                  {it.hasBadgeSoft2 && (
                    <span className="cm-badge cm-badge-soft">포인트로 구매</span>
                  )}
                  {it.hasBadgeGood && (
                    <span className="cm-badge cm-badge-good">제공</span>
                  )}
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
