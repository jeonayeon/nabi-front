import { useNavigate } from 'react-router-dom';

/**
 * 홈 (서비스 소개·캐러셀·주요 기능)
 * URL: /
 * 정의서: 준수_홈_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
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
const STATS2_LIST = [
  { title: "12,400", text: "명", text2: "함께하는 학생" },
  { title: "3,200", text: "장", text2: "모인 족보" },
  { title: "58", text: "만 개", text2: "분석한 오답" },
  { title: "4.8", text: "/ 5", text2: "컨설팅 후기 평점" },
];
const MINI_TODO_LIST = [
  { on: true, text: "국어", miniTodo: "수능 독서 지문 2개" },
  { on: true, text: "수학", miniTodo: "로그함수 기출 6문항" },
  { on: false, text: "영어", miniTodo: "빈칸 추론 10문항" },
];
const MINI_BAR_LIST = [
  { text: "12번 서술형", width: "68%", text2: "68%" },
  { text: "7번 함수", width: "54%", text2: "54%" },
  { text: "15번 확률", width: "41%", text2: "41%" },
];
const STEP_LIST = [
  {
    num: "1",
    stepK: "진단",
    title: "레벨테스트로 지금 수준 확인",
    text: "학년 · 과목을 고르고 20문항을 풀어요",
    text2: "과목별 수준과 약점 단원을 결과로 보여줘요",
    text3: "결과는 플랜과 약점 분석에 바로 쓰여요",
    text4: "약 10분",
    text5: "무료",
  },
  {
    num: "2",
    stepK: "플랜",
    title: "시험 일정에 맞춘 플랜 받기",
    text: "학교 시험 일정 · 범위나 목표 모의고사를 입력해요",
    text2: "내신 · 정시 플랜이 주간 · 월간으로 만들어져요",
    text3: "할 일은 직접 옮기고 빼고, 매주 월요일에 점검해요",
    text4: "1분 설정",
    text5: "프리미엄",
  },
  {
    num: "3",
    stepK: "풀이",
    title: "문제 풀고 사진으로 채점",
    text: "오늘의 학습에서 할 일을 하나씩 풀어요",
    text2: "풀이 사진을 올리면 AI가 채점 · 첨삭해요",
    text3: "틀린 문제는 오답노트에 자동으로 모여요",
    text4: "매일",
    text5: "일반 풀이 무료",
  },
  {
    num: "4",
    stepK: "분석 · 컨설팅",
    title: "약점 보고 입시 전략 세우기",
    text: "약점 · 성적 분석이 매주 업데이트돼요",
    text2: "목표 학교 기준으로 AI 입시 상담을 받아요",
    text3: "로드맵과 비슷한 성적대 합격 통계로 전략을 세워요",
    text4: "매주",
    text5: "프리미엄",
  },
];
const RV_BARS_LIST = [
  { text: "5점", width: "82%", text2: "82%" },
  { text: "4점", width: "13%", text2: "13%" },
  { text: "3점 이하", width: "5%", text2: "5%" },
];

export default function MainHome() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-lp">
        <section className="lp-hero2">
          <h1>
            내신·수능 대비부터 입시 컨설팅까지,
            <br />
            <span className="lp-hl">나비</span>
            {' '}하나로 끝내요
          </h1>
          <p className="lp-lead">
            약점 분석, 맞춤 플랜, 족보 문제풀이, 입시 로드맵을 한 곳에서 관리해요.
            <br />
            학생도 학부모도 같은 화면으로 확인해요.
          </p>
          <div className="lp-cta lp-cta-c">
            <button className="cm-btn lp-btn-main" onClick={() => navigate('/join')}>무료로 시작하기</button>
            <button className="cm-btn cm-btn-outline" onClick={() => navigate('/login')}>이미 계정이 있어요</button>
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
                    <div style={{ textAlign: "center", padding: "7px 0", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "12px", fontWeight: 650 }}>
                      1
                    </div>
                    <div style={{ textAlign: "center", padding: "7px 0", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "12px", fontWeight: 650 }}>
                      2
                    </div>
                    <div style={{ textAlign: "center", padding: "7px 0", borderRadius: "8px", border: "1px solid var(--bad)", fontSize: "12px", fontWeight: 650 }}>
                      3
                    </div>
                    <div style={{ textAlign: "center", padding: "7px 0", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "12px", fontWeight: 650 }}>
                      4
                    </div>
                    <div style={{ textAlign: "center", padding: "7px 0", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "12px", fontWeight: 650 }}>
                      5
                    </div>
                    <div style={{ textAlign: "center", padding: "7px 0", borderRadius: "8px", border: "1px solid var(--bad)", fontSize: "12px", fontWeight: 650 }}>
                      6
                    </div>
                    <div style={{ textAlign: "center", padding: "7px 0", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "12px", fontWeight: 650 }}>
                      7
                    </div>
                    <div style={{ textAlign: "center", padding: "7px 0", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "12px", fontWeight: 650 }}>
                      8
                    </div>
                    <div style={{ textAlign: "center", padding: "7px 0", borderRadius: "8px", border: "1px solid var(--bad)", fontSize: "12px", fontWeight: 650 }}>
                      9
                    </div>
                    <div style={{ textAlign: "center", padding: "7px 0", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "12px", fontWeight: 650 }}>
                      10
                    </div>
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
                  <button className="cm-btn cm-sm cm-btn-outline" style={{ width: "100%" }}>🔒 40P로 구매</button>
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
          <div className="lp-stats2">
            {STATS2_LIST.map((it, i) => (
              <div key={i}>
                <b>
                  {it.title}
                  <small>{it.text}</small>
                </b>
                <span>{it.text2}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="lp-sec">
          <div className="lp-sec-head">
            <h2>나비로 할 수 있는 것</h2>
            <p>학습 계획부터 입시까지, 네 가지 흐름으로 나눠 챙겨요</p>
          </div>
          <div className="lp-feat">
            <div className="lp-fcard lp-c-orange">
              <div className="lp-fcard-h">
                <span className="lp-ico">
                  <span className="cm-line-item">
                    <svg aria-hidden="true" fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="24">
                      <circle className="cm-i-fill" cx="12" cy="12" r="5" />
                      <circle cx="12" cy="12" r="9" />
                      <circle cx="12" cy="12" r="5" />
                      <circle cx="12" cy="12" r="1.5" />
                    </svg>
                  </span>
                </span>
                <span className="lp-fmenu">오늘의 학습</span>
                <span className="lp-prem">프리미엄</span>
              </div>
              <h3>오늘의 할 일을 자동으로</h3>
              <p>내신·정시 플랜에서 오늘의 할 일만 골라 보여줘요. 시험 일정과 약점 보완까지 한 화면에서 챙겨요.</p>
              <ul>
                <li>플랜에서 가져온 오늘의 할 일</li>
                <li>시험 일정 · D-day</li>
                <li>약점 보완 추천</li>
              </ul>
              <div className="lp-mini">
                <div className="lp-mini-h">
                  <b>오늘의 할 일</b>
                  <em>2 / 4</em>
                </div>
                {MINI_TODO_LIST.map((it, i) => (
                  <div key={i} className={`lp-mini-todo${it.on ? ' cm-on' : ''}`}>
                    <i></i>
                    <span>{it.text}</span>
                    {it.miniTodo}
                  </div>
                ))}
              </div>
            </div>
            <div className="lp-fcard lp-c-green">
              <div className="lp-fcard-h">
                <span className="lp-ico">
                  <span className="cm-line-item">
                    <svg aria-hidden="true" fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="24">
                      <path className="cm-i-fill" d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5z" />
                      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 0 1.5-1.5zM11 19h2" />
                    </svg>
                  </span>
                </span>
                <span className="lp-fmenu">내신 · 족보</span>
              </div>
              <h3>우리 학교 시험에 맞춰</h3>
              <p>학교·과목별 족보와 출제 경향을 보고, 시험 범위에 맞춘 내신 플랜을 세워요.</p>
              <ul>
                <li>학교별 족보 모음 · 포인트 구매</li>
                <li>오답 · 출제 경향</li>
                <li>주간 · 월간 내신 플랜</li>
              </ul>
              <div className="lp-mini">
                <div className="lp-mini-h">
                  <b>○○고 수학 · 오답률 높은 문항</b>
                </div>
                {MINI_BAR_LIST.map((it, i) => (
                  <div key={i} className="lp-mini-bar">
                    <span>{it.text}</span>
                    <div>
                      <i style={{ width: it.width }}></i>
                    </div>
                    <em>{it.text2}</em>
                  </div>
                ))}
              </div>
            </div>
            <div className="lp-fcard lp-c-purple">
              <div className="lp-fcard-h">
                <span className="lp-ico">
                  <span className="cm-line-item">
                    <svg aria-hidden="true" fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="24">
                      <path className="cm-i-fill" d="M15 4l5 5L9 20H4v-5z" />
                      <path d="M15 4l5 5L9 20H4v-5zM13 6l5 5" />
                    </svg>
                  </span>
                </span>
                <span className="lp-fmenu">문제풀이 · 학습 기록</span>
              </div>
              <h3>풀고, 채점하고, 약점까지</h3>
              <p>사진만 올리면 AI가 채점하고 첨삭해요. 틀린 문제는 오답노트와 약점 분석으로 이어져요.</p>
              <ul>
                <li>사진 채점 · 첨삭</li>
                <li>오답노트 · 다시 풀기</li>
                <li>약점 · 성적 분석</li>
              </ul>
              <div className="lp-mini">
                <div className="lp-mini-h">
                  <b>채점 결과</b>
                  <em>정답률 70%</em>
                </div>
                <div className="lp-mini-grid">
                  <span>1</span>
                  <span>2</span>
                  <span className="cm-x">3</span>
                  <span>4</span>
                  <span>5</span>
                  <span className="cm-x">6</span>
                  <span>7</span>
                  <span>8</span>
                  <span className="cm-x">9</span>
                  <span>10</span>
                </div>
              </div>
            </div>
            <div className="lp-fcard lp-c-teal">
              <div className="lp-fcard-h">
                <span className="lp-ico">
                  <span className="cm-line-item">
                    <svg aria-hidden="true" fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="24">
                      <path className="cm-i-fill" d="M9 4l6 2v14l-6-2z" />
                      <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" />
                    </svg>
                  </span>
                </span>
                <span className="lp-fmenu">정시 · 입시</span>
                <span className="lp-prem">프리미엄</span>
              </div>
              <h3>목표 대학까지 길을 그려요</h3>
              <p>모의고사 기준 정시 플랜과 AI 입시 상담, 비슷한 성적대 합격 통계로 전략을 세워요.</p>
              <ul>
                <li>정시 플랜</li>
                <li>AI 입시 상담 · 로드맵</li>
                <li>비슷한 성적대 통계</li>
              </ul>
              <div className="lp-mini">
                <div className="lp-mini-h">
                  <b>목표 대학</b>
                  <em>내신 1.8 필요</em>
                </div>
                <div className="lp-mini-row">
                  <span>○○대 경영</span>
                  <i className="lp-v lp-v-적정">적정</i>
                </div>
                <div className="lp-mini-row">
                  <span>△△대 경영</span>
                  <i className="lp-v lp-v-소신">소신</i>
                </div>
                <div className="lp-mini-row">
                  <span>◇◇대 경제</span>
                  <i className="lp-v lp-v-안정">안정</i>
                </div>
              </div>
            </div>
          </div>
        </section>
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
        <section className="lp-sec">
          <div className="lp-sec-head">
            <h2>네 단계로 시작해요</h2>
            <p>가입하고 첫 플랜을 받기까지 하루면 충분해요</p>
          </div>
          <div className="lp-steps lp-steps2">
            {STEP_LIST.map((it, i) => (
              <div key={i} className="lp-step">
                <div className="lp-step-h">
                  <span className="lp-num">{it.num}</span>
                  <span className="lp-step-k">{it.stepK}</span>
                </div>
                <b>{it.title}</b>
                <ol>
                  <li>{it.text}</li>
                  <li>{it.text2}</li>
                  <li>{it.text3}</li>
                </ol>
                <div className="lp-step-meta">
                  <span>{it.text4}</span>
                  <span>{it.text5}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="lp-sec" id="cm-lp-reviews">
          <div className="lp-sec-head">
            <h2>먼저 써본 학생 · 학부모 이야기</h2>
            <p>실제 사용 기간과 함께 남긴 후기예요</p>
          </div>
          <div className="lp-rv-top">
            <div className="lp-rv-main">
              <div className="lp-rv-score">
                4.8
                <small>{' '}/ 5</small>
              </div>
              <div>
                <div className="lp-rv-stars">
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                </div>
                <p>후기 1,280개 · 최근 3개월</p>
              </div>
            </div>
            <div className="lp-rv-bars">
              {RV_BARS_LIST.map((it, i) => (
                <div key={i}>
                  <span>{it.text}</span>
                  <div className="lp-bar cm-sm">
                    <i style={{ width: it.width, background: "#1F2125" }}></i>
                  </div>
                  <em>{it.text2}</em>
                </div>
              ))}
            </div>
            <div className="lp-rv-kw">
              <span className="lp-rv-label">자주 나온 말</span>
              <div>
                <span>플랜이 안 틀어져요</span>
                <span>우리 학교 족보</span>
                <span>약점이 보여요</span>
                <span>채점이 빨라요</span>
              </div>
            </div>
          </div>
          <div className="lp-rv-grid">
            <div className="lp-rv-card lp-c-green">
              <span className="lp-mchip">족보</span>
              {' '}
              <b>서술형 준비가 훨씬 쉬워졌어요</b>
              <p>우리 학교 기출 경향을 보고 오답률 높은 문제부터 풀었더니 서술형에서 덜 헤맸어요.</p>
              <div className="lp-rv-who">
                <span className="lp-av">고2</span>
                <div>
                  <b>고2 학생</b>
                  <em>4개월째 사용</em>
                </div>
              </div>
            </div>
            <div className="lp-rv-card lp-c-orange">
              <span className="lp-mchip">오늘의 학습</span>
              {' '}
              <b>억지로 하는 느낌이 없어졌어요</b>
              <p>아이가 플랜표를 스스로 옮기고 고쳐요. 주간 점검 알림 덕분에 저도 따로 챙길 게 줄었어요.</p>
              <div className="lp-rv-who">
                <span className="lp-av">고1</span>
                <div>
                  <b>고1 학부모</b>
                  <em>6개월째 사용</em>
                </div>
              </div>
            </div>
            <div className="lp-rv-card lp-c-teal">
              <span className="lp-mchip">입시 로드맵</span>
              {' '}
              <b>목표까지 얼마 남았는지 보여요</b>
              <p>목표 등급이랑 지금 성적 차이를 보고 수학 비중을 늘렸더니 모의고사 점수가 올랐어요.</p>
              <div className="lp-rv-who">
                <span className="lp-av">고3</span>
                <div>
                  <b>고3 학생</b>
                  <em>1년째 사용</em>
                </div>
              </div>
            </div>
            <div className="lp-rv-card lp-c-purple">
              <span className="lp-mchip">약점 분석</span>
              {' '}
              <b>틀리는 유형이 딱 보여요</b>
              <p>오답을 모아 두기만 했는데, 순위로 보니까 뭘 먼저 해야 할지 바로 알겠어요.</p>
              <div className="lp-rv-who">
                <span className="lp-av">고2</span>
                <div>
                  <b>고2 학생</b>
                  <em>3개월째 사용</em>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="lp-final">
          <div>
            <h2>지금 바로 나비와 시작해 보세요</h2>
            <p>가입은 1분이면 충분해요 · 일반 문제풀이는 무료예요</p>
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
