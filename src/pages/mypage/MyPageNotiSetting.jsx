import { useState } from 'react';

/**
 * 알림 설정
 * URL: /mypage/notiSetting
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const NOTI_CARD_LIST = [
  { secTitle: "학습", text: "플랜 점검 알림", desc: "일주일마다 지난 주 플랜을 점검할 때가 되면 알려 줘요", ariaLabel: "플랜 점검 알림", checked: true },
  { secTitle: "이용권 · 결제", text: "다음 결제 예정일", desc: "결제 하루 전에 금액과 함께 알려 줘요", ariaLabel: "다음 결제 예정일", checked: true },
  { secTitle: "문의 · 오류 신고", text: "문의 · 오류 신고 답변", desc: "1:1 문의나 오류 신고에 답변이 달리면 알려 줘요", ariaLabel: "문의 · 오류 신고 답변", checked: true },
  { secTitle: "공지사항", text: "새 공지사항", desc: "서비스 점검 · 업데이트 같은 새 공지가 올라오면 알려 줘요", ariaLabel: "새 공지사항", checked: false },
];
const LI_LIST = [
  { no: "1", title: "알림 켜고 끄기", desc: "받고 싶은 알림만 켜 두세요." },
  { no: "2", title: "바로 저장", desc: "토글을 바꾸면 바로 저장돼요." },
  { no: "3", title: "보안 알림", desc: "비밀번호 변경 같은 보안 알림은 끌 수 없어요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 알림 설정, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>알림 설정, 이렇게 써요</h2>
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

export default function MyPageNotiSetting() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <circle className="cm-i-fill" cx="12" cy="12" r="3" />
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
              </svg>
            </span>
            <h1>알림 설정</h1>
            <button className="cm-guide-btn" data-page="NOTI_SETTING" type="button" onClick={() => setModal('GuideModal')}>
              <b>?</b>
              {' '}이용 방법
            </button>
          </div>
          <p className="cm-ph-desc">받고 싶은 알림을 골라요</p>
        </div>
        {NOTI_CARD_LIST.map((it, i) => (
          <section key={i} className="cm-card cm-strong my-noti-card">
            <h2 className="cm-sec-title">{it.secTitle}</h2>
            <div className="cm-list">
              <div className="cm-li" style={{ padding: "6px 0px" }}>
                <span className="cm-grow">
                  {it.text}
                  <span className="cm-tiny cm-muted" style={{ display: "block" }}>{it.desc}</span>
                </span>
                <label className="cm-toggle" aria-label={it.ariaLabel}>
                  <input defaultChecked={it.checked} type="checkbox" />
                  <span></span>
                </label>
              </div>
            </div>
          </section>
        ))}
        <p className="cm-tiny cm-muted">비밀번호 변경 같은 보안 알림은 끌 수 없어요</p>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
