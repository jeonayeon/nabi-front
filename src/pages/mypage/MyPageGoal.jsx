import { useState } from 'react';

/**
 * 목표·진로
 * URL: /mypage/goal
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CHIP_LIST = [
  { on: true, chip: "학생부교과" },
  { on: true, chip: "학생부종합" },
  { on: false, chip: "논술" },
  { on: false, chip: "정시" },
];
const CHIP_LIST_2 = [
  { on: false, chip: "인문 계열" },
  { on: false, chip: "사회 계열" },
  { on: true, chip: "자연 계열" },
  { on: true, chip: "공학 계열" },
  { on: false, chip: "의약 계열" },
  { on: false, chip: "교육 계열" },
  { on: false, chip: "예체능 계열" },
];
const LI_LIST = [
  {
    hand: "1",
    text: "○○대학교",
    hasDesc: false,
    text2: "△△학과",
    hasDesc2: false,
    hasVTry: true,
    hasVFit: false,
    hasVerdict: false,
    desc: "11월 8일 상담 기준",
  },
  {
    hand: "2",
    text: "□□대학교",
    hasDesc: false,
    text2: "◇◇학과",
    hasDesc2: false,
    hasVTry: false,
    hasVFit: true,
    hasVerdict: false,
    desc: "11월 1일 상담 기준",
  },
  {
    hand: "3",
    text: "△△대학교",
    hasDesc: false,
    text2: "컴퓨터공학과",
    hasDesc2: false,
    hasVTry: false,
    hasVFit: false,
    hasVerdict: true,
    desc: "상담하면 판정이 생겨요",
  },
  {
    hand: "4",
    text: "◎◎대학교",
    hasDesc: false,
    text2: "",
    hasDesc2: true,
    hasVTry: false,
    hasVFit: false,
    hasVerdict: true,
    desc: "상담하면 판정이 생겨요",
  },
  {
    hand: "5",
    text: "",
    hasDesc: true,
    text2: "데이터사이언스학과",
    hasDesc2: false,
    hasVTry: false,
    hasVFit: false,
    hasVerdict: true,
    desc: "상담하면 판정이 생겨요",
  },
];
const LI_LIST_M = [
  { no: "1", title: "관심 전형 · 계열", desc: "관심 있는 전형과 계열, 희망 진로를 골라요." },
  { no: "2", title: "목표 학교 추가", desc: "학교와 학과를 찾아 목표로 넣어요." },
  { no: "3", title: "우선순위", desc: "↑ ↓로 목표 학교 순서를 바꿔요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 목표 · 진로, 이렇게 써요 이 화면 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>목표 · 진로, 이렇게 써요</h2>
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

/* 팝업: 목표 학교 · 학과 추가 학교만 · 학과만 · 둘 다 적어도 돼요 ✕ 학 */
function AddModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="목표 학교 · 학과 추가" aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>목표 학교 · 학과 추가</h2>
            <p className="cm-desc">학교만 · 학과만 · 둘 다 적어도 돼요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-tg-in cm-tg-head cm-tiny cm-muted">
            <span>학교</span>
            <span>학과</span>
            <span></span>
          </div>
          <div className="cm-stack cm-s8">
            <div className="cm-tg-in">
              <input className="cm-input cm-sm" placeholder="학교 (선택 · 예: △△대학교)" defaultValue="" />
              <input className="cm-input cm-sm" placeholder="학과 (선택 · 예: 컴퓨터공학과)" defaultValue="" />
              <button aria-label="줄 삭제" className="cm-btn cm-xs cm-ghost" disabled type="button" onClick={onClose}>✕</button>
            </div>
          </div>
          <button className="cm-btn cm-sm" style={{ marginTop: "10px", borderStyle: "dashed" }} type="button">+ 한 줄 더</button>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-primary" disabled type="button">0개 추가하기</button>
        </div>
      </section>
    </div>
    </>
  );
}

