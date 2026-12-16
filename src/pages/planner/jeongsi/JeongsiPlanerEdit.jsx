import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAtom } from 'jotai';
import Modal from '../../../components/common/Modal';
import { jeongsiEditAtom, tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';
import { guessHasProblem } from '../../../components/planner/taskAction';
import { suggestKindName } from '../../../components/planner/suggestKind';

/**
 * 정시 플랜 수정하기 (14번)
 * URL: /jeongsiPlaner/modify
 * 정의서: 준수_통합 플래너_v16 탭
 * 할 일 · 학습 제안 탭: 수정을 화면에 모아 두고 [저장하기] 때 한 번에 보낸다
 *   GET /jeongsiPlaner/week, GET /jeongsiPlaner/modify/suggestions, POST /jeongsiPlaner/modify/todo
 * 플랜 구조 탭(시간 · 쉬는 날 · 비율): 고친 게 있으면 [저장하기] 때 확인 화면(/jeongsiPlaner/modify/confirm)으로 간다
 *   GET /jeongsiPlaner/modify/structure. 저장은 확인 화면에서 할 일 탭의 수정과 함께 한다
 * 과목별 학습 탭은 아직 화면만 있는 틀이에요. 아래 더미 *_LIST 상수는 API 붙일 때 바꾸면 돼요.
 */

const EDIT_TABS = ['todo', 'subject', 'structure'];
const MODTAB_LIST = [
  { on: true, modtab: "할 일 · 학습 제안" },
  { on: false, modtab: "과목별 학습" },
  { on: false, modtab: "플랜 구조 (시간 · 비율 · 기간)" },
];

/* ---------- 상수 ---------- */
// 레벨테스트 학습 제안 배지 (주간 보기와 같게)
const LEVEL_TEST_TAG_STYLE = { background: '#EFE8F8', color: '#7953A4', borderColor: '#D9C8ED', whiteSpace: 'nowrap' };
const SUBJECT_INFO = {
  KOR: { name: '국어', bg: '#d98fa8', text: '#b5577a' },
  ENG: { name: '영어', bg: '#a99bd6', text: '#7a68b8' },
  MATH: { name: '수학', bg: '#8aa3d9', text: '#4f71b8' },
};
const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일'];   // 플랜 구조 탭 (서버 요일 이름과 같게)
const DAY_MAX = 720;                     // 하루 공부 시간 최대(분). 서버 PlanEditServiceImpl.DAY_MAX_MINUTES와 같게
const RATIO_MIN = 5;                     // 과목 비율 최소(%). 서버 RATIO_MIN과 같게
const DAY_NAMES = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
// 시험 표시 (주간 화면과 같게)
const EXAM_TAG_STYLE = { background: 'var(--bad-bg)', color: 'var(--bad)' };
const examText = (e) => `${e.examName}${SUBJECT_INFO[e.subject] ? ` · ${SUBJECT_INFO[e.subject].name}` : ''}`;
// 할 일 추가 팝업: 종류 칩 (서버 category는 "USER_" + code)
const KIND_LIST = [
  { code: 'TEXTBOOK', name: '교재' },
  { code: 'WORKBOOK', name: '문제풀이' },
  { code: 'LECTURE', name: '인강' },
  { code: 'PRINT', name: '프린트' },
  { code: 'REVIEW', name: '복습' },
];
const TIME_PRESETS = [20, 30, 60, 90];   // 예상 시간 빠른 선택(분)
const ADD_MIN = 5;                       // 서버 PlanServiceImpl.ADD_MIN_MINUTES와 같게
const ADD_MAX = 600;                     // 서버 ADD_MAX_MINUTES와 같게
const TITLE_MAX = 100;                   // 서버 TITLE_MAX와 같게
const MEMO_MAX = 1000;                   // 서버 MEMO_MAX와 같게
const SUGGEST_MINUTES = 30;              // 제안에 예상 시간이 없을 때 처음 값(분)
// 아직 저장하지 않은 수정. 주를 옮기거나 다른 탭에 다녀와도 남아 있다
const NO_EDITS = {
  moves: {},      // { studyId: "YYYY-MM-DD" } 옮긴 날짜
  removes: [],    // [studyId] 뺀 할 일
  adds: [],       // [{ key, subject, kind, title, hasProblem, studyDate, estMinutes, memo }] 직접 추가
  suggests: [],   // [{ key, suggestId, subject, title, studyDate, estMinutes, memo }] 넣은 제안
};

/* ---------- 날짜/시간 도우미 (주간 화면과 같은 것) ---------- */
// Date → "YYYY-MM-DD" (로컬 기준. toISOString은 UTC라 쓰지 않는다)
const fmt = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};
// "2026-12-08" → 로컬 Date (new Date(문자열)은 UTC로 읽혀서 쓰지 않는다)
const parseDate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
// 분 → "1시간 40분"
const fmtMin = (m) => {
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r}분`;
  if (r === 0) return `${h}시간`;
  return `${h}시간 ${r}분`;
};
// "2026-12-08" → "12/8 (화)"
const mdw = (s) => {
  if (!s) return '';
  const d = parseDate(s);
  return `${d.getMonth() + 1}/${d.getDate()} (${DAY_NAMES[d.getDay()][0]})`;
};
// "2026-12-08" → "12월 8일(화)"
const mdFull = (s) => {
  const d = parseDate(s);
  return `${d.getMonth() + 1}월 ${d.getDate()}일(${DAY_NAMES[d.getDay()][0]})`;
};

/* ---------- 플랜 구조 도우미 ---------- */
// 분 → "2.5시간"
const fmtHour = (m) => `${Math.round(m / 6) / 10}시간`;
// 쉬는 요일을 뺀 주 합계(분)
const weekMinutesOf = (v) => WEEKDAYS.reduce((a, d) => a + (v.offWeekdays.includes(d) ? 0 : v.dayMinutes[d]), 0);
// 두 값이 같은지 볼 때 쓰는 글자 (쉬는 요일은 고른 순서와 상관없이)
const structureKey = (v) => JSON.stringify([
  WEEKDAYS.map((d) => v.dayMinutes[d]),
  WEEKDAYS.filter((d) => v.offWeekdays.includes(d)),
  v.offRanges.map((r) => `${r.start}~${r.end}`).sort(),
  Object.keys(v.ratio).sort().map((c) => v.ratio[c]),
]);

/* ---------- 더미 데이터 (과목별 학습 탭, 오류 신고) ---------- */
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
  {
    badge: "11.16~11.22",
    title: "수특 문학 p.60~110 · 비문학 추론",
    text: "수능특강 문학 p.60~110\n메가 비문학 추론 인강",
    sgcell: "약점 제안 · 비문학 추론 개념+점검 문제 (11/16~11/19)",
  },
  {
    badge: "11.23~11.29",
    title: "수특 문학 p.111~160 · 문학 갈래 비교",
    text: "수능특강 문학 p.111~160\n메가 비문학 추론 인강",
    sgcell: "약점 제안 · 문학 갈래 비교 개념+점검 문제 (11/23~11/27)",
  },
  { badge: "11.30~12.31", title: "수특 문학 마무리 (12/31까지)", text: "수능특강 문학 p.161~끝\n메가 비문학 추론 인강", sgcell: "유사 문제 · 비문학 추론 오답 (12/28~12/31)" },
  { badge: "01.01~03.24", title: "3월 학평 대비 · 실전 연습", text: "모의고사 기출 주 2회\n메가 비문학 추론 인강", sgcell: "복습 제안 · 시험 전 마지막 점검 (3/23)" },
];
const CHIP_LIST_M3 = [
  { on: false, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: true, chip: "기타" },
];

/* 팝업: 하루 할 일 보기. 저장한 할 일을 누르면 상세로 간다 */
function DayModal({ day, onDetail, onClose }) {
  const tasks = day.tasks.filter((t) => !t.removed);
  const done = tasks.filter((t) => t.checked).length;
  const total = tasks.reduce((a, t) => a + t.estMinutes, 0);
  return (
    <Modal>
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>{day.label} 할 일</h3>
          <p className="cm-sub">정시 플랜 · {tasks.length}개 · 계획 {fmtMin(total)} · 체크 {done} / {tasks.length}</p>
          {day.exams.map((e, ei) => (
            <div key={`exam-${ei}`} className="dt-day">
              <span className="pl-tag" style={{ margin: "0", ...EXAM_TAG_STYLE }}>시험</span>
              {' '}
              <span style={{ flex: 1, fontWeight: 650 }}>{examText(e)}</span>
            </div>
          ))}
          {tasks.map((t) => {
            const info = SUBJECT_INFO[t.subject] || {};
            return (
              <div key={t.key} className={`dt-day${t.isNew ? '' : ' cm-link'}`} onClick={t.isNew ? undefined : () => onDetail(t.studyId)}>
                <span className={`pl-check${t.checked ? ' cm-on' : ''}`}>{t.checked ? '✓' : ''}</span>
                {' '}
                {t.category === 'SUGGEST' && <span className={`pl-tag${t.originType === 'LEVEL_TEST' ? ' cm-lt' : ''}`} style={{ margin: "0", ...(t.originType === 'LEVEL_TEST' ? LEVEL_TEST_TAG_STYLE : {}) }}>{suggestKindName(t.originType)}</span>}
                {' '}
                <span style={{ flex: 1, ...(t.checked ? { textDecoration: "line-through", color: "var(--muted)" } : {}) }}>
                  <span style={{ color: info.text, fontWeight: 650 }}>{info.name}</span>
                  {' '}· {t.title}
                </span>
                <span className="cm-muted" style={{ fontSize: "12px" }}>{fmtMin(t.estMinutes)}{t.isNew ? '' : ' ›'}</span>
              </div>
            );
          })}
          {tasks.length === 0 && <p className="cm-muted">이 날은 할 일이 없어요.</p>}
          <div style={{ textAlign: "right", marginTop: "14px" }}>
            <button className="cm-btn cm-primary" onClick={onClose}>확인</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: 저장하지 않고 나갈 때 */
function LeaveModal({ count, onLeave, onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>저장하지 않고 나갈까요?</h3>
          <p className="cm-sub">아직 저장하지 않은 수정이 {count}개 있어요. 나가면 모두 사라져요.</p>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onLeave}>저장 안 하고 나가기</button>
            <button className="cm-btn cm-primary" onClick={onClose}>계속 고치기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: 할 일 추가. 여기서는 화면에만 넣고 [저장하기] 때 서버로 보낸다 */
function AddModal({ subjects, defaultDate, minDate, maxDate, onAdd, onClose }) {
  const [subject, setSubject] = useState(subjects[0] ?? null);
  const [kind, setKind] = useState(KIND_LIST[0].code);
  const [title, setTitle] = useState('');
  const [studyDate, setStudyDate] = useState(defaultDate);
  const [minutes, setMinutes] = useState(30);
  const [memo, setMemo] = useState('');
  const [picked, setPicked] = useState(null);   // 문제풀이 체크를 학생이 직접 바꾼 값 (null: 안 건드림)

  const dateOk = !!studyDate && studyDate >= minDate && studyDate <= maxDate;
  const canAdd = !!subject && title.trim() !== '' && dateOk;
  // 직접 바꾸기 전에는 종류와 제목으로 정하고, 바꾼 뒤에는 그 값을 그대로 쓴다
  const hasProblem = picked ?? guessHasProblem(kind, title);
  const step = (diff) => setMinutes((m) => Math.min(ADD_MAX, Math.max(ADD_MIN, m + diff)));

  const submit = () => {
    if (!canAdd) return;
    onAdd({ subject, kind, title: title.trim(), hasProblem, studyDate, estMinutes: minutes, memo: memo.trim() || null });
    onClose();
  };

  return (
    <Modal>
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>할 일 추가</h3>
          <p className="cm-sub">정시 플랜에 직접 할 일을 넣어요 · 체크하면 진행률에 들어가요</p>
          <div className="pl-lbl">과목</div>
          <div className="pl-chips">
            {subjects.map((code) => {
              const info = SUBJECT_INFO[code] || {};
              return (
                <span key={code} className={`pl-chip${subject === code ? ' cm-on' : ''}`} onClick={() => setSubject(code)}>
                  <span className="cm-dot" style={{ background: info.bg }}></span>
                  {info.name}
                </span>
              );
            })}
          </div>
          <div className="pl-lbl">종류</div>
          <div className="pl-chips">
            {KIND_LIST.map((k) => (
              <span key={k.code} className={`pl-chip${kind === k.code ? ' cm-on' : ''}`} onClick={() => setKind(k.code)}>{k.name}</span>
            ))}
          </div>
          <div className="pl-lbl">할 일</div>
          <input className="cm-input" placeholder="예) 쎈 수학1 p.141~155 · 인강 3강" maxLength={TITLE_MAX}
            value={title} onChange={(e) => setTitle(e.target.value)} />
          <label style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "10px", fontSize: "13px", cursor: "pointer" }}>
            <input type="checkbox" checked={hasProblem} onChange={(e) => setPicked(e.target.checked)} />
            <span>문제를 푸는 할 일이에요 <span className="cm-muted" style={{ fontSize: "12px" }}>풀이를 올려 채점받을 수 있어요</span></span>
          </label>
          <div className="pl-lbl">날짜</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input className="cm-input" min={minDate} max={maxDate} style={{ width: "190px" }} type="date"
              value={studyDate} onChange={(e) => setStudyDate(e.target.value)} />
            <span className="cm-muted">{dateOk ? mdw(studyDate) : ''}</span>
          </div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "4px", ...(dateOk ? {} : { color: 'var(--bad)' }) }}>
            오늘부터 플랜 마지막 날({mdw(maxDate)})까지 달력에서 고를 수 있어요
          </div>
          <div className="pl-lbl">예상 시간</div>
          <div className="pl-time">
            <div className="pl-step" style={{ width: "170px" }}>
              <button type="button" onClick={() => step(-5)} disabled={minutes <= ADD_MIN}>−</button>
              <b>{fmtMin(minutes)}</b>
              <button type="button" onClick={() => step(5)} disabled={minutes >= ADD_MAX}>+</button>
            </div>
            {TIME_PRESETS.map((m) => (
              <span key={m} className={`pl-chip${minutes === m ? ' cm-on' : ''}`} onClick={() => setMinutes(m)}>{fmtMin(m)}</span>
            ))}
          </div>
          <div className="pl-lbl">메모 (선택)</div>
          <input className="cm-input" placeholder="예) 강의 듣고 핵심 개념 한 줄 요약하기" maxLength={MEMO_MAX}
            value={memo} onChange={(e) => setMemo(e.target.value)} />
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "12px" }}>직접 넣은 할 일은 AI 수정 제안이 바꾸지 않아요.</div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px", paddingTop: "14px", borderTop: "1px solid var(--line)" }}>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary" disabled={!canAdd} style={canAdd ? undefined : { opacity: ".5" }} onClick={submit}>추가</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: 학습 제안을 플랜에 넣기. 여기서는 화면에만 넣고 [저장하기] 때 서버로 보낸다 */
function PopupModal({ suggest, defaultDate, minDate, maxDate, onAdd, onClose }) {
  const info = SUBJECT_INFO[suggest.subject] || {};
  const [studyDate, setStudyDate] = useState(defaultDate);
  const [minutes, setMinutes] = useState(Math.min(ADD_MAX, Math.max(ADD_MIN, suggest.estMinutes ?? SUGGEST_MINUTES)));
  const [memo, setMemo] = useState('');
  const dateOk = !!studyDate && studyDate >= minDate && studyDate <= maxDate;
  const step = (diff) => setMinutes((m) => Math.min(ADD_MAX, Math.max(ADD_MIN, m + diff)));

  const submit = () => {
    if (!dateOk) return;
    onAdd({ suggestId: suggest.suggestId, originType: suggest.originType, subject: suggest.subject, title: suggest.title, studyDate, estMinutes: minutes, memo: memo.trim() || null });
    onClose();
  };

  return (
    <Modal>
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>학습 제안을 플랜에 넣어요</h3>
          <p className="cm-sub">넣을 날짜와 시간을 골라 주세요</p>
          <div className="pl-note" style={{ marginBottom: "4px" }}>
            <span className={`pl-tag${suggest.originType === 'LEVEL_TEST' ? ' cm-lt' : ''}`} style={suggest.originType === 'LEVEL_TEST' ? LEVEL_TEST_TAG_STYLE : undefined}>{suggestKindName(suggest.originType)}</span>
            {' '}
            <span style={{ color: info.text, fontWeight: 650 }}>{info.name}</span>
            {' '}· {suggest.title}
          </div>
          <div className="pl-lbl">날짜</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input className="cm-input" min={minDate} max={maxDate} style={{ width: "190px" }} type="date"
              value={studyDate} onChange={(e) => setStudyDate(e.target.value)} />
            <span className="cm-muted">{dateOk ? mdw(studyDate) : ''}</span>
          </div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "4px", ...(dateOk ? {} : { color: 'var(--bad)' }) }}>
            오늘부터 플랜 마지막 날({mdw(maxDate)})까지 달력에서 고를 수 있어요
          </div>
          <div className="pl-lbl">예상 시간</div>
          <div className="pl-time">
            <div className="pl-step" style={{ width: "170px" }}>
              <button type="button" onClick={() => step(-5)} disabled={minutes <= ADD_MIN}>−</button>
              <b>{fmtMin(minutes)}</b>
              <button type="button" onClick={() => step(5)} disabled={minutes >= ADD_MAX}>+</button>
            </div>
            {TIME_PRESETS.map((m) => (
              <span key={m} className={`pl-chip${minutes === m ? ' cm-on' : ''}`} onClick={() => setMinutes(m)}>{fmtMin(m)}</span>
            ))}
          </div>
          <div className="pl-lbl">메모 (선택)</div>
          <input className="cm-input" placeholder="예) 강의 듣고 핵심 개념 한 줄 요약하기" maxLength={MEMO_MAX}
            value={memo} onChange={(e) => setMemo(e.target.value)} />
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "12px" }}>제안으로 넣은 항목은 [수정하기] → 학습 제안에서 언제든 뺄 수 있어요.</div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px", paddingTop: "14px", borderTop: "1px solid var(--line)" }}>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary" disabled={!dateOk} style={dateOk ? undefined : { opacity: ".5" }} onClick={submit}>플랜에 넣기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: AI 오류 신고 (아직 화면만 있다) */
function ReportModal({ suggest, onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">{SUBJECT_INFO[suggest.subject]?.name} · {suggest.title}</p>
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
function JeongsiPlanerEditSubject({ onTab }) {
  return (
    <>
      <div className="cm-theme-jeongsi">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">정시플랜</span>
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
                3월 학평까지
              </h1>
            </div>
            <p>정시 플랜 수정 · D-126 · 11월 9일(월) ~ 3월 24일(수) · 고친 내용은 바로 적용되지 않고, [저장하기]를 누르면 바뀌는 내용을 먼저 보여 드려요</p>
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
            <span className="cm-muted">11.16 ~ 03.24 · 3월 학평 (3/24)</span>
          </div>
          <div style={{ margin: "10px 0", display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>반영한 데이터</span>
            <span className="cm-badge cm-badge-dark">약점 분석 반영 · 비문학 추론 1위</span>
            <span className="cm-badge cm-badge-dark">성적 반영 · 최근 모의고사 3회</span>
          </div>
          <div className="pl-ai pl-okrow">
            <span>AI 설명 · 약점 1·2위(비문학 추론, 문학 갈래 비교)를 앞 구간에 먼저 넣고, 시험이 가까워지면 유사 문제로 복습하도록 짰어요.</span>
            <span className="ai-rep" data-ai-key="plan-jeongsi-국어-modify">⚑ AI 오류 신고</span>
          </div>
        </div>
        <div className="cm-card">
          <div className="cm-flex-between">
            <div className="cm-section-title" style={{ margin: "0" }}>교재 · 진도별</div>
            <span className="cm-muted">교재 2개</span>
          </div>
          <table className="pl-table" style={{ marginTop: "8px" }}>
            <tbody>
              <tr>
                <th>교재 · 자료</th>
                <th>진도</th>
                <th>목차</th>
              </tr>
              <tr>
                <td>
                  <b>수능특강 문학</b>
                  {' '}
                  <span className="cm-muted" style={{ fontSize: "12px" }}>교과서·개념서</span>
                </td>
                <td>p.60~ (12/31까지)</td>
                <td>
                  <span className="cm-muted">없음</span>
                </td>
              </tr>
              <tr>
                <td>
                  <b>메가 비문학 추론 인강</b>
                  {' '}
                  <span className="cm-muted" style={{ fontSize: "12px" }}>인강</span>
                </td>
                <td>월·수·금 1시간</td>
                <td>
                  <span className="cm-muted">없음</span>
                </td>
              </tr>
              <tr>
                <td>
                  <span className="cm-badge">바라는 점</span>
                </td>
                <td colSpan="2">비문학 지문 하루 1개 · 학교 문학 숙제 주 1회</td>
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

/* 화면 상태: structure. 값은 부모가 들고 있고, 여기서는 고친 값을 onChange로 올린다 */
function JeongsiPlanerEditStructure({ base, value, changed, planStart, planEnd, minDate, onChange, onReset, onExam }) {
  const [offStart, setOffStart] = useState('');
  const [offEnd, setOffEnd] = useState('');
  const [offError, setOffError] = useState('');
  const { dayMinutes, offWeekdays, offRanges, ratio } = value;
  const weekMin = weekMinutesOf(value);
  const codes = Object.keys(ratio);
  const sum = codes.reduce((a, c) => a + ratio[c], 0);
  const ai = base.aiRatio;

  const stepDay = (d, diff) =>
    onChange({ ...value, dayMinutes: { ...dayMinutes, [d]: Math.min(DAY_MAX, Math.max(0, dayMinutes[d] + diff)) } });
  const stepRatio = (code, diff) =>
    onChange({ ...value, ratio: { ...ratio, [code]: Math.min(100, Math.max(RATIO_MIN, ratio[code] + diff)) } });
  const toggleOff = (d) =>
    onChange({ ...value, offWeekdays: offWeekdays.includes(d) ? offWeekdays.filter((x) => x !== d) : [...offWeekdays, d] });
  const addRange = () => {
    const start = offStart;
    const end = offEnd || offStart;
    if (!start) { setOffError('시작하는 날을 골라 주세요'); return; }
    if (end < start) { setOffError('끝나는 날이 시작하는 날보다 빨라요'); return; }
    if (Math.round((parseDate(end) - parseDate(start)) / 86400000) + 1 > 14) { setOffError('한 번에 14일까지 뺄 수 있어요'); return; }
    if (start < minDate || end > planEnd) { setOffError('오늘부터 플랜 마지막 날까지만 뺄 수 있어요'); return; }
    if (offRanges.some((r) => start <= r.end && r.start <= end)) { setOffError('이미 뺀 날짜와 겹쳐요'); return; }
    onChange({ ...value, offRanges: [...offRanges, { start, end }].sort((a, b) => a.start.localeCompare(b.start)) });
    setOffStart('');
    setOffEnd('');
    setOffError('');
  };
  const removeRange = (start) => onChange({ ...value, offRanges: offRanges.filter((r) => r.start !== start) });

  return (
    <>
      <div className="pl-note cm-flex-between">
        <span>칸을 직접 고쳐요. [저장하기]를 누르면 할 일이 어떻게 바뀌는지 먼저 보여 드려요.</span>
        {changed && <span className="cm-small-link" style={{ whiteSpace: "nowrap" }} onClick={onReset}>고치기 전으로 되돌리기</span>}
      </div>
      <div className="cm-card">
        <div className="cm-flex-between">
          <div className="cm-section-title" style={{ margin: "0" }}>요일별 공부 가능 시간</div>
          <b style={weekMin === 0 ? { color: "var(--bad)" } : undefined}>{weekMin === 0 ? '하루 이상 공부 시간을 정해 주세요' : `주 합계 ${fmtHour(weekMin)}`}</b>
        </div>
        <div className="cm-muted" style={{ marginBottom: "10px" }}>학교·학원이 있는 날은 적게, 쉬는 날은 많이 넣어요.</div>
        <div className="pl-hours">
          {WEEKDAYS.map((d) => {
            const off = offWeekdays.includes(d);
            return (
              <div key={d}>
                <b>{d}</b>
                <div className="pl-step">
                  <button type="button" aria-label={`${d}요일 30분 줄이기`} disabled={off || dayMinutes[d] <= 0} onClick={() => stepDay(d, -30)}>−</button>
                  <b>{off ? '쉬는 날' : fmtHour(dayMinutes[d])}</b>
                  <button type="button" aria-label={`${d}요일 30분 늘리기`} disabled={off || dayMinutes[d] >= DAY_MAX} onClick={() => stepDay(d, 30)}>+</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between">
          <div className="cm-section-title" style={{ margin: "0" }}>과목 간 시간 배분</div>
          {ai && <span className="cm-small-link" onClick={() => onChange({ ...value, ratio: { ...ratio, ...ai } })}>AI 제안대로 되돌리기</span>}
        </div>
        <div className="cm-muted" style={{ marginBottom: "10px" }}>비율을 바꾸면 남은 교재 할 일의 시간이 그만큼 늘거나 줄어요. 요일이 정해진 인강과 학습 제안의 시간은 그대로예요.</div>
        <table>
          <tbody>
            <tr>
              <th>과목</th>
              <th>이번 플랜 전체 비율</th>
              {ai && <th>AI 제안</th>}
              <th>내가 정한 값</th>
              <th>주당 시간</th>
            </tr>
            {codes.map((code) => {
              const info = SUBJECT_INFO[code] || {};
              return (
                <tr key={code}>
                  <td>
                    <span className="cm-dot" style={{ background: info.bg }}></span>
                    <b>{info.name}</b>
                  </td>
                  <td>
                    <div className="cm-bar-bg" style={{ width: "200px", maxWidth: "100%" }}>
                      <div className="cm-bar-fill" style={{ width: `${ratio[code]}%` }}></div>
                    </div>
                  </td>
                  {ai && <td>{ai[code]}%</td>}
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <button type="button" aria-label={`${info.name} 비율 줄이기`} className="cm-btn cm-sm cm-btn-outline" disabled={codes.length === 1 || ratio[code] <= RATIO_MIN} onClick={() => stepRatio(code, -5)}>－</button>
                      <span style={{ width: "42px", textAlign: "center", display: "inline-block" }}>{ratio[code]}%</span>
                      <button type="button" aria-label={`${info.name} 비율 늘리기`} className="cm-btn cm-sm cm-btn-outline" disabled={codes.length === 1 || ratio[code] >= 100} onClick={() => stepRatio(code, 5)}>＋</button>
                    </div>
                  </td>
                  <td>{fmtHour(weekMin * ratio[code] / 100)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="cm-flex-between" style={{ marginTop: "10px" }}>
          <b style={sum === 100 ? undefined : { color: "var(--bad)" }}>내가 정한 값 합계 {sum}%{sum === 100 ? '' : ' · 100%가 되어야 저장할 수 있어요'}</b>
        </div>
      </div>
      <div className="cm-card pl-offcard">
        <div className="cm-section-title" style={{ margin: "0" }}>
          공부 안 하는 날{' '}
          <span className="cm-muted" style={{ fontWeight: 500, fontSize: "12.5px" }}>(선택)</span>
        </div>
        <div className="cm-muted" style={{ margin: "4px 0 12px" }}>여행·소풍처럼 공부하지 않는 날을 빼면, 그날 할 일을 같은 주의 가까운 날로 먼저 옮겨요.</div>
        <div className="pl-lbl">매주 쉬는 요일</div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {WEEKDAYS.map((d) => (
            <span key={d} className={`pl-chip${offWeekdays.includes(d) ? ' cm-on' : ''}`} onClick={() => toggleOff(d)}>{d}</span>
          ))}
        </div>
        <div className="pl-lbl" style={{ marginTop: "14px" }}>날짜로 빼기</div>
        <div className="pl-offrow">
          <input className="cm-input" type="date" aria-label="쉬기 시작하는 날" min={minDate} max={planEnd} value={offStart}
            onChange={(e) => { setOffStart(e.target.value); setOffError(''); }} />
          {' '}
          <span className="cm-muted">~</span>
          {' '}
          <input className="cm-input" type="date" aria-label="쉬기 끝나는 날" min={minDate} max={planEnd} value={offEnd}
            onChange={(e) => { setOffEnd(e.target.value); setOffError(''); }} />
          <button type="button" className="cm-btn cm-sm cm-primary" onClick={addRange}>+ 빼기</button>
        </div>
        <div className="cm-muted" style={{ fontSize: "12px", marginTop: "6px" }}>하루만 빼려면 끝나는 날을 비워 두거나 같은 날로 둬요 · 한 번에 14일까지</div>
        {offError && <div style={{ color: "var(--bad)", fontSize: "12.5px", marginTop: "6px" }}>{offError}</div>}
        {offRanges.length > 0 && (
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "10px" }}>
            {offRanges.map((r) => (
              <span key={r.start} className="pl-chip cm-on" onClick={() => removeRange(r.start)}>
                {r.start === r.end ? mdw(r.start) : `${mdw(r.start)} ~ ${mdw(r.end)}`} ✕
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="cm-card">
        <div className="cm-flex-between">
          <div className="cm-section-title" style={{ margin: "0" }}>플랜 기간 · 시험 일정</div>
          <span className="cm-small-link" onClick={onExam}>마이페이지 시험 일정 ›</span>
        </div>
        <div className="pl-period" style={{ margin: "10px 0" }}>
          <span className="cm-muted">플랜 기간</span>
          <b>{mdFull(planStart)} ~ {mdFull(planEnd)}</b>
        </div>
        {base.exams.map((e) => {
          const info = SUBJECT_INFO[e.subject] || {};
          return (
            <div key={e.subject} className="pl-exrow">
              <span className="cm-dot" style={{ background: info.bg }}></span>
              <b>{info.name}</b>
              <span>{e.examName}</span>
              <span className="cm-muted">{e.examDate ? mdw(e.examDate) : '아직 안 나왔어요'}</span>
            </div>
          );
        })}
        <div className="cm-muted" style={{ fontSize: "12px", marginTop: "6px" }}>플랜 기간과 시험 일정은 여기서 바꿀 수 없어요.</div>
      </div>
    </>
  );
}

export default function JeongsiPlanerEdit() {
  const navigate = useNavigate();
  const [token, setToken] = useAtom(tokenAtom);
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [held, setHeld] = useAtom(jeongsiEditAtom);            // 확인 화면에 다녀오면 고치던 값이 여기 있다
  const [tab, setTab] = useState(held?.tab ?? 'todo'); // 'todo'(할 일·학습 제안) | 'subject'(과목별 학습) | 'structure'(플랜 구조)
  const [data, setData] = useState(null);                    // /week 응답 (null: 아직 응답 전)
  const [suggestions, setSuggestions] = useState(null);      // 넣을 수 있는 제안 (null: 아직 응답 전)
  const [loadError, setLoadError] = useState(false);
  const [suggestError, setSuggestError] = useState(false);
  const [baseDate, setBaseDate] = useState(new Date());      // 처음엔 오늘
  const [subjectFilter, setSubjectFilter] = useState('ALL'); // 할 일 과목: ALL / KOR / ENG / MATH
  const [sgFilter, setSgFilter] = useState('ALL');           // 학습 제안 과목
  const [edits, setEdits] = useState(held?.edits ?? NO_EDITS);   // 아직 저장하지 않은 수정
  const [selDate, setSelDate] = useState(null);              // 하루 보기·할 일 추가 팝업을 연 날짜
  const [selSuggest, setSelSuggest] = useState(null);        // 넣기·신고 팝업을 연 제안
  const [leaveTo, setLeaveTo] = useState(null);              // 저장하지 않고 나가려는 주소
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [base, setBase] = useState(null);                    // 플랜 구조의 지금 값 (null: 아직 응답 전)
  const [baseError, setBaseError] = useState(false);
  const [structure, setStructure] = useState(held?.structure ?? null);   // 고친 플랜 구조 (null: 안 고침)
  const heldPlanId = useRef(held?.planId ?? null);           // 고치던 값이 어느 플랜 것인지
  const nextKey = useRef(held?.nextKey ?? 1);                                 // 새로 넣은 할 일의 임시 번호

  // 확인 화면에서 돌아와 값을 되살렸으면 비운다
  useEffect(() => { setHeld(null); }, []);

  // 이번 주 할 일
  useEffect(() => {
    if (!token) return;
    let old = false;                                         // 주를 빨리 넘기면 늦게 온 이전 응답은 버린다
    kaxios(token, setToken)
      .get('/jeongsiPlaner/week', { params: { date: fmt(baseDate) } })
      .then((res) => {
        if (old) return;
        if (heldPlanId.current !== null && heldPlanId.current !== res.data.planId) {   // 그새 플랜이 바뀌었으면 버린다
          setEdits(NO_EDITS);
          setStructure(null);
        }
        heldPlanId.current = null;
        setData(res.data);
        setLoadError(false);
      })
      .catch((err) => {
        console.log(err);
        if (!old) setLoadError(true);
      });
    return () => { old = true; };
  }, [token, baseDate]);

  // 넣을 수 있는 제안
  useEffect(() => {
    if (!token) return;
    kaxios(token, setToken)
      .get('/jeongsiPlaner/modify/suggestions')
      .then((res) => {
        setSuggestions(res.data.suggestions);
        setSuggestError(false);
      })
      .catch((err) => {
        console.log(err);
        setSuggestError(true);
      });
  }, [token]);

  // 플랜 구조의 지금 값
  useEffect(() => {
    if (!token) return;
    kaxios(token, setToken)
      .get('/jeongsiPlaner/modify/structure')
      .then((res) => {
        setBase(res.data);
        setBaseError(false);
      })
      .catch((err) => {
        console.log(err);
        setBaseError(true);
      });
  }, [token]);

  // 토스트는 2.5초 뒤에 사라진다
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  // 바뀐 개수 (옮긴 뒤 뺀 할 일은 빼기 하나로 센다)
  const moveIds = Object.keys(edits.moves).map(Number).filter((id) => !edits.removes.includes(id));
  const todoCount = moveIds.length + edits.removes.length + edits.adds.length + edits.suggests.length;
  // 플랜 구조는 고친 값이 지금 값과 다를 때만 수정 하나로 센다
  const structureChanged = !!base && !!structure && structureKey(base) !== structureKey(structure);
  const editCount = todoCount + (structureChanged ? 1 : 0);

  // 저장하지 않은 수정이 있으면 새로고침·창 닫기 전에 브라우저가 물어본다
  useEffect(() => {
    if (editCount === 0) return;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [editCount]);

  const onTab = setTab;
  if (tab === 'subject') return <JeongsiPlanerEditSubject onTab={onTab} />;

  if (!data) {
    if (!loadError) return null;
    return (
      <div className="cm-theme-jeongsi">
        <div className="cm-card">플랜을 불러오지 못했어요. 진행 중인 정시 플랜이 있는지 확인해 주세요.</div>
      </div>
    );
  }

  // 이전 주 / 다음 주 (기준 날짜를 ±7일)
  const moveWeek = (diff) => {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + diff);
    setBaseDate(d);
  };

  const todayStr = fmt(new Date());
  const ws = parseDate(data.weekStart);
  const we = parseDate(data.weekEnd);
  const weekTitle = ws.getMonth() === we.getMonth()
    ? `${ws.getMonth() + 1}월 ${ws.getDate()}일 ~ ${we.getDate()}일`
    : `${ws.getMonth() + 1}월 ${ws.getDate()}일 ~ ${we.getMonth() + 1}월 ${we.getDate()}일`;
  const dday = Math.round((parseDate(data.endExamDate ?? data.planEndDate) - parseDate(todayStr)) / 86400000);
  const ddayText = dday > 0 ? `D-${dday}` : dday === 0 ? 'D-Day' : `D+${-dday}`;

  // 할 일을 넣거나 옮길 수 있는 날짜: 오늘(플랜 시작 전이면 시작일)부터 플랜 마지막 날까지
  const minDate = data.planStartDate > todayStr ? data.planStartDate : todayStr;
  const maxDate = data.planEndDate;
  const canPut = (dateStr) => dateStr >= minDate && dateStr <= maxDate;

  // 서버 할 일에 저장 전 수정을 얹는다. 뺀 할 일은 [되돌리기]를 할 수 있게 흐리게 남겨 둔다
  const inWeek = (t) => t.studyDate >= data.weekStart && t.studyDate <= data.weekEnd;
  const weekTasks = [
    ...data.studyList.map((s) => ({
      ...s,
      key: `s${s.studyId}`,
      studyDate: edits.moves[s.studyId] ?? s.studyDate,
      savedDate: s.studyDate,
      removed: edits.removes.includes(s.studyId),
    })),
    ...edits.adds.filter(inWeek).map((s) => ({ ...s, category: `USER_${s.kind}`, checked: false, isNew: true })),
    ...edits.suggests.filter(inWeek).map((s) => ({ ...s, category: 'SUGGEST', checked: false, isNew: true })),
  ];
  const alive = weekTasks.filter((t) => !t.removed);

  // 진행률 링 (과목 필터와 상관없이 이번 주 전체)
  const total = alive.length;
  const checkedAll = alive.filter((s) => s.checked).length;
  const ratio = total ? checkedAll / total : 0;

  const visible = subjectFilter === 'ALL' ? weekTasks : weekTasks.filter((s) => s.subject === subjectFilter);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(ws);
    d.setDate(ws.getDate() + i);
    const dateStr = fmt(d);
    const tasks = visible.filter((s) => s.studyDate === dateStr);
    const left = tasks.filter((s) => !s.removed);
    const exams = (data.exams ?? []).filter((e) => e.examDate === dateStr
      && (subjectFilter === 'ALL' || !e.subject || e.subject === subjectFilter));
    const doneCnt = left.filter((s) => s.checked).length;
    const totalMin = left.reduce((a, s) => a + s.estMinutes, 0);
    const remainMin = left.filter((s) => !s.checked).reduce((a, s) => a + s.estMinutes, 0);
    const today = dateStr === todayStr;
    return {
      dateStr,
      today,
      dnum: String(d.getDate()),
      dname: DAY_NAMES[d.getDay()],
      label: `${d.getMonth() + 1}월 ${d.getDate()}일 (${DAY_NAMES[d.getDay()][0]})`,
      tasks,
      exams,
      allDone: left.length > 0 && doneCnt === left.length,
      canPut: canPut(dateStr),
      footText: left.length ? `${doneCnt}/${left.length} 끝` : '할 일 없음',
      footTitle: left.length ? (today && remainMin > 0 ? `남은 ${fmtMin(remainMin)}` : fmtMin(totalMin)) : '',
    };
  });
  const selDay = days.find((d) => d.dateStr === selDate);

  // 학습 제안: 이번에 넣은 제안은 목록에서 빼고, 이 주에 들어 있는 제안 할 일은 아래에 보여 준다
  const bySgFilter = (s) => sgFilter === 'ALL' || s.subject === sgFilter;
  const sgList = (suggestions ?? [])
    .filter((s) => !edits.suggests.some((x) => x.suggestId === s.suggestId))
    .filter(bySgFilter);
  const inPlan = weekTasks
    .filter((t) => t.category === 'SUGGEST')
    .filter(bySgFilter)
    .sort((a, b) => a.studyDate.localeCompare(b.studyDate));
  const inPlanCount = inPlan.filter((t) => !t.removed).length;

  /* ----- 수정 (화면에만 반영, 저장은 [저장하기]) ----- */
  const moveTask = (task, day) =>
    setEdits((prev) => {
      if (task.isNew) {
        const change = (list) => list.map((x) => (x.key === task.key ? { ...x, studyDate: day } : x));
        return { ...prev, adds: change(prev.adds), suggests: change(prev.suggests) };
      }
      const moves = { ...prev.moves };
      if (day === task.savedDate) delete moves[task.studyId];   // 원래 날짜로 돌아오면 수정이 아니다
      else moves[task.studyId] = day;
      return { ...prev, moves };
    });
  const removeTask = (task) =>
    setEdits((prev) => (task.isNew
      ? { ...prev, adds: prev.adds.filter((x) => x.key !== task.key), suggests: prev.suggests.filter((x) => x.key !== task.key) }
      : { ...prev, removes: [...prev.removes.filter((id) => id !== task.studyId), task.studyId] }));
  const undoRemove = (task) =>
    setEdits((prev) => ({ ...prev, removes: prev.removes.filter((id) => id !== task.studyId) }));
  const addTask = (body) => {
    const key = `n${nextKey.current++}`;
    setEdits((prev) => ({ ...prev, adds: [...prev.adds, { ...body, key }] }));
  };
  const addSuggest = (body) => {
    const key = `n${nextKey.current++}`;
    setEdits((prev) => ({ ...prev, suggests: [...prev.suggests, { ...body, key }] }));
  };

  // 나가기: 저장하지 않은 수정이 있으면 먼저 물어본다
  const leave = (to) => {
    if (saving) return;
    if (editCount === 0) navigate(to);
    else {
      setLeaveTo(to);
      setModal('LeaveModal');
    }
  };

  // 저장하기: 모아 둔 수정을 한 번에 보낸다. 서버는 하나라도 실패하면 모두 저장하지 않는다
  // 플랜 구조를 고쳤으면 확인 화면에서 바뀌는 내용을 보고 함께 저장한다
  const todoBody = () => ({
    removes: edits.removes,
    moves: moveIds.map((studyId) => ({ studyId, day: edits.moves[studyId] })),
    adds: edits.adds.map(({ key, ...body }) => body),
    suggests: edits.suggests.map(({ suggestId, studyDate, estMinutes, memo }) => ({ suggestId, studyDate, estMinutes, memo })),
  });
  const goConfirm = () => {
    const sum = Object.values(structure.ratio).reduce((a, b) => a + b, 0);
    const ratioChanged = Object.keys(structure.ratio).some((c) => structure.ratio[c] !== base.ratio[c]);
    const wrong = weekMinutesOf(structure) === 0 ? '하루 이상 공부 시간을 정해 주세요'
      : ratioChanged && sum !== 100 ? '과목 비율의 합을 100%로 맞춰 주세요' : '';
    if (wrong) {
      setTab('structure');
      setToast(wrong);
      return;
    }
    setHeld({ planId: data.planId, planEnd: data.planEndDate, tab, edits, structure, base, nextKey: nextKey.current, todo: todoBody(), todoCount });
    navigate('/jeongsiPlaner/modify/confirm');
  };
  const save = () => {
    if (saving || editCount === 0) return;
    if (structureChanged) {
      goConfirm();
      return;
    }
    setSaving(true);
    kaxios(token, setToken)
      .post('/jeongsiPlaner/modify/todo', {
        planId: data.planId,
        ...todoBody(),
      })
      .then(() => navigate('/jeongsiPlaner/week'))
      .catch((err) => {
        console.log(err);
        setToast('저장하지 못했어요. 바뀐 내용은 하나도 저장되지 않았어요.');
        setSaving(false);
      });
  };

  const canSave = editCount > 0 && !saving;

  // 제목 · 저장하기 · 탭 (할 일 탭과 플랜 구조 탭이 같이 쓴다)
  const pagehead = (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-top">
            <span className="cm-badge ph-chip">정시플랜</span>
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
              {data.planName}
            </h1>
          </div>
          <p>정시 플랜 수정 · {ddayText} · {mdFull(data.planStartDate)} ~ {mdFull(data.planEndDate)} · 고친 내용은 바로 적용되지 않고, [저장하기]를 눌러야 적용돼요</p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <button className="cm-btn cm-btn-outline" disabled={saving} onClick={() => leave('/jeongsiPlaner/week')}>취소</button>
          <button className="cm-btn cm-primary" disabled={!canSave} style={canSave ? undefined : { opacity: ".5" }} onClick={save}>
            {saving ? '저장하는 중…' : `저장하기${editCount ? ` (${editCount})` : ''}`}
          </button>
        </div>
      </div>
      <div className="pl-modtabs">
        {MODTAB_LIST.map((it, i) => (
          <div key={i} onClick={() => { if (!saving) onTab(EDIT_TABS[i]); }} className={`pl-modtab${EDIT_TABS[i] === tab ? ' cm-on' : ''}`}>{it.modtab}</div>
        ))}
      </div>
    </>
  );

  if (tab === 'structure') {
    return (
      <>
        <div className="cm-theme-jeongsi">
          {pagehead}
          {baseError && <div className="cm-card">플랜 구조를 불러오지 못했어요. 새로고침해 주세요.</div>}
          {base && (
            <JeongsiPlanerEditStructure
              base={base}
              value={structure ?? base}
              changed={structureChanged}
              planStart={data.planStartDate}
              planEnd={data.planEndDate}
              minDate={minDate}
              onChange={({ dayMinutes, offWeekdays, offRanges, ratio }) => setStructure({ dayMinutes, offWeekdays, offRanges, ratio })}
              onReset={() => setStructure(null)}
              onExam={() => leave('/mypage/exam')} />
          )}
        </div>
        {modal === 'LeaveModal' && <LeaveModal count={editCount} onLeave={() => navigate(leaveTo)} onClose={() => setModal(null)} />}
        <div className={`pl-toast${toast ? ' cm-show' : ''}`}>{toast}</div>
      </>
    );
  }

  return (
    <>
      <div className="cm-theme-jeongsi">
        {pagehead}
        <div>
          <div className="pl-weekhead">
            <button aria-label="이전 주" className="pl-arrow" onClick={() => moveWeek(-7)}>‹</button>
            <h2 className="pl-weektitle">{weekTitle}</h2>
            <button aria-label="다음 주" className="pl-arrow" onClick={() => moveWeek(7)}>›</button>
          </div>
          <div className="pl-filterrow">
            <div aria-label="과목 고르기" className="pl-chips" role="group">
              <span className={`pl-chip${subjectFilter === 'ALL' ? ' cm-on' : ''}`} onClick={() => setSubjectFilter('ALL')}>전체</span>
              {Object.entries(SUBJECT_INFO).map(([code, info]) => (
                <span key={code} className={`pl-chip${subjectFilter === code ? ' cm-on' : ''}`} onClick={() => setSubjectFilter(code)}>
                  <span className="cm-dot" style={{ background: info.bg }}></span>
                  {info.name}
                </span>
              ))}
            </div>
            <div className="pl-ring">
              <svg aria-label={`이번 주 할 일 ${Math.round(ratio * 100)}% 끝`} height="40" role="img" viewBox="0 0 46 46" width="40">
                <circle cx="23" cy="23" fill="none" r="18" stroke="var(--ch-track)" strokeWidth="7" />
                <circle cx="23" cy="23" fill="none" r="18" stroke="var(--ch-main)" strokeDasharray={`${(ratio * 113.1).toFixed(1)} 113.1`} strokeLinecap="round" strokeWidth="7" transform="rotate(-90 23 23)" />
              </svg>
              <div>
                <div className="cm-lb">이번 주 할 일</div>
                <div className="cm-ct">
                  <b>{checkedAll}</b>
                  {' '}/ {total}개
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="pl-edithint">할 일의 [빼기]로 빼고, 요일을 골라 옮겨요 · 요일 아래 [+ 할 일 추가]로 넣어요 · 체크한 할 일은 옮길 수 없어요</div>
        <div className="pl-modrow">
          <div className="pl-modmain">
            <div className="pl-week cm-editing">
              {days.map((it) => (
                <div key={it.dateStr} className={`pl-day${it.today ? ' cm-today' : ''}`}>
                  <div className="pl-dayhead" onClick={() => { setSelDate(it.dateStr); setModal('DayModal'); }}>
                    <b className="pl-dnum">{it.dnum}</b>
                    <span className="pl-dname">{it.dname}</span>
                    {it.allDone && (
                      <span className="pl-dstat">다 했어요</span>
                    )}
                    {it.today && (
                      <span className="pl-dstat pl-today">오늘</span>
                    )}
                  </div>
                  <div className="pl-daybody">
                    {it.exams.map((e, ei) => (
                      <div key={`exam-${ei}`} className="pl-task" style={{ borderLeftColor: 'var(--bad)' }}>
                        <span className="pl-tag" style={EXAM_TAG_STYLE}>시험</span>
                        <div className="pl-task-title">{examText(e)}</div>
                      </div>
                    ))}
                    {it.tasks.map((x) => {
                      const info = SUBJECT_INFO[x.subject] || {};
                      const changed = x.isNew ? '새로 넣음' : x.studyDate !== x.savedDate ? '옮김' : '';
                      return (
                        <div key={x.key} className={`pl-task${x.checked ? ' cm-done' : ''}`}
                          style={{ borderLeftColor: info.bg, ...(x.removed ? { opacity: ".5" } : {}) }}>
                          <div className="pl-task-top">
                            <div style={{ minWidth: "0", flex: 1 }}>
                              <div className="pl-task-title">{x.title}</div>
                              <div className="pl-task-meta">
                                <span style={{ color: info.text, fontWeight: 650 }}>{info.name}</span>
                                <span>· {fmtMin(x.estMinutes)}</span>
                                {x.category === 'SUGGEST' && (
                                  <span className={`pl-tag${x.originType === 'LEVEL_TEST' ? ' cm-lt' : ''}`} style={x.originType === 'LEVEL_TEST' ? LEVEL_TEST_TAG_STYLE : undefined}>{suggestKindName(x.originType)}</span>
                                )}
                                {!x.removed && changed && (
                                  <span className="pl-tag cm-rev">{changed}</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="pl-ctl">
                            {x.removed ? (
                              <button style={{ flex: 1, color: "var(--ink)" }} disabled={saving} onClick={() => undoRemove(x)}>되돌리기</button>
                            ) : (
                              <>
                                <select aria-label="옮길 요일" value={x.studyDate} disabled={x.checked || saving}
                                  onChange={(e) => moveTask(x, e.target.value)}>
                                  {days.map((d) => (
                                    <option key={d.dateStr} value={d.dateStr} disabled={!d.canPut && d.dateStr !== x.savedDate}>
                                      {d.dname[0]} {d.dnum}
                                    </option>
                                  ))}
                                </select>
                                <button disabled={saving} onClick={() => removeTask(x)}>빼기</button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {it.canPut && (
                      <button className="pl-addday" disabled={saving} onClick={() => { setSelDate(it.dateStr); setModal('AddModal'); }}>+ 할 일 추가</button>
                    )}
                  </div>
                  <div className="pl-dayfoot">
                    <span>{it.footText}</span>
                    <b>{it.footTitle}</b>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="pl-modside">
            <div className="cm-card pl-suggest">
              <div className="cm-flex-between">
                <b style={{ fontSize: "16px" }}>학습 제안</b>
                <span className="cm-muted" style={{ fontSize: "12px" }}>제안 {sgList.length} · 넣은 항목 {inPlanCount}</span>
              </div>
              <div className="cm-muted" style={{ margin: "6px 0 12px", fontSize: "12.5px" }}>플랜 마지막 날({mdw(maxDate)})까지 날짜를 골라 넣을 수 있어요.</div>
              <div className="pl-fl">
                <span>과목</span>
                <span className={`pl-chip${sgFilter === 'ALL' ? ' cm-on' : ''}`} onClick={() => setSgFilter('ALL')}>전체</span>
                {Object.entries(SUBJECT_INFO).map(([code, info]) => (
                  <span key={code} className={`pl-chip${sgFilter === code ? ' cm-on' : ''}`} onClick={() => setSgFilter(code)}>{info.name}</span>
                ))}
              </div>
              <div className="pl-sub">넣을 수 있는 제안 {sgList.length}</div>
              {suggestError && <div className="cm-muted" style={{ fontSize: "12.5px" }}>제안을 불러오지 못했어요. 새로고침해 주세요.</div>}
              {suggestions && sgList.length === 0 && <div className="cm-muted" style={{ fontSize: "12.5px" }}>지금 넣을 수 있는 제안이 없어요.</div>}
              {sgList.map((s) => {
                const info = SUBJECT_INFO[s.subject] || {};
                return (
                  <div key={s.suggestId} className="pl-sg" style={{ borderLeftColor: info.bg }}>
                    <span className={`pl-tag${s.originType === 'LEVEL_TEST' ? ' cm-lt' : ''}`} style={s.originType === 'LEVEL_TEST' ? LEVEL_TEST_TAG_STYLE : undefined}>{suggestKindName(s.originType)}</span>
                    <div className="pl-sg-title">
                      <span style={{ color: info.text, fontWeight: 650 }}>{info.name}</span>
                      {' '}· {s.title}
                    </div>
                    <div className="cm-muted" style={{ fontSize: "12px", margin: "4px 0 8px" }}>
                      {[s.reason, s.estMinutes ? `약 ${fmtMin(s.estMinutes)}` : null].filter(Boolean).join(' · ')}
                    </div>
                    <div className="cm-flex-between">
                      <button className="cm-btn cm-sm cm-btn-outline" disabled={saving || minDate > maxDate} onClick={() => { setSelSuggest(s); setModal('PopupModal'); }}>+ 플랜에 넣기</button>
                      <span className="ai-rep" data-ai-key={`sug-jeongsi-${s.suggestId}`} onClick={() => { setSelSuggest(s); setModal('ReportModal'); }}>⚑ AI 오류 신고</span>
                    </div>
                  </div>
                );
              })}
              <div className="pl-sub" style={{ marginTop: "14px", borderTop: "1px solid var(--line)", paddingTop: "12px" }}>이 주에 넣은 항목 {inPlanCount}</div>
              {inPlan.length === 0 && <div className="cm-muted" style={{ fontSize: "12.5px" }}>이 주에는 제안으로 넣은 할 일이 없어요.</div>}
              {inPlan.map((t) => {
                const info = SUBJECT_INFO[t.subject] || {};
                return (
                  <div key={t.key} className="pl-inplan">
                    <div style={t.removed ? { opacity: ".5" } : undefined}>
                      <div className={t.isNew ? undefined : 'cm-small-link'} style={{ color: "var(--ink)", textDecoration: "none" }}
                        onClick={t.isNew ? undefined : () => leave(`/jeongsiPlaner/study/detail/${t.studyId}`)}>
                        <span style={{ color: info.text, fontWeight: 650 }}>{info.name}</span>
                        {' '}· {t.title}{t.isNew ? '' : ' ›'}
                      </div>
                      <div className="cm-muted" style={{ fontSize: "11.5px" }}>{suggestKindName(t.originType)} · {mdw(t.studyDate)} · {fmtMin(t.estMinutes)}</div>
                    </div>
                    <span className="cm-small-link" style={{ whiteSpace: "nowrap" }}
                      onClick={() => { if (!saving) (t.removed ? undoRemove : removeTask)(t); }}>{t.removed ? '되돌리기' : '빼기'}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      {modal === 'DayModal' && selDay && (
        <DayModal day={selDay} onDetail={(id) => leave(`/jeongsiPlaner/study/detail/${id}`)} onClose={() => setModal(null)} />
      )}
      {modal === 'AddModal' && selDate && (
        <AddModal
          subjects={data.subjects ?? Object.keys(SUBJECT_INFO)}
          defaultDate={selDate}
          minDate={minDate}
          maxDate={maxDate}
          onAdd={addTask}
          onClose={() => setModal(null)} />
      )}
      {modal === 'PopupModal' && selSuggest && (
        <PopupModal
          suggest={selSuggest}
          defaultDate={canPut(data.weekStart) ? data.weekStart : minDate}
          minDate={minDate}
          maxDate={maxDate}
          onAdd={addSuggest}
          onClose={() => setModal(null)} />
      )}
      {modal === 'ReportModal' && selSuggest && <ReportModal suggest={selSuggest} onClose={() => setModal(null)} />}
      {modal === 'LeaveModal' && <LeaveModal count={editCount} onLeave={() => navigate(leaveTo)} onClose={() => setModal(null)} />}
      <div className={`pl-toast${toast ? ' cm-show' : ''}`}>{toast}</div>
    </>
  );
}
