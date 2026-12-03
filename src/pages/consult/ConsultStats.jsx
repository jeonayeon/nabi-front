import { useState } from 'react';

import PremiumLock from '../../components/common/PremiumLock';
/**
 * 비슷한 성적대 통계
 * URL: /consult/stats
 * 정의서: 아연_입시컨설팅 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const FIELD_LIST = [
  { text: "수시 · 정시", options: [{ value: "SUSI", text: "수시 (내신 기준)" }, { value: "JEONGSI", text: "정시 (모의고사 기준)" }] },
  {
    text: "전형",
    options: [
      { value: null, text: "전체" },
      { value: null, text: "학생부교과" },
      { value: null, text: "학생부종합" },
      { value: null, text: "논술" },
    ],
  },
  {
    text: "계열",
    options: [
      { value: null, text: "자연" },
      { value: null, text: "공학" },
      { value: null, text: "인문" },
      { value: null, text: "사회" },
    ],
  },
];
const TR_LIST = [
  { title: "□□대 ◇◇학과", hasBHl: true, desc: "학생부교과", num: "41명", title2: "23명", desc2: "(56%)", desc3: "1.6 ~ 2.1" },
  { title: "◇◇대 ○○학과", hasBHl: false, desc: "학생부교과", num: "22명", title2: "14명", desc2: "(64%)", desc3: "1.8 ~ 2.3" },
  { title: "◎◎대 ☆☆학과", hasBHl: true, desc: "학생부종합", num: "28명", title2: "11명", desc2: "(39%)", desc3: "1.5 ~ 2.3" },
  { title: "○○대 △△학과", hasBHl: true, desc: "학생부교과", num: "35명", title2: "9명", desc2: "(26%)", desc3: "1.3 ~ 1.7" },
];
const CARD_LIST = [
  { title: "□□대 ◇◇학과 · 교과", desc: "합격 23 / 지원 41", left: "30%", width: "calc(25%)", desc2: "내 1.9등급 · 합격자 범위 안" },
  { title: "○○대 △△학과 · 교과", desc: "합격 9 / 지원 35", left: "15%", width: "calc(20%)", desc2: "내 1.9등급 · 합격자 중 가장 낮은 1.7보다 0.2 아래" },
  { title: "◎◎대 ☆☆학과 · 종합", desc: "합격 11 / 지원 28", left: "25%", width: "calc(40%)", desc2: "학생부종합은 내신만으로 판정하지 않아요 · 참고 범위" },
];
const G_LIST = [
  { y1: "24", y2: "24", y: "28", text: "1.0등급" },
  { y1: "64", y2: "64", y: "68", text: "1.5등급" },
  { y1: "104", y2: "104", y: "108", text: "2.0등급" },
  { y1: "144", y2: "144", y: "148", text: "2.5등급" },
  { y1: "184", y2: "184", y: "188", text: "3.0등급" },
];
const LI_LIST = [
  { no: "1", title: "비교 기준 고르기", desc: "수시는 내신, 정시는 모의고사로 비교해요." },
  { no: "2", title: "많이 합격한 곳 보기", desc: "비슷한 성적의 졸업생이 붙은 학교를 봐요." },
  { no: "3", title: "내 위치 확인", desc: "목표 학교 합격자 범위 안에서 내 위치를 봐요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 비슷한 성적대 통계, 이렇게 써요 이 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>비슷한 성적대 통계, 이렇게 써요</h2>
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

const IS_PREMIUM = true; // 더미 — 헤더 정보 API의 membership으로 바꾸세요

export default function ConsultStats() {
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
                    <rect className="cm-i-fill" height="8" width="3" x="5" y="11" />
                    <rect className="cm-i-fill" height="12" width="3" x="14" y="7" />
                    <path d="M3 20h18M5 19v-8h3v8M9.5 19V4h3v15M14 19V7h3v12" />
                  </svg>
                </span>
                <h1>비슷한 성적대 통계</h1>
                <button className="cm-guide-btn" data-page="STATS" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">우리 서비스 졸업생 중 나와 성적이 비슷했던 학생들이 실제로 어디에 지원해서 어디에 붙었는지 보여 줘요 (익명)</p>
            </div>
            <div className="cm-stack cm-s24">
              <section className="cm-card cm-strong">
                <div className="cm-card-head">
                  <span>
                    <b>비교 기준</b>
                    {' '}
                    <span className="cm-small cm-muted">내 성적 1.9등급과 비슷한 범위(±0.3)는 자동으로 정해요 · 최근 3년 입시 기준</span>
                  </span>
                  <button className="cm-btn cm-xs" type="button">초기화</button>
                </div>
                <div className="cm-form-grid cm-g3">
                  {FIELD_LIST.map((it, i) => (
                    <div key={i} className="cm-field">
                      <label>{it.text}</label>
                      <select className="cm-input">
                        {it.options.map((x, xi) => (
                          <option key={xi} value={x.value}>{x.text}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
                <p className="cm-tiny cm-muted" style={{ marginTop: "8px" }}>
                  처음엔 목표 · 진로의 관심 전형 · 희망 계열이 골라져 있어요 · 조건에 맞는 졸업생이 30명보다 적으면 "범위를 넓혀 보세요"라고 알려 줘요
                </p>
              </section>
              <p className="cm-hint-box">지금까지 졸업생은 9등급제라 5등급제로 환산해서 비교해요. 5등급제 졸업생의 실제 결과는 2028학년도 입시부터 쌓이고, 쌓이면 환산 없이 바로 비교해요.</p>
              <div className="cm-stats cm-c3">
                <div className="cm-stat">
                  <span className="cm-k">비교한 졸업생</span>
                  <span className="cm-v">184명</span>
                  <span className="cm-s">합격 결과를 입력한 이용자</span>
                </div>
                <div className="cm-stat cm-pop">
                  <span className="cm-k">가장 많이 합격한 전형</span>
                  <span className="cm-v">학생부교과</span>
                  <span className="cm-s">전체 합격 건의 52%</span>
                </div>
                <div className="cm-stat">
                  <span className="cm-k">1인당 평균</span>
                  <span className="cm-v">지원 5.4곳 · 합격 1.6곳</span>
                  <span className="cm-s">수시 6장 기준</span>
                </div>
              </div>
              <div className="cm-cols" style={{ gridTemplateColumns: "minmax(0px, 1.2fr) minmax(0px, 1fr)" }}>
                <section className="cm-card cm-strong cm-flat">
                  <h2 className="cm-sec-title" style={{ padding: "18px 20px 0px" }}>비슷한 성적대 졸업생이 많이 합격한 곳</h2>
                  <table>
                    <thead>
                      <tr>
                        <th>대학 · 학과</th>
                        <th>전형</th>
                        <th className="cm-num">지원</th>
                        <th className="cm-num">합격</th>
                        <th>합격자 내신</th>
                      </tr>
                    </thead>
                    <tbody>
                      {TR_LIST.map((it, i) => (
                        <tr key={i}>
                          <td>
                            <b>{it.title}</b>
                            {it.hasBHl && (
                              <span className="cm-badge cm-b-hl">내 목표</span>
                            )}
                          </td>
                          <td className="cm-small">{it.desc}</td>
                          <td className="cm-num">{it.num}</td>
                          <td className="cm-num">
                            <b>{it.title2}</b>
                            <span className="cm-tiny cm-muted">{it.desc2}</span>
                          </td>
                          <td className="cm-small">{it.desc3}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="cm-tiny cm-muted" style={{ padding: "10px 20px 16px" }}>합격 = 최초 합격 + 추가 합격 · 합격자 수가 많은 순</p>
                </section>
                <section className="cm-card cm-strong cm-stack cm-s12">
                  <h2 className="cm-sec-title" style={{ margin: "0px" }}>내 목표 학교 · 합격자와 내 위치</h2>
                  <div className="cs-scale-row">
                    <span>1.0등급</span>
                    <span>1.5</span>
                    <span>2.0</span>
                    <span>2.5</span>
                    <span>3.0등급</span>
                  </div>
                  {CARD_LIST.map((it, i) => (
                    <div key={i} className="cm-stack" style={{ gap: "6px" }}>
                      <div className="cm-between">
                        <b className="cm-small">{it.title}</b>
                        <span className="cm-tiny cm-muted">{it.desc}</span>
                      </div>
                      <div className="cs-range">
                        <span className="cs-fill" style={{ left: it.left, width: it.width }}></span>
                        <span className="cs-me" style={{ left: "45%" }}>
                          <b>나 1.9</b>
                        </span>
                      </div>
                      <span className="cm-tiny cm-muted">{it.desc2}</span>
                    </div>
                  ))}
                  <div className="cs-legend">
                    <span>
                      <span className="cs-sw" style={{ background: "var(--cm-pt-fill)" }}></span>
                      합격자 내신 범위
                    </span>
                    <span>
                      <span className="cs-sw" style={{ background: "var(--cm-pt-d)", borderRadius: "50%" }}></span>
                      내 위치
                    </span>
                  </div>
                </section>
              </div>
              <section className="cm-card cm-strong cs-chart">
                <div className="cm-card-head">
                  <h2>합격한 졸업생의 학기별 내신 변화</h2>
                  <select className="cm-input cm-sm" style={{ width: "220px" }}>
                    <option>□□대 ◇◇학과 합격자</option>
                    <option>○○대 △△학과 합격자</option>
                  </select>
                </div>
                <svg aria-label="합격자 학기별 내신 변화" role="img" viewBox="0 0 900 230">
                  {G_LIST.map((it, i) => (
                    <g key={i}>
                      <line stroke="#ECEAE2" strokeDasharray="2 4" x1="60" x2="880" y1={it.y1} y2={it.y2}></line>
                      <text fill="#9A958B" fontSize="11" x="8" y={it.y}>{it.text}</text>
                    </g>
                  ))}
                  <path d="M90,64 L285,62.4 L480,60 L675,57.599999999999994 L870,52.00000000000001 L870,124 L675,132 L480,136 L285,140 L90,144 Z" strokeWidth="1" style={{ fill: "var(--cm-pt-l)", stroke: "var(--cm-pt-fill)" }} />
                  <path d="M90,104 L285,100 L480,96 L675,92 L870,88" fill="none" strokeDasharray="6 5" strokeLinecap="round" strokeWidth="2.5" style={{ stroke: "var(--cm-pt)" }} />
                  <text fontSize="11.5" style={{ fill: "var(--cm-pt-d)" }} x="878" y="56.00000000000001">상위</text>
                  <text fontSize="11.5" fontWeight="700" style={{ fill: "var(--cm-pt-d)" }} x="878" y="92">중간</text>
                  <text fontSize="11.5" style={{ fill: "var(--cm-pt-d)" }} x="878" y="128">하위</text>
                  <g>
                    <circle cx="90" cy="96" fill="#fff" r="8" strokeWidth="4" style={{ stroke: "var(--cm-pt-d)" }} />
                    <rect height="24" rx="12" style={{ fill: "var(--cm-pt-d)" }} width="64" x="58" y="56" />
                    <text fill="#fff" fontSize="13" fontWeight="700" textAnchor="middle" x="90" y="73">나 1.9</text>
                  </g>
                  <text fill="#8A857B" fontSize="11.5" textAnchor="middle" x="90" y="222">고1 1학기</text>
                  <text fill="#8A857B" fontSize="11.5" textAnchor="middle" x="285" y="222">고1 2학기</text>
                  <text fill="#8A857B" fontSize="11.5" textAnchor="middle" x="480" y="222">고2 1학기</text>
                  <text fill="#8A857B" fontSize="11.5" textAnchor="middle" x="675" y="222">고2 2학기</text>
                  <text fill="#8A857B" fontSize="11.5" textAnchor="middle" x="870" y="222">고3 1학기</text>
                </svg>
                <div className="cs-legend">
                  <span>
                    <span className="cs-sw" style={{ background: "var(--cm-pt-l)", border: "1px solid var(--cm-pt-fill)" }}></span>
                    합격자 범위 (상위 ~ 하위)
                  </span>
                  <span>
                    <i className="cs-dash" style={{ borderTopColor: "var(--cm-pt)" }}></i>
                    합격자 중간
                  </span>
                  <span>
                    <span className="cs-sw" style={{ background: "var(--cm-pt-d)", borderRadius: "50%" }}></span>
                    내 위치
                  </span>
                  <span>· 위로 갈수록 좋은 등급</span>
                </div>
                <p className="cm-small" style={{ marginTop: "6px" }}>이 학과 합격자는 고1 1학기에 평균 2.0등급이었고, 고3 1학기까지 0.2등급을 올렸어요. 지금 성적이면 비슷한 흐름이에요.</p>
              </section>
              <p className="cm-tiny cm-muted">합격 결과 입력에서 모은 졸업생 익명 데이터예요 · 표본이 30명보다 적은 학교 · 학과는 보여 주지 않아요 · 이용자 데이터라 실제 전체 입결과 다를 수 있어요</p>
            </div>
          </div>
        </div>
        {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </PremiumLock>
  );
}
