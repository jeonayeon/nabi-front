import { useState } from 'react';

import PremiumLock from '../../components/common/PremiumLock';
/**
 * 입시 상담 채팅 (상담 목록·AI 대화)
 * URL: /consult/:consultNum
 * 정의서: 아연_입시컨설팅 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const ITEM_LIST = [
  { on: true, desc: "11월 11일 · 수시", title: "지금 성적으로 수시 어디까지 가능해?" },
  { on: false, desc: "11월 11일 · 수시", title: "컴퓨터 · 데이터 쪽 수시 가능 범위" },
  { on: false, desc: "11월 8일 · 수시", title: "○○대 △△학과 가능성" },
];
const TR_LIST = [
  {
    title: "○○대 △△학과",
    hasVTry: true,
    hasVFit: false,
    hasVSafe: false,
    desc: "교과 100",
    desc2: "1.5 · 0.4 부족",
    desc3: "국·수·영·탐 중 2개 합 5",
    hasDiv: true,
    green: true,
    red: false,
    title2: "충족",
    text: "(수학 2 + 영어 2 = 4)",
    hasBtn: true,
    hasDesc: false,
  },
  {
    title: "□□대 ◇◇학과",
    hasVTry: false,
    hasVFit: true,
    hasVSafe: false,
    desc: "교과 70 + 서류 30",
    desc2: "2.0 · 0.1 여유",
    desc3: "없음",
    hasDiv: false,
    hasBtn: false,
    hasDesc: true,
  },
  {
    title: "◇◇대 ○○학과",
    hasVTry: false,
    hasVFit: false,
    hasVSafe: true,
    desc: "교과 100",
    desc2: "2.1 · 0.2 여유",
    desc3: "3개 합 6",
    hasDiv: true,
    green: false,
    red: true,
    title2: "미충족",
    text: "(국 3 + 수 2 + 영 2 = 7 · 1 부족)",
    hasBtn: true,
    hasDesc: false,
  },
];
const TR_LIST_2 = [
  {
    title: "◎◎대 ☆☆학과",
    hasBOk: true,
    hasBDash: false,
    desc: "수학 탐구 · 데이터 분석이 인재상과 맞아요",
    desc2: "1.5 ~ 2.0 · 범위 안",
    desc3: "없음",
    hasVFit: true,
    hasVSafe: false,
    hasVTry: false,
    hasDesc: true,
    hasBtn: false,
  },
  {
    title: "◇◇대 ○○학과",
    hasBOk: true,
    hasBDash: false,
    desc: "동아리 프로젝트 경험이 강점이에요",
    desc2: "1.8 ~ 2.4 · 범위 안",
    desc3: "없음",
    hasVFit: false,
    hasVSafe: true,
    hasVTry: false,
    hasDesc: false,
    hasBtn: true,
  },
  {
    title: "○○대 △△학과",
    hasBOk: false,
    hasBDash: true,
    desc: "전공 관련 과학 탐구가 아직 없어요",
    desc2: "1.3 ~ 1.8 · 0.1 아래",
    desc3: "2개 합 5 · 충족 (수 2 + 영 2)",
    hasVFit: false,
    hasVSafe: false,
    hasVTry: true,
    hasDesc: false,
    hasBtn: true,
  },
];
const CHIP_LIST = [
  { chip: "교과랑 종합 중 뭐가 더 유리해?" },
  { chip: "◇◇대 최저 맞추려면 뭐부터 해?" },
  { chip: "비슷한 학과 더 찾아줘" },
  { chip: "2학년 선택 과목 추천해줘" },
];
const LI_LIST = [
  { no: "1", title: "상담 고르기", desc: "왼쪽 목록에서 지난 상담을 골라 이어서 물어봐요." },
  { no: "2", title: "목표로 등록", desc: "답변 표에서 마음에 드는 학교를 목표로 바로 등록해요." },
  { no: "3", title: "상담 끝내기", desc: "끝내면 최종 요약이 만들어지고 로드맵에 쓸 수 있어요." },
];
const CHIP_LIST_M = [
  { on: true, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: false, chip: "기타" },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 상담 기록, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>상담 기록, 이렇게 써요</h2>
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

/* 팝업: AI 오류 신고 ✕ 어떤 점이 틀렸나요? 하나만 골라 주세요 채점 오류  */
function ReportModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="AI 오류 신고" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>AI 오류 신고</h2>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack">
            <div className="cm-field">
              <span className="cm-label">
                어떤 점이 틀렸나요?{' '}
                <span className="cm-tiny cm-muted">하나만 골라 주세요</span>
              </span>
              <div className="cm-chips">
                {CHIP_LIST_M.map((it, i) => (
                  <button key={i} className={`cm-chip cm-sm${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
                ))}
              </div>
            </div>
            <div className="cm-field">
              <label htmlFor="rp-detail">
                자세히 알려 주세요{' '}
                <span className="cm-tiny cm-muted">선택</span>
              </label>
              <textarea className="cm-input" placeholder="예: ◇◇대 수능 최저는 3개 합 7인데 6으로 나와요" />
            </div>
            <p className="cm-hint-box">신고한 답변과 그때 쓴 기준 성적이 함께 전송돼요 · 확인되면 알림으로 알려 드려요</p>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-dark" type="button">신고하기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 상담을 끝낼까요? ✕ 지금까지 대화를 모아 최종 요약을 만들어요. 끝낸  */
function EndPlanModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="상담을 끝낼까요?" aria-modal="true" className="cm-modal cm-sm" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>상담을 끝낼까요?</h2>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <p className="cm-small">지금까지 대화를 모아 최종 요약을 만들어요.</p>
          <p className="cm-tiny cm-muted" style={{ marginTop: "6px" }}>끝낸 상담에는 더 질문할 수 없어요 · 요약은 이 상담에서 언제든 다시 볼 수 있고, 로드맵 만들 때 쓰여요.</p>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button">계속 상담하기</button>
          <button className="cm-btn cm-dark" type="button">끝내고 요약 보기</button>
        </div>
      </section>
    </div>
    </>
  );
}

const IS_PREMIUM = true; // 더미 — 헤더 정보 API의 membership으로 바꾸세요

export default function ConsultChat() {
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
                    <path className="cm-i-fill" d="M4 5h16v11H9l-5 4z" />
                    <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
                  </svg>
                </span>
                <h1>상담 기록</h1>
                <button className="cm-guide-btn" data-page="CONSULT_CHAT" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">지난 상담을 다시 보고 이어서 물어볼 수 있어요 · 상담을 끝내면 최종 요약이 만들어져요</p>
            </div>
            <div className="cs-chat-shell">
              <aside className="cs-chat-side">
                <a className="cm-btn cm-dark cm-block">+ 새 상담</a>
                <div className="cm-seg" role="tablist">
                  <button aria-selected="false" role="tab" type="button">전체</button>
                  <button aria-selected="true" className="cm-on" role="tab" type="button">수시</button>
                  <button aria-selected="false" role="tab" type="button">정시</button>
                </div>
                {ITEM_LIST.map((it, i) => (
                  <a key={i} className={`cs-item${it.on ? ' cm-on' : ''}`} style={{ textDecoration: "none", color: "inherit" }}>
                    <span className="cm-tiny cm-muted">{it.desc}</span>
                    <b style={{ fontSize: "13.5px" }}>{it.title}</b>
                  </a>
                ))}
              </aside>
              <section className="cs-chat-main">
                <div className="cs-chat-top">
                  <span className="cm-badge cm-b-line">수시 · 교과 · 종합</span>
                  <span className="cm-small cm-grow">내신 1.9등급 · 세특 2 · 창체 3 · 모의고사 9월 · 6월</span>
                </div>
                <div className="cs-chat-goal">
                  <span className="cm-tiny cm-muted">목표</span>
                  <span className="cm-tag">자연 계열</span>
                  <span className="cm-tag">공학 계열</span>
                  <span className="cm-small">
                    <b>○○대학교</b>
                    {' '}△△학과
                  </span>
                  <span className="cm-small">
                    <b>□□대학교</b>
                    {' '}◇◇학과
                  </span>
                  <span className="cm-small">
                    <b>◎◎대학교</b>
                  </span>
                  <span className="cm-small">데이터사이언스학과</span>
                </div>
                <div className="cs-chat-body">
                  <div className="cs-turn-sum">
                    <button aria-expanded="false" className="cs-turn-head" type="button">
                      <span className="cs-turn-line"></span>
                      <span>이전 대화 보기 · 1~10번째</span>
                      <span className="cm-tiny">펼치기 ▾</span>
                      <span className="cs-turn-line"></span>
                    </button>
                  </div>
                  <div className="cs-bubble-me">지금 성적으로 수시 어디까지 가능해? 컴퓨터 · 데이터 쪽으로.</div>
                  <div className="cs-ai-row">
                    <span className="cs-ai-av">AI</span>
                    <div className="cs-ai-msg">
                      <p>내신 1.9등급, 세특 · 창체, 모의고사(9월 · 6월 평균)로 고른 전형(교과 · 종합)별로 봤어요.</p>
                      <h4>
                        학생부교과{' '}
                        <small>내신 중심 · 서류 평가가 있는 대학은 세특도 봐요</small>
                      </h4>
                      <div className="cm-tablebox">
                        <table>
                          <thead>
                            <tr>
                              <th>대학 · 학과</th>
                              <th>판정</th>
                              <th>평가 방식</th>
                              <th>내신 (환산 70% 컷)</th>
                              <th>수능 최저</th>
                              <th></th>
                            </tr>
                          </thead>
                          <tbody>
                            {TR_LIST.map((it, i) => (
                              <tr key={i}>
                                <td>
                                  <b>{it.title}</b>
                                </td>
                                <td>
                                  {it.hasVTry && (
                                    <span className="cm-verdict cm-v-try">소신</span>
                                  )}
                                  {it.hasVFit && (
                                    <span className="cm-verdict cm-v-fit">적정</span>
                                  )}
                                  {it.hasVSafe && (
                                    <span className="cm-verdict cm-v-safe">안정</span>
                                  )}
                                </td>
                                <td className="cm-small">{it.desc}</td>
                                <td className="cm-small">{it.desc2}</td>
                                <td className="cm-small">
                                  {it.desc3}
                                  {it.hasDiv && (
                                    <div className={`${it.green ? ' cm-green' : ''}${it.red ? ' cm-red' : ''}`}>
                                      <b>{it.title2}</b>
                                      {' '}{it.text}
                                    </div>
                                  )}
                                </td>
                                <td>
                                  {it.hasBtn && (
                                    <button className="cm-btn cm-xs" type="button">목표로 등록</button>
                                  )}
                                  {it.hasDesc && (
                                    <span className="cm-small cm-green cm-bold">✓ 등록됨</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <h4>
                        학생부종합{' '}
                        <small>세특 · 창체 + 내신</small>
                      </h4>
                      <div className="cm-tablebox">
                        <table>
                          <thead>
                            <tr>
                              <th>대학 · 학과</th>
                              <th>세특 연결도</th>
                              <th>내신 (합격자 범위 · 환산)</th>
                              <th>수능 최저</th>
                              <th>판정</th>
                              <th></th>
                            </tr>
                          </thead>
                          <tbody>
                            {TR_LIST_2.map((it, i) => (
                              <tr key={i}>
                                <td>
                                  <b>{it.title}</b>
                                </td>
                                <td className="cm-small">
                                  {it.hasBOk && (
                                    <span className="cm-badge cm-b-ok">높음</span>
                                  )}
                                  {it.hasBDash && (
                                    <span className="cm-badge cm-b-dash">보통</span>
                                  )}
                                  <div className="cm-tiny cm-muted">{it.desc}</div>
                                </td>
                                <td className="cm-small">{it.desc2}</td>
                                <td className="cm-small">{it.desc3}</td>
                                <td>
                                  {it.hasVFit && (
                                    <span className="cm-verdict cm-v-fit">적정</span>
                                  )}
                                  {it.hasVSafe && (
                                    <span className="cm-verdict cm-v-safe">안정</span>
                                  )}
                                  {it.hasVTry && (
                                    <span className="cm-verdict cm-v-try">소신</span>
                                  )}
                                </td>
                                <td>
                                  {it.hasDesc && (
                                    <span className="cm-small cm-green cm-bold">✓ 등록됨</span>
                                  )}
                                  {it.hasBtn && (
                                    <button className="cm-btn cm-xs" type="button">목표로 등록</button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <p className="cm-tiny cm-muted">판정은 안정 · 적정 · 소신 · 상향 4단계예요 · 수능 최저는 고1 학력평가 기준이라 실제 수능과 차이가 있을 수 있어요</p>
                      <div className="cm-row" style={{ justifyContent: "flex-end", borderTop: "1px dashed var(--cm-line)", paddingTop: "8px" }}>
                        <button className="cm-ulink cm-tiny" type="button" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="cs-chat-input">
                  <div className="cm-row" style={{ gap: "6px" }}>
                    <span className="cm-tiny cm-muted">추천 질문</span>
                    {CHIP_LIST.map((it, i) => (
                      <button key={i} className="cm-chip cm-sm" type="button">{it.chip}</button>
                    ))}
                  </div>
                  <div className="cm-row cm-nowrap">
                    <input className="cm-input" placeholder="성적, 학교, 전형에 대해 물어보세요" />
                    <button className="cm-btn cm-dark" type="button">보내기</button>
                  </div>
                  <div className="cm-row" style={{ justifyContent: "flex-end" }}>
                    <button className="cm-btn cm-sm cm-primary" type="button" onClick={() => setModal('EndPlanModal')}>상담 끝내기</button>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
        {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
        {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
        {modal === 'EndPlanModal' && <EndPlanModal onClose={() => setModal(null)} />}
    </PremiumLock>
  );
}
