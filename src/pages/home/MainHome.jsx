import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';

/**
 * 홈 (서비스 소개·캐러셀·주요 기능)
 * URL: /
 *
 * [구조 — 위에서 아래로]
 * 1. 히어로 + 나비 북: 소개 + CTA + 책이 펼쳐지며 5단계 소개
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

/* ── 서비스 5단계 (책 안에 표시될 콘텐츠) ── */
const ROADMAP = [
  {
    num: 1, label: "수준 진단", color: "#E5806C",
    desc: "AI가 실력을 정확히 파악합니다",
    subtitle: "어디서부터 시작해야 할지 고민이라면",
    details: [
      "과목·단원별 진단 테스트로 현재 실력을 정확히 측정",
      "취약 단원과 강점 영역을 시각적으로 한눈에 파악",
      "전국 수험생 대비 나의 위치를 백분위로 확인",
      "진단 결과가 맞춤 플랜 생성에 바로 반영",
    ],
    highlight: { value: "15분", text: "평균 진단 소요 시간" },
  },
  {
    num: 2, label: "맞춤 플랜", color: "#5B7BD5",
    desc: "나만의 학습 계획을 세워줍니다",
    subtitle: "계획은 세우는데 지키기가 어렵다면",
    details: [
      "시험 일정·범위를 입력하면 AI가 플랜을 자동 생성",
      "내신·정시 상황에 맞게 주간·월간 단위로 편성",
      "매주 월요일 진도와 성취도를 자동 점검·조정",
      "오늘의 할 일 목록으로 하루를 바로 시작",
    ],
    highlight: { value: "92%", text: "테스트 기준 플랜 완주율" },
  },
  {
    num: 3, label: "사진 채점", color: "#7B61C1",
    desc: "찍기만 하면 바로 채점됩니다",
    subtitle: "풀었는데 맞는지 바로 확인하고 싶다면",
    details: [
      "풀이 사진을 올리면 AI가 즉시 자동 채점",
      "틀린 부분에 대한 상세 첨삭 피드백 제공",
      "풀이 과정까지 분석해서 실수 패턴 파악",
      "오답은 자동으로 오답노트에 모아서 관리",
    ],
    highlight: { value: "3초", text: "평균 채점 소요 시간" },
  },
  {
    num: 4, label: "약점 분석", color: "#2AA876",
    desc: "틀리는 패턴을 정확히 짚어줍니다",
    subtitle: "같은 유형을 자꾸 틀린다면",
    details: [
      "누적 오답 데이터로 취약 유형을 순위별로 정리",
      "과목별 성적 추이를 그래프로 시각적으로 확인",
      "같은 실수를 반복하는 패턴을 AI가 자동 감지",
      "매주 업데이트되는 개인 맞춤 분석 리포트 제공",
    ],
    highlight: { value: "TOP 3", text: "핵심 취약 유형만 집중 공략" },
  },
  {
    num: 5, label: "입시 전략", color: "#D4853E",
    desc: "수시·정시 최적 전략을 제안합니다",
    subtitle: "내 성적으로 어디까지 갈 수 있는지 궁금하다면",
    details: [
      "목표 대학을 기준으로 AI 맞춤 입시 상담 제공",
      "비슷한 성적대 선배들의 합격·불합격 통계 비교",
      "수시와 정시 중 나에게 유리한 전략을 추천",
      "남은 기간·과목별 최적 시간 배분 가이드",
    ],
    highlight: { value: "1:1", text: "AI 개인 맞춤 컨설팅" },
  },
];

/* 챕터 로마 숫자 (왼쪽 페이지 워터마크) */
const ROMAN = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ'];

