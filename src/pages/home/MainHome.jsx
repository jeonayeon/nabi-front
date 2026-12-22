import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';

/**
 * 홈 (서비스 소개·캐러셀·주요 기능)
 * URL: /
 *
 * [구조 — 위에서 아래로]
 * 1. 히어로 + 나비 로드맵: 소개 + CTA + 5단계 인터랙티브 로드맵 (나비가 따라가며 단계 소개)
 * 2. 캐러셀: 실제 화면 미리보기 (6장)
 * 3. 고민→해결: 학생이 공감할 고민 4가지 + 나비의 답
 * 4. 마지막 CTA: 무료 시작 유도
 */

/* ---------- 더미 데이터 ---------- */
const RITEM_LIST = [
  { borderBottom: "1px solid var(--line)", background: "#d98fa8", badge: "국어", text: "수능 독서 지문 풀이", desc: "25분" },
  { borderBottom: "1px solid var(--line)", background: "#8aa3d9", badge: "수학", text: "수학Ⅰ 로그함수 기출 풀이", desc: "35분" },
  { borderBottom: "1px solid var(--line)", background: "#a99bd6", badge: "영어", text: "수능 영어 빈칸 추론", desc: "20분" },
  { borderBottom: "none", background: "#8fbf9f", badge: "탐구", text: "선택 과목 기출 오답 복습", desc: "15분" },
];
const FRAME_BODY_LIST = [
  { background: "#d98fa8", title: "국어", width: "35%", desc: "35%" },
  { background: "#a99bd6", title: "영어", width: "20%", desc: "20%" },
  { background: "#8aa3d9", title: "수학", width: "45%", desc: "45%" },
];
const FRAME_BODY_LIST_2 = [
  { title: "1", text: "판별식 조건 (서로 다른 두 실근)", title2: "61%", width: "61%" },
  { title: "2", text: "이차함수 최대·최소", title2: "54%", width: "54%" },
  { title: "3", text: "복소수 거듭제곱 성질", title2: "48%", width: "48%" },
];

/* ── 나비 로드맵 5단계 ── */
const ROADMAP = [
  {
    num: 1, label: "수준 진단", color: "#E5806C", desc: "AI가 실력 파악",
    details: ["학년·과목을 고르고 20문항 풀기", "과목별 수준과 약점 단원 확인", "결과가 맞춤 플랜에 바로 반영"],
  },
  {
    num: 2, label: "맞춤 플랜", color: "#5B7BD5", desc: "나만의 학습 계획",
    details: ["시험 일정·범위 입력하면 자동 생성", "내신·정시 플랜이 주간·월간으로", "매주 월요일 자동 점검·조정"],
  },
  {
    num: 3, label: "사진 채점", color: "#7B61C1", desc: "찍으면 바로 채점",
    details: ["풀이 사진을 올리면 AI가 채점", "틀린 부분 첨삭 피드백 제공", "오답노트에 자동으로 모아 관리"],
  },
  {
    num: 4, label: "약점 분석", color: "#2AA876", desc: "틀린 패턴 분석",
    details: ["취약 유형을 순위로 정리", "과목별 성적 추이 그래프", "매주 업데이트되는 분석 리포트"],
  },
  {
    num: 5, label: "입시 전략", color: "#D4853E", desc: "수시·정시 컨설팅",
    details: ["목표 대학 기준 AI 입시 상담", "비슷한 성적대 합격 통계 비교", "수시·정시 최적 전략 추천"],
  },
];

