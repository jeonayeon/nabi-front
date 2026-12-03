import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * 레벨테스트 첫 화면 (새 테스트 / 이전 내역) · 정의서에 없는 화면(12/2 추가)
 * URL: /level-test
 * 정의서: 용택_레벨테스트 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const STEPS_LIST = [
  { no: "1", title: "새 테스트 시작", desc: "학년 · 과목 · 범위를 고르고 테스트를 시작해요." },
  { no: "2", title: "이전 내역", desc: "지난 결과를 다시 보거나 비교해요." },
  { no: "3", title: "첫 응시 무료", desc: "과목당 25~30분이면 수준과 약점이 나와요." },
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

export default function LevelTestHome() {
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
          <p>과목당 25~30분이면 지금 수준과 약점이 나와요 · 첫 응시는 무료</p>
        </div>
      </div>
      <div className="lt-home">
        <div className="cm-card lt-pick">
          <span className="lt-pick-ic">
            <span className="cm-icon">
              <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M6 4h11l-2.5 4L17 12H6z" />
                <path d="M6 21V4h11l-2.5 4L17 12H6" />
              </svg>
            </span>
          </span>
          {' '}
          <b>새 테스트 시작</b>
          <p className="cm-muted">학년·과목·학습 범위를 고르면 그에 맞춰 과목당 15문항이 나와요.</p>
          <ul className="lt-pick-meta">
            <li>과목당 15문항 · 약 25~30분</li>
            <li>중간에 나가도 이어서 풀 수 있어요</li>
          </ul>
          <button className="cm-btn cm-primary" onClick={() => navigate('/level-test/setup')}>테스트 시작</button>
        </div>
        <div className="cm-card lt-pick">
          <span className="lt-pick-ic">
            <span className="cm-icon">
              <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5z" />
                <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 0 1.5-1.5zM11 19h2" />
              </svg>
            </span>
          </span>
          {' '}
          <b>이전 내역 보기</b>
          <p className="cm-muted">최근 응시 11월 · 수학 정답률 67%</p>
          <ul className="lt-pick-meta">
            <li>지금까지 3번 응시</li>
            <li>결과 다시 보기 · 이전 결과와 비교</li>
          </ul>
          <button className="cm-btn cm-btn-outline" onClick={() => navigate('/level-test/history')}>이전 내역 보기</button>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