/* ── 나비 북 컴포넌트 (3D 책이 펼쳐지며 5단계를 보여줌) ── */
function NabiBook() {
  const [opened, setOpened] = useState(false);   // 표지 열림 여부
  const [active, setActive] = useState(0);        // 현재 단계 (0~4)
  const timer = useRef(null);

  /* 0.8초 뒤 표지 열기 — 살짝 여유를 둬서 사용자가 표지를 볼 시간 확보 */
  useEffect(() => {
    const t = setTimeout(() => setOpened(true), 800);
    return () => clearTimeout(t);
  }, []);

  /* 표지 열림 애니메이션(1.4초) 끝난 뒤 자동 전환 시작 */
  useEffect(() => {
    if (!opened) return;
    const d = setTimeout(() => startTimer(), 1800);
    return () => clearTimeout(d);
  }, [opened]);

  /* 4초마다 다음 단계로 자동 전환 */
  const startTimer = () => {
    clearInterval(timer.current);
    timer.current = setInterval(() => setActive(p => (p + 1) % ROADMAP.length), 4000);
  };
  useEffect(() => () => clearInterval(timer.current), []);

  /* 도트 클릭 — 해당 단계로 이동 + 타이머 리셋 */
  const pick = (i) => { setActive(i); startTimer(); };
  const step = ROADMAP[active];

  /* 단계별 화면 타이틀 */
  const STITLE = ['수준 진단', '학습 플랜', 'AI 채점', '약점 분석', '입시 전략'];

  /* 단계별 미니 화면 프리뷰 — 실제 서비스 페이지를 간략화한 목업 */
  const SCREENS = [
    /* 1. 수준 진단 — 테스트 문제 풀이 화면 */
    (c) => (<>
      <div className="nbs-row"><div className="nbs-bar-bg nbs-f1"><div className="nbs-bar" style={{width:'40%',background:c}}/></div><span className="nbs-sm">2 / 5</span></div>
      <p className="nbs-q">Q. 다음 중 올바른 것은?</p>
      <div className="nbs-opt">① 1차 함수의 기울기</div>
      <div className="nbs-opt nbs-on" style={{borderColor:c,background:`${c}12`}}>② 2차 함수의 꼭짓점</div>
      <div className="nbs-opt">③ 등차수열의 공비</div>
      <div className="nbs-cta" style={{background:c}}>다음 문제 →</div>
    </>),
    /* 2. 맞춤 플랜 — 주간 학습 플랜 */
    (c) => (<>
      <div className="nbs-row nbs-sb"><span className="nbs-b">12월 4주차</span><span className="nbs-sm" style={{color:c,fontWeight:600}}>오늘</span></div>
      {['월 · 수학 기본 2단원','화 · 영어 독해 연습','수 · 국어 비문학 풀이'].map((t,i)=>(
        <div key={i} className="nbs-plan"><span className="nbs-ck" style={i<2?{background:c,borderColor:c}:{}}>{i<2&&'✓'}</span><span style={i<2?{textDecoration:'line-through',opacity:.45}:{}}>{t}</span></div>
      ))}
      <div className="nbs-row" style={{marginTop:6}}><div className="nbs-bar-bg nbs-f1"><div className="nbs-bar" style={{width:'66%',background:c}}/></div><span className="nbs-sm">66%</span></div>
    </>),
    /* 3. 사진 채점 — 답안 촬영 + 채점 결과 */
    (c) => (<>
      <div className="nbs-upload" style={{borderColor:`${c}60`}}><span style={{fontSize:16}}>📷</span><span className="nbs-sm">답안지를 촬영하세요</span></div>
      <div className="nbs-result" style={{borderLeftColor:c}}>
        <div className="nbs-row nbs-sb"><span className="nbs-b">채점 결과</span><span className="nbs-score" style={{color:c}}>92<small>점</small></span></div>
        <div className="nbs-sm" style={{marginTop:2}}>25문항 중 23문항 정답</div>
        <div className="nbs-bar-bg" style={{marginTop:4}}><div className="nbs-bar" style={{width:'92%',background:c}}/></div>
      </div>
    </>),
    /* 4. 약점 분석 — 과목별 성취도 차트 */
    (c) => (<>
      <span className="nbs-b" style={{display:'block',marginBottom:6}}>과목별 성취도</span>
      {[{s:'수학',w:85},{s:'영어',w:72},{s:'국어',w:91},{s:'과학',w:58}].map((d,i)=>(
        <div key={i} className="nbs-row" style={{gap:4,marginBottom:4}}>
          <span className="nbs-sm" style={{width:24,flexShrink:0}}>{d.s}</span>
          <div className="nbs-bar-bg nbs-f1"><div className="nbs-bar" style={{width:`${d.w}%`,background:d.w<70?'#E5806C':c}}/></div>
          <span className="nbs-sm" style={{width:22,textAlign:'right',color:d.w<70?'#E5806C':c,fontWeight:700}}>{d.w}</span>
        </div>
      ))}
      <div className="nbs-warn">⚠️ <span>과학 — 집중 보완 필요</span></div>
    </>),
    /* 5. 입시 전략 — 대학 추천 리스트 */
    (c) => (<>
      <span className="nbs-b" style={{display:'block',marginBottom:6}}>지원 추천 대학</span>
      {[{u:'서울대학교',m:'92%',t:'적정'},{u:'연세대학교',m:'87%',t:'안정'},{u:'고려대학교',m:'78%',t:'도전'}].map((d,i)=>(
        <div key={i} className="nbs-uni">
          <div className="nbs-row nbs-sb"><span className="nbs-b" style={{fontSize:10}}>{d.u}</span><span className="nbs-tag" style={{background:`${c}18`,color:c}}>{d.t}</span></div>
          <div className="nbs-row" style={{gap:3,marginTop:3}}><div className="nbs-bar-bg nbs-f1"><div className="nbs-bar" style={{width:d.m,background:c}}/></div><span className="nbs-sm" style={{color:c,fontWeight:700}}>{d.m}</span></div>
        </div>
      ))}
    </>),
  ];

  return (
    <div className="nabi-book-wrap">
      {/* 책 본체 — perspective + 살짝 기울어진 데스크 각도 */}
      <div className="nabi-book">
        {/* 표지 — 가죽 질감, 금박 타이틀, 내부 프레임 */}
        <div className={`nabi-book-cover${opened ? ' open' : ''}`}>
          <div className="nabi-book-cover-inner">
            <span className="nabi-book-cover-ornament">✦</span>
            <span className="nabi-book-cover-fly">🦋</span>
            <span className="nabi-book-cover-title">나비</span>
            <span className="nabi-book-cover-sub">나만의 공부 비서</span>
            <span className="nabi-book-cover-dots">· · ·</span>
          </div>
        </div>

        {/* 왼쪽 페이지 — 서비스 화면 미니 목업 */}
        <div className="nabi-book-left" key={`bl-${active}`}>
          <span className="nabi-book-ch-num" style={{ color: `${step.color}12` }}>{ROMAN[active]}</span>
          {/* 미니 브라우저 프레임 */}
          <div className="nbs-screen" style={{ borderColor: `${step.color}30` }}>
            <div className="nbs-bar-top">
              <span className="nbs-dots"><i style={{background:'#FF6058'}}/><i style={{background:'#FFBD2E'}}/><i style={{background:'#28CA42'}}/></span>
              <span className="nbs-title">{STITLE[active]}</span>
            </div>
            <div className="nbs-body">
              {SCREENS[active](step.color)}
            </div>
          </div>
        </div>

        {/* 스파인 (책등) — 현실적인 제본 질감, 양쪽 그림자 */}
        <div className="nabi-book-spine" />

        {/* 오른쪽 페이지 — Chapter 라벨 + 부제목 + 상세 목록 + 하이라이트 박스 */}
        <div className="nabi-book-right" key={`br-${active}`}>
          <div className="nabi-book-ch-label">Chapter {active + 1}</div>
          <div className="nabi-book-chapter" style={{ borderImage: `linear-gradient(to right, ${step.color}, transparent) 1` }}>
            {step.label}
          </div>
          <div className="nabi-book-subtitle">"{step.subtitle}"</div>
          <ul className="nabi-book-list">
            {step.details.map((d, j) => (
              <li key={j}>
                <span className="nabi-book-dot" style={{ background: step.color }} />
                {d}
              </li>
            ))}
          </ul>
          {/* 하이라이트 통계 — 핵심 수치를 시각적으로 강조 */}
          <div className="nabi-book-hl" style={{ borderLeftColor: step.color }}>
            <span className="nabi-book-hl-val" style={{ color: step.color }}>{step.highlight.value}</span>
            <span className="nabi-book-hl-text">{step.highlight.text}</span>
          </div>
          <div className="nabi-book-pagenum">{active + 1} / {ROADMAP.length}</div>
          <div className="nabi-book-curl" />
        </div>
      </div>

      {/* 프로그레스 바 + 번호 도트 — 단계 선택 + 진행 상태 시각화 */}
      <div className="nabi-book-nav">
        <div className="nabi-book-nav-line">
          <div className="nabi-book-nav-fill" style={{ width: `${(active / (ROADMAP.length - 1)) * 100}%` }} />
        </div>
        {ROADMAP.map((s, i) => (
          <button key={i} onClick={() => pick(i)}
            className={`nabi-book-nav-dot${i === active ? ' on' : ''}`}
            style={i === active ? { background: s.color, borderColor: s.color, boxShadow: `0 2px 10px ${s.color}44` } : {}}>
            {s.num}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function MainHome() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-lp">
        {/* ───── 1. 히어로 + 나비 북 ───── */}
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
          {/* 나비 북 — 책이 펼쳐지며 5단계 소개 */}
          <NabiBook />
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
