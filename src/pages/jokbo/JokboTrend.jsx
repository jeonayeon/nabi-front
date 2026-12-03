import { useState } from 'react';

/**
 * 오답·출제 경향
 * URL: /jokbo?tab=trend
 * 정의서: 아연_족보 탭
 * 출제 경향 / 오답 경향 전환은 같은 API에 mode(EXAM / WRONG)만 바꿔 보내요.
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const INPUT_LIST = [
  { width: "90px", options: [{ text: "고1" }, { text: "고2" }] },
  { width: "100px", options: [{ text: "수학" }, { text: "국어" }, { text: "영어" }] },
  { width: "160px", options: [{ text: "2학기 기말고사" }, { text: "2학기 중간고사" }, { text: "전체 시험" }] },
];
const CNT_H_LIST = [
  { cntH: "2023 기말" },
  { cntH: "2024 중간" },
  { cntH: "2024 기말" },
  { cntH: "2025 중간" },
  { cntH: "2025 기말" },
];
const CNT_V_LIST = [
  { va: "0.6666666666666666", cntV: "4" },
  { va: "0.5", cntV: "3" },
  { va: "0.8333333333333334", cntV: "5" },
  { va: "0.6666666666666666", cntV: "4" },
  { va: "1", cntV: "6" },
];
const CNT_V_LIST_2 = [
  { va: "0.5", cntV: "3" },
  { va: "0.3333333333333333", cntV: "2" },
  { va: "0.6666666666666666", cntV: "4" },
  { va: "0.5", cntV: "3" },
  { va: "0.5", cntV: "3" },
];
const CNT_V_LIST_3 = [
  { va: "0.3333333333333333", cntV: "2" },
  { va: "0.5", cntV: "3" },
  { va: "0.3333333333333333", cntV: "2" },
  { va: "0.3333333333333333", cntV: "2" },
  { va: "0.5", cntV: "3" },
];
const CNT_V_LIST_4 = [
  { va: "0.5", cntV: "3" },
  { va: "0.3333333333333333", cntV: "2" },
  { va: "0.3333333333333333", cntV: "2" },
  { va: "0.5", cntV: "3" },
  { va: "0.3333333333333333", cntV: "2" },
];
const CNT_V_LIST_5 = [
  { va: "0.3333333333333333", cntV: "2" },
  { va: "0.3333333333333333", cntV: "2" },
  { va: "0.16666666666666666", cntV: "1" },
  { va: "0.5", cntV: "3" },
  { va: "0.3333333333333333", cntV: "2" },
];
const CNT_V_LIST_6 = [
  { va: "0.16666666666666666", cntV: "1" },
  { va: "0.3333333333333333", cntV: "2" },
  { va: "0.16666666666666666", cntV: "1" },
  { va: "0.16666666666666666", cntV: "1" },
  { va: "0.3333333333333333", cntV: "2" },
];
const CIRCLE_LIST = [
  { stroke: "#5B7BD5", strokeDasharray: "68.0126362800011 326.7256359733385", strokeDashoffset: "0", text: "판별식 조건 21%" },
  { stroke: "#E3895E", strokeDasharray: "68.0126362800011 326.7256359733385", strokeDashoffset: "-70.0126362800011", text: "최대 · 최소 21%" },
  {
    stroke: "#3FA585",
    strokeDasharray: "56.34386356666759 326.7256359733385",
    strokeDashoffset: "-140.0252725600022",
    text: "근과 계수의 관계 18%",
  },
  { stroke: "#D6A548", strokeDasharray: "44.675090853334076 326.7256359733385", strokeDashoffset: "-198.3691361266698", text: "항등식 14%" },
  {
    stroke: "#CF86A4",
    strokeDasharray: "44.675090853334076 326.7256359733385",
    strokeDashoffset: "-245.04422698000386",
    text: "복소수 거듭제곱 14%",
  },
  { stroke: "#8E93AB", strokeDasharray: "33.00631814000055 326.7256359733385", strokeDashoffset: "-291.7193178333379", text: "나머지정리 활용 11%" },
];
const LEGEND_LIST = [
  { background: "rgb(91, 123, 213)", text: "판별식 조건", num: "21%" },
  { background: "rgb(227, 137, 94)", text: "최대 · 최소", num: "21%" },
  { background: "rgb(63, 165, 133)", text: "근과 계수의 관계", num: "18%" },
  { background: "rgb(214, 165, 72)", text: "항등식", num: "14%" },
  { background: "rgb(207, 134, 164)", text: "복소수 거듭제곱", num: "14%" },
  { background: "rgb(142, 147, 171)", text: "나머지정리 활용", num: "11%" },
];
const CIRCLE_LIST_2 = [
  { stroke: "#5B7BD5", strokeDasharray: "134.1356816555577 326.7256359733385", strokeDashoffset: "0", text: "이차방정식 활용 (넓이 · 길이) 42%" },
  {
    stroke: "#E3895E",
    strokeDasharray: "106.90854532444617 326.7256359733385",
    strokeDashoffset: "-136.1356816555577",
    text: "이차함수 최댓값 · 최솟값 33%",
  },
  {
    stroke: "#3FA585",
    strokeDasharray: "79.68140899333463 326.7256359733385",
    strokeDashoffset: "-245.04422698000388",
    text: "나머지정리로 미지수 구하기 25%",
  },
];
const LEGEND_LIST_2 = [
  { background: "rgb(91, 123, 213)", text: "이차방정식 활용 (넓이 · 길이)", num: "42%" },
  { background: "rgb(227, 137, 94)", text: "이차함수 최댓값 · 최솟값", num: "33%" },
  { background: "rgb(63, 165, 133)", text: "나머지정리로 미지수 구하기", num: "25%" },
];

/* ---------- 오답 경향 더미 데이터 ---------- */
const WRONG_SUMMARY = {
  enough: true, // 답 있는 시험지가 충분한지 · false면 "시험지 올리기" 안내가 보여요
  paperCnt: 42,
  studentCnt: 128,
  topWrongType: "판별식 조건",
  topWrongRate: 61,
  nextExam: "2학기 기말",
  nextExamDate: "11월 20일",
};
const WEAK_TYPE_LIST = [
  { name: "판별식 조건 (서로 다른 두 실근)", rate: 61, why: "\"서로 다른\"인데 D ≥ 0으로 풂" },
  { name: "이차함수 최대 · 최소", rate: 54, why: "범위 끝값을 안 따짐" },
  { name: "복소수 거듭제곱 성질", rate: 48, why: "i⁴ 주기를 잘못 셈" },
  { name: "다항식 나머지정리", rate: 43, why: "나누는 식의 근을 잘못 넣음" },
];
const WRONG_QUESTION_LIST = [
  { q: "2025 2학기 기말 13번", unit: "판별식 · 객관식", rate: 68, pick: "③", pickRate: 41, why: "중근일 때도 포함해서 고름" },
  { q: "2025 2학기 기말 서술 2", unit: "이차방정식 활용", rate: 59, pick: "감점", pickRate: 37, why: "길이가 양수라는 조건을 안 씀" },
  { q: "2024 2학기 기말 17번", unit: "이차함수", rate: 55, pick: "⑤", pickRate: 29, why: "꼭짓점을 범위 밖에서 골라 최댓값으로 씀" },
];
const MISTAKE_LIST = [
  { title: "\"서로 다른\"을 놓침", type: "판별식", ex: "D ≥ 0 으로 풀어 중근까지 포함", fix: "\"서로 다른 두 실근\"이면 D > 0 · 문제에 밑줄부터" },
  { title: "범위 끝값을 안 봄", type: "이차함수 최대 · 최소", ex: "꼭짓점만 보고 최댓값을 정함", fix: "꼭짓점이 범위 안인지 → 양 끝값과 비교" },
  { title: "조건을 답에 안 씀", type: "서술형", ex: "길이 x > 0 조건 빠뜨려 감점", fix: "문제 조건을 첫 줄에 적고 마지막에 확인" },
];

