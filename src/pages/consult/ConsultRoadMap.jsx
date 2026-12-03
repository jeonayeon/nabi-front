import { useState } from 'react';

import { useSearchParams, useNavigate } from 'react-router-dom';

import PremiumLock from '../../components/common/PremiumLock';
/**
 * 입시 로드맵 (?type=susi/jeongsi)
 * URL: /consult/roadmap
 * 정의서: 아연_입시컨설팅 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const G_LIST = [
  { y1: "40", y2: "40", y: "44", text: "1.5등급" },
  { y1: "135", y2: "135", y: "139", text: "2.0등급" },
  { y1: "230", y2: "230", y: "234", text: "2.5등급" },
];
const G_LIST_2 = [
  {
    stroke: "var(--cm-pt)",
    cx: "340",
    cy: "135",
    r: "7",
    strokeWidth: "3",
    fill: "rgb(255, 255, 255)",
    stroke2: "var(--cm-pt-fill)",
    width: "37.6",
    x: "321.2",
    y: "102",
    fill2: "var(--cm-pt-d)",
    x2: "340",
    y2: "117",
    text: "2.0",
  },
  {
    stroke: "var(--cm-pt)",
    cx: "475",
    cy: "115.99999999999999",
    r: "7",
    strokeWidth: "3",
    fill: "rgb(255, 255, 255)",
    stroke2: "var(--cm-pt-fill)",
    width: "37.6",
    x: "456.2",
    y: "70",
    fill2: "var(--cm-pt-d)",
    x2: "475",
    y2: "85",
    text: "1.9",
  },
  {
    stroke: "var(--cm-pt)",
    cx: "610",
    cy: "97",
    r: "7",
    strokeWidth: "3",
    fill: "rgb(255, 255, 255)",
    stroke2: "var(--cm-pt-fill)",
    width: "37.6",
    x: "591.2",
    y: "57",
    fill2: "var(--cm-pt-d)",
    x2: "610",
    y2: "72",
    text: "1.8",
  },
  {
    stroke: "var(--cm-pt-d)",
    cx: "70",
    cy: "249.00000000000003",
    r: "6",
    strokeWidth: "4",
    fill: "rgb(255, 255, 255)",
    stroke2: "var(--cm-pt-fill)",
    width: "37.6",
    x: "51.2",
    y: "209.00000000000003",
    fill2: "var(--cm-pt-d)",
    x2: "70",
    y2: "224.00000000000003",
    text: "2.6",
  },
  {
    stroke: "var(--cm-pt-d)",
    cx: "205",
    cy: "191.99999999999997",
    r: "8",
    strokeWidth: "4",
    fill: "var(--cm-pt-d)",
    stroke2: null,
    width: "59.2",
    x: "175.4",
    y: "151.99999999999997",
    fill2: "rgb(255, 255, 255)",
    x2: "205",
    y2: "166.99999999999997",
    text: "지금 2.3",
  },
];
const A_CARD_LIST = [
  {
    vsc: "#4E9CBD",
    background: "rgb(78, 156, 189)",
    aNo: "02",
    title: "2학년 1학기",
    text: "+ 여름방학",
    goal: "내신 2.0등급 · 모의 2등급대",
    text2: "선택과목: 경제 · 확률과 통계",
    text3: "경제 세특에 마케팅 탐구 주제",
    text4: "경영 동아리 활동 이어가기",
    hasVac: true,
    vacH: "여름방학",
    text5: "1학기 약점 단원 복습",
    text6: "진로 독서 1권 기록",
  },
  {
    vsc: "#3FA585",
    background: "rgb(63, 165, 133)",
    aNo: "03",
    title: "2학년 2학기",
    text: "+ 겨울방학",
    goal: "내신 1.9등급",
    text2: "진로활동에 창업 · 경영 체험",
    text3: "수학 내신 2등급 안에 들기",
    text4: "학생부 중간 점검 상담",
    hasVac: true,
    vacH: "겨울방학",
    text5: "수능특강 시작",
    text6: "수능 최저 과목(국수영) 집중",
  },
  {
    vsc: "#D6A548",
    background: "rgb(214, 165, 72)",
    aNo: "04",
    title: "3학년 1학기",
    text: "+ 여름방학",
    goal: "내신 1.8등급 · 국수영 합 7",
    text2: "○○대 교과 최저 맞추기",
    text3: "마지막 내신 · 등급 유지",
    text4: "6월 모의평가로 최저 확인",
    hasVac: true,
    vacH: "여름방학",
    text5: "자기소개 · 면접 준비",
    text6: "9월 모의평가 대비",
  },
  {
    vsc: "#D9806E",
    background: "rgb(217, 128, 110)",
    aNo: "05",
    title: "3학년 2학기",
    text: "",
    goal: "수시 6장 정하기",
    text2: "상향 1 · 소신 2 · 적정 2 · 안정 1",
    text3: "9월 모의평가 보고 최종 결정",
    text4: "면접 있는 전형 준비",
    hasVac: false,
  },
];
const A_PIN_LIST = [
  { vsc: "#4E9CBD", fill: "#4E9CBD" },
  { vsc: "#3FA585", fill: "#3FA585" },
  { vsc: "#D6A548", fill: "#D6A548" },
  { vsc: "#D9806E", fill: "#D9806E" },
];
const CARD_LIST = [
  { title: "목표 학교 · 목표 점수", desc: "고른 학교마다 필요한 백분위" },
  { title: "백분위 변화 그래프", desc: "지금까지 모의고사와 목표" },
  { title: "시기별 로드맵", desc: "수능 · 원서까지 챙길 것" },
];
const LI_LIST = [
  { no: "1", title: "수시 · 정시 고르기", desc: "위 탭에서 수시와 정시 로드맵을 바꿔 봐요." },
  { no: "2", title: "학기별 할 일", desc: "학기마다 목표와 할 일, 방학에 할 일을 확인해요. 지금 학기는 자동으로 표시돼요." },
  { no: "3", title: "새로 만들기", desc: "상담을 골라 로드맵을 새로 만들면 이전 로드맵은 기록으로 남아요." },
];
const CHECK_LIST = [
  { checked: true, desc: "11월 11일 만듦 · 지금 버전" },
  { checked: false, desc: "11월 1일 만듦 · 이전 버전" },
  { checked: false, desc: "10월 20일 만듦 · 이전 버전" },
];
const CHECK_LIST_M = [
  { on: true, checked: true, desc: "11월 11일 · 수시", title: "지금 성적으로 수시 어디까지 가능해?", desc2: "학교 3곳 · 내신 1.9 기준" },
  { on: true, checked: true, desc: "11월 8일 · 수시", title: "○○대 △△학과 가능성", desc2: "학교 1곳 · 내신 1.9 기준" },
  { on: false, checked: false, desc: "11월 2일 · 수시", title: "학생부종합 세특 방향", desc2: "학교 없음" },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 입시 로드맵, 이렇게 써요 이 화면에 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>입시 로드맵, 이렇게 써요</h2>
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

/* 팝업: 로드맵 PDF 받기 받고 싶은 로드맵을 골라 주세요 ✕ 수시 로드맵 11 */
function PopupModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="로드맵 PDF 받기" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>로드맵 PDF 받기</h2>
            <p className="cm-desc">받고 싶은 로드맵을 골라 주세요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack cm-s8">
            {CHECK_LIST.map((it, i) => (
              <label key={i} className="cs-pick cm-check" style={{ flexDirection: "row", alignItems: "flex-start", gap: "12px" }}>
                <input style={{ marginTop: "3px" }} defaultChecked={it.checked} type="checkbox" />
                <span className="cm-stack" style={{ gap: "0px" }}>
                  <b>수시 로드맵</b>
                  <span className="cm-tiny cm-muted">{it.desc}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-dark" type="button">받기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 어떤 상담으로 다시 만들까요? 수시 상담만 보여요 · 고른 상담에 나온  */
function PopupModal2({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="어떤 상담으로 다시 만들까요?" aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>어떤 상담으로 다시 만들까요?</h2>
            <p className="cm-desc">수시 상담만 보여요 · 고른 상담에 나온 학교와 성적으로 만들어요 · 지금 로드맵은 이전 버전으로 남아요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack cm-s8">
            {CHECK_LIST_M.map((it, i) => (
              <label key={i} className={`cs-pick cm-check${it.on ? ' cm-on' : ''}`} style={{ flexDirection: "row", alignItems: "flex-start", gap: "12px" }}>
                <input style={{ marginTop: "4px" }} defaultChecked={it.checked} type="checkbox" />
                <span className="cm-stack" style={{ gap: "0px" }}>
                  <span className="cm-tiny cm-muted">{it.desc}{' '}</span>
                  <b>{it.title}</b>
                  <span className="cm-tiny cm-muted">{it.desc2}</span>
                </span>
              </label>
            ))}
            <p className="cm-hint-box">학교 없이 한 상담만 고르면 "지금 성적으로 갈 수 있는 곳" 기준으로 만들어요 · 고른 상담끼리 학교가 겹치면 하나로 합쳐요 · 요약이 없는 상담은 먼저 요약을 만들고 반영해요</p>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-dark" type="button">이 상담으로 다시 만들기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 화면 상태: jeongsi */
function ConsultRoadMapJeongsi() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-root cs-area cm-screen">
        <div className="cm-container cm-mid cm-main">
          <div className="cm-page-head">
            <div className="cm-crumb">입시 컨설팅</div>
            <div className="cm-ph-row">
              <div>
                <div className="cm-ph-title">
                  <span className="cm-ph-icon">
                    <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                      <path className="cm-i-fill" d="M9 4l6 2v14l-6-2z" />
                      <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" />
                    </svg>
                  </span>
                  <h1>입시 로드맵</h1>
                  <button className="cm-guide-btn" data-page="ROADMAP" type="button">
                    <b>?</b>
                    {' '}이용 방법
                  </button>
                </div>
                <p className="cm-ph-desc">상담 기록 중에서 골라서 만들어요 · 목표 성적과 시기별로 챙길 것을 정리해 드려요</p>
              </div>
            </div>
          </div>
          <div className="cm-ptabs" role="tablist">
            <button aria-selected="false" className="cm-ptab" role="tab" type="button" onClick={() => navigate('/consult/roadmap?type=susi')}>수시</button>
            <button aria-selected="true" className="cm-ptab cm-on" role="tab" type="button" onClick={() => navigate('/consult/roadmap?type=jeongsi')}>정시</button>
          </div>
          <section className="cm-card cm-shadow" style={{ textAlign: "center", padding: "44px 24px" }}>
            <span className="cm-eyebrow">아직 비어 있어요</span>
            <h2 style={{ fontSize: "22px", margin: "4px 0px" }}>정시 로드맵을 아직 안 만들었어요</h2>
            <p className="cm-muted cm-small">정시 상담 중에서 골라 주면, 그 상담에 나온 학교와 성적으로 만들어요</p>
            <div className="cm-grid3" style={{ maxWidth: "640px", margin: "20px auto", textAlign: "left" }}>
              {CARD_LIST.map((it, i) => (
                <div key={i} className="cm-card cm-tight">
                  <b>{it.title}</b>
                  <p className="cm-tiny cm-muted">{it.desc}</p>
                </div>
              ))}
            </div>
            <button className="cm-btn cm-primary cm-lg" type="button">로드맵 만들기</button>
            <p className="cm-tiny cm-muted" style={{ marginTop: "10px" }}>
              정시 상담 2개 · 상담이 없으면{' '}
              <a>새 상담</a>
              부터 해 주세요
            </p>
          </section>
        </div>
      </div>
    </>
  );
}

const IS_PREMIUM = true; // 더미 — 헤더 정보 API의 membership으로 바꾸세요

export default function ConsultRoadMap() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [params] = useSearchParams();
  const view = params.get('type') === 'jeongsi' ? 'jeongsi' : 'main'; // ?type=susi | jeongsi (정시 로드맵은 아직 안 만든 상태 화면)
  if (view === 'jeongsi') return <ConsultRoadMapJeongsi />;
  return (
    <PremiumLock locked={!IS_PREMIUM} title="입시 컨설팅">
        <div className="cm-root cs-area cm-screen">
          <div className="cm-container cm-mid cm-main">
            <div className="cm-page-head">
              <div className="cm-crumb">입시 컨설팅</div>
              <div className="cm-ph-row">
                <div>
                  <div className="cm-ph-title">
                    <span className="cm-ph-icon">
                      <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                        <path className="cm-i-fill" d="M9 4l6 2v14l-6-2z" />
                        <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" />
                      </svg>
                    </span>
                    <h1>입시 로드맵</h1>
                    <button className="cm-guide-btn" data-page="ROADMAP" type="button" onClick={() => setModal('GuideModal')}>
                      <b>?</b>
                      {' '}이용 방법
                    </button>
                  </div>
                  <p className="cm-ph-desc">고른 상담 2개로 만들었어요 · 새 상담을 하면 [새로 만들기]로 다시 만들어요</p>
                </div>
                <div className="cm-ph-actions">
                  <button className="cs-down" type="button" onClick={() => setModal('PopupModal')}>
                    <svg aria-hidden="true" className="cm-icon" fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="16">
                      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
                    </svg>
                    PDF 받기
                  </button>
                  <select aria-label="로드맵 버전" className="cm-input cm-sm" style={{ width: "210px" }}>
                    <option value="5">11월 11일 만듦 · 지금 버전</option>
                    <option value="3">11월 1일 만듦 · 이전 버전</option>
                    <option value="2">10월 20일 만듦 · 이전 버전</option>
                  </select>
                  <button className="cm-btn cm-sm cm-primary" type="button" onClick={() => setModal('PopupModal2')}>새로 만들기</button>
                </div>
              </div>
            </div>
            <div className="cm-ptabs" role="tablist">
              <button aria-selected="true" className="cm-ptab cm-on" role="tab" type="button" onClick={() => navigate('/consult/roadmap?type=susi')}>수시</button>
              <button aria-selected="false" className="cm-ptab" role="tab" type="button" onClick={() => navigate('/consult/roadmap?type=jeongsi')}>정시</button>
            </div>
            <div className="cm-stack cm-s24">
              <div className="cs-rm-top">
                <section className="cm-card cm-strong cm-stack cm-s8">
                  <div className="cm-row">
                    <b>목표 학교 3곳</b>
                    <span className="cm-tiny cm-muted">누르면 그 학교 기준으로 바뀌어요</span>
                  </div>
                  <button className="cs-tgt cm-on" type="button">
                    <span>
                      <b className="cm-small">○○대학교 경영학과</b>
                      {' '}
                      <span className="cm-badge cm-b-ink">기준</span>
                      <span className="cm-tiny cm-muted" style={{ display: "block" }}>학생부교과 · 내신 1.8 필요</span>
                    </span>
                    <span className="cm-verdict cm-v-fit">적정</span>
                  </button>
                  <button className="cs-tgt" type="button">
                    <span>
                      <b className="cm-small">△△대학교 경영학과</b>
                      {' '}
                      <span className="cm-tiny cm-muted" style={{ display: "block" }}>학생부종합 · 내신 2.0 · 학생부</span>
                    </span>
                    <span className="cm-verdict cm-v-try">소신</span>
                  </button>
                  <button className="cs-tgt" type="button">
                    <span>
                      <b className="cm-small">◇◇대학교 경제학과</b>
                      {' '}
                      <span className="cm-tiny cm-muted" style={{ display: "block" }}>학생부교과 · 내신 2.1 필요</span>
                    </span>
                    <span className="cm-verdict cm-v-fit">적정</span>
                  </button>
                  <div style={{ borderTop: "1.5px dashed var(--cm-line)", paddingTop: "8px" }}>
                    <span className="cm-tiny cm-muted">○○대 경영 기준 · 지금 → 목표</span>
                    <div style={{ padding: "6px 0px" }}>
                      <div className="cm-between">
                        <span className="cm-small">내신 평균</span>
                        <span className="cm-hand cm-red" style={{ fontSize: "17px" }}>0.5 올리기</span>
                      </div>
                      <span>
                        <b style={{ fontSize: "20px" }}>2.3</b>
                        {' '}→{' '}
                        <b className="cm-hl" style={{ fontSize: "20px" }}>1.8등급</b>
                      </span>
                    </div>
                    <div style={{ padding: "6px 0px" }}>
                      <div className="cm-between">
                        <span className="cm-small">수능 최저 (국수영 합)</span>
                        <span className="cm-hand cm-red" style={{ fontSize: "17px" }}>2 줄이기</span>
                      </div>
                      <span>
                        <b style={{ fontSize: "20px" }}>9</b>
                        {' '}→{' '}
                        <b className="cm-hl" style={{ fontSize: "20px" }}>7</b>
                      </span>
                    </div>
                  </div>
                </section>
                <section className="cm-card cm-strong cs-chart">
                  <div className="cm-card-head">
                    <div className="cm-row">
                      <h2>내신 등급 변화와 목표</h2>
                      <span className="cs-legend">
                        <span>
                          <i style={{ borderTopColor: "var(--cm-pt-d)", borderTopWidth: "4px" }}></i>
                          실제
                        </span>
                        <span>
                          <i className="cs-dash" style={{ borderTopColor: "var(--cm-pt)" }}></i>
                          목표
                        </span>
                      </span>
                    </div>
                    <a className="cm-textlink">성적 관리 →</a>
                  </div>
                  <svg aria-label="내신 등급 변화와 목표" role="img" viewBox="0 0 650 300">
                    <rect height="240" rx="12" style={{ fill: "var(--cm-pt-l)", opacity: 0.6 }} width="435" x="205" y="20" />
                    <text fontSize="11.5" fontWeight="700" style={{ fill: "var(--cm-pt-d)" }} x="217" y="38">앞으로</text>
                    {G_LIST.map((it, i) => (
                      <g key={i}>
                        <line stroke="#ECEAE2" strokeDasharray="2 4" x1="58" x2="640" y1={it.y1} y2={it.y2}></line>
                        <text fill="#9A958B" fontSize="11" x="10" y={it.y}>{it.text}</text>
                      </g>
                    ))}
                    <line strokeDasharray="6 5" strokeWidth="1.5" style={{ stroke: "var(--cm-pt2)" }} x1="58" x2="640" y1="97" y2="97" />
                    <text fontSize="11.5" fontWeight="700" style={{ fill: "var(--cm-pt-d)" }} x="66" y="91">목표 1.8등급</text>
                    <path d="M70,249.00000000000003 L205,191.99999999999997" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" style={{ stroke: "var(--cm-pt-d)" }} />
                    <path d="M205,191.99999999999997 L340,135 L475,115.99999999999999 L610,97" fill="none" strokeDasharray="2 7" strokeLinecap="round" strokeWidth="3" style={{ stroke: "var(--cm-pt)" }} />
                    {G_LIST_2.map((it, i) => (
                      <g key={i}>
                        <circle style={{ stroke: it.stroke }} cx={it.cx} cy={it.cy} fill="#fff" r={it.r} strokeWidth={it.strokeWidth}></circle>
                        <g>
                          <rect style={{ fill: it.fill, stroke: it.stroke2 }} height="22" rx="11" width={it.width} x={it.x} y={it.y}></rect>
                          <text style={{ fill: it.fill2 }} fontSize="12.5" fontWeight="700" textAnchor="middle" x={it.x2} y={it.y2}>{it.text}</text>
                        </g>
                      </g>
                    ))}
                    <text fontSize="11.5" fontWeight="400" style={{ fill: "rgb(138, 133, 123)" }} textAnchor="middle" x="70" y="288">1학년 1학기</text>
                    <text fontSize="11.5" fontWeight="700" style={{ fill: "var(--cm-ink)" }} textAnchor="middle" x="205" y="288">1학년 2학기</text>
                    <text fontSize="11.5" fontWeight="400" style={{ fill: "rgb(138, 133, 123)" }} textAnchor="middle" x="340" y="288">2학년 1학기</text>
                    <text fontSize="11.5" fontWeight="400" style={{ fill: "rgb(138, 133, 123)" }} textAnchor="middle" x="475" y="288">2학년 2학기</text>
                    <text fontSize="11.5" fontWeight="400" style={{ fill: "rgb(138, 133, 123)" }} textAnchor="middle" x="610" y="288">3학년 1학기</text>
                  </svg>
                </section>
              </div>
              <section>
                <div className="cm-row" style={{ marginBottom: "12px" }}>
                  <h2 className="cm-sec-title" style={{ margin: "0px" }}>학기별 로드맵</h2>
                  <span className="cm-small cm-muted">학기마다 올릴 등급과 챙길 것</span>
                </div>
                <div className="rv-a">
                  <div className="rv-a-cards">
                    <div className="rv-a-card rv-cur" style={{ "--sc": "#5B7BD5" }}>
                      <div className="rv-a-top" style={{ background: "rgb(91, 123, 213)" }}>
                        <span className="rv-a-no">01</span>
                        <b>
                          1학년 2학기{' '}
                          <span className="cm-badge cm-b-ink">지금</span>
                        </b>
                        <span className="cm-tiny">+ 겨울방학</span>
                      </div>
                      <div className="rv-a-body">
                        <span className="cs-goal">내신 2.3 → 2.2등급</span>
                        <ul>
                          <li>기말 수학 · 영어 등급 올리기</li>
                          <li>수학 이차함수 활용 약점 메우기</li>
                          <li>경영 관련 독서 1권 기록</li>
                        </ul>
                      </div>
                      <div className="rv-a-foot">
                        <div className="rv-vac">
                          <span className="rv-vac-h">겨울방학</span>
                          <ul>
                            <li>수학Ⅰ 지수 · 로그 선행</li>
                            <li>3월 모의고사 기출 1회분</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                    {A_CARD_LIST.map((it, i) => (
                      <div key={i} className="rv-a-card" style={{ "--sc": it.vsc }}>
                        <div className="rv-a-top" style={{ background: it.background }}>
                          <span className="rv-a-no">{it.aNo}</span>
                          <b>{it.title}{' '}</b>
                          <span className="cm-tiny">{it.text}</span>
                        </div>
                        <div className="rv-a-body">
                          <span className="cs-goal">{it.goal}</span>
                          <ul>
                            <li>{it.text2}</li>
                            <li>{it.text3}</li>
                            <li>{it.text4}</li>
                          </ul>
                        </div>
                        <div className="rv-a-foot">
                          {it.hasVac && (
                            <div className="rv-vac">
                              <span className="rv-vac-h">{it.vacH}</span>
                              <ul>
                                <li>{it.text5}</li>
                                <li>{it.text6}</li>
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="rv-a-roadbox">
                    <svg aria-hidden="true" className="rv-a-road" preserveAspectRatio="none" viewBox="0 0 1000 80">
                      <path d="M0 50 C120 50 120 22 200 22 S300 60 400 50 S520 14 600 22 S720 64 800 50 S920 22 1000 28" fill="none" stroke="#3A3D44" strokeLinecap="round" strokeWidth="20" />
                      <path d="M0 50 C120 50 120 22 200 22 S300 60 400 50 S520 14 600 22 S720 64 800 50 S920 22 1000 28" fill="none" stroke="#fff" strokeDasharray="14 12" strokeWidth="2.5" />
                    </svg>
                    <div className="rv-a-pins">
                      <span className="rv-a-pin rv-you" style={{ "--sc": "#5B7BD5" }}>
                        <span className="rv-a-here">지금 여기</span>
                        <svg height="32" viewBox="0 0 26 34" width="24">
                          <path d="M13 33C13 33 2 20 2 12a11 11 0 0 1 22 0c0 8-11 21-11 21z" fill="#5B7BD5" stroke="#fff" strokeWidth="2" />
                          <circle cx="13" cy="12" fill="#fff" r="4.5" />
                        </svg>
                      </span>
                      {A_PIN_LIST.map((it, i) => (
                        <span key={i} className="rv-a-pin" style={{ "--sc": it.vsc }}>
                          <svg height="32" viewBox="0 0 26 34" width="24">
                            <path d="M13 33C13 33 2 20 2 12a11 11 0 0 1 22 0c0 8-11 21-11 21z" fill={it.fill} stroke="#fff" strokeWidth="2"></path>
                            <circle cx="13" cy="12" fill="#fff" r="4.5"></circle>
                          </svg>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
              <div className="cs-from">
                <span className="cm-tiny cm-muted">이 로드맵을 만든 상담 2개</span>
                <a className="cs-from-chip" title="교과랑 종합 중 뭐가 유리한지 · 내신 1.8등급이면 ○○대 교과 적정">
                  <span className="cm-muted">11월 11일</span>
                  {' '}교과랑 종합 중 뭐가 유리한지 →
                </a>
                <a className="cs-from-chip" title="2학년 선택과목 추천 · 경제 · 확률과 통계">
                  <span className="cm-muted">11월 8일</span>
                  {' '}2학년 선택과목 추천 →
                </a>
              </div>
            </div>
          </div>
        </div>
        {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
        {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
        {modal === 'PopupModal2' && <PopupModal2 onClose={() => setModal(null)} />}
    </PremiumLock>
  );
}
