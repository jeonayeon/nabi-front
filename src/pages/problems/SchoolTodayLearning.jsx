import { useNavigate } from 'react-router-dom';

import PremiumLock from '../../components/common/PremiumLock';
/**
 * 내신 플랜 연계 오늘의 할 일 (SCH-01)
 * URL: /problems/naesin/today
 * 정의서: 용택_문제풀이(수시) 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const RITEM_LIST = [
  {
    checked: true,
    badge: "국어",
    textDecoration: "line-through",
    color: "var(--muted)",
    text: "문학 표현상 특징 인강",
    desc: "60분",
    hasDone: true,
    hasPrimary: false,
    hasBtnOutline: false,
  },
  {
    checked: false,
    badge: "국어",
    textDecoration: null,
    color: null,
    text: "문학 표현상 특징 개념 + 점검",
    desc: "40분",
    hasDone: false,
    hasPrimary: true,
    hasBtnOutline: false,
  },
  {
    checked: false,
    badge: "수학",
    textDecoration: null,
    color: null,
    text: "이차함수 그래프 개념 + 점검",
    desc: "40분",
    hasDone: false,
    hasPrimary: false,
    hasBtnOutline: true,
  },
  {
    checked: false,
    badge: "영어",
    textDecoration: null,
    color: null,
    text: "영단어 50개 암기",
    desc: "20분",
    hasDone: false,
    hasPrimary: false,
    hasBtnOutline: false,
  },
];
const RITEM_LIST_2 = [
  { desc: "11/24(화)", badge: "수학", text: "오답 복습 2문제", desc2: "15분" },
  { desc: "11/25(수)", badge: "영어", text: "어휘 암기 20개", desc2: "10분" },
  { desc: "11/25(수)", badge: "국어", text: "독서 지문 풀이", desc2: "25분" },
];

const IS_PREMIUM = true; // 더미 — 헤더 정보 API의 membership으로 바꾸세요

export default function SchoolTodayLearning() {
  const navigate = useNavigate();
  return (
    <PremiumLock locked={!IS_PREMIUM} title="학교 시험 문제풀이">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">문제풀이</span>
            </div>
            <div className="ph-row">
              <h1 style={{ marginTop: "8px" }}>
                <span className="cm-icon">
                  <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <path className="cm-i-fill" d="M15 4l5 5L9 20H4v-5z" />
                    <path d="M15 4l5 5L9 20H4v-5zM13 6l5 5" />
                  </svg>
                </span>
                학교 시험 문제풀이
              </h1>
            </div>
            <p>내신 플랜 · 플래너에서 가져온 오늘의 할 일을 확인하고 바로 풀어보세요.</p>
          </div>
          <button className="cm-btn cm-btn-soft" onClick={() => navigate('/naesinPlaner/week')}>플래너 보기</button>
        </div>
        <div className="cm-card" style={{ marginBottom: "16px" }}>
          <div className="cm-flex-between">
            <b>진행 중인 플랜</b>
            <span className="cm-badge cm-badge-dark">D-15</span>
          </div>
          <div style={{ margin: "6px 0 10px", fontWeight: 650 }}>2학기 기말고사까지</div>
          <div className="cm-muted" style={{ marginBottom: "8px" }}>오늘의 학습 현황 1/4개 완료 · 25%</div>
          <div className="cm-bar-bg">
            <div className="cm-bar-fill" style={{ width: "25%" }}></div>
          </div>
        </div>
        <div className="cm-card">
          <div className="cm-flex-between" style={{ marginBottom: "10px" }}>
            <b>오늘의 할 일</b>
            <span className="cm-muted">총 4개 · 약 2.7시간</span>
          </div>
          {RITEM_LIST.map((it, i) => (
            <div key={i} className="cm-ritem" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--line)", padding: "12px 2px" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <input defaultChecked={it.checked} type="checkbox" />
                <span className="cm-badge">{it.badge}</span>
                <span style={{ textDecoration: it.textDecoration, color: it.color }}>{it.text}</span>
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span className="cm-muted">{it.desc}</span>
                {it.hasDone && (
                  <span className="st-done">완료</span>
                )}
                {it.hasPrimary && (
                  <button className="cm-btn cm-sm cm-primary">시작</button>
                )}
                {it.hasBtnOutline && (
                  <button className="cm-btn cm-sm cm-btn-outline">시작</button>
                )}
              </span>
            </div>
          ))}
        </div>
        <div className="cm-card" style={{ marginTop: "14px" }}>
          <div className="cm-flex-between" style={{ marginBottom: "10px" }}>
            <b>최근 3일간 못한 일</b>
            <span className="cm-muted">3개</span>
          </div>
          {RITEM_LIST_2.map((it, i) => (
            <div key={i} className="cm-ritem" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--line)", padding: "10px 2px" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span className="cm-muted" style={{ fontSize: "13px", minWidth: "50px" }}>{it.desc}</span>
                <span className="cm-badge">{it.badge}</span>
                <span>{it.text}</span>
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span className="cm-muted">{it.desc2}</span>
                <button className="cm-btn cm-sm cm-btn-outline">풀기</button>
              </span>
            </div>
          ))}
        </div>
        <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", marginTop: "14px" }}>
          <span className="cm-muted">실제 풀이 결과는 학습 기록에 남고, 할 일 완료 여부는 체크박스로 따로 관리해요.</span>
        </div>
    </PremiumLock>
  );
}
