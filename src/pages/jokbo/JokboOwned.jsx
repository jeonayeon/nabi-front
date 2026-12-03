import { useState } from 'react';

/**
 * 보유 중인 족보
 * URL: /jokbo?tab=owned
 * 정의서: 아연_족보 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* 팝업: 2023 2학기 기말고사 · 수학 ○○고등학교 · 시험지 7장 ✕ ‹ 시 */
function PopupModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="2023 2학기 기말고사 · 수학" aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>2023 2학기 기말고사 · 수학</h2>
            <p className="cm-desc">○○고등학교 · 시험지 7장</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack cm-s12">
            <div className="jb-view">
              <button aria-label="이전 쪽" disabled type="button">‹</button>
              <div className="jb-view-page">시험지 1쪽 미리보기</div>
              <button aria-label="다음 쪽" type="button">›</button>
            </div>
            <div className="jb-view-thumbs">
              <button className="cm-on" type="button">1</button>
              <button type="button">2</button>
              <button type="button">3</button>
              <button type="button">4</button>
              <button type="button">5</button>
              <button type="button">6</button>
              <button type="button">7</button>
            </div>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn cm-primary" style={{ marginRight: "auto" }} type="button">PDF 다운받기</button>
          <button className="cm-btn cm-dark" type="button" onClick={onClose}>닫기</button>
        </div>
      </section>
    </div>
    </>
  );
}

export default function JokboOwned() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-stack">
        <div className="cm-row">
          <b>보유 중인 족보</b>
          <span className="cm-muted cm-small">· 1개</span>
        </div>
        <article className="jb-card">
          <div className="cm-grow">
            <h3>2023 2학기 기말고사 · 수학</h3>
            <p className="cm-tiny cm-muted">○○고등학교 · 시험지 7장 · 11월 8일 구매</p>
          </div>
          <button className="cm-btn" type="button" onClick={() => setModal('PopupModal')}>족보 보기</button>
        </article>
      </div>
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
    </>
  );
}