/* ── 나비 로드맵 컴포넌트 (3초마다 자동 전환 + 클릭) ── */
function NabiRoadmap() {
  const [active, setActive] = useState(0);
  const timer = useRef(null);

  const startTimer = () => {
    clearInterval(timer.current);
    timer.current = setInterval(() => setActive(p => (p + 1) % ROADMAP.length), 3000);
  };
  useEffect(() => { startTimer(); return () => clearInterval(timer.current); }, []);

  const pick = i => { setActive(i); startTimer(); };
  const step = ROADMAP[active];

  /* 각 마커의 y좌표를 곡선 위에 맞추기 위한 함수 */
  const getY = i => {
    const t = i / (ROADMAP.length - 1);           // 0~1
    return 60 + Math.sin(t * Math.PI * 2) * 25;   // SVG viewBox 기준 y
  };

  return (
    <div style={{ marginTop: "44px", width: "100%", maxWidth: "780px", marginInline: "auto" }}>
      {/* 곡선 경로 + 마커 */}
      <div style={{ position: "relative", height: "170px", marginBottom: "20px" }}>
        {/* SVG 곡선 */}
        <svg viewBox="0 0 900 120" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }} preserveAspectRatio="none">
          {/* 배경 경로 */}
          <path d="M 0 60 Q 112 20, 225 60 Q 337 100, 450 60 Q 562 20, 675 60 Q 787 100, 900 60"
            fill="none" stroke="var(--line)" strokeWidth="4" strokeLinecap="round" />
          {/* 활성 구간 채움 */}
          <path d="M 0 60 Q 112 20, 225 60 Q 337 100, 450 60 Q 562 20, 675 60 Q 787 100, 900 60"
            fill="none" stroke={step.color} strokeWidth="4" strokeLinecap="round"
            strokeDasharray="900" strokeDashoffset={900 - 900 * (active + 1) / ROADMAP.length}
            style={{ transition: "stroke-dashoffset .6s ease, stroke .4s ease" }} />
        </svg>

        {/* 마커들 */}
        {ROADMAP.map((s, i) => {
          const on = i === active;
          const done = i < active;
          const left = 10 + i * 80 / (ROADMAP.length - 1);           // %
          const yPx = (getY(i) / 120) * 100;                          // % of container
          return (
            <div key={i} onClick={() => pick(i)}
              style={{ position: "absolute", left: `${left}%`, top: `${yPx}%`, transform: "translate(-50%,-50%)",
                display: "flex", flexDirection: "column", alignItems: "center", gap: "5px", cursor: "pointer", zIndex: 2 }}>
              {/* 나비 아이콘 */}
              {on && <span style={{ fontSize: "18px", animation: "nabiFloat 1.4s ease-in-out infinite", marginBottom: "-2px" }}>🦋</span>}
              {/* 원형 번호 */}
              <div style={{
                width: 34, height: 34, borderRadius: "50%", border: `3px solid ${s.color}`,
                background: on || done ? s.color : "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                transform: on ? "scale(1.25)" : "scale(1)",
                boxShadow: on ? `0 0 0 5px ${s.color}22, 0 4px 12px ${s.color}44` : "0 2px 6px rgba(0,0,0,.07)",
                transition: "all .4s ease",
              }}>
                <span style={{ color: on || done ? "#fff" : s.color, fontSize: "13px", fontWeight: 700 }}>{s.num}</span>
              </div>
              {/* 라벨 */}
              <span style={{ fontSize: "12px", fontWeight: on ? 700 : 500, color: on ? s.color : "var(--muted)",
                whiteSpace: "nowrap", transition: "all .3s ease" }}>{s.label}</span>
            </div>
          );
        })}
      </div>

      {/* 상세 카드 */}
      <div key={active} style={{
        background: "var(--card)", border: "1px solid var(--line)", borderRadius: "16px",
        borderTop: `3px solid ${step.color}`, padding: "22px 24px",
        animation: "nabiFadeIn .35s ease",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "11px", fontWeight: 700, padding: "2px 10px", borderRadius: "20px",
            background: `${step.color}15`, color: step.color, letterSpacing: ".4px" }}>STEP {step.num}</span>
          <b style={{ fontSize: "17px" }}>{step.label}</b>
          <span style={{ fontSize: "13px", color: "var(--muted)" }}>{step.desc}</span>
        </div>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "9px" }}>
          {step.details.map((d, j) => (
            <li key={j} style={{ display: "flex", alignItems: "center", gap: "9px", fontSize: "14px", color: "var(--ink)" }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: step.color, flexShrink: 0 }} />
              {d}
            </li>
          ))}
        </ul>
      </div>

      {/* 하단 인디케이터 (모바일에서 유용) */}
      <div style={{ display: "flex", justifyContent: "center", gap: "5px", marginTop: "14px" }}>
        {ROADMAP.map((s, i) => (
          <button key={i} onClick={() => pick(i)}
            style={{ width: i === active ? 22 : 8, height: 8, borderRadius: 4, border: "none", padding: 0,
              background: i === active ? s.color : "var(--line)", cursor: "pointer", transition: "all .3s ease" }} />
        ))}
      </div>
    </div>
  );
}

