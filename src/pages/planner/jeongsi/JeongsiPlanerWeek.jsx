import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';

/**
 * 정시 주간 플랜 (2번)
 * URL: /jeongsiPlaner/week
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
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
        next: false,
        borderLeftColor: "#d98fa8",
        on: true,
        text: "✓",
        hasNext: false,
        taskTitle: "수특 문학 p.60~85",
        color: "#b5577a",
        text2: "국어",
        text3: "· 45분",
        hasWeak: false,
        hasRev: false,
      },
      {
        done: true,
        next: false,
        borderLeftColor: "#a99bd6",
        on: true,
        text: "✓",
        hasNext: false,
        taskTitle: "영단어 50개 암기",
        color: "#7a68b8",
        text2: "영어",
        text3: "· 20분",
        hasWeak: false,
        hasRev: false,
      },
      {
        done: true,
        next: false,
        borderLeftColor: "#d98fa8",
        on: true,
        text: "✓",
        hasNext: false,
        taskTitle: "비문학 추론 개념 + 점검 (1/3)",
        color: "#b5577a",
        text2: "국어",
        text3: "· 40분",
        hasWeak: true,
        hasRev: false,
      },
    ],
    hasAddday: false,
    text: "3/3 끝",
    title: "1시간 45분",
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
        next: false,
        borderLeftColor: "#8aa3d9",
        on: true,
        text: "✓",
        hasNext: false,
        taskTitle: "수학Ⅰ 로그함수 기출 3회분",
        color: "#4f71b8",
        text2: "수학",
        text3: "· 50분",
        hasWeak: false,
        hasRev: false,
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
        next: true,
        borderLeftColor: "#d98fa8",
        on: false,
        text: "",
        hasNext: true,
        taskTitle: "비문학 추론 개념 + 점검 (2/3)",
        color: "#b5577a",
        text2: "국어",
        text3: "· 40분",
        hasWeak: true,
        hasRev: false,
      },
      {
        done: false,
        next: false,
        borderLeftColor: "#8aa3d9",
        on: false,
        text: "",
        hasNext: false,
        taskTitle: "수학Ⅰ 삼각함수 기출",
        color: "#4f71b8",
        text2: "수학",
        text3: "· 35분",
        hasWeak: false,
        hasRev: false,
      },
      {
        done: false,
        next: false,
        borderLeftColor: "#a99bd6",
        on: false,
        text: "",
        hasNext: false,
        taskTitle: "어법 오답 2문제 유사 문제",
        color: "#7a68b8",
        text2: "영어",
        text3: "· 20분",
        hasWeak: false,
        hasRev: true,
      },
    ],
    hasAddday: true,
    text: "0/3 끝",
    title: "남은 1시간 35분",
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
        next: false,
        borderLeftColor: "#a99bd6",
        on: false,
        text: "",
        hasNext: false,
        taskTitle: "모의고사 기출 1회",
        color: "#7a68b8",
        text2: "영어",
        text3: "· 40분",
        hasWeak: false,
        hasRev: false,
      },
      {
        done: false,
        next: false,
        borderLeftColor: "#d98fa8",
        on: false,
        text: "",
        hasNext: false,
        taskTitle: "비문학 추론 개념 + 점검 (3/3)",
        color: "#b5577a",
        text2: "국어",
        text3: "· 40분",
        hasWeak: true,
        hasRev: false,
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
        next: false,
        borderLeftColor: "#8aa3d9",
        on: false,
        text: "",
        hasNext: false,
        taskTitle: "오답 4문제 유사 문제",
        color: "#4f71b8",
        text2: "수학",
        text3: "· 40분",
        hasWeak: false,
        hasRev: true,
      },
    ],
    hasAddday: true,
    text: "0/1 끝",
    title: "40분",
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
        next: false,
        borderLeftColor: "#a99bd6",
        on: false,
        text: "",
        hasNext: false,
        taskTitle: "모의고사 기출 주 2회",
        color: "#7a68b8",
        text2: "영어",
        text3: "· 60분",
        hasWeak: false,
        hasRev: false,
      },
      {
        done: false,
        next: false,
        borderLeftColor: "#d98fa8",
        on: false,
        text: "",
        hasNext: false,
        taskTitle: "수특 문학 p.111~160",
        color: "#b5577a",
        text2: "국어",
        text3: "· 60분",
        hasWeak: false,
        hasRev: false,
      },
      {
        done: false,
        next: false,
        borderLeftColor: "#8aa3d9",
        on: false,
        text: "",
        hasNext: false,
        taskTitle: "수특 수학Ⅰ 3강",
        color: "#4f71b8",
        text2: "수학",
        text3: "· 70분",
        hasWeak: false,
        hasRev: false,
      },
    ],
    hasAddday: true,
    text: "0/3 끝",
    title: "3시간 10분",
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
        next: false,
        borderLeftColor: "#a99bd6",
        on: false,
        text: "",
        hasNext: false,
        taskTitle: "모의고사 기출 주 2회",
        color: "#7a68b8",
        text2: "영어",
        text3: "· 60분",
        hasWeak: false,
        hasRev: false,
      },
      {
        done: false,
        next: false,
        borderLeftColor: "#d98fa8",
        on: false,
        text: "",
        hasNext: false,
        taskTitle: "메가 비문학 추론 인강",
        color: "#b5577a",
        text2: "국어",
        text3: "· 60분",
        hasWeak: false,
        hasRev: false,
      },
      {
        done: false,
        next: false,
        borderLeftColor: "#8aa3d9",
        on: false,
        text: "",
        hasNext: false,
        taskTitle: "메가스터디 수학Ⅰ 인강",
        color: "#4f71b8",
        text2: "수학",
        text3: "· 90분",
        hasWeak: false,
        hasRev: false,
      },
    ],
    hasAddday: true,
    text: "0/3 끝",
    title: "3시간 30분",
  },
];
const STEPS_LIST = [
  { no: "1", title: "주 · 월 넘겨 보기", desc: "위 박스에서 주를 넘기거나 주간/월간을 바꿔 봐요." },
  { no: "2", title: "할 일 체크", desc: "네모를 누르면 체크, 할 일을 누르면 상세가 열려요." },
  { no: "3", title: "수정 · 끝내기", desc: "지난 플랜을 보거나 플랜을 고치고 끝낼 수 있어요." },
];
const LINK_LIST = [
  { hasWeak: false, color: "#b5577a", text: "국어", text2: "· 수특 문학 p.60~85", desc: "45분 ›" },
  { hasWeak: false, color: "#7a68b8", text: "영어", text2: "· 영단어 50개 암기", desc: "20분 ›" },
  { hasWeak: true, color: "#b5577a", text: "국어", text2: "· 비문학 추론 개념 + 점검 (1/3)", desc: "40분 ›" },
];
const CHIP_LIST_M = [
  { on: true, background: "#d98fa8", chip: "국어" },
  { on: false, background: "#a99bd6", chip: "영어" },
  { on: false, background: "#8aa3d9", chip: "수학" },
];
const CHIP_LIST_2 = [
  { on: true, chip: "교재" },
  { on: false, chip: "문제풀이" },
  { on: false, chip: "인강" },
  { on: false, chip: "프린트" },
  { on: false, chip: "복습" },
];
const CHIP_LIST_3 = [
  { on: false, chip: "20분" },
  { on: true, chip: "30분" },
  { on: false, chip: "1시간" },
  { on: false, chip: "1시간 30분" },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 정시플랜, 이렇게 써요 이 화면에서  */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">정시플랜, 이렇게 써요</h2>
          <p className="gd-sub">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="gd-steps">
            {STEPS_LIST.map((it, i) => (
              <li key={i}>
                <span className="gd-no">{it.no}</span>
                <div>
                  <b>{it.title}</b>
                  <div className="gd-desc">{it.desc}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="gd-note">안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.</p>
          <div className="gd-foot">
            <label className="gd-check">
              <input type="checkbox" />
              {' '}다시 보지 않기
            </label>
            <button className="cm-btn cm-primary" onClick={onClose}>시작하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 지난 정시 플랜 끝난 플랜은 읽기만 할 수 있어요. 끝남 1학기 기말 */
function PastPlansModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>지난 정시 플랜</h3>
          <p className="cm-sub">끝난 플랜은 읽기만 할 수 있어요.</p>
          <div className="cm-ritem pl-pastrow" onClick={onClose}>
            <span>
              <span className="cm-badge">끝남</span>
              {' '}
              <b>1학기 기말고사까지</b>
              <span className="cm-muted">{' '}· 8.19 ~ 10.17</span>
            </span>
            {' '}
            <span style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span className="cm-muted" style={{ fontSize: "12.5px" }}>체크율 81%</span>
              <button className="cm-btn cm-sm cm-btn-outline">보기</button>
            </span>
          </div>
          <div className="cm-ritem pl-pastrow" onClick={onClose}>
            <span>
              <span className="cm-badge">끝남</span>
              {' '}
              <b>1학기 중간고사까지</b>
              <span className="cm-muted">{' '}· 6.1 ~ 7.19</span>
            </span>
            {' '}
            <span style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span className="cm-muted" style={{ fontSize: "12.5px" }}>체크율 74%</span>
              <button className="cm-btn cm-sm cm-btn-outline">보기</button>
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 이 플랜을 끝낼까요? "3월 학평까지" 플랜을 지금 끝내면 지난 플랜 */
function EndPlanModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>이 플랜을 끝낼까요?</h3>
          <p className="cm-sub">"3월 학평까지" 플랜을 지금 끝내면 지난 플랜으로 옮겨져요. 지난 플랜은 읽기만 할 수 있어요.</p>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", margin: "14px 0" }}>
            <div style={{ padding: "4px 0" }}>· 국어·영어·수학 3과목이 함께 끝나요</div>
            <div style={{ padding: "4px 0" }}>· 지금까지 체크한 기록과 남은 할 일은 지난 플랜에 그대로 남아요</div>
            <div style={{ padding: "4px 0" }}>· 끝낸 플랜은 지난 플랜에서 읽기만 할 수 있어요</div>
            <div style={{ padding: "4px 0" }}>· 끝낸 뒤에 새 플랜을 만들 수 있어요</div>
          </div>
          <p className="cm-muted" style={{ marginBottom: "18px" }}>끝낸 플랜은 되돌릴 수 없어요.</p>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>계속 진행</button>
            <button className="cm-btn cm-primary">플랜 끝내기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 11월 16일 (월) 할 일 정시 플랜 · 3개 · 계획 1시간 45 */
function DayModal({ onClose }) {
  const navigate = useNavigate();
  return (
    <Modal>
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>11월 16일 (월) 할 일</h3>
          <p className="cm-sub">정시 플랜 · 3개 · 계획 1시간 45분 · 체크 3 / 3</p>
          {LINK_LIST.map((it, i) => (
            <div key={i} className="dt-day cm-link" onClick={() => navigate('/jeongsiPlaner/study/detail/1')}>
              <span className="pl-check cm-on">✓</span>
              {it.hasWeak && (
                <span className="pl-tag cm-weak" style={{ margin: "0" }}>약점 제안</span>
              )}
              <span style={{ flex: 1, textDecoration: "line-through", color: "var(--muted)" }}>
                <span style={{ color: it.color, fontWeight: 650 }}>{it.text}</span>
                {' '}{it.text2}
              </span>
              <span className="cm-muted" style={{ fontSize: "12px" }}>{it.desc}</span>
            </div>
          ))}
          <div style={{ textAlign: "right", marginTop: "14px" }}>
            <button className="cm-btn cm-primary" onClick={onClose}>확인</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 할 일 추가 정시 플랜에 직접 할 일을 넣어요 · 체크하면 진행률에  */
function AddModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>할 일 추가</h3>
          <p className="cm-sub">정시 플랜에 직접 할 일을 넣어요 · 체크하면 진행률에 들어가요</p>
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
            {CHIP_LIST_2.map((it, i) => (
              <span key={i} className={`pl-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</span>
            ))}
          </div>
          <div className="pl-lbl">할 일</div>
          <input className="cm-input" placeholder="예) 쎈 수학1 p.141~155 · 인강 3강" defaultValue="" />
          <div className="pl-lbl">날짜</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input className="cm-input" max="2027-03-24" min="2026-11-18" style={{ width: "190px" }} type="date" defaultValue="2026-11-18" />
            <span className="cm-muted">11/18 (수)</span>
          </div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "4px" }}>오늘부터 플랜 마지막 날(3/24)까지 달력에서 고를 수 있어요</div>
          <div className="pl-lbl">예상 시간</div>
          <div className="pl-time">
            <div className="pl-step" style={{ width: "170px" }}>
              <button>−</button>
              <b>30분</b>
              <button>+</button>
            </div>
            {CHIP_LIST_3.map((it, i) => (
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

export default function JeongsiPlanerWeek() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-theme-jeongsi">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">정시플랜</span>
            </div>
            <div className="ph-row">
              <h1>
                <span className="cm-icon">
                  <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                    <rect height="16" rx="2" width="18" x="3" y="5" />
                    <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                  </svg>
                </span>
                3월 학평까지
                <span className="pl-dday">D-126</span>
              </h1>
              <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
                <span className="cm-qicon">?</span>
                이용 방법
              </button>
            </div>
          </div>
        </div>
        <div className="pl-checkbanner">
          <span className="cm-ic">📅</span>
          <div style={{ flex: 1 }}>
            <b>11/16(월) 주간 점검을 아직 안 했어요</b>
            <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "2px" }}>지난주(11.09~11.15) 결과로 이번 주 할 일을 맞춰 보세요. 점검하지 않으면 지금 플랜 그대로 이어져요.</div>
          </div>
          <button className="cm-btn cm-primary cm-sm" onClick={() => navigate('/jeongsiPlaner/weekCheck')}>점검하기</button>
          <span className="cm-x" title="닫기">✕</span>
        </div>
        <div className="pl-tbox">
          <div className="pl-weekhead">
            <button aria-label="이전 주" className="pl-arrow">‹</button>
            <h2 className="pl-weektitle">11월 16일 ~ 22일</h2>
            <button aria-label="다음 주" className="pl-arrow">›</button>
            <div className="cm-pill-toggle">
              <div className="cm-opt cm-on" onClick={() => navigate('/jeongsiPlaner/week')}>주간</div>
              <div className="cm-opt" onClick={() => navigate('/jeongsiPlaner/month')}>월간</div>
            </div>
            <div className="pl-acts">
              <button className="pl-pastbtn" title="끝난 정시 플랜을 읽기 전용으로 봐요" onClick={() => setModal('PastPlansModal')}>
                지난 플랜{' '}
                <b>2</b>
              </button>
              <i aria-hidden="true" className="pl-sep"></i>
              <span className="cm-small-link" onClick={() => navigate('/jeongsiPlaner/modify')}>수정하기</span>
              <i aria-hidden="true" className="pl-sep"></i>
              <span className="cm-small-link" title="이 플랜을 끝내고 지난 플랜으로 옮겨요" onClick={() => setModal('EndPlanModal')}>끝내기</span>
            </div>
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
              <svg aria-label="이번 주 할 일 25% 끝" height="40" role="img" viewBox="0 0 46 46" width="40">
                <circle cx="23" cy="23" fill="none" r="18" stroke="var(--ch-track)" strokeWidth="7" />
                <circle cx="23" cy="23" fill="none" r="18" stroke="var(--ch-main)" strokeDasharray="28.3 113.1" strokeLinecap="round" strokeWidth="7" transform="rotate(-90 23 23)" />
              </svg>
              <div>
                <div className="cm-lb">이번 주 할 일</div>
                <div className="cm-ct">
                  <b>4</b>
                  {' '}/ 16개
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="pl-week">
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
                  <div key={xi} className={`pl-task cm-clickable${x.done ? ' cm-done' : ''}${x.next ? ' cm-next' : ''}`} style={{ borderLeftColor: x.borderLeftColor }} onClick={() => navigate('/jeongsiPlaner/study/detail/1')}>
                    <div className="pl-task-top">
                      <span className={`pl-check${x.on ? ' cm-on' : ''}`}>{x.text}</span>
                      <div style={{ minWidth: "0", flex: 1 }}>
                        {x.hasNext && (
                          <div className="pl-next">다음 할 일</div>
                        )}
                        <div className="pl-task-title">{x.taskTitle}</div>
                        <div className="pl-task-meta">
                          <span style={{ color: x.color, fontWeight: 650 }}>{x.text2}</span>
                          <span>{x.text3}</span>
                          {x.hasWeak && (
                            <span className="pl-tag cm-weak">약점 제안</span>
                          )}
                          {x.hasRev && (
                            <span className="pl-tag cm-rev">유사 문제</span>
                          )}
                        </div>
                      </div>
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
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PastPlansModal' && <PastPlansModal onClose={() => setModal(null)} />}
      {modal === 'EndPlanModal' && <EndPlanModal onClose={() => setModal(null)} />}
      {modal === 'DayModal' && <DayModal onClose={() => setModal(null)} />}
      {modal === 'AddModal' && <AddModal onClose={() => setModal(null)} />}
    </>
  );
}
