import { useState } from 'react';

/**
 * 자주 묻는 질문
 * URL: /faq
 * 정의서: 아연_고객센터 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CHIP_LIST = [
  { on: true, ariaSelected: "true", chip: "전체" },
  { on: false, ariaSelected: "false", chip: "문제풀이" },
  { on: false, ariaSelected: "false", chip: "플래너" },
  { on: false, ariaSelected: "false", chip: "입시 상담" },
  { on: false, ariaSelected: "false", chip: "결제" },
  { on: false, ariaSelected: "false", chip: "계정" },
  { on: false, ariaSelected: "false", chip: "기타" },
];
const ACC_LIST = [
  { text: "무료 횟수는 언제 다시 채워지나요?" },
  { text: "12개월 결제를 중간에 해지하면 환불되나요?" },
  { text: "학교를 바꾸면 족보도 바뀌나요?" },
];
const LI_LIST = [
  { no: "1", title: "분류로 보기", desc: "궁금한 분류를 골라 질문을 좁혀요." },
  { no: "2", title: "검색", desc: "궁금한 단어로 찾아봐요." },
  { no: "3", title: "1:1 문의", desc: "답을 못 찾으면 1:1 문의로 물어봐요." },
];


export default function Faq() {

  return (
    <>
      <div className="cm-root cm-area cm-screen">
        <div className="cm-container cm-narrow cm-main">
          <div className="cm-page-head">
            <div className="cm-crumb">고객센터</div>
            <div className="cm-ph-title">
              <span className="cm-ph-icon">
                <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <circle className="cm-i-fill" cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="9" />
                  <path d="M9.5 9a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2.2-2.4 3.7M12 17h.01" />
                </svg>
              </span>
              <h1>자주 묻는 질문</h1>
            </div>
            <p className="cm-ph-desc">찾는 답이 없으면 1:1 문의를 남겨 주세요</p>
          </div>
          <div style={{ marginBottom: "16px" }}>
            <div className="cm-chips" role="tablist">
              {CHIP_LIST.map((it, i) => (
                <button key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`} aria-selected={it.ariaSelected} role="tab" type="button">{it.chip}</button>
              ))}
            </div>
          </div>
          <div className="cm-card cm-flat cm-strong">
            <div className="cc-acc cm-open">
              <button aria-expanded="true" type="button">
                <span>
                  <span className="cc-q-mark">Q.</span>
                  채점이 틀린 것 같아요
                </span>
                <span className="cc-sign">−</span>
              </button>
              <div className="cc-acc-body">채점 결과 아래 [풀이가 이상해요(오류 신고)]를 눌러 주세요. 확인 후 알림으로 알려 드려요.</div>
            </div>
            {ACC_LIST.map((it, i) => (
              <div key={i} className="cc-acc">
                <button aria-expanded="false" type="button">
                  <span>
                    <span className="cc-q-mark">Q.</span>
                    {it.text}
                  </span>
                  <span className="cc-sign">+</span>
                </button>
              </div>
            ))}
          </div>
          <div className="cm-card cm-note cm-between" style={{ marginTop: "16px" }}>
            <span>원하는 답을 못 찾았나요?</span>
            <a className="cm-btn cm-dark cm-sm">1:1 문의하기</a>
          </div>
        </div>
      </div>
    </>
  );
}