export default function MyPageGoal() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <circle className="cm-i-fill" cx="12" cy="12" r="5" />
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="5" />
                <circle cx="12" cy="12" r="1.5" />
              </svg>
            </span>
            <h1>목표 · 진로</h1>
            <button className="cm-guide-btn" data-page="GOAL" type="button" onClick={() => setModal('GuideModal')}>
              <b>?</b>
              {' '}이용 방법
            </button>
          </div>
          <p className="cm-ph-desc">관심 전형과 희망 계열, 목표 학교를 정해 두면 상담에 반영돼요</p>
        </div>
        <section className="cm-card cm-strong">
          <h2 className="cm-sec-title" style={{ marginBottom: "2px" }}>관심 전형</h2>
          <p className="cm-tiny cm-muted" style={{ marginBottom: "10px" }}>선택 · 여러 개 가능</p>
          <div className="cm-chips">
            {CHIP_LIST.map((it, i) => (
              <button key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
            ))}
          </div>
          <p className="cm-tiny cm-muted" style={{ marginTop: "10px" }}>고르면 입시 상담을 시작할 때 이 전형이 먼저 골라져 있어요 · 나중에 바꿔도 돼요</p>
        </section>
        <section className="cm-card cm-strong">
          <h2 className="cm-sec-title" style={{ marginBottom: "2px" }}>희망 계열</h2>
          <p className="cm-tiny cm-muted" style={{ marginBottom: "10px" }}>선택 · 여러 개 가능</p>
          <div className="cm-chips">
            {CHIP_LIST_2.map((it, i) => (
              <button key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
            ))}
          </div>
          <p className="cm-tiny cm-muted" style={{ marginTop: "10px" }}>학교를 아직 못 정했으면 계열만 골라도 돼요 · 상담에서 이 계열 안에서 학교를 찾아 줘요</p>
        </section>
        <section className="cm-card cm-strong">
          <div className="cm-card-head">
            <h2>
              목표 학교 · 학과{' '}
              <span className="cm-small cm-muted">5개</span>
            </h2>
            <button className="cm-btn cm-sm" type="button" onClick={() => setModal('AddModal')}>+ 학교 · 학과 추가</button>
          </div>
          <div className="cm-tg-list cm-tiny cm-muted">
            <span></span>
            <span>학교</span>
            <span>학과</span>
            <span>판정</span>
          </div>
          <div className="cm-list">
            {LI_LIST.map((it, i) => (
              <div key={i} className="cm-li">
                <span className="cm-hand" style={{ fontSize: "20px", width: "20px" }}>{it.hand}</span>
                <b style={{ width: "150px" }}>
                  {it.text}
                  {it.hasDesc && (
                    <span className="cm-muted">—</span>
                  )}
                </b>
                <span style={{ width: "160px" }}>
                  {it.text2}
                  {it.hasDesc2 && (
                    <span className="cm-muted">—</span>
                  )}
                </span>
                {it.hasVTry && (
                  <span className="cm-verdict cm-v-try">소신</span>
                )}
                {it.hasVFit && (
                  <span className="cm-verdict cm-v-fit">적정</span>
                )}
                {it.hasVerdict && (
                  <span className="cm-verdict">판정 전</span>
                )}
                <span className="cm-tiny cm-muted cm-grow">{it.desc}</span>
                <button className="cm-btn cm-xs" aria-label="위로" type="button">↑</button>
                <button className="cm-btn cm-xs" aria-label="아래로" type="button">↓</button>
                <button className="cm-btn cm-xs cm-danger" type="button">삭제</button>
              </div>
            ))}
          </div>
          <p className="cm-tiny cm-muted" style={{ marginTop: "8px" }}>
            학교만 · 학과만 적어도 돼요 · 계열 · 전형은 위에서 고른 걸 따라요 · 입시 상담에서 [목표로 등록]한 곳도 여기 모여요 · 판정은 안정 · 적정 · 소신 · 상향 4단계
          </p>
        </section>
        <div className="cm-row" style={{ justifyContent: "flex-end" }}>
          <button className="cm-btn cm-primary" type="button">저장</button>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'AddModal' && <AddModal onClose={() => setModal(null)} />}
    </>
  );
}
