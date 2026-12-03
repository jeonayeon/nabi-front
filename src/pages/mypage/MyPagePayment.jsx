import { useState } from 'react';

/**
 * 결제 수단·내역
 * URL: /mypage/payment
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TR_LIST = [
  { desc: "11월 8일", text: "프리미엄 1개월", num: "○,○○○원", hasBOk: true, hasBMute: false, hasUlink: true },
  { desc: "10월 8일", text: "프리미엄 1개월 · 포인트 1,000P 사용", num: "○,○○○원", hasBOk: true, hasBMute: false, hasUlink: true },
  { desc: "10월 1일", text: "첫 달 이용", num: "0원", hasBOk: false, hasBMute: true, hasUlink: false },
];
const LI_LIST = [
  { no: "1", title: "결제 수단 추가", desc: "카드를 등록해 자동 결제에 써요." },
  { no: "2", title: "기본 카드", desc: "자동 결제에 쓸 카드를 바꿔요." },
  { no: "3", title: "결제 내역", desc: "지난 결제와 영수증을 확인해요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 결제 수단 · 내역, 이렇게 써요 이 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>결제 수단 · 내역, 이렇게 써요</h2>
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

export default function MyPagePayment() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <rect className="cm-i-fill" height="3" width="18" x="3" y="9" />
                <rect height="14" rx="2" width="18" x="3" y="5" />
                <path d="M3 9h18M3 12h18M7 16h4" />
              </svg>
            </span>
            <h1>결제 수단 · 내역</h1>
            <button className="cm-guide-btn" data-page="PAYMENT" type="button" onClick={() => setModal('GuideModal')}>
              <b>?</b>
              {' '}이용 방법
            </button>
          </div>
          <p className="cm-ph-desc">등록한 결제 수단과 지난 결제 내역을 확인해요</p>
        </div>
        <section className="cm-card cm-strong">
          <h2 className="cm-sec-title">결제 수단</h2>
          <div className="cm-stack cm-s8">
            <div className="cm-kv-box" style={{ borderColor: "var(--cm-ink)" }}>
              <span className="cm-row">
                <span aria-hidden="true" style={{ width: "44px", height: "30px", borderRadius: "4px", border: "1.5px solid var(--cm-ink)", background: "var(--cm-line)" }}></span>
                <span>
                  <b>○○카드 끝자리 1234</b>
                  {' '}
                  <span className="cm-badge cm-b-ok">기본</span>
                  <span className="cm-tiny cm-muted" style={{ display: "block" }}>자동 결제에 쓰는 카드 · 유효기간 ○○/○○</span>
                </span>
              </span>
              <span className="cm-row">
                <button className="cm-btn cm-xs" type="button">변경</button>
                <button className="cm-btn cm-xs cm-danger" type="button">삭제</button>
              </span>
            </div>
            <button className="cm-btn cm-block" style={{ borderStyle: "dashed" }} type="button">+ 결제 수단 추가</button>
          </div>
          <p className="cm-tiny cm-muted" style={{ marginTop: "8px" }}>카드 정보는 결제 대행사에만 저장돼요 · 만 14세 미만은 보호자 결제로 진행돼요</p>
        </section>
        <section className="cm-card cm-strong cm-flat">
          <h2 className="cm-sec-title" style={{ padding: "18px 22px 0px" }}>결제 내역</h2>
          <table>
            <thead>
              <tr>
                <th>날짜</th>
                <th>내용</th>
                <th className="cm-num">금액</th>
                <th>상태</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {TR_LIST.map((it, i) => (
                <tr key={i}>
                  <td className="cm-small">{it.desc}</td>
                  <td>{it.text}</td>
                  <td className="cm-num">{it.num}</td>
                  <td>
                    {it.hasBOk && (
                      <span className="cm-badge cm-b-ok">결제 완료</span>
                    )}
                    {it.hasBMute && (
                      <span className="cm-badge cm-b-mute">종료</span>
                    )}
                  </td>
                  <td>
                    {it.hasUlink && (
                      <button className="cm-ulink" type="button">영수증</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="cm-between" style={{ padding: "10px 22px 16px" }}>
            <button className="cm-ulink" style={{ marginLeft: "auto" }} type="button">환불 신청</button>
          </div>
        </section>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
