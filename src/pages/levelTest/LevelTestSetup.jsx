import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * 레벨테스트 조건 입력 (LVT-01)
 * URL: /level-test/setup
 * 정의서: 용택_레벨테스트 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: true, tab: "① 조건입력" },
  { on: false, tab: "② 테스트" },
  { on: false, tab: "③ 결과" },
];
const CHIP_LIST = [
  { on: false, chip: "국어" },
  { on: true, chip: "수학" },
  { on: true, chip: "영어" },
];
const CHIP_LIST_2 = [
  { on: true, chip: "내신(수시)" },
  { on: false, chip: "수능(정시)" },
  { on: false, chip: "아직 모르겠어요" },
];
const STEPS_LIST = [
  { no: "1", title: "학년·과목 고르기", desc: "학년과 볼 과목을 골라요. 여러 과목을 한 번에 골라도 돼요." },
  { no: "2", title: "목표와 학습 범위", desc: "목표와 지금까지 배운 범위를 넣으면 안 배운 단원은 빼고 나와요." },
  { no: "3", title: "테스트 시작", desc: "과목당 15문항, 약 25~30분이에요. 중간에 나가도 이어서 풀 수 있어요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 레벨테스트, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">레벨테스트, 이렇게 써요</h2>
          <p className="gd-sub">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="gd-steps">
            {STEPS_LIST.map((it, i) => (
              <li key={i}>
                <span className="gd-no">{it.no}</span>
                <div>
                  <b>{it.title}</b>
                  <div className="gd-desc">{it.desc}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="gd-note">안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.</p>
          <div className="gd-foot">
            <label className="gd-check">
              <input type="checkbox" />
              {' '}다시 보지 않기
            </label>
            <button className="cm-btn cm-primary" onClick={onClose}>시작하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function LevelTestSetup() {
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
                  <path className="cm-i-fill" d="M6 4h11l-2.5 4L17 12H6z" />
                  <path d="M6 21V4h11l-2.5 4L17 12H6" />
                </svg>
              </span>
              레벨테스트
            </h1>
            <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
              <span className="cm-qicon">?</span>
              이용 방법
            </button>
          </div>
          <p>과목당 25~30분이면 수준과 약점이 나와요 · 첫 응시는 무료</p>
        </div>
      </div>
      <div className="cm-tabbar" style={{ marginBottom: "20px" }}>
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card">
        <b>학년</b>
        {' '}
        <select className="cm-input" style={{ display: "block", margin: "8px 0 18px", maxWidth: "200px" }} defaultValue="고1">
          <option>중1</option>
          <option>중2</option>
          <option>중3</option>
          <option>고1</option>
          <option>고2</option>
          <option>고3</option>
        </select>
        {' '}
        <b>
          과목{' '}
          <span className="cm-muted" style={{ fontWeight: 400 }}>여러 개 선택 가능</span>
        </b>
        <div style={{ display: "flex", gap: "8px", margin: "10px 0 18px" }}>
          {CHIP_LIST.map((it, i) => (
            <div key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</div>
          ))}
        </div>
        <b>목표</b>
        <div style={{ display: "flex", gap: "8px", margin: "10px 0 18px" }}>
          {CHIP_LIST_2.map((it, i) => (
            <div key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</div>
          ))}
        </div>
        <div style={{ marginBottom: "16px" }}>
          <b>학습 범위 · 수학</b>
          {' '}
          <select className="cm-input" style={{ display: "block", marginTop: "8px" }} defaultValue="고1 1학기~2학기 중간고사 범위">
            <option>고1 1학기 범위</option>
            <option>고1 1학기~2학기 중간고사 범위</option>
            <option>고1 전체 범위</option>
          </select>
        </div>
        <div style={{ marginBottom: "16px" }}>
          <b>학습 범위 · 영어</b>
          {' '}
          <select className="cm-input" style={{ display: "block", marginTop: "8px" }} defaultValue="고1 1학기~2학기 중간고사 범위">
            <option>고1 1학기 범위</option>
            <option>고1 1학기~2학기 중간고사 범위</option>
            <option>고1 전체 범위</option>
          </select>
        </div>
        <div className="cm-muted">범위를 넣으면 아직 안 배운 단원은 빼고 출제해요</div>
      </div>
      <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", marginTop: "14px" }}>
        과목당 15문항 · 약 25~30분 · 중간에 나가도 이어서 풀 수 있어요
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "16px" }}>
        <button className="cm-btn cm-btn-outline" onClick={() => navigate('/level-test')}>이전</button>
        <button className="cm-btn cm-primary">테스트 시작</button>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
