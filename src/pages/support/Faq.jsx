import { useState } from 'react';

/**
 * 자주 묻는 질문
 * URL: /faq
 * 정의서: 아연_고객센터 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CHIP_LIST = [
  { on: true, ariaSelected: "true", chip: "전체" },
  { on: false, ariaSelected: "false", chip: "문제풀이" },
  { on: false, ariaSelected: "false", chip: "플래너" },
  { on: false, ariaSelected: "false", chip: "입시 상담" },
  { on: false, ariaSelected: "false", chip: "결제" },
  { on: false, ariaSelected: "false", chip: "계정" },
  { on: false, ariaSelected: "false", chip: "기타" },
];
const ACC_LIST = [
  { text: "무료 횟수는 언제 다시 채워지나요?" },
  { text: "12개월 결제를 중간에 해지하면 환불되나요?" },
  { text: "학교를 바꾸면 족보도 바뀌나요?" },
];
const LI_LIST = [
  { no: "1", title: "분류로 보기", desc: "궁금한 분류를 골라 질문을 좁혀요." },
  { no: "2", title: "검색", desc: "궁금한 단어로 찾아봐요." },
  { no: "3", title: "1:1 문의", desc: "답을 못 찾으면 1:1 문의로 물어봐요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 자주 묻는 질문, 이렇게 써요 이 화 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>자주 묻는 질문, 이렇게 써요</h2>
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

export default function Faq() {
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
                  <circle className="cm-i-fill" cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="9" />
                  <path d="M9.5 9a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2.2-2.4 3.7M12 17h.01" />
                </svg>
              </span>
              <h1>자주 묻는 질문</h1>
              <button className="cm-guide-btn" data-page="FAQ" type="button" onClick={() => setModal('GuideModal')}>
                <b>?</b>
                {' '}이용 방법
              </button>
            </div>
            <p className="cm-ph-desc">찾는 답이 없으면 1:1 문의를 남겨 주세요</p>
          </div>
          <div style={{ marginBottom: "16px" }}>
            <div className="cm-chips" role="tablist">
              {CHIP_LIST.map((it, i) => (
                <button key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`} aria-selected={it.ariaSelected} role="tab" type="button">{it.chip}</button>
              ))}
            </div>
          </div>
          <div className="cm-card cm-flat cm-strong">
            <div className="cc-acc cm-open">
              <button aria-expanded="true" type="button">
                <span>
                  <span className="cc-q-mark">Q.</span>
                  채점이 틀린 것 같아요
                </span>
                <span className="cc-sign">−</span>
              </button>
              <div className="cc-acc-body">채점 결과 아래 [풀이가 이상해요(오류 신고)]를 눌러 주세요. 확인 후 알림으로 알려 드려요.</div>
            </div>
            {ACC_LIST.map((it, i) => (
              <div key={i} className="cc-acc">
                <button aria-expanded="false" type="button">
                  <span>
                    <span className="cc-q-mark">Q.</span>
                    {it.text}
                  </span>
                  <span className="cc-sign">+</span>
                </button>
              </div>
            ))}
          </div>
          <div className="cm-card cm-note cm-between" style={{ marginTop: "16px" }}>
            <span>원하는 답을 못 찾았나요?</span>
            <a className="cm-btn cm-dark cm-sm">1:1 문의하기</a>
          </div>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
