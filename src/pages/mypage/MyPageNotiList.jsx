import { useState } from 'react';

/**
 * 알림 내역
 * URL: /mypage/notiList
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CHIP_LIST = [
  { on: true, ariaSelected: "true", chip: "전체" },
  { on: false, ariaSelected: "false", chip: "학습" },
  { on: false, ariaSelected: "false", chip: "이용권 · 결제" },
  { on: false, ariaSelected: "false", chip: "문의" },
  { on: false, ariaSelected: "false", chip: "공지사항" },
];
const LI_LIST = [
  {
    read: false,
    hasCircle: true,
    hasCircle2: true,
    hasRect: false,
    hasRect2: false,
    hasPath: false,
    d: "M12 7.5V12l3 2",
    title: "이번 주 플랜 점검할 때예요",
    time: "오전 7:30",
    sub: "학습 · 내신플랜 · 지난주 결과로 이번 주 할 일을 맞춰 보세요",
  },
  {
    read: false,
    hasCircle: false,
    hasCircle2: false,
    hasRect: true,
    height: "13",
    rx: "2",
    width: "18",
    x: "3",
    y: "5.5",
    hasRect2: true,
    height2: "13",
    width2: "18",
    x2: "3",
    y2: "5.5",
    hasPath: false,
    d: "M3.5 7l8.5 6 8.5-6",
    title: "1:1 문의에 답변이 왔어요",
    time: "어제",
    sub: "문의 · 성적표 사진 인식 오류 문의 · 누르면 문의 내역으로 이동",
  },
  {
    read: false,
    hasCircle: false,
    hasCircle2: false,
    hasRect: true,
    height: "5",
    rx: "1",
    width: "14",
    x: "5",
    y: "4",
    hasRect2: true,
    height2: "17",
    width2: "14",
    x2: "5",
    y2: "4",
    hasPath: false,
    d: "M9 2.5h6v3H9zM8.5 12.5h7M8.5 16h4.5",
    title: "정시플랜 주간 점검이 남았어요",
    time: "어제",
    sub: "학습 · 정시플랜 · 누르면 플랜으로 이동",
  },
  {
    read: true,
    hasCircle: false,
    hasCircle2: false,
    hasRect: true,
    height: "3",
    rx: null,
    width: "18",
    x: "3",
    y: "9",
    hasRect2: true,
    height2: "14",
    width2: "18",
    x2: "3",
    y2: "5",
    hasPath: false,
    d: "M3 9h18M3 12h18M7 16h4",
    title: "내일 ○,○○○원이 결제될 예정이에요",
    time: "11월 7일",
    sub: "이용권 · 결제 · 프리미엄 1개월 · 자동 결제",
  },
  {
    read: true,
    hasCircle: false,
    hasCircle2: false,
    hasRect: false,
    hasRect2: false,
    hasPath: true,
    d: "M4 10v4h3l8 4V6l-8 4zM7 14l1 5h3l-1-4M18 9a3 3 0 0 1 0 6",
    title: "12월 6일 새벽 서비스 점검 안내",
    time: "11월 5일",
    sub: "공지사항 · 02:00 ~ 05:00 · 공지사항에서 자세히 보기",
  },
];
const LI_LIST_M = [
  { no: "1", title: "분류별로 보기", desc: "학습 · 이용권 · 문의 · 공지사항으로 걸러 봐요." },
  { no: "2", title: "눌러서 이동", desc: "알림을 누르면 관련 화면으로 바로 가요." },
  { no: "3", title: "모두 읽음", desc: "안 읽은 알림을 한 번에 읽음으로 바꿔요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 알림 내역, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>알림 내역, 이렇게 써요</h2>
          <p className="cm-muted cm-small">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="cm-stack cm-s12" style={{ listStyle: "none", padding: "0px", margin: "14px 0px 0px" }}>
            {LI_LIST_M.map((it, i) => (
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

export default function MyPageNotiList() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-row">
            <div className="cm-ph-title">
              <span className="cm-ph-icon">
                <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                </svg>
              </span>
              <h1>알림 내역</h1>
              <button className="cm-guide-btn" data-page="NOTI_LIST" type="button" onClick={() => setModal('GuideModal')}>
                <b>?</b>
                {' '}이용 방법
              </button>
              <span className="cm-small cm-muted">
                안 읽은 알림{' '}
                <b className="cm-red">3</b>
              </span>
            </div>
            <div className="cm-ph-actions">
              <a className="cm-btn cm-sm cm-ghost">알림 설정</a>
              <button className="cm-btn cm-sm" type="button">모두 읽음</button>
            </div>
          </div>
        </div>
        <div className="cm-chips" role="tablist">
          {CHIP_LIST.map((it, i) => (
            <button key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`} aria-selected={it.ariaSelected} role="tab" type="button">{it.chip}</button>
          ))}
        </div>
        <section className="cm-card cm-strong cm-flat nt-page">
          {LI_LIST.map((it, i) => (
            <button key={i} className={`nt-li${it.read ? ' cm-read' : ''}`} type="button">
              <span>
                <span className="cm-line-item">
                  <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
                    {it.hasCircle && (
                      <circle className="cm-i-fill" cx="12" cy="12" r="8.5"></circle>
                    )}
                    {it.hasCircle2 && (
                      <circle cx="12" cy="12" r="8.5"></circle>
                    )}
                    {it.hasRect && (
                      <rect className="cm-i-fill" height={it.height} rx={it.rx} width={it.width} x={it.x} y={it.y}></rect>
                    )}
                    {it.hasRect2 && (
                      <rect height={it.height2} rx="2" width={it.width2} x={it.x2} y={it.y2}></rect>
                    )}
                    {it.hasPath && (
                      <path className="cm-i-fill" d="M4 10v4h3l8 4V6l-8 4z"></path>
                    )}
                    <path d={it.d}></path>
                  </svg>
                </span>
              </span>
              <span className="nt-body">
                <span className="nt-top">
                  <b className="nt-title">{it.title}</b>
                  <span className="nt-time">{it.time}</span>
                </span>
                <span className="nt-sub">{it.sub}</span>
              </span>
              <span className="nt-dot"></span>
            </button>
          ))}
        </section>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
