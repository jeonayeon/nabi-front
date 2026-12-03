import { useState } from 'react';

/**
 * 결제 확인 + 프리미엄 시작 완료
 * URL: /checkout
 * 정의서: 아연_요금제 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const SHADOW_LIST = [
  { desc: "요금제", hasTitle: true, hasNum: false, text: "" },
  { desc: "결제 금액", hasTitle: false, hasNum: true, text: "" },
  { desc: "이용 기간", hasTitle: false, hasNum: false, text: "2026.11.8 ~ 2026.12.7" },
  { desc: "다음 결제일", hasTitle: false, hasNum: false, text: "2026년 12월 8일 (자동 갱신)" },
];
const PAYBOX_LIST = [
  { title: "새 카드" },
  { title: "카카오페이" },
  { title: "네이버페이" },
  { title: "휴대폰" },
];
const LI_LIST = [
  { no: "1", title: "기간 확인", desc: "고른 요금제와 이용 기간, 다음 결제일을 확인해요." },
  { no: "2", title: "결제 수단 고르기", desc: "등록한 카드나 다른 결제 수단을 골라요." },
  { no: "3", title: "포인트 쓰기", desc: "보유 포인트를 1P = 1원으로 함께 쓸 수 있어요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 결제 확인, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>결제 확인, 이렇게 써요</h2>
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

export default function Checkout() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-root cm-area cm-screen">
        <div className="cm-container cm-thin cm-main">
          <div className="cm-page-head">
            <div className="cm-crumb">마이페이지</div>
            <div className="cm-ph-title">
              <span className="cm-ph-icon">
                <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <rect className="cm-i-fill" height="3" width="18" x="3" y="9" />
                  <rect height="14" rx="2" width="18" x="3" y="5" />
                  <path d="M3 9h18M3 12h18M7 16h4" />
                </svg>
              </span>
              <h1>결제 확인</h1>
              <button className="cm-guide-btn" data-page="CHECKOUT" type="button" onClick={() => setModal('GuideModal')}>
                <b>?</b>
                {' '}이용 방법
              </button>
            </div>
          </div>
          <div className="cm-stack">
            <section className="cm-card cm-shadow cm-stack cm-s8">
              {SHADOW_LIST.map((it, i) => (
                <div key={i} className="cm-between">
                  <span className="cm-small cm-muted">{it.desc}</span>
                  <span>
                    {it.hasTitle && (
                      <b>프리미엄 · 1개월</b>
                    )}
                    {it.hasNum && (
                      <b className="cm-num">9,900원</b>
                    )}
                    {it.text}
                  </span>
                </div>
              ))}
            </section>
            <section className="cm-card cm-strong cm-stack cm-s12">
              <b>결제 수단</b>
              <div className="cm-grid2">
                <button className="mb-paybox cm-on" type="button">
                  <b>○○카드 1234</b>
                  <span className="cm-tiny cm-muted">등록한 카드</span>
                </button>
                {PAYBOX_LIST.map((it, i) => (
                  <button key={i} className="mb-paybox" type="button">
                    <b>{it.title}</b>
                  </button>
                ))}
              </div>
            </section>
            <section className="cm-card cm-strong cm-stack cm-s8">
              <div className="cm-between">
                <b>포인트 사용</b>
                <span className="cm-small cm-muted">보유 3,200P</span>
              </div>
              <div className="cm-row cm-nowrap">
                <input className="cm-input" type="number" defaultValue="0" />
                <button className="cm-btn" type="button">전부 쓰기</button>
              </div>
              <div className="cm-between" style={{ borderTop: "1.5px dashed var(--cm-line)", paddingTop: "8px" }}>
                <span>최종 결제 금액</span>
                <b className="cm-num" style={{ fontSize: "22px" }}>9,900원</b>
              </div>
            </section>
            <div className="cm-stack cm-s8">
              <label className="cm-check">
                <input defaultChecked type="checkbox" />
                정기결제(자동 갱신)에 동의해요 (필수)
              </label>
              <label className="cm-check">
                <input defaultChecked type="checkbox" />
                결제 · 환불 규정을 확인했어요 (필수)
              </label>
            </div>
            <button className="cm-btn cm-primary cm-block cm-lg" type="button">결제하기 · 결제창 열기</button>
            <p className="cm-tiny cm-muted" style={{ textAlign: "center" }}>만 14세 미만이면 다음 단계에서 보호자 결제 동의를 받아요</p>
          </div>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
