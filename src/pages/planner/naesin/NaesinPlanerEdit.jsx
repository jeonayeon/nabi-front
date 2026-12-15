import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';

/**
 * 내신 플랜 수정하기 (14번)
 * URL: /naesinPlaner/modify
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

const EDIT_TABS = ['todo', 'subject', 'structure'];

/* ---------- 더미 데이터 ---------- */
const MODTAB_LIST = [
  { on: true, modtab: "할 일 · 학습 제안" },
  { on: false, modtab: "과목별 학습" },
  { on: false, modtab: "플랜 구조 (시간 · 비율 · 기간)" },
];
const CHIP_LIST = [
  { background: "#d98fa8", chip: "국어" },
  { background: "#a99bd6", chip: "영어" },
  { background: "#8aa3d9", chip: "수학" },
];
const DAY_LIST = [
  {
    today: false,
    dnum: "16",
    dname: "월요일",
    hasDstat: true,
    hasToday: false,
    tasks: [
      {
        done: true,
        borderLeftColor: "#d98fa8",
        taskTitle: "문학 표현상 특징 인강",
        color: "#b5577a",
        text: "국어",
        text2: "· 60분",
        hasTag: false,
        hasRev: false,
        selected: "0",
        text3: "월",
        text4: "→화",
        text5: "→수",
        text6: "→목",
        text7: "→금",
        text8: "→토",
        text9: "→일",
      },
      {
        done: true,
        borderLeftColor: "#d98fa8",
        taskTitle: "문학 표현상 특징 개념·점검 (1/3)",
        color: "#b5577a",
        text: "국어",
        text2: "· 40분",
        hasTag: true,
        hasRev: false,
        selected: "0",
        text3: "월",
        text4: "→화",
        text5: "→수",
        text6: "→목",
        text7: "→금",
        text8: "→토",
        text9: "→일",
      },
    ],
    hasAddday: false,
    text: "2/2 끝",
    title: "1시간 40분",
  },
  {
    today: false,
    dnum: "17",
    dname: "화요일",
    hasDstat: true,
    hasToday: false,
    tasks: [
      {
        done: true,
        borderLeftColor: "#8aa3d9",
        taskTitle: "이차방정식 개념·점검",
        color: "#4f71b8",
        text: "수학",
        text2: "· 50분",
        hasTag: true,
        hasRev: false,
        selected: "1",
        text3: "→월",
        text4: "화",
        text5: "→수",
        text6: "→목",
        text7: "→금",
        text8: "→토",
        text9: "→일",
      },
    ],
    hasAddday: false,
    text: "1/1 끝",
    title: "50분",
  },
  {
    today: true,
    dnum: "18",
    dname: "수요일",
    hasDstat: false,
    hasToday: true,
    tasks: [
      {
        done: false,
        borderLeftColor: "#d98fa8",
        taskTitle: "문학 표현상 특징 개념·점검 (2/3)",
        color: "#b5577a",
        text: "국어",
        text2: "· 40분",
        hasTag: true,
        hasRev: false,
        selected: "2",
        text3: "→월",
        text4: "→화",
        text5: "수",
        text6: "→목",
        text7: "→금",
        text8: "→토",
        text9: "→일",
      },
      {
        done: false,
        borderLeftColor: "#8aa3d9",
        taskTitle: "이차함수 그래프 개념·점검",
        color: "#4f71b8",
        text: "수학",
        text2: "· 40분",
        hasTag: true,
        hasRev: false,
        selected: "2",
        text3: "→월",
        text4: "→화",
        text5: "수",
        text6: "→목",
        text7: "→금",
        text8: "→토",
        text9: "→일",
      },
      {
        done: false,
        borderLeftColor: "#a99bd6",
        taskTitle: "영단어 50개 암기",
        color: "#7a68b8",
        text: "영어",
        text2: "· 20분",
        hasTag: false,
        hasRev: false,
        selected: "2",
        text3: "→월",
        text4: "→화",
        text5: "수",
        text6: "→목",
        text7: "→금",
        text8: "→토",
        text9: "→일",
      },
    ],
    hasAddday: true,
    text: "0/3 끝",
    title: "남은 1시간 40분",
  },
  {
    today: false,
    dnum: "19",
    dname: "목요일",
    hasDstat: false,
    hasToday: false,
    tasks: [
      {
        done: false,
        borderLeftColor: "#a99bd6",
        taskTitle: "교과서 본문 2회",
        color: "#7a68b8",
        text: "영어",
        text2: "· 40분",
        hasTag: false,
        hasRev: false,
        selected: "3",
        text3: "→월",
        text4: "→화",
        text5: "→수",
        text6: "목",
        text7: "→금",
        text8: "→토",
        text9: "→일",
      },
      {
        done: false,
        borderLeftColor: "#d98fa8",
        taskTitle: "문학 표현상 특징 개념·점검 (3/3)",
        color: "#b5577a",
        text: "국어",
        text2: "· 40분",
        hasTag: true,
        hasRev: false,
        selected: "3",
        text3: "→월",
        text4: "→화",
        text5: "→수",
        text6: "목",
        text7: "→금",
        text8: "→토",
        text9: "→일",
      },
    ],
    hasAddday: true,
    text: "0/2 끝",
    title: "1시간 20분",
  },
  {
    today: false,
    dnum: "20",
    dname: "금요일",
    hasDstat: false,
    hasToday: false,
    tasks: [
      {
        done: false,
        borderLeftColor: "#8aa3d9",
        taskTitle: "쎈 수학1 p.126~155",
        color: "#4f71b8",
        text: "수학",
        text2: "· 50분",
        hasTag: false,
        hasRev: false,
        selected: "4",
        text3: "→월",
        text4: "→화",
        text5: "→수",
        text6: "→목",
        text7: "금",
        text8: "→토",
        text9: "→일",
      },
    ],
    hasAddday: true,
    text: "0/1 끝",
    title: "50분",
  },
  {
    today: false,
    dnum: "21",
    dname: "토요일",
    hasDstat: false,
    hasToday: false,
    tasks: [
      {
        done: false,
        borderLeftColor: "#d98fa8",
        taskTitle: "문학 갈래 비교 복습",
        color: "#b5577a",
        text: "국어",
        text2: "· 30분",
        hasTag: false,
        hasRev: true,
        selected: "5",
        text3: "→월",
        text4: "→화",
        text5: "→수",
        text6: "→목",
        text7: "→금",
        text8: "토",
        text9: "→일",
      },
      {
        done: false,
        borderLeftColor: "#a99bd6",
        taskTitle: "교과서 본문 3회·문법 정리",
        color: "#7a68b8",
        text: "영어",
        text2: "· 50분",
        hasTag: false,
        hasRev: false,
        selected: "5",
        text3: "→월",
        text4: "→화",
        text5: "→수",
        text6: "→목",
        text7: "→금",
        text8: "토",
        text9: "→일",
      },
      {
        done: false,
        borderLeftColor: "#8aa3d9",
        taskTitle: "쎈 수학1 p.156~190",
        color: "#4f71b8",
        text: "수학",
        text2: "· 60분",
        hasTag: false,
        hasRev: false,
        selected: "5",
        text3: "→월",
        text4: "→화",
        text5: "→수",
        text6: "→목",
        text7: "→금",
        text8: "토",
        text9: "→일",
      },
    ],
    hasAddday: true,
    text: "0/3 끝",
    title: "2시간 20분",
  },
  {
    today: false,
    dnum: "22",
    dname: "일요일",
    hasDstat: false,
    hasToday: false,
    tasks: [
      {
        done: false,
        borderLeftColor: "#a99bd6",
        taskTitle: "영단어 50개 암기",
        color: "#7a68b8",
        text: "영어",
        text2: "· 20분",
        hasTag: false,
        hasRev: false,
        selected: "6",
        text3: "→월",
        text4: "→화",
        text5: "→수",
        text6: "→목",
        text7: "→금",
        text8: "→토",
        text9: "일",
      },
      {
        done: false,
        borderLeftColor: "#d98fa8",
        taskTitle: "교과서 문학 p.111~130",
        color: "#b5577a",
        text: "국어",
        text2: "· 50분",
        hasTag: false,
        hasRev: false,
        selected: "6",
        text3: "→월",
        text4: "→화",
        text5: "→수",
        text6: "→목",
        text7: "→금",
        text8: "→토",
        text9: "일",
      },
    ],
    hasAddday: true,
    text: "0/2 끝",
    title: "1시간 10분",
  },
];
const CHIP_LIST_2 = [
  { on: true, chip: "전체" },
  { on: false, chip: "AI 제안" },
  { on: false, chip: "복습 제안" },
  { on: false, chip: "족보 연계" },
];
const CHIP_LIST_3 = [
  { on: true, chip: "전체" },
  { on: false, chip: "국어" },
  { on: false, chip: "영어" },
  { on: false, chip: "수학" },
];
const INPLAN_LIST = [
  { color: "#b5577a", text: "국어", smallLink: "· 문학 표현상 특징 개념·점검 (1/3) ›", desc: "AI 제안 · 11/16 (월) · 40분" },
  { color: "#4f71b8", text: "수학", smallLink: "· 이차방정식 개념·점검 ›", desc: "AI 제안 · 11/17 (화) · 50분" },
  { color: "#b5577a", text: "국어", smallLink: "· 문학 표현상 특징 개념·점검 (2/3) ›", desc: "AI 제안 · 11/18 (수) · 40분" },
  { color: "#4f71b8", text: "수학", smallLink: "· 이차함수 그래프 개념·점검 ›", desc: "AI 제안 · 11/18 (수) · 40분" },
  { color: "#b5577a", text: "국어", smallLink: "· 문학 표현상 특징 개념·점검 (3/3) ›", desc: "AI 제안 · 11/19 (목) · 40분" },
  { color: "#b5577a", text: "국어", smallLink: "· 문학 갈래 비교 복습 ›", desc: "복습 제안 · 11/21 (토) · 30분" },
];
const MODTAB_LIST_SUBJECT = [
  { on: false, modtab: "할 일 · 학습 제안" },
  { on: true, modtab: "과목별 학습" },
  { on: false, modtab: "플랜 구조 (시간 · 비율 · 기간)" },
];
const SUBTAB_LIST = [
  { on: true, background: "#d98fa8", subtab: "국어" },
  { on: false, background: "#a99bd6", subtab: "영어" },
  { on: false, background: "#8aa3d9", subtab: "수학" },
];
const TR_LIST = [
  { badge: "11.16~11.19", title: "교과서 문학 p.73~85", text: "교과서 문학 p.73~85", sgcell: "약점 제안 · 문학 표현상 특징 개념+점검 (11/16~11/19)" },
  { badge: "11.19~11.21", title: "문학 갈래 비교 복습", text: "문학 갈래 복습", sgcell: "약점 제안 · 문학 갈래 비교 개념+점검 (11/19~11/21)" },
  { badge: "11.23~11.27", title: "교과서 문학 p.111~130", text: "교과서 문학 p.111~130", sgcell: "AI 제안 · 소설 갈등 구조 개념+점검" },
  { badge: "11.28~12.03", title: "기말고사 직전 총정리", text: "전범위 복습", sgcell: "복습 제안 · 시험 전 마지막 점검 (12/2)" },
];
const MODTAB_LIST_STRUCTURE = [
  { on: false, modtab: "할 일 · 학습 제안" },
  { on: false, modtab: "과목별 학습" },
  { on: true, modtab: "플랜 구조 (시간 · 비율 · 기간)" },
];
const HOURS_LIST = [
  { title: "월", title2: "3시간" },
  { title: "화", title2: "2시간" },
  { title: "수", title2: "3시간" },
  { title: "목", title2: "2시간" },
  { title: "금", title2: "3시간" },
  { title: "토", title2: "6시간" },
  { title: "일", title2: "6시간" },
];
const TR_LIST_STRUCTURE = [
  { background: "#d98fa8", title: "국어", width: "35%", text: "35%", text2: "35%", text3: "8.8시간" },
  { background: "#a99bd6", title: "영어", width: "20%", text: "20%", text2: "20%", text3: "5시간" },
  { background: "#8aa3d9", title: "수학", width: "45%", text: "45%", text2: "45%", text3: "11.3시간" },
];
const CHIP_LIST_STRUCTURE = [
  { chip: "월" },
  { chip: "화" },
  { chip: "수" },
  { chip: "목" },
  { chip: "금" },
  { chip: "토" },
  { chip: "일" },
];
const EXROW_LIST = [
  { background: "#d98fa8", title: "국어", value: "12/3 (목)" },
  { background: "#a99bd6", title: "영어", value: "12/4 (금)" },
  { background: "#8aa3d9", title: "수학", value: "12/3 (목)" },
];
const CHIP_LIST_M = [
  { on: true, background: "#d98fa8", chip: "국어" },
  { on: false, background: "#a99bd6", chip: "영어" },
  { on: false, background: "#8aa3d9", chip: "수학" },
];
const CHIP_LIST_2_M = [
  { on: true, chip: "교재" },
  { on: false, chip: "문제풀이" },
  { on: false, chip: "인강" },
  { on: false, chip: "프린트" },
  { on: false, chip: "복습" },
];
const CHIP_LIST_3_M = [
  { on: false, chip: "20분" },
  { on: true, chip: "30분" },
  { on: false, chip: "1시간" },
  { on: false, chip: "1시간 30분" },
];
const CHIP_LIST_M2 = [
  { chip: "20분" },
  { chip: "30분" },
  { chip: "1시간" },
  { chip: "1시간 30분" },
];
const CHIP_LIST_M3 = [
  { on: false, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: true, chip: "기타" },
];

