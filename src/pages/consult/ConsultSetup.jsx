import { useState } from 'react';

import PremiumLock from '../../components/common/PremiumLock';
/**
 * 입시 상담 시작
 * URL: /consult
 * 정의서: 아연_입시컨설팅 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CHIP_LIST = [
  { on: true, chip: "학생부교과" },
  { on: true, chip: "학생부종합" },
  { on: false, chip: "논술" },
];
const CHECK_LIST = [
  { checked: true, title: "2026 9월 학력평가", desc: "국어 3 · 수학 2 · 영어 2 · 통합사회 2 · 통합과학 3" },
  { checked: true, title: "2026 6월 학력평가", desc: "국어 3 · 수학 3 · 영어 2 · 통합사회 2 · 통합과학 3" },
  { checked: false, title: "2026 3월 학력평가", desc: "국어 3 · 수학 2 · 영어 2 · 통합사회 3 · 통합과학 3" },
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
const CHECK_LIST_2 = [
  { text: "○○대학교", hasDesc: false, text2: "△△학과", hasDesc2: false },
  { text: "□□대학교", hasDesc: false, text2: "◇◇학과", hasDesc2: false },
  { text: "△△대학교", hasDesc: false, text2: "컴퓨터공학과", hasDesc2: false },
  { text: "◎◎대학교", hasDesc: false, text2: "", hasDesc2: true },
  { text: "", hasDesc: true, text2: "데이터사이언스학과", hasDesc2: false },
];
const LI_LIST = [
  { no: "1", title: "주제 고르기", desc: "수시 · 정시와 전형을 골라요." },
  { no: "2", title: "기준 성적 확인", desc: "등록된 내신 · 모의고사 · 학생부를 자동으로 가져와요." },
  { no: "3", title: "상담 시작", desc: "대화는 왼쪽 상담 목록에 저장돼요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 입시 상담, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>입시 상담, 이렇게 써요</h2>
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

/* 팝업: 목표 학교 · 학과 추가 이 상담에만 써요 · 학교만 · 학과만 · 둘  */
function AddModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="목표 학교 · 학과 추가" aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>목표 학교 · 학과 추가</h2>
            <p className="cm-desc">이 상담에만 써요 · 학교만 · 학과만 · 둘 다 적어도 돼요</p>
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

const IS_PREMIUM = true; // 더미 — 헤더 정보 API의 membership으로 바꾸세요

