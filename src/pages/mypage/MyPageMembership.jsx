import { useState } from 'react';

/**
 * 이용권
 * URL: /mypage/membership
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const LI_LIST = [
  { no: "1", title: "지금 이용권", desc: "요금제와 다음 결제일, 결제 카드를 확인해요." },
  { no: "2", title: "기간 바꾸기", desc: "1개월 · 6개월 · 12개월로 바꾸면 다음 결제일부터 적용돼요." },
  { no: "3", title: "해지 · 다시 쓰기", desc: "해지해도 결제한 기간까지 쓰고, 그 전에 다시 이어서 쓸 수 있어요." },
];
const SUB_CYC_LIST = [
  { on: true, title: "1개월", hasBMute: true, desc: "1개월마다 자동 결제", title2: "월 ○,○○○원" },
  { on: false, title: "6개월", hasBMute: false, desc: "월 환산 ○,○○○원 · 6개월마다 자동 결제", title2: "6개월 ○○,○○○원" },
  { on: false, title: "12개월", hasBMute: false, desc: "월 환산 ○,○○○원 · 12개월마다 자동 결제", title2: "12개월 ○○,○○○원" },
];
const CHIP_LIST = [
  { on: true, chip: "자주 안 써요" },
  { on: false, chip: "가격이 부담돼요" },
  { on: false, chip: "필요한 기능이 없어요" },
  { on: false, chip: "기타" },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 이용권, 이렇게 써요 이 화면에서 할 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>이용권, 이렇게 써요</h2>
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

/* 팝업: 이용 기간 바꾸기 12월 8일 다음 결제부터 고른 기간으로 결제돼요 ·  */
function PayModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="이용 기간 바꾸기" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>이용 기간 바꾸기</h2>
            <p className="cm-desc">12월 8일 다음 결제부터 고른 기간으로 결제돼요 · 지금 기간은 그대로 써요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack cm-s8">
            {SUB_CYC_LIST.map((it, i) => (
              <button key={i} className={`cm-kv-box cm-sub-cyc${it.on ? ' cm-on' : ''}`} type="button">
                <span className="cm-grow" style={{ textAlign: "left" }}>
                  <b>{it.title}</b>
                  {it.hasBMute && (
                    <span className="cm-badge cm-b-mute" style={{ marginLeft: "6px" }}>지금</span>
                  )}
                  <span className="cm-tiny cm-muted" style={{ display: "block" }}>{it.desc}</span>
                </span>
                <b className="cm-small">{it.title2}</b>
              </button>
            ))}
          </div>
          <p className="cm-tiny cm-muted" style={{ margin: "12px 0px 0px" }}>길게 바꾸면 월 환산 금액이 낮아져요 · 짧게 바꿔도 이미 낸 기간은 끝까지 쓸 수 있어요</p>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-primary" disabled type="button">이 기간으로 바꾸기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 구독을 해지할까요? 12월 7일까지는 프리미엄을 그대로 쓸 수 있어요 ✕ */
function CancelModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="구독을 해지할까요?" aria-modal="true" className="cm-modal cm-sm" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>구독을 해지할까요?</h2>
            <p className="cm-desc">12월 7일까지는 프리미엄을 그대로 쓸 수 있어요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-field">
            <label>
              해지하는 이유{' '}
              <span className="cm-tiny cm-muted">선택</span>
            </label>
            <div className="cm-chips">
              {CHIP_LIST.map((it, i) => (
                <button key={i} className={`cm-chip cm-sm${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button">계속 쓰기</button>
          <button className="cm-btn cm-danger" type="button">해지하기</button>
        </div>
      </section>
    </div>
    </>
  );
}

export default function MyPageMembership() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" />
                <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" />
              </svg>
            </span>
            <h1>이용권</h1>
            <button className="cm-guide-btn" data-page="MEMBERSHIP_MY" type="button" onClick={() => setModal('GuideModal')}>
              <b>?</b>
              {' '}이용 방법
            </button>
          </div>
          <p className="cm-ph-desc">요금제 기간을 바꾸거나 해지할 수 있어요</p>
        </div>
        <section className="cm-card cm-shadow cm-between">
          <div>
            <div className="cm-row">
              <b style={{ fontSize: "19px" }}>프리미엄 · 1개월</b>
              <span className="cm-badge cm-b-ink">이용 중</span>
            </div>
            <p className="cm-small cm-muted">다음 결제 12월 8일 · 월 ○,○○○원 · ○○카드 1234 자동 결제</p>
          </div>
          <div className="cm-row">
            <a className="cm-btn">요금제 보기</a>
            <button className="cm-btn" type="button" onClick={() => setModal('PayModal')}>기간 바꾸기</button>
            <button className="cm-btn" type="button" onClick={() => setModal('CancelModal')}>구독 해지</button>
          </div>
        </section>
        <p className="cm-tiny cm-muted" style={{ marginTop: "-12px" }}>기간을 바꾸면 다음 결제일부터 적용돼요 · 해지해도 12월 7일까지는 그대로 쓸 수 있어요</p>
        <section className="cm-card cm-strong cm-between">
          <div>
            <b>포인트</b>
            <p className="cm-small cm-muted">보유 3,200P · 다음 결제 때 자동으로 쓰기</p>
          </div>
          <label aria-label="포인트 자동 사용" className="cm-toggle">
            <input type="checkbox" />
            <span></span>
          </label>
        </section>
        <div className="cm-row">
          <a className="cm-textlink">결제 수단 바꾸기 →</a>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PayModal' && <PayModal onClose={() => setModal(null)} />}
      {modal === 'CancelModal' && <CancelModal onClose={() => setModal(null)} />}
    </>
  );
}
