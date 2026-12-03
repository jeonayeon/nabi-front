import { useState } from 'react';

/**
 * 1:1 문의 작성
 * URL: /inquiry/write
 * 정의서: 아연_고객센터 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const LI_LIST = [
  { no: "1", title: "유형 고르기", desc: "문의 유형을 먼저 골라요." },
  { no: "2", title: "내용 · 파일", desc: "내용을 적고 이미지 · PDF를 3개까지 붙여요." },
  { no: "3", title: "보내기", desc: "보낸 문의는 마이페이지 › 1:1 문의에서 확인해요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 1:1 문의, 이렇게 써요 이 화면에 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>1:1 문의, 이렇게 써요</h2>
          <p className="cm-muted cm-small">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="cm-stack cm-s12" style={{ listStyle: "none", padding: "0px", margin: "14px 0px 0px" }}>
            {LI_LIST.map((it, i) => (
              <li key={i} className="cm-row cm-nowrap" style={{ alignItems: "flex-start" }}>
                <span className="cs-step-title" style={{ margin: "0px" }}>
                  <span className="cs-no">{it.no}</span>
                </span>
                <div>
                  <b>{it.title}</b>
                  <div className="cm-small cm-muted">{it.desc}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="cm-tiny cm-muted" style={{ marginTop: "12px" }}>안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.</p>
        </div>
        <div className="cm-modal-foot">
          <label className="cm-check cm-grow">
            <input type="checkbox" />
            다시 보지 않기
          </label>
          <button className="cm-btn cm-dark" type="button" onClick={onClose}>시작하기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: ✓ 문의가 등록되었어요 답변이 오면 알림으로 알려 드릴게요. 닫기 내 문 */
function PopupModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-sm" role="dialog">
        <div className="cm-modal-body">
          <div style={{ textAlign: "center", paddingTop: "10px" }}>
            <div className="cm-done-ico">✓</div>
            <h2 style={{ fontSize: "19px" }}>문의가 등록되었어요</h2>
            <p className="cm-small cm-muted" style={{ marginTop: "4px" }}>답변이 오면 알림으로 알려 드릴게요.</p>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>닫기</button>
          <a className="cm-btn cm-dark">내 문의 보러가기</a>
        </div>
      </section>
    </div>
    </>
  );
}

export default function InquiryWrite() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-root cm-area cm-screen">
        <div className="cm-container cm-narrow cm-main">
          <div className="cm-page-head">
            <div className="cm-crumb">고객센터</div>
            <div className="cm-ph-title">
              <span className="cm-ph-icon">
                <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M4 5h16v11H9l-5 4z" />
                  <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
                </svg>
              </span>
              <h1>1:1 문의</h1>
              <button className="cm-guide-btn" data-page="INQUIRY_WRITE" type="button" onClick={() => setModal('GuideModal')}>
                <b>?</b>
                {' '}이용 방법
              </button>
            </div>
            <p className="cm-ph-desc">답변은 보통 하루 안에 알림으로 드려요</p>
          </div>
          <div className="cm-card cm-strong">
            <div className="cm-stack">
              <div className="cm-field">
                <label htmlFor="iq-cat">문의 유형</label>
                <select className="cm-input">
                  <option value="SOLVE">문제풀이 · 채점</option>
                  <option value="PLANNER">플래너</option>
                  <option value="CONSULT">입시 상담</option>
                  <option value="PAY">결제</option>
                  <option value="ACCOUNT">계정</option>
                  <option value="ETC">기타</option>
                </select>
              </div>
              <div className="cm-field">
                <label htmlFor="iq-title">제목</label>
                <input className="cm-input" placeholder="제목을 입력하세요" />
              </div>
              <div className="cm-field">
                <label htmlFor="iq-content">내용</label>
                <textarea className="cm-input" placeholder="문의 내용을 자세히 적어 주세요" style={{ minHeight: "140px" }} />
              </div>
              <div className="cm-field">
                <span className="cm-label">
                  파일 첨부{' '}
                  <span className="cm-tiny cm-muted">이미지 · PDF 3개까지</span>
                </span>
                <div>
                  <div className="cm-dropzone cm-inline" role="button" tabIndex="0">
                    <div>
                      <b>화면 캡처나 성적표를 붙여 주세요</b>
                      <div className="cm-small cm-muted">이미지 · PDF 3개까지</div>
                    </div>
                    <span className="cm-btn cm-sm cm-dark">파일 첨부</span>
                  </div>
                  <input accept="image/*,.pdf" hidden multiple type="file" />
                </div>
              </div>
              <div className="cm-row" style={{ justifyContent: "flex-end" }}>
                <button className="cm-btn" type="button">취소</button>
                <button className="cm-btn cm-primary" type="button" onClick={() => setModal('PopupModal')}>문의 보내기</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
    </>
  );
}