export default function MainHome() {
  const navigate = useNavigate();
  return (
    <>
      {/* 나비 애니메이션 키프레임 */}
      <style>{`
        @keyframes nabiFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
        @keyframes nabiFadeIn { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <div className="cm-lp">
        {/* ───── 1. 히어로 + 나비 로드맵 ───── */}
        <section className="lp-hero2">
          <h1>
            <span className="lp-hl">나</span>만의 공부{' '}
            <span className="lp-hl">비</span>서,{' '}
            <span className="lp-hl">나비</span>
          </h1>
          <p className="lp-lead">
            수준 진단부터 맞춤 플랜, 사진 채점, 약점 분석,
            <br />
            입시 전략까지 — AI가 공부 전 과정을 챙겨줘요.
          </p>
          <div className="lp-cta lp-cta-c">
            <button className="cm-btn lp-btn-main" onClick={() => navigate('/join')}>무료로 시작하기</button>
            <button className="cm-btn cm-btn-outline" onClick={() => navigate('/login')}>이미 계정이 있어요</button>
          </div>
          {/* 나비 로드맵 — 5단계 인터랙티브 */}
          <NabiRoadmap />
        </section>

        {/* ───── 2. 캐러셀 — 실제 화면 미리보기 ───── */}
        <section className="lp-sec">
          <div className="lp-sec-head">
            <h2>나비 안에서는 이런 화면을 만나요</h2>
            <p>가입 후 실제로 보게 될 주요 기능이에요</p>
          </div>
          <div className="lp-carousel-wrap">
            <div className="lp-navbtn cm-prev">‹</div>
            <div className="lp-carousel" data-inited="1">
              <div className="lp-frame lp-c-orange">
                <div className="lp-fhead">
                  <span className="lp-mchip">오늘의 학습</span>
                  <span className="lp-fdots">
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                </div>
                <div className="lp-frame-body">
                  <div className="cm-flex-between" style={{ marginBottom: "10px" }}>
                    <b style={{ fontSize: "15px" }}>정시 플랜 · 오늘의 할 일</b>
                    <span className="cm-muted" style={{ fontSize: "13px" }}>1 / 4 완료</span>
                  </div>
                  <div className="cm-bar-bg" style={{ marginBottom: "14px" }}>
                    <div className="cm-bar-fill" style={{ width: "25%" }}></div>
                  </div>
                  {RITEM_LIST.map((it, i) => (
                    <div key={i} className="cm-ritem" style={{ borderBottom: it.borderBottom, padding: "9px 2px", fontSize: "13px" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span className="cm-dot" style={{ background: it.background }}></span>
                        <span className="cm-badge" style={{ fontSize: "12px" }}>{it.badge}</span>
                        <span>{it.text}</span>
                      </span>
                      <span className="cm-muted">{it.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lp-frame lp-c-purple">
                <div className="lp-fhead">
                  <span className="lp-mchip">문제풀이 결과</span>
                  <span className="lp-fdots">
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                </div>
                <div className="lp-frame-body">
                  <div className="cm-card" style={{ background: "var(--accent-soft)", border: "none", padding: "14px", marginBottom: "14px" }}>
                    <b style={{ fontSize: "15px" }}>채점이 완료되었어요!</b>
                    <div className="cm-muted" style={{ fontSize: "13px" }}>수학 · 2학기 기말고사 대비</div>
                  </div>
                  <div className="cm-flex-between" style={{ marginBottom: "10px" }}>
                    <span className="cm-muted" style={{ fontSize: "13px" }}>정답률</span>
                    <b style={{ fontSize: "22px" }}>70%</b>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(10,1fr)", gap: "5px" }}>
                    {[1,2,3,4,5,6,7,8,9,10].map(n => (
                      <div key={n} style={{
                        textAlign: "center", padding: "7px 0", borderRadius: "8px",
                        border: `1px solid var(--${[3,6,9].includes(n) ? 'bad' : 'line'})`,
                        fontSize: "12px", fontWeight: 650
                      }}>{n}</div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="lp-frame lp-c-teal">
                <div className="lp-fhead">
                  <span className="lp-mchip">내신·정시 플랜</span>
                  <span className="lp-fdots">
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                </div>
                <div className="lp-frame-body">
                  <div className="cm-section-title" style={{ fontSize: "15px" }}>과목 간 시간 배분</div>
                  {FRAME_BODY_LIST.map((it, i) => (
                    <div key={i} className="cm-flex-between" style={{ marginBottom: "10px" }}>
                      <span className="cm-dot" style={{ background: it.background }}></span>
                      <b style={{ flex: 1, fontSize: "13px" }}>{it.title}</b>
                      <div className="cm-bar-bg" style={{ flex: 2, margin: "0 8px" }}>
                        <div className="cm-bar-fill" style={{ width: it.width }}></div>
                      </div>
                      <span className="cm-muted" style={{ fontSize: "12px" }}>{it.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lp-frame lp-c-green">
                <div className="lp-fhead">
                  <span className="lp-mchip">족보 모음</span>
                  <span className="lp-fdots">
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                </div>
                <div className="lp-frame-body">
                  <div style={{ display: "flex", gap: "6px", marginBottom: "8px" }}>
                    <span className="cm-badge cm-badge-dark" style={{ fontSize: "12px" }}>기말</span>
                    <span className="cm-badge" style={{ fontSize: "12px" }}>고1 수학</span>
                  </div>
                  <b style={{ fontSize: "15px", display: "block", marginBottom: "6px" }}>2024 2학기 기말고사 · 수학</b>
                  <div className="cm-muted" style={{ fontSize: "13px", marginBottom: "16px" }}>객관식 20 + 서술 3 · 시험지 9장 · 평균 오답률 35% · 가장 어려운 문항 17번 (61%)</div>
                  <button className="cm-btn cm-sm cm-btn-outline" style={{ width: "100%" }}>40P로 구매</button>
                </div>
              </div>
              <div className="lp-frame lp-c-purple">
                <div className="lp-fhead">
                  <span className="lp-mchip">약점 분석</span>
                  <span className="lp-fdots">
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                </div>
                <div className="lp-frame-body">
                  <div className="cm-section-title" style={{ fontSize: "15px" }}>취약 유형 순위</div>
                  {FRAME_BODY_LIST_2.map((it, i) => (
                    <div key={i} style={{ marginBottom: "10px" }}>
                      <div className="cm-flex-between" style={{ marginBottom: "4px", fontSize: "13px" }}>
                        <b style={{ color: "var(--accent-text)" }}>{it.title}</b>
                        <span style={{ flex: 1 }}>{it.text}</span>
                        <b>{it.title2}</b>
                      </div>
                      <div className="cm-bar-bg">
                        <div className="cm-bar-fill" style={{ width: it.width }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lp-frame lp-c-teal">
                <div className="lp-fhead">
                  <span className="lp-mchip">AI 입시 컨설팅</span>
                  <span className="lp-fdots">
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                </div>
                <div className="lp-frame-body">
                  <div style={{ background: "var(--info-bg)", borderRadius: "12px 12px 12px 2px", padding: "10px 14px", fontSize: "13px", marginBottom: "10px", maxWidth: "85%" }}>
                    목표 대학 기준으로 수학 비중을 늘리는 게 좋을까요?
                  </div>
                  <div style={{ background: "var(--accent-soft)", borderRadius: "12px 12px 2px 12px", padding: "10px 14px", fontSize: "13px", marginLeft: "auto", maxWidth: "85%" }}>
                    네, 최근 모의고사 추이를 보면 수학에서 격차가 커요. 주간 학습 비중을 10%p 높여볼게요.
                  </div>
                </div>
              </div>
            </div>
            <div className="lp-navbtn cm-next">›</div>
          </div>
        </section>

        {/* ───── 3. 고민→해결 ───── */}
        <section className="lp-sec lp-band">
          <div className="lp-sec-head">
            <h2>이런 고민, 나비는 이렇게 풀어요</h2>
            <p>학생과 학부모에게 가장 많이 들은 고민 네 가지</p>
          </div>
          <div className="lp-pains2">
            <div className="lp-pain2 lp-c-orange">
              <div className="lp-q2">
                <span>고민</span>
                플랜을 세워도 하루 이틀 만에 틀어져요
              </div>
              <div className="lp-a2">
                <span className="lp-mchip">오늘의 학습</span>
                할 일을 직접 옮기고 빼면서 그날그날 맞춰요
              </div>
            </div>
            <div className="lp-pain2 lp-c-green">
              <div className="lp-q2">
                <span>고민</span>
                우리 학교 시험 경향을 알 방법이 없어요
              </div>
              <div className="lp-a2">
                <span className="lp-mchip">족보</span>
                학교·과목별 기출 경향과 오답률을 바로 확인해요
              </div>
            </div>
            <div className="lp-pain2 lp-c-purple">
              <div className="lp-q2">
                <span>고민</span>
                내 약점이 정확히 뭔지 모르겠어요
              </div>
              <div className="lp-a2">
                <span className="lp-mchip">약점 분석</span>
                틀린 문제를 모아 취약 유형을 순위로 보여줘요
              </div>
            </div>
            <div className="lp-pain2 lp-c-teal">
              <div className="lp-q2">
                <span>고민</span>
                지금 성적으로 어디까지 갈 수 있을까요
              </div>
              <div className="lp-a2">
                <span className="lp-mchip">입시 컨설팅</span>
                목표 학교와 지금 성적 차이를 보고 로드맵을 짜요
              </div>
            </div>
          </div>
        </section>

        {/* ───── 4. 마지막 CTA ───── */}
        <section className="lp-final">
          <div>
            <h2>나만의 공부 비서, 지금 시작해 보세요</h2>
            <p>가입 1분 · 레벨테스트와 일반 문제풀이는 무료예요</p>
          </div>
          <div className="lp-cta">
            <button className="cm-btn lp-btn-main" onClick={() => navigate('/join')}>무료로 시작하기</button>
            <button className="cm-btn cm-btn-outline" onClick={() => navigate('/login')}>로그인</button>
          </div>
        </section>
      </div>
    </>
  );
}