export default function ConsultSetup() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <PremiumLock locked={!IS_PREMIUM} title="입시 컨설팅">
        <div className="cm-root cs-area cm-screen">
          <div className="cm-container cm-mid cm-main">
            <div className="cm-page-head">
              <div className="cm-crumb">입시 컨설팅</div>
              <div className="cm-ph-title">
                <span className="cm-ph-icon">
                  <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <path className="cm-i-fill" d="M2 9l10-5 10 5-10 5z" />
                    <path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6" />
                  </svg>
                </span>
                <h1>입시 상담</h1>
                <button className="cm-guide-btn" data-page="CONSULT" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">내 성적으로 갈 수 있는 학교와 목표까지 필요한 점수를 AI와 상담해요</p>
            </div>
            <div className="cm-panel cm-stack cm-s24 cs-steps">
              <section>
                <h2 className="cs-step-title">
                  <span className="cs-no">1</span>
                  상담 주제
                </h2>
                <div className="cm-grid2">
                  <button className="cs-pick cm-on" type="button">
                    <b>대입 수시</b>
                    <span>학생부교과 · 학생부종합 · 논술</span>
                  </button>
                  <button className="cs-pick" type="button">
                    <b>대입 정시</b>
                    <span>수능 · 모의고사 성적 기준</span>
                  </button>
                </div>
                <div className="cm-row" style={{ marginTop: "12px" }}>
                  <b className="cm-small">전형</b>
                  <div className="cm-chips">
                    {CHIP_LIST.map((it, i) => (
                      <button key={i} className={`cm-chip cm-sm${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
                    ))}
                  </div>
                  <span className="cm-tiny cm-muted">여러 개 고를 수 있어요 · 처음엔 목표 · 진로의 관심 전형이 골라져 있어요 · 여기서 바꿔도 마이페이지는 그대로예요</span>
                </div>
              </section>
              <section className="cm-stack cm-s12">
                <h2 className="cs-step-title">
                  <span className="cs-no">2</span>
                  기준 성적
                </h2>
                <div className="cm-between">
                  <b>내신</b>
                  <a className="cm-btn cm-xs">+ 내신 추가</a>
                </div>
                <div className="cm-card cm-strong cm-tight cm-between">
                  <div>
                    <b>내신 전체 · 등록된 성적을 자동으로 가져와요</b>
                    <p className="cm-small">
                      <b>확정</b>
                      {' '}고1 1학기까지 평균 1.9등급 (5등급제) · 7과목
                    </p>
                    <p className="cm-small">
                      <b>진행 중</b>
                      {' '}고1 2학기 중간고사 4과목 → 이번 학기 예상 1.7~2.2등급{' '}
                      <span className="cm-badge cm-b-dash">추정</span>
                    </p>
                  </div>
                  <button className="cm-ulink" type="button">과목별 보기</button>
                </div>
                <p className="cm-tiny cm-muted" style={{ marginTop: "-6px" }}>대학마다 반영 과목 · 학년 비율이 달라 대학별로 따로 계산해요</p>
                <div className="cm-between">
                  <b>모의고사</b>
                  <a className="cm-btn cm-xs">+ 모의고사 추가</a>
                </div>
                <div className="cs-checklist">
                  {CHECK_LIST.map((it, i) => (
                    <label key={i} className="cs-ci cm-check">
                      <input defaultChecked={it.checked} type="checkbox" />
                      <b style={{ width: "150px" }}>{it.title}</b>
                      <span className="cm-small cm-muted">{it.desc}</span>
                    </label>
                  ))}
                </div>
                <p className="cm-tiny cm-muted" style={{ marginTop: "-6px" }}>여러 회차를 고르면 평균과 흐름을 같이 봐요</p>
                <div className="cm-between">
                  <b>학생부 항목 · 세특 중심으로 읽어요</b>
                  <a className="cm-btn cm-xs">학생부 파일 바꾸기</a>
                </div>
                <div className="cm-card cm-shadow cm-tight cm-between">
                  <div>
                    <b>교과 세특 2개 · 창체 3개 · 행동특성 0개</b>
                    <p className="cm-small cm-muted">고1 · 학생부 PDF 2026년 8월 발급 (고1 1학기까지)</p>
                  </div>
                  <a className="cm-ulink">항목 보기</a>
                </div>
              </section>
              <section className="cm-stack cm-s12">
                <div className="cm-between">
                  <h2 className="cs-step-title" style={{ margin: "0px" }}>
                    <span className="cs-no">3</span>
                    목표 학교{' '}
                    <span className="cm-small cm-muted">(선택)</span>
                  </h2>
                  <button className="cm-btn cm-xs" type="button" onClick={() => setModal('AddModal')}>+ 학교 · 학과 추가</button>
                </div>
                <div className="cm-grid2">
                  <button className="cs-pick cm-on" type="button">
                    <b>목표 학교 · 학과</b>
                    <span>고른 전형으로 목표 학교 · 골라서 상담</span>
                  </button>
                  <button className="cs-pick" type="button">
                    <b>없이 상담</b>
                    <span>성적으로 갈 수 있는 곳부터 찾아요</span>
                  </button>
                </div>
                <p className="cm-tiny cm-muted" style={{ margin: "-4px 0px 0px" }}>처음엔 마이페이지 › 목표 · 진로에 넣은 걸 불러와요 · 여기서 바꾸거나 추가한 건 이 상담에만 써요</p>
                <div className="cm-row cm-small">
                  <b>희망 계열</b>
                  <div className="cm-chips">
                    {CHIP_LIST_2.map((it, i) => (
                      <button key={i} className={`cm-chip cm-sm${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
                    ))}
                  </div>
                </div>
                <div className="cs-checklist">
                  {CHECK_LIST_2.map((it, i) => (
                    <label key={i} className="cs-ci cm-check">
                      <input defaultChecked type="checkbox" />
                      <b style={{ width: "150px" }}>
                        {it.text}
                        {it.hasDesc && (
                          <span className="cm-muted">—</span>
                        )}
                      </b>
                      <span style={{ width: "150px" }}>
                        {it.text2}
                        {it.hasDesc2 && (
                          <span className="cm-muted">—</span>
                        )}
                      </span>
                    </label>
                  ))}
                </div>
              </section>
              <section className="cm-stack cm-s12">
                <h2 className="cs-step-title">
                  <span className="cs-no">4</span>
                  먼저 물어볼 것{' '}
                  <span className="cm-small cm-muted">(선택)</span>
                </h2>
                <textarea className="cm-input" placeholder="예: 지금 성적으로 수시 어디까지 가능해? 컴퓨터 쪽으로" />
                <div className="cm-row">
                  <button className="cm-btn cm-primary cm-lg" type="button">상담 시작</button>
                  <span className="cm-small cm-muted">상담 내용은 입시 상담 왼쪽 목록에 저장돼요</span>
                </div>
              </section>
            </div>
          </div>
        </div>
        {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
        {modal === 'AddModal' && <AddModal onClose={() => setModal(null)} />}
    </PremiumLock>
  );
}