/* 팝업: ✕ 11월 16일 (월) 할 일 내신 플랜 · 2개 · 계획 1시간 40 */
function DayModal({ onClose }) {
  const navigate = useNavigate();
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>11월 16일 (월) 할 일</h3>
          <p className="cm-sub">내신 플랜 · 2개 · 계획 1시간 40분 · 체크 2 / 2</p>
          <div className="dt-day cm-link" onClick={() => navigate('/naesinPlaner/study/detail/1')}>
            <span className="pl-check cm-on">✓</span>
            {' '}
            <span style={{ flex: 1, textDecoration: "line-through", color: "var(--muted)" }}>
              <span style={{ color: "#b5577a", fontWeight: 650 }}>국어</span>
              {' '}· 문학 표현상 특징 인강
            </span>
            <span className="cm-muted" style={{ fontSize: "12px" }}>60분 ›</span>
          </div>
          <div className="dt-day cm-link" onClick={() => navigate('/naesinPlaner/study/detail/1')}>
            <span className="pl-check cm-on">✓</span>
            {' '}
            <span className="pl-tag" style={{ margin: "0" }}>AI 제안</span>
            {' '}
            <span style={{ flex: 1, textDecoration: "line-through", color: "var(--muted)" }}>
              <span style={{ color: "#b5577a", fontWeight: 650 }}>국어</span>
              {' '}· 문학 표현상 특징 개념·점검 (1/3)
            </span>
            <span className="cm-muted" style={{ fontSize: "12px" }}>40분 ›</span>
          </div>
          <div style={{ textAlign: "right", marginTop: "14px" }}>
            <button className="cm-btn cm-primary" onClick={onClose}>확인</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 이 할 일을 플랜에서 뺄까요? 국어 · 문학 표현상 특징 인강 · 1 */
function DayModal2({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>이 할 일을 플랜에서 뺄까요?</h3>
          <p className="cm-sub">
            <span style={{ color: "#b5577a", fontWeight: 650 }}>국어</span>
            {' '}· 문학 표현상 특징 인강 · 11/16 (월)
          </p>
          <div className="pl-note" style={{ lineHeight: 1.8, color: "var(--ink)", margin: "0" }}>
            · 오늘의 할 일과 주간 보기에서 사라져요
            <br />
            · 이미 체크한 기록과 푼 문제는 풀이 내역에 그대로 남아요
            <br />
            · AI 제안 항목은 학습 제안에서 다시 넣을 수 있어요
            <br />
            · 직접 넣은 항목은 다시 만들어야 해요
          </div>
          <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "10px" }}>플랜 전체나 다른 할 일에는 영향이 없어요.</div>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary">플랜에서 제거</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 할 일 추가 내신 플랜에 직접 할 일을 넣어요 · 체크하면 진행률에  */
function AddModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>할 일 추가</h3>
          <p className="cm-sub">내신 플랜에 직접 할 일을 넣어요 · 체크하면 진행률에 들어가요</p>
          <div className="pl-lbl">과목</div>
          <div className="pl-chips">
            {CHIP_LIST_M.map((it, i) => (
              <span key={i} className={`pl-chip${it.on ? ' cm-on' : ''}`}>
                <span className="cm-dot" style={{ background: it.background }}></span>
                {it.chip}
              </span>
            ))}
          </div>
          <div className="pl-lbl">종류</div>
          <div className="pl-chips">
            {CHIP_LIST_2_M.map((it, i) => (
              <span key={i} className={`pl-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</span>
            ))}
          </div>
          <div className="pl-lbl">할 일</div>
          <input className="cm-input" placeholder="예) 쎈 수학1 p.141~155 · 인강 3강" defaultValue="" />
          <div className="pl-lbl">날짜</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input className="cm-input" max="2026-12-04" min="2026-11-18" style={{ width: "190px" }} type="date" defaultValue="2026-11-18" />
            <span className="cm-muted">11/18 (수)</span>
          </div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "4px" }}>오늘부터 플랜 마지막 날(12/4)까지 달력에서 고를 수 있어요</div>
          <div className="pl-lbl">예상 시간</div>
          <div className="pl-time">
            <div className="pl-step" style={{ width: "170px" }}>
              <button>−</button>
              <b>30분</b>
              <button>+</button>
            </div>
            {CHIP_LIST_3_M.map((it, i) => (
              <span key={i} className={`pl-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</span>
            ))}
          </div>
          <div className="pl-lbl">메모 (선택)</div>
          <input className="cm-input" placeholder="예) 강의 듣고 핵심 개념 한 줄 요약하기" defaultValue="" />
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "12px" }}>직접 넣은 할 일은 AI 수정 제안이 바꾸지 않아요.</div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px", paddingTop: "14px", borderTop: "1px solid var(--line)" }}>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary">추가</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 학습 제안을 플랜에 넣어요 넣을 요일과 시간을 골라 주세요 AI 제안 */
function PopupModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>학습 제안을 플랜에 넣어요</h3>
          <p className="cm-sub">넣을 요일과 시간을 골라 주세요</p>
          <div className="pl-note" style={{ marginBottom: "4px" }}>
            <span className="pl-tag">AI 제안</span>
            {' '}
            <span style={{ color: "#b5577a", fontWeight: 650 }}>국어</span>
            {' '}· 소설 갈등 구조 개념 + 점검
          </div>
          <div className="pl-lbl">날짜</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input className="cm-input" max="2026-12-04" min="2026-11-18" style={{ width: "190px" }} type="date" defaultValue="2026-11-18" />
            <span className="cm-muted">11/18 (수)</span>
          </div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "4px" }}>오늘부터 플랜 마지막 날(12/4)까지 달력에서 고를 수 있어요</div>
          <div className="pl-lbl">예상 시간</div>
          <div className="pl-time">
            <div className="pl-step" style={{ width: "170px" }}>
              <button>−</button>
              <b>50분</b>
              <button>+</button>
            </div>
            {CHIP_LIST_M2.map((it, i) => (
              <span key={i} className="pl-chip">{it.chip}</span>
            ))}
          </div>
          <div className="pl-lbl">메모 (선택)</div>
          <input className="cm-input" placeholder="예) 강의 듣고 핵심 개념 한 줄 요약하기" defaultValue="" />
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "12px" }}>제안으로 넣은 항목은 [수정하기] → 학습 제안에서 언제든 뺄 수 있어요.</div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px", paddingTop: "14px", borderTop: "1px solid var(--line)" }}>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary">플랜에 넣기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ AI 오류 신고 국어 · 소설 갈등 구조 개념 + 점검 어떤 점이 틀 */
function ReportModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">국어 · 소설 갈등 구조 개념 + 점검</p>
          <div className="pl-lbl" style={{ marginTop: "4px" }}>
            어떤 점이 틀렸나요?{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>하나만 골라 주세요</span>
          </div>
          <div className="pl-chips">
            {CHIP_LIST_M3.map((it, i) => (
              <span key={i} className={`pl-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</span>
            ))}
          </div>
          <div className="pl-lbl">
            자세히 알려 주세요{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>선택</span>
          </div>
          <textarea className="cm-input" placeholder="무엇이 어떻게 틀렸는지 적어 주면 더 빨리 고칠 수 있어요" rows="3" />
          <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "10px" }}>신고한 AI 결과와 그때 입력한 내용이 함께 전송돼요 · 확인되면 알림으로 알려 드려요</div>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary">신고하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 화면 상태: subject */
function NaesinPlanerEditSubject({ onTab }) {
  return (
    <>
      <div className="cm-theme-naesin">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">내신플랜</span>
            </div>
            <div className="ph-row">
              <h1 style={{ marginTop: "8px" }}>
                <span className="cm-icon">
                  <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                    <rect height="16" rx="2" width="18" x="3" y="5" />
                    <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                  </svg>
                </span>
                2학기 기말고사까지
              </h1>
            </div>
            <p>내신 플랜 수정 · D-15 · 11월 9일(월) ~ 12월 4일(금) · 고친 내용은 바로 적용되지 않고, [저장하기]를 누르면 바뀌는 내용을 먼저 보여 드려요</p>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button className="cm-btn cm-btn-outline">취소</button>
            <button className="cm-btn cm-primary">저장하기</button>
          </div>
        </div>
        <div className="pl-modtabs">
          {MODTAB_LIST_SUBJECT.map((it, i) => (
            <div key={i} onClick={() => onTab(EDIT_TABS[i])} className={`pl-modtab${it.on ? ' cm-on' : ''}`}>{it.modtab}</div>
          ))}
        </div>
        <div className="pl-subtabs">
          {SUBTAB_LIST.map((it, i) => (
            <div key={i} className={`pl-subtab${it.on ? ' cm-on' : ''}`}>
              <span className="cm-dot" style={{ background: it.background }}></span>
              {it.subtab}
            </div>
          ))}
        </div>
        <div className="cm-card">
          <div>
            <span className="cm-dot" style={{ background: "#d98fa8" }}></span>
            <b style={{ fontSize: "17px" }}>국어 학습</b>
            {' '}
            <span className="cm-muted">11.16 ~ 12.04 · 2학기 기말고사 (12/3)</span>
          </div>
          <div style={{ margin: "10px 0", display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>반영한 데이터</span>
            <span className="cm-badge cm-badge-dark">약점 분석 반영 · 문학 표현상 특징 1위</span>
            <span className="cm-badge cm-badge-dark">성적 반영 · 1학기 기말 2.6등급</span>
          </div>
          <div className="pl-ai pl-okrow">
            <span>AI 설명 · 약점 1위(문학 표현상 특징)를 앞 구간에 먼저 넣고, 시험이 가까워지면 교과서 범위 복습으로 짰어요.</span>
            <span className="ai-rep" data-ai-key="plan-naesin-국어-modify">⚑ AI 오류 신고</span>
          </div>
        </div>
        <div className="cm-card">
          <div className="cm-flex-between">
            <div className="cm-section-title" style={{ margin: "0" }}>시험 범위 · 교재별</div>
            <span className="cm-muted">교재 2개</span>
          </div>
          <table className="pl-table" style={{ marginTop: "8px" }}>
            <tbody>
              <tr>
                <th>교재 · 자료</th>
                <th>범위</th>
                <th>목차</th>
              </tr>
              <tr>
                <td>
                  <b>교과서 문학 전범위</b>
                  {' '}
                  <span className="cm-muted" style={{ fontSize: "12px" }}>교과서·개념서</span>
                </td>
                <td>p.73~130</td>
                <td>
                  <span className="cm-muted">없음</span>
                </td>
              </tr>
              <tr>
                <td>
                  <b>문학 표현상 특징 특강</b>
                  {' '}
                  <span className="cm-muted" style={{ fontSize: "12px" }}>인강</span>
                </td>
                <td>1~12강</td>
                <td>
                  <span className="cm-muted">없음</span>
                </td>
              </tr>
              <tr>
                <td>
                  <span className="cm-badge">바라는 점</span>
                </td>
                <td colSpan="2">문학 갈래 비교 복습 주 1회 · 학교 문학 숙제</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="cm-card">
          <div className="cm-flex-between" style={{ marginBottom: "6px" }}>
            <div className="cm-section-title" style={{ margin: "0" }}>구간별 흐름</div>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>고치고 싶은 부분은 아래 "말로 고치기"에 적어 주세요</span>
          </div>
          <table className="pl-table">
            <tbody>
              <tr>
                <th style={{ width: "150px" }}>기간</th>
                <th>이번 구간 목표</th>
                <th>내가 하는 학습</th>
                <th style={{ width: "28%" }}>AI 학습 제안</th>
              </tr>
              {TR_LIST.map((it, i) => (
                <tr key={i}>
                  <td>
                    <span className="cm-badge">{it.badge}</span>
                  </td>
                  <td>
                    <b>{it.title}</b>
                  </td>
                  <td>
                    <span style={{ whiteSpace: "pre-line" }}>{it.text}</span>
                  </td>
                  <td className="pl-sgcell">{it.sgcell}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="cm-card">
          <b>말로 고치기</b>
          {' '}
          <span className="cm-muted" style={{ fontSize: "12.5px", marginLeft: "6px" }}>교재·범위, 내가 하는 학습, 구간의 기간·목표 모두 말로 적어 주세요</span>
          <div className="pl-quick" style={{ marginTop: "8px" }}>
            <input className="cm-input" placeholder="예) 비문학 부교재 p.20~80 추가 / 시험 2주 전부터는 문제풀이 비중을 늘려줘" defaultValue="" />
            <button className="cm-btn cm-sm cm-btn-outline">반영하기</button>
          </div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "6px" }}>플랜 전체 기간·시험일·과목 간 시간은 여기서 바꿀 수 없어요([플랜 구조] 탭에서 바꿔요)</div>
        </div>
        <div className="cm-flex-between" style={{ marginTop: "16px" }}>
          <span className="cm-muted" style={{ fontSize: "12.5px" }}>고친 내용은 위 [저장하기]를 누르면 다른 탭에서 고친 것과 함께 확인하고 적용해요.</span>
        </div>
      </div>
    </>
  );
}

/* 화면 상태: structure */
function NaesinPlanerEditStructure({ onTab }) {
  return (
    <>
      <div className="cm-theme-naesin">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">내신플랜</span>
            </div>
            <div className="ph-row">
              <h1 style={{ marginTop: "8px" }}>
                <span className="cm-icon">
                  <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                    <rect height="16" rx="2" width="18" x="3" y="5" />
                    <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                  </svg>
                </span>
                2학기 기말고사까지
              </h1>
            </div>
            <p>내신 플랜 수정 · D-15 · 11월 9일(월) ~ 12월 4일(금) · 고친 내용은 바로 적용되지 않고, [저장하기]를 누르면 바뀌는 내용을 먼저 보여 드려요</p>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button className="cm-btn cm-btn-outline">취소</button>
            <button className="cm-btn cm-primary">저장하기</button>
          </div>
        </div>
        <div className="pl-modtabs">
          {MODTAB_LIST_STRUCTURE.map((it, i) => (
            <div key={i} onClick={() => onTab(EDIT_TABS[i])} className={`pl-modtab${it.on ? ' cm-on' : ''}`}>{it.modtab}</div>
          ))}
        </div>
        <div className="pl-note">칸을 직접 고쳐요. 더 부탁할 게 있으면 맨 아래에 적어도 돼요. 고친 값은 [저장하기]를 누르면 바뀌는 내용을 먼저 보여 드려요.</div>
        <div className="cm-card">
          <div className="cm-flex-between">
            <div className="cm-section-title" style={{ margin: "0" }}>요일별 공부 가능 시간</div>
            <b>주 합계 25시간</b>
          </div>
          <div className="cm-muted" style={{ marginBottom: "10px" }}>학교·학원이 있는 날은 적게, 쉬는 날은 많이 넣어요.</div>
          <div className="pl-hours">
            {HOURS_LIST.map((it, i) => (
              <div key={i}>
                <b>{it.title}</b>
                <div className="pl-step">
                  <button>−</button>
                  <b>{it.title2}</b>
                  <button>+</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="cm-card">
          <div className="cm-flex-between">
            <div className="cm-section-title" style={{ margin: "0" }}>과목 간 시간 배분</div>
            <span className="cm-small-link">제안대로 되돌리기</span>
          </div>
          <div className="cm-muted" style={{ marginBottom: "10px" }}>AI가 약점을 보고 먼저 제안해요. 내가 정한 값으로 바꿀 수 있어요.</div>
          <div style={{ background: "var(--info-bg)", borderRadius: "10px", padding: "12px 14px", fontSize: "12.5px", color: "var(--muted)", marginBottom: "14px" }}>
            <span className="pl-okrow" style={{ display: "flex" }}>
              <span>AI 제안 · 약점 1위(문학 표현상 특징)를 앞 구간에 먼저 넣고, 시험이 가까워지면 교과서 범위 복습으로 짰어요.</span>
              <span className="ai-rep" data-ai-key="pct-naesin-edit">⚑ AI 오류 신고</span>
            </span>
          </div>
          <table>
            <tbody>
              <tr>
                <th>과목</th>
                <th>이번 플랜 전체 비율</th>
                <th>AI 제안</th>
                <th>내가 정한 값</th>
                <th>주당 시간</th>
              </tr>
              {TR_LIST_STRUCTURE.map((it, i) => (
                <tr key={i}>
                  <td>
                    <span className="cm-dot" style={{ background: it.background }}></span>
                    <b>{it.title}</b>
                  </td>
                  <td>
                    <div className="cm-bar-bg" style={{ width: "200px" }}>
                      <div className="cm-bar-fill" style={{ width: it.width }}></div>
                    </div>
                  </td>
                  <td>{it.text}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <button className="cm-btn cm-sm cm-btn-outline">－</button>
                      <span style={{ width: "38px", textAlign: "center", display: "inline-block" }}>{it.text2}</span>
                      <button className="cm-btn cm-sm cm-btn-outline">＋</button>
                    </div>
                  </td>
                  <td>{it.text3}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="cm-flex-between" style={{ marginTop: "10px" }}>
            <b>내가 정한 값 합계 100% · 주 25시간</b>
          </div>
        </div>
        <div className="cm-card pl-offcard">
          <div className="cm-flex-between">
            <div className="cm-section-title" style={{ margin: "0" }}>
              공부 안 하는 날{' '}
              <span className="cm-muted" style={{ fontWeight: 500, fontSize: "12.5px" }}>(선택)</span>
            </div>
          </div>
          <div className="cm-muted" style={{ margin: "4px 0 12px" }}>여행·소풍처럼 공부하지 않는 날을 빼면, 그날에는 할 일을 넣지 않고 같은 주의 다른 날로 나눠 넣어요.</div>
          <div className="pl-lbl">매주 쉬는 요일</div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {CHIP_LIST_STRUCTURE.map((it, i) => (
              <span key={i} className="pl-chip">{it.chip}</span>
            ))}
          </div>
          <div className="pl-lbl" style={{ marginTop: "14px" }}>날짜로 빼기</div>
          <div className="pl-offrow">
            <input className="cm-input" max="2026-12-04" min="2026-11-18" type="date" defaultValue="" />
            {' '}
            <span className="cm-muted">~</span>
            {' '}
            <input className="cm-input" max="2026-12-04" min="2026-11-18" type="date" defaultValue="" />
            <button className="cm-btn cm-sm cm-primary">+ 빼기</button>
          </div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "6px" }}>하루만 빼려면 끝나는 날을 비워 두거나 같은 날로 둬요 · 한 번에 14일까지</div>
        </div>
        <div className="cm-card">
          <div className="cm-section-title">플랜 기간 · 시험 일정</div>
          <div className="pl-lbl" style={{ marginTop: "4px" }}>과목별 시험 일정</div>
          {EXROW_LIST.map((it, i) => (
            <div key={i} className="pl-exrow">
              <span className="cm-dot" style={{ background: it.background }}></span>
              <b>{it.title}</b>
              <input className="cm-input" defaultValue="2학기 기말고사" />
              <input className="cm-input" style={{ width: "130px" }} defaultValue={it.value} />
              <label>
                <input type="checkbox" />
                {' '}아직 안 나왔어요
              </label>
            </div>
          ))}
          <div className="cm-muted" style={{ fontSize: "12px", margin: "6px 0 16px" }}>마이페이지 시험 일정에도 저장돼요. 시험이 정해지면 여기서 넣을 수 있어요.</div>
          <div className="pl-lbl">플랜 기간</div>
          <div className="pl-period">
            <span className="cm-muted">시작</span>
            <b>11월 9일(월)</b>
            <span className="cm-muted" style={{ marginLeft: "14px" }}>종료</span>
            {' '}
            <input className="cm-input" min="2026-11-19" style={{ width: "170px" }} type="date" defaultValue="2026-12-04" />
            {' '}
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>지금 종료일 12월 4일(금)</span>
          </div>
          <div className="cm-muted" style={{ marginTop: "8px", fontSize: "12.5px" }}>
            늘리거나 줄일 수 있어요. 늘거나 줄어든 기간을 어떻게 할지는 [저장하기]를 누른 뒤 골라요. 지난 날짜로는 줄일 수 없어요.
          </div>
        </div>
        <div className="cm-card">
          <div className="cm-section-title">AI에게 더 부탁할 게 있나요? (선택)</div>
          <div className="cm-muted" style={{ marginBottom: "10px" }}>위에서 고친 내용에 덧붙여 반영해요. 비워 두면 고친 값만 계산해요.</div>
          <textarea className="cm-input" placeholder="예) 수학 비중을 조금 더 늘리고 싶어요" rows="2" />
        </div>
      </div>
    </>
  );
}

export default function NaesinPlanerEdit() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [tab, setTab] = useState('todo'); // 'todo'(할 일·학습 제안) | 'subject'(과목별 학습) | 'structure'(플랜 구조)
  const onTab = setTab;
  if (tab === 'subject') return <NaesinPlanerEditSubject onTab={onTab} />;
  if (tab === 'structure') return <NaesinPlanerEditStructure onTab={onTab} />;
  return (
    <>
      <div className="cm-theme-naesin">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">내신플랜</span>
            </div>
            <div className="ph-row">
              <h1 style={{ marginTop: "8px" }}>
                <span className="cm-icon">
                  <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                    <rect height="16" rx="2" width="18" x="3" y="5" />
                    <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                  </svg>
                </span>
                2학기 기말고사까지
              </h1>
            </div>
            <p>내신 플랜 수정 · D-15 · 11월 9일(월) ~ 12월 4일(금) · 고친 내용은 바로 적용되지 않고, [저장하기]를 누르면 바뀌는 내용을 먼저 보여 드려요</p>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button className="cm-btn cm-btn-outline">취소</button>
            <button className="cm-btn cm-primary">저장하기</button>
          </div>
        </div>
        <div className="pl-modtabs">
          {MODTAB_LIST.map((it, i) => (
            <div key={i} onClick={() => onTab(EDIT_TABS[i])} className={`pl-modtab${it.on ? ' cm-on' : ''}`}>{it.modtab}</div>
          ))}
        </div>
        <div>
          <div className="pl-weekhead">
            <button aria-label="이전 주" className="pl-arrow">‹</button>
            <h2 className="pl-weektitle">11월 16일 ~ 22일</h2>
            <button aria-label="다음 주" className="pl-arrow">›</button>
          </div>
          <div className="pl-filterrow">
            <div aria-label="과목 고르기" className="pl-chips" role="group">
              <span className="pl-chip cm-on">전체</span>
              {CHIP_LIST.map((it, i) => (
                <span key={i} className="pl-chip">
                  <span className="cm-dot" style={{ background: it.background }}></span>
                  {it.chip}
                </span>
              ))}
            </div>
            <div className="pl-ring">
              <svg aria-label="이번 주 할 일 21% 끝" height="40" role="img" viewBox="0 0 46 46" width="40">
                <circle cx="23" cy="23" fill="none" r="18" stroke="var(--ch-track)" strokeWidth="7" />
                <circle cx="23" cy="23" fill="none" r="18" stroke="var(--ch-main)" strokeDasharray="24.2 113.1" strokeLinecap="round" strokeWidth="7" transform="rotate(-90 23 23)" />
              </svg>
              <div>
                <div className="cm-lb">이번 주 할 일</div>
                <div className="cm-ct">
                  <b>3</b>
                  {' '}/ 14개
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="pl-edithint">할 일의 [빼기]로 빼고, 요일을 골라 옮겨요 · 요일 아래 [+ 할 일 추가]로 넣어요</div>
        <div className="pl-modrow">
          <div className="pl-modmain">
            <div className="pl-week cm-editing">
              {DAY_LIST.map((it, i) => (
                <div key={i} className={`pl-day${it.today ? ' cm-today' : ''}`}>
                  <div className="pl-dayhead" onClick={() => setModal('DayModal')}>
                    <b className="pl-dnum">{it.dnum}</b>
                    <span className="pl-dname">{it.dname}</span>
                    {it.hasDstat && (
                      <span className="pl-dstat">다 했어요</span>
                    )}
                    {it.hasToday && (
                      <span className="pl-dstat pl-today">오늘</span>
                    )}
                  </div>
                  <div className="pl-daybody">
                    {it.tasks.map((x, xi) => (
                      <div key={xi} className={`pl-task${x.done ? ' cm-done' : ''}`} style={{ borderLeftColor: x.borderLeftColor }}>
                        <div className="pl-task-top">
                          <div style={{ minWidth: "0", flex: 1 }}>
                            <div className="pl-task-title">{x.taskTitle}</div>
                            <div className="pl-task-meta">
                              <span style={{ color: x.color, fontWeight: 650 }}>{x.text}</span>
                              <span>{x.text2}</span>
                              {x.hasTag && (
                                <span className="pl-tag">AI 제안</span>
                              )}
                              {x.hasRev && (
                                <span className="pl-tag cm-rev">복습 제안</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="pl-ctl">
                          <select defaultValue={x.selected}>
                            <option value="0">{x.text3}</option>
                            <option value="1">{x.text4}</option>
                            <option value="2">{x.text5}</option>
                            <option value="3">{x.text6}</option>
                            <option value="4">{x.text7}</option>
                            <option value="5">{x.text8}</option>
                            <option value="6">{x.text9}</option>
                          </select>
                          <button onClick={() => setModal('DayModal2')}>빼기</button>
                        </div>
                      </div>
                    ))}
                    {it.hasAddday && (
                      <button className="pl-addday" onClick={() => setModal('AddModal')}>+ 할 일 추가</button>
                    )}
                  </div>
                  <div className="pl-dayfoot">
                    <span>{it.text}</span>
                    <b>{it.title}</b>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="pl-modside">
            <div className="cm-card pl-suggest">
              <div className="cm-flex-between">
                <b style={{ fontSize: "16px" }}>학습 제안</b>
                <span className="cm-muted" style={{ fontSize: "12px" }}>제안 4 · 넣은 항목 6</span>
              </div>
              <div className="cm-muted" style={{ margin: "6px 0 12px", fontSize: "12.5px" }}>11/16 주에 넣을 수 있어요 · 새 제안은 월요일 점검 때 생겨요.</div>
              <div className="pl-fl">
                <span>종류</span>
                {CHIP_LIST_2.map((it, i) => (
                  <span key={i} className={`pl-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</span>
                ))}
              </div>
              <div className="pl-fl">
                <span>과목</span>
                {CHIP_LIST_3.map((it, i) => (
                  <span key={i} className={`pl-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</span>
                ))}
              </div>
              <div className="pl-sub">넣을 수 있는 제안 4</div>
              <div className="pl-sg" style={{ borderLeftColor: "#d98fa8" }}>
                <span className="pl-tag">AI 제안</span>
                <div className="pl-sg-title">
                  <span style={{ color: "#b5577a", fontWeight: 650 }}>국어</span>
                  {' '}· 소설 갈등 구조 개념 + 점검
                </div>
                <div className="cm-muted" style={{ fontSize: "12px", margin: "4px 0 8px" }}>이번 시험 범위에 새로 들어온 단원이에요. 개념 정리 후 기출 2회분으로 점검해요. · 약 50분</div>
                <div className="cm-flex-between">
                  <button className="cm-btn cm-sm cm-btn-outline" onClick={() => setModal('PopupModal')}>+ 플랜에 넣기</button>
                  <span className="ai-rep" data-ai-key="sug-naesin-소설갈등구조개념점검" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
                </div>
              </div>
              <div className="pl-sg" style={{ borderLeftColor: "#8aa3d9" }}>
                <span className="pl-tag cm-rev">복습 제안</span>
                <div className="pl-sg-title">
                  <span style={{ color: "#4f71b8", fontWeight: 650 }}>수학</span>
                  {' '}· 1단원 오답 복습
                </div>
                <div className="cm-muted" style={{ fontSize: "12px", margin: "4px 0 8px" }}>최근 틀린 문제들을 모아 같은 유형 3문제를 더 풀어봐요. · 약 30분</div>
                <div className="cm-flex-between">
                  <button className="cm-btn cm-sm cm-btn-outline" onClick={() => setModal('PopupModal')}>+ 플랜에 넣기</button>
                  <span className="ai-rep" data-ai-key="sug-naesin-1단원오답복습" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
                </div>
              </div>
              <div className="pl-sg" style={{ borderLeftColor: "#a99bd6" }}>
                <span className="pl-tag">AI 제안</span>
                <div className="pl-sg-title">
                  <span style={{ color: "#7a68b8", fontWeight: 650 }}>영어</span>
                  {' '}· 빈칸 추론 유형 집중
                </div>
                <div className="cm-muted" style={{ fontSize: "12px", margin: "4px 0 8px" }}>빈칸 추론 정답률이 낮아요. 지문 구조 분석 강의 10분 + 유형 문제 5개를 추천해요. · 약 40분</div>
                <div className="cm-flex-between">
                  <button className="cm-btn cm-sm cm-btn-outline" onClick={() => setModal('PopupModal')}>+ 플랜에 넣기</button>
                  <span className="ai-rep" data-ai-key="sug-naesin-빈칸추론유형집중" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
                </div>
              </div>
              <div className="pl-sg" style={{ borderLeftColor: "#8aa3d9" }}>
                <span className="pl-tag cm-jk">족보 연계</span>
                <div className="pl-sg-title">
                  <span style={{ color: "#4f71b8", fontWeight: 650 }}>수학</span>
                  {' '}· 4단원 변형 연습
                </div>
                <div className="cm-muted" style={{ fontSize: "12px", margin: "4px 0 8px" }}>
                  최근 3개년 족보에서 이 단원 비중이 커요 (56%). 족보를 바탕으로 만든 연습 문제 3개를 풀어 봐요. · 약 30분
                </div>
                <div className="cm-flex-between">
                  <button className="cm-btn cm-sm cm-btn-outline" onClick={() => setModal('PopupModal')}>+ 플랜에 넣기</button>
                  <span className="ai-rep" data-ai-key="sug-naesin-4단원변형연습" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
                </div>
              </div>
              <div className="pl-sub" style={{ marginTop: "14px", borderTop: "1px solid var(--line)", paddingTop: "12px" }}>플랜에 넣은 항목 6</div>
              {INPLAN_LIST.map((it, i) => (
                <div key={i} className="pl-inplan">
                  <div>
                    <div className="cm-small-link" style={{ color: "var(--ink)", textDecoration: "none" }} onClick={() => navigate('/naesinPlaner/study/detail/1')}>
                      <span style={{ color: it.color, fontWeight: 650 }}>{it.text}</span>
                      {' '}{it.smallLink}
                    </div>
                    <div className="cm-muted" style={{ fontSize: "11.5px" }}>{it.desc}</div>
                  </div>
                  <span className="cm-small-link" onClick={() => setModal('DayModal2')}>빼기</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {modal === 'DayModal' && <DayModal onClose={() => setModal(null)} />}
      {modal === 'DayModal2' && <DayModal2 onClose={() => setModal(null)} />}
      {modal === 'AddModal' && <AddModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
      {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
    </>
  );
}
