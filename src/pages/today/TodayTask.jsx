import { useNavigate } from 'react-router-dom';

import { useState } from 'react';
/**
 * TOD-03 · 내신·정시 플랜 / 오늘 할 일
 * URL: /today
 * 정의서: 용택_오늘의 학습 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const RITEM_LIST = [
  {
    cursor: null,
    to: null,
    checked: true,
    badge: "국어",
    textDecoration: "line-through",
    color: "var(--muted)",
    text: "문학 표현상 특징 인강",
    desc: "60분",
    hasBtnOutline: false,
  },
  {
    cursor: "pointer",
    to: "/problems/naesin/today",
    checked: false,
    badge: "국어",
    textDecoration: null,
    color: null,
    text: "문학 표현상 특징 개념 + 점검",
    desc: "40분",
    hasBtnOutline: true,
  },
  {
    cursor: "pointer",
    to: "/problems/naesin/today",
    checked: false,
    badge: "수학",
    textDecoration: null,
    color: null,
    text: "이차함수 그래프 개념 + 점검",
    desc: "40분",
    hasBtnOutline: true,
  },
  {
    cursor: null,
    to: null,
    checked: false,
    badge: "영어",
    textDecoration: null,
    color: null,
    text: "영단어 50개 암기",
    desc: "20분",
    hasBtnOutline: false,
  },
];

export default function TodayTask() {
  const [planTab, setPlanTab] = useState('naesin'); // 내신 / 정시 — 목록은 탭에 맞게 API로 받아 바꾸면 돼요
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-card">
        <div className="cm-pill-toggle" style={{ marginBottom: "14px" }}>
          <div className={`cm-opt${planTab === 'naesin' ? ' cm-on' : ''}`} onClick={() => setPlanTab('naesin')}>내신 플랜</div>
          <div className={`cm-opt${planTab === 'jeongsi' ? ' cm-on' : ''}`} onClick={() => setPlanTab('jeongsi')}>정시 플랜</div>
        </div>
        <div className="cm-flex-between">
          <b>내신 플랜 · 오늘의 할 일</b>
          <span className="cm-muted">
            1 / 4 완료 ·{' '}
            <span className="cm-small-link" onClick={() => navigate('/naesinPlaner/week')}>플래너에서 보기 →</span>
          </span>
        </div>
        <div className="cm-bar-bg" style={{ margin: "10px 0 14px" }}>
          <div className="cm-bar-fill" style={{ width: "25%" }}></div>
        </div>
        {RITEM_LIST.map((it, i) => (
          <div key={i} className="cm-ritem" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--line)", padding: "12px 2px" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "10px", cursor: it.cursor }} onClick={() => it.to && navigate(it.to)}>
              <input defaultChecked={it.checked} type="checkbox" />
              <span className="cm-badge">{it.badge}</span>
              <span style={{ textDecoration: it.textDecoration, color: it.color }}>{it.text}</span>
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span className="cm-muted">{it.desc}</span>
              {it.hasBtnOutline && (
                <button className="cm-btn cm-sm cm-btn-outline" onClick={() => navigate('/problems/naesin/today')}>시작</button>
              )}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