/* 오답 경향 화면 */
function WrongTrend({ onUpload }) {
  const w = WRONG_SUMMARY;
  if (!w.enough) {
    return (
      <div className="cm-empty-box">
        <b style={{ color: "var(--cm-ink)" }}>아직 이 과목 시험지가 {w.paperCnt}장이라 경향을 보기 어려워요</b>
        <p className="cm-small" style={{ marginTop: "4px" }}>우리 학교 시험지를 올리면 50P를 드려요 · 모이면 바로 분석해 드릴게요</p>
        <div style={{ marginTop: "14px" }}>
          <button className="cm-btn cm-primary cm-sm" type="button" onClick={onUpload}>시험지 올리기</button>
        </div>
      </div>
    );
  }
  return (
    <>
      <div className="cm-stats">
        <div className="cm-stat">
          <span className="cm-k">모은 시험지</span>
          <span className="cm-v">{w.paperCnt}장</span>
          <span className="cm-s">최근 3년</span>
        </div>
        <div className="cm-stat">
          <span className="cm-k">참여 학생</span>
          <span className="cm-v">{w.studentCnt}명</span>
          <span className="cm-s">익명</span>
        </div>
        <div className="cm-stat cm-pop">
          <span className="cm-k">가장 많이 틀린 유형</span>
          <span className="cm-v">{w.topWrongType}</span>
          <span className="cm-s">오답률 {w.topWrongRate}%</span>
        </div>
        <div className="cm-stat">
          <span className="cm-k">다음 시험</span>
          <span className="cm-v">{w.nextExam}</span>
          <span className="cm-s">{w.nextExamDate}</span>
        </div>
      </div>
      <div className="cm-cols jb-cols">
        <section className="cm-card cm-strong">
          <div className="cm-card-head">
            <h2>취약 유형 순위</h2>
            <span className="cm-tiny cm-muted">오답률 높은 순</span>
          </div>
          <div className="jb-bars">
            {WEAK_TYPE_LIST.map((it, i) => (
              <div key={it.name} className="jb-weak">
                <div className="cm-between" style={{ flexWrap: "nowrap" }}>
                  <span>
                    <span className="cm-hand cm-red" style={{ fontSize: "18px", marginRight: "6px" }}>{i + 1}</span>
                    <b>{it.name}</b>
                  </span>
                  <span className="cm-num cm-bold">{it.rate}%</span>
                </div>
                <span className="cm-track">
                  <i className="cm-red" style={{ width: `${it.rate}%` }}></i>
                </span>
                <span className="cm-tiny cm-muted">왜 틀리나 · {it.why}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="cm-card cm-strong">
          <div className="cm-card-head">
            <h2>오답률 높은 문제</h2>
            <span className="cm-tiny cm-muted">많이 고른 오답</span>
          </div>
          <div className="cm-list jb-bars">
            {WRONG_QUESTION_LIST.map((it) => (
              <div key={it.q} className="jb-wq">
                <div className="cm-between" style={{ flexWrap: "nowrap" }}>
                  <span>
                    <b>{it.q}</b>{' '}
                    <span className="cm-tag">{it.unit}</span>
                  </span>
                  <span className="cm-small" style={{ whiteSpace: "nowrap" }}>
                    오답 <b className="cm-red">{it.rate}%</b>
                  </span>
                </div>
                <div className="jb-wq-pick">
                  <span className="cm-badge cm-b-bad">{it.pick} {it.pickRate}%</span>
                  <span className="cm-small">{it.why}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="cm-card cm-strong">
        <div className="cm-card-head">
          <h2>자주 하는 실수</h2>
          <span className="cm-tiny cm-muted">틀린 답안을 묶어 정리했어요</span>
        </div>
        <div className="cm-grid3">
          {MISTAKE_LIST.map((it) => (
            <div key={it.title} className="jb-mistake">
              <span className="cm-tag">{it.type}</span>
              <b>{it.title}</b>
              <p className="cm-small cm-muted">예) {it.ex}</p>
              <p className="jb-fix">
                <b>이렇게 고쳐요</b> {it.fix}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default function JokboTrend({ onUpload }) {
  const [mode, setMode] = useState('EXAM'); // EXAM 출제 경향 / WRONG 오답 경향
  return (
    <>
      <div className="cm-stack">
        <div className="cm-seg" role="tablist">
          <button aria-selected={mode === 'EXAM'} className={mode === 'EXAM' ? 'cm-on' : ''} role="tab" type="button" onClick={() => setMode('EXAM')}>출제 경향</button>
          <button aria-selected={mode === 'WRONG'} className={mode === 'WRONG' ? 'cm-on' : ''} role="tab" type="button" onClick={() => setMode('WRONG')}>오답 경향</button>
        </div>
        <div className="cm-card cm-strong cm-tight cm-row">
          <span className="cm-row" style={{ gap: "6px", marginRight: "4px" }}>
            <b>○○고등학교</b>
            <span className="cm-badge cm-b-mute">내 학교</span>
          </span>
          {INPUT_LIST.map((it, i) => (
            <select key={i} className="cm-input cm-sm" style={{ width: it.width }}>
              {it.options.map((x, xi) => (
                <option key={xi}>{x.text}</option>
              ))}
            </select>
          ))}
        </div>
        <div className="cm-between">
          <span>
            <b style={{ fontSize: "18px" }}>○○고등학교</b>
            {' '}
            <span className="cm-small cm-muted">· 고1 · 2학기 기말고사</span>
          </span>
          <span className="cm-tiny cm-muted">최근 3년 · 시험 6회 기준</span>
        </div>
        {mode === 'WRONG' ? (
          <WrongTrend onUpload={onUpload} />
        ) : (
        <>
        <div className="cm-stats">
          <div className="cm-stat">
            <span className="cm-k">분석한 시험</span>
            <span className="cm-v">6회</span>
            <span className="cm-s">시험지 58장</span>
          </div>
          <div className="cm-stat">
            <span className="cm-k">객관식 : 서술형</span>
            <span className="cm-v">80 : 20</span>
            <span className="cm-s">서술형은 매번 2~3문항</span>
          </div>
          <div className="cm-stat cm-pop">
            <span className="cm-k">가장 많이 나온 단원</span>
            <span className="cm-v">이차방정식</span>
            <span className="cm-s">전체 문항의 24%</span>
          </div>
          <div className="cm-stat">
            <span className="cm-k">난이도 높은 문항 위치</span>
            <span className="cm-v">13 · 17번</span>
            <span className="cm-s">후반부에 몰려 있어요</span>
          </div>
        </div>
        <section className="cm-card cm-strong">
          <div className="cm-card-head" style={{ marginBottom: "4px" }}>
            <h2>단원별 출제 · 수학</h2>
            <span className="cm-tiny cm-muted">2023 기말 → 2025 기말 흐름</span>
          </div>
          <div className="jb-unit">
            <div className="jb-unit-row jb-top">
              <b className="jb-unit-name">이차방정식</b>
              <div className="jb-unit-bar">
                <span>
                  <i style={{ width: "100%" }}></i>
                </span>
                <b className="cm-num">24%</b>
              </div>
              <svg aria-label="2023 기말 4문항 · 2024 중간 3문항 · 2024 기말 5문항 · 2025 중간 4문항 · 2025 기말 6문항" className="jb-spark" height="30" role="img" viewBox="0 0 150 30" width="150">
                <title>2023 기말 4문항 · 2024 중간 3문항 · 2024 기말 5문항 · 2025 중간 4문항 · 2025 기말 6문항</title>
                <polyline fill="none" points="8,13 41.5,16 75,10 108.5,13 142,7" stroke="var(--cm-pt)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                <circle cx="8" cy="13" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="41.5" cy="16" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="75" cy="10" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="108.5" cy="13" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="142" cy="7" fill="var(--cm-pt)" r="3.5" stroke="#fff" strokeWidth="1.2" />
              </svg>
              <span className="jb-trend jb-up">늘어나는 중</span>
            </div>
            <div className="jb-unit-row">
              <b className="jb-unit-name">이차함수</b>
              <div className="jb-unit-bar">
                <span>
                  <i style={{ width: "83.3333%" }}></i>
                </span>
                <b className="cm-num">20%</b>
              </div>
              <svg aria-label="2023 기말 3문항 · 2024 중간 2문항 · 2024 기말 4문항 · 2025 중간 3문항 · 2025 기말 3문항" className="jb-spark" height="30" role="img" viewBox="0 0 150 30" width="150">
                <title>2023 기말 3문항 · 2024 중간 2문항 · 2024 기말 4문항 · 2025 중간 3문항 · 2025 기말 3문항</title>
                <polyline fill="none" points="8,11.5 41.5,16 75,7 108.5,11.5 142,11.5" stroke="var(--cm-pt)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                <circle cx="8" cy="11.5" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="41.5" cy="16" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="75" cy="7" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="108.5" cy="11.5" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="142" cy="11.5" fill="var(--cm-pt)" r="3.5" stroke="#fff" strokeWidth="1.2" />
              </svg>
              <span className="jb-trend jb-flat">비슷해요</span>
            </div>
            <div className="jb-unit-row">
              <b className="jb-unit-name">복소수</b>
              <div className="jb-unit-bar">
                <span>
                  <i style={{ width: "62.5%" }}></i>
                </span>
                <b className="cm-num">15%</b>
              </div>
              <svg aria-label="2023 기말 2문항 · 2024 중간 3문항 · 2024 기말 2문항 · 2025 중간 2문항 · 2025 기말 3문항" className="jb-spark" height="30" role="img" viewBox="0 0 150 30" width="150">
                <title>2023 기말 2문항 · 2024 중간 3문항 · 2024 기말 2문항 · 2025 중간 2문항 · 2025 기말 3문항</title>
                <polyline fill="none" points="8,13 41.5,7 75,13 108.5,13 142,7" stroke="var(--cm-pt)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                <circle cx="8" cy="13" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="41.5" cy="7" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="75" cy="13" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="108.5" cy="13" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="142" cy="7" fill="var(--cm-pt)" r="3.5" stroke="#fff" strokeWidth="1.2" />
              </svg>
              <span className="jb-trend jb-up">늘어나는 중</span>
            </div>
            <div className="jb-unit-row">
              <b className="jb-unit-name">다항식의 연산</b>
              <div className="jb-unit-bar">
                <span>
                  <i style={{ width: "58.3333%" }}></i>
                </span>
                <b className="cm-num">14%</b>
              </div>
              <svg aria-label="2023 기말 3문항 · 2024 중간 2문항 · 2024 기말 2문항 · 2025 중간 3문항 · 2025 기말 2문항" className="jb-spark" height="30" role="img" viewBox="0 0 150 30" width="150">
                <title>2023 기말 3문항 · 2024 중간 2문항 · 2024 기말 2문항 · 2025 중간 3문항 · 2025 기말 2문항</title>
                <polyline fill="none" points="8,7 41.5,13 75,13 108.5,7 142,13" stroke="var(--cm-pt)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                <circle cx="8" cy="7" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="41.5" cy="13" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="75" cy="13" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="108.5" cy="7" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="142" cy="13" fill="var(--cm-pt)" r="3.5" stroke="#fff" strokeWidth="1.2" />
              </svg>
              <span className="jb-trend jb-down">줄어드는 중</span>
            </div>
            <div className="jb-unit-row">
              <b className="jb-unit-name">나머지정리</b>
              <div className="jb-unit-bar">
                <span>
                  <i style={{ width: "50%" }}></i>
                </span>
                <b className="cm-num">12%</b>
              </div>
              <svg aria-label="2023 기말 2문항 · 2024 중간 2문항 · 2024 기말 1문항 · 2025 중간 3문항 · 2025 기말 2문항" className="jb-spark" height="30" role="img" viewBox="0 0 150 30" width="150">
                <title>2023 기말 2문항 · 2024 중간 2문항 · 2024 기말 1문항 · 2025 중간 3문항 · 2025 기말 2문항</title>
                <polyline fill="none" points="8,13 41.5,13 75,19 108.5,7 142,13" stroke="var(--cm-pt)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                <circle cx="8" cy="13" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="41.5" cy="13" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="75" cy="19" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="108.5" cy="7" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="142" cy="13" fill="var(--cm-pt)" r="3.5" stroke="#fff" strokeWidth="1.2" />
              </svg>
              <span className="jb-trend jb-flat">비슷해요</span>
            </div>
            <div className="jb-unit-row">
              <b className="jb-unit-name">여러 가지 방정식</b>
              <div className="jb-unit-bar">
                <span>
                  <i style={{ width: "37.5%" }}></i>
                </span>
                <b className="cm-num">9%</b>
              </div>
              <svg aria-label="2023 기말 1문항 · 2024 중간 2문항 · 2024 기말 1문항 · 2025 중간 1문항 · 2025 기말 2문항" className="jb-spark" height="30" role="img" viewBox="0 0 150 30" width="150">
                <title>2023 기말 1문항 · 2024 중간 2문항 · 2024 기말 1문항 · 2025 중간 1문항 · 2025 기말 2문항</title>
                <polyline fill="none" points="8,16 41.5,7 75,16 108.5,16 142,7" stroke="var(--cm-pt)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                <circle cx="8" cy="16" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="41.5" cy="7" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="75" cy="16" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="108.5" cy="16" fill="var(--cm-pt)" r="2.5" stroke="#fff" strokeWidth="1.2" />
                <circle cx="142" cy="7" fill="var(--cm-pt)" r="3.5" stroke="#fff" strokeWidth="1.2" />
              </svg>
              <span className="jb-trend jb-up">늘어나는 중</span>
            </div>
          </div>
        </section>
        <section className="cm-card cm-strong">
          <div className="cm-card-head" style={{ marginBottom: "10px" }}>
            <h2>시험별 문항 수</h2>
            <span className="cm-tiny cm-muted">그 시험에 그 단원이 몇 문제 나왔는지</span>
          </div>
          <div className="jb-cnt-wrap">
            <div className="jb-cnt" style={{ gridTemplateColumns: "130px repeat(5, minmax(64px, 1fr))" }}>
              <span></span>
              {CNT_H_LIST.map((it, i) => (
                <span key={i} className="jb-cnt-h">{it.cntH}</span>
              ))}
              <b className="jb-cnt-u">이차방정식</b>
              {CNT_V_LIST.map((it, i) => (
                <span key={i} className="jb-cnt-v" style={{ "--a": it.va }}>
                  {it.cntV}
                  <small>문제</small>
                </span>
              ))}
              <b className="jb-cnt-u">이차함수</b>
              {CNT_V_LIST_2.map((it, i) => (
                <span key={i} className="jb-cnt-v" style={{ "--a": it.va }}>
                  {it.cntV}
                  <small>문제</small>
                </span>
              ))}
              <b className="jb-cnt-u">복소수</b>
              {CNT_V_LIST_3.map((it, i) => (
                <span key={i} className="jb-cnt-v" style={{ "--a": it.va }}>
                  {it.cntV}
                  <small>문제</small>
                </span>
              ))}
              <b className="jb-cnt-u">다항식의 연산</b>
              {CNT_V_LIST_4.map((it, i) => (
                <span key={i} className="jb-cnt-v" style={{ "--a": it.va }}>
                  {it.cntV}
                  <small>문제</small>
                </span>
              ))}
              <b className="jb-cnt-u">나머지정리</b>
              {CNT_V_LIST_5.map((it, i) => (
                <span key={i} className="jb-cnt-v" style={{ "--a": it.va }}>
                  {it.cntV}
                  <small>문제</small>
                </span>
              ))}
              <b className="jb-cnt-u">여러 가지 방정식</b>
              {CNT_V_LIST_6.map((it, i) => (
                <span key={i} className="jb-cnt-v" style={{ "--a": it.va }}>
                  {it.cntV}
                  <small>문제</small>
                </span>
              ))}
            </div>
          </div>
        </section>
        <div className="cm-grid2">
          <section className="cm-card cm-strong">
            <div className="cm-card-head" style={{ marginBottom: "6px" }}>
              <h2>자주 나오는 유형</h2>
              <span className="cm-tiny cm-muted">최근 6번 시험 · 유형별 비율</span>
            </div>
            <div className="jb-donut">
              <svg aria-label="비율 도넛 그래프" height="140" role="img" viewBox="0 0 140 140" width="140">
                {CIRCLE_LIST.map((it, i) => (
                  <circle key={i} cx="70" cy="70" fill="none" r="52" stroke={it.stroke} strokeDasharray={it.strokeDasharray} strokeDashoffset={it.strokeDashoffset} strokeWidth="22" transform="rotate(-90 70 70)">
                    <title>{it.text}</title>
                  </circle>
                ))}
              </svg>
              <ul className="jb-legend">
                {LEGEND_LIST.map((it, i) => (
                  <li key={i}>
                    <i style={{ background: it.background }}></i>
                    <span className="cm-grow">{it.text}</span>
                    <b className="cm-num">{it.num}</b>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <section className="cm-card cm-strong">
            <div className="cm-card-head" style={{ marginBottom: "6px" }}>
              <h2>서술형 단골 주제</h2>
              <span className="cm-tiny cm-muted">서술형 · 주제별 비율</span>
            </div>
            <div className="jb-donut">
              <svg aria-label="비율 도넛 그래프" height="140" role="img" viewBox="0 0 140 140" width="140">
                {CIRCLE_LIST_2.map((it, i) => (
                  <circle key={i} cx="70" cy="70" fill="none" r="52" stroke={it.stroke} strokeDasharray={it.strokeDasharray} strokeDashoffset={it.strokeDashoffset} strokeWidth="22" transform="rotate(-90 70 70)">
                    <title>{it.text}</title>
                  </circle>
                ))}
              </svg>
              <ul className="jb-legend">
                {LEGEND_LIST_2.map((it, i) => (
                  <li key={i}>
                    <i style={{ background: it.background }}></i>
                    <span className="cm-grow">{it.text}</span>
                    <b className="cm-num">{it.num}</b>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
        </>
        )}
      </div>
    </>
  );
}