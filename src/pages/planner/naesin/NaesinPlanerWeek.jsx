import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';
import { guessHasProblem } from '../../../components/planner/taskAction';
import { suggestKindName, suggestTagClass } from '../../../components/planner/suggestKind';

/**
 * 내신 주간 플랜 (2번)
 * URL: /naesinPlaner/week
 * 정의서: 준수_통합 플래너_v16 탭
 * GET /naesinPlaner/week?type=NAESIN&date=YYYY-MM-DD 응답으로 화면을 그린다.
 * 응답: planName, planStartDate, planEndDate, isWeekCheck, pastPlanList, weekStart, weekEnd, studyList
 */

/* ---------- 상수 ---------- */
const SUBJECT_INFO = {
  KOREAN: { name: '국어', bg: '#d98fa8', text: '#b5577a' },
  ENGLISH: { name: '영어', bg: '#a99bd6', text: '#7a68b8' },
  MATH: { name: '수학', bg: '#8aa3d9', text: '#4f71b8' },
};
// 할 일 체크 저장 API: POST ?studyId=&checked= 로 바꿀 값을 보낸다(서버는 그 값으로 저장)
const CHECK_URL = '/naesinPlaner/check';
const DAY_NAMES = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
// 시험 표시 (초안 화면의 '시험 일정' 색과 같게)
const EXAM_TAG_STYLE = { background: 'var(--bad-bg)', color: 'var(--bad)' };
// 레벨테스트 학습 제안 배지
const LEVEL_TEST_TAG_STYLE = {
    background: '#EFE8F8',
    color: '#7953A4',
    borderColor: '#D9C8ED',
    whiteSpace: 'nowrap'
};
const examText = (e) => `${e.examName}${SUBJECT_INFO[e.subject] ? ` · ${SUBJECT_INFO[e.subject].name}` : ''}`;

/* ---------- 날짜/시간 도우미 ---------- */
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
const md = (d) => `${d.getMonth() + 1}.${d.getDate()}`;
// 분 → "1시간 40분"
const fmtMin = (m) => {
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r}분`;
  if (r === 0) return `${h}시간`;
  return `${h}시간 ${r}분`;
};

/* ---------- 팝업 안에서만 쓰는 더미 (할 일 추가 팝업) ---------- */
const STEPS_LIST = [
  { no: "1", title: "주 · 월 넘겨 보기", desc: "위 박스에서 주를 넘기거나 주간/월간을 바꿔 봐요." },
  { no: "2", title: "할 일 체크", desc: "네모를 누르면 체크, 할 일을 누르면 상세가 열려요." },
  { no: "3", title: "수정 · 끝내기", desc: "지난 플랜을 보거나 플랜을 고치고 끝낼 수 있어요." },
];
// 할 일 추가 팝업: 종류 칩 (서버 category는 "USER_" + code)
const KIND_LIST = [
  { code: 'TEXTBOOK', name: '교과서·개념서' },
  { code: 'WORKBOOK', name: '문제집' },
  { code: 'LECTURE', name: '인강' },
  { code: 'PRINT', name: '프린트' },
  { code: 'ETC', name: '기타' },
];
const TIME_PRESETS = [20, 30, 60, 90];   // 예상 시간 빠른 선택(분)
const ADD_MIN = 5;                       // 서버 PlanServiceImpl.ADD_MIN_MINUTES와 같게
const ADD_MAX = 600;                     // 서버 ADD_MAX_MINUTES와 같게
const TITLE_MAX = 100;                   // 서버 TITLE_MAX와 같게
const MEMO_MAX = 1000;                   // 서버 MEMO_MAX와 같게
// "2026-12-08" → "12/8 (화)"
const mdw = (s) => {
  if (!s) return '';
  const d = parseDate(s);
  return `${d.getMonth() + 1}/${d.getDate()} (${DAY_NAMES[d.getDay()][0]})`;
};

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 내신플랜, 이렇게 써요 이 화면에서  */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">내신플랜, 이렇게 써요</h2>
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

/* 팝업: ✕ 지난 내신 플랜 끝난 플랜은 읽기만 할 수 있어요. */
function PastPlansModal({ onClose, plans }) {
  const navigate = useNavigate();
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>지난 내신 플랜 <span className="cm-muted" style={{ fontSize: "14px", fontWeight: 500 }}>{plans.length}개</span></h3>
          <p className="cm-sub">끝난 플랜은 읽기만 할 수 있어요.</p>
          {plans.length === 0 && <p className="cm-muted">지난 플랜이 없어요.</p>}
          {/* 제목과 닫기는 두고 목록만 스크롤 */}
          <div className="pl-pastlist">
          {plans.map((p) => (
            <div key={p.planId} className="cm-ritem pl-pastrow" onClick={() => navigate(`/naesinPlaner/past/${p.planId}`)}>
              <span>
                <span className="cm-badge">종료</span>
                {' '}
                <b>{p.name}</b>
                <span className="cm-muted">{' '}· {p.startDate} ~ {p.endDate}</span>
              </span>
              {' '}
              <span style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <button className="cm-btn cm-sm cm-btn-outline">보기</button>
              </span>
            </div>
          ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 이 플랜을 끝낼까요? */
function EndPlanModal({ onClose, planName, onRead }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>이 플랜을 끝낼까요?</h3>
          <p className="cm-sub">"{planName}" 플랜을 지금 끝내면 지난 플랜으로 옮겨져요. 지난 플랜은 읽기만 할 수 있어요.</p>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", margin: "14px 0" }}>
            <div style={{ padding: "4px 0" }}>· 모든 과목이 함께 끝나요</div>
            <div style={{ padding: "4px 0" }}>· 지금까지 체크한 기록과 남은 할 일은 지난 플랜에 그대로 남아요</div>
            <div style={{ padding: "4px 0" }}>· 끝낸 플랜은 지난 플랜에서 읽기만 할 수 있어요</div>
            <div style={{ padding: "4px 0" }}>· 끝낸 뒤에 새 플랜을 만들 수 있어요</div>
          </div>
          <p className="cm-muted" style={{ marginBottom: "18px" }}>끝낸 플랜은 되돌릴 수 없어요.</p>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>계속 진행</button>
            <button className="cm-btn cm-primary" onClick={onRead}>플랜 끝내기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 11월 16일 (월) 할 일 */
function DayModal({ onClose, day, onToggle }) {
  const navigate = useNavigate();
  const done = day.tasks.filter((t) => t.checked).length;
  const total = day.tasks.reduce((a, t) => a + t.estMinutes, 0);
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>{day.label} 할 일</h3>
          <p className="cm-sub">내신 플랜 · {day.tasks.length}개 · 계획 {fmtMin(total)} · 체크 {done} / {day.tasks.length}</p>
          {day.exams.map((e, ei) => (
            <div key={`exam-${ei}`} className="dt-day">
              <span className="pl-tag" style={{ margin: "0", ...EXAM_TAG_STYLE }}>시험</span>
              {' '}
              <span style={{ flex: 1, fontWeight: 650 }}>{examText(e)}</span>
            </div>
          ))}
          {day.tasks.map((t) => {
            const info = SUBJECT_INFO[t.subject] || {};
            return (
              <div key={t.studyId} className="dt-day cm-link" onClick={() => navigate(`/naesinPlaner/study/detail/${t.studyId}`)}>
                {/* 네모는 체크만 하고 상세로 가지 않는다 */}
                <span className={`pl-check${t.checked ? ' cm-on' : ''}`} role="checkbox" aria-checked={t.checked}
                  onClick={(e) => { e.stopPropagation(); onToggle(t); }}>{t.checked ? '✓' : ''}</span>
                {' '}
                {t.category === 'SUGGEST' && (
                  <span
                      className={`pl-tag${suggestTagClass(t.originType)}`}
                      style={{
                          margin: "0",
                          ...(t.originType === 'LEVEL_TEST'
                              ? LEVEL_TEST_TAG_STYLE
                              : {})
                      }}
                  >
                      {suggestKindName(t.originType)}
                  </span>
                )}
                {' '}
                <span style={{ flex: 1, ...(t.checked ? { textDecoration: "line-through", color: "var(--muted)" } : {}) }}>
                  <span style={{ color: info.text, fontWeight: 650 }}>{info.name}</span>
                  {' '}· {t.title}
                </span>
                <span className="cm-muted" style={{ fontSize: "12px" }}>{fmtMin(t.estMinutes)} ›</span>
              </div>
            );
          })}
          {day.tasks.length === 0 && <p className="cm-muted">이 날은 할 일이 없어요.</p>}
          <div style={{ textAlign: "right", marginTop: "14px" }}>
            <button className="cm-btn cm-primary" onClick={onClose}>확인</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 할 일 추가 내신 플랜에 직접 할 일을 넣어요 · 체크하면 진행률에  */
function AddModal({ subjects, defaultDate, minDate, maxDate, onAdd, onClose }) {
  const [subject, setSubject] = useState(subjects[0] ?? null);
  const [kind, setKind] = useState(KIND_LIST[0].code);
  const [title, setTitle] = useState('');
  const [studyDate, setStudyDate] = useState(defaultDate);
  const [minutes, setMinutes] = useState(30);
  const [memo, setMemo] = useState('');
  const [picked, setPicked] = useState(null);   // 문제풀이 체크를 학생이 직접 바꾼 값 (null: 안 건드림)
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const dateOk = !!studyDate && studyDate >= minDate && studyDate <= maxDate;
  const canAdd = !!subject && title.trim() !== '' && dateOk && !saving;
  // 직접 바꾸기 전에는 종류와 제목으로 정하고, 바꾼 뒤에는 그 값을 그대로 쓴다
  const hasProblem = picked ?? guessHasProblem(kind, title);
  const step = (diff) => setMinutes((m) => Math.min(ADD_MAX, Math.max(ADD_MIN, m + diff)));

  const submit = () => {
    if (!canAdd) return;
    setSaving(true);
    setError('');
    onAdd({ subject, kind, title: title.trim(), hasProblem, studyDate, estMinutes: minutes, memo: memo.trim() || null })
      .then(() => onClose())
      .catch((err) => {
        console.log(err);
        setError('추가하지 못했어요. 입력을 확인하고 다시 눌러 주세요.');
        setSaving(false);
      });
  };

  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>할 일 추가</h3>
          <p className="cm-sub">내신 플랜에 직접 할 일을 넣어요 · 체크하면 진행률에 들어가요</p>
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
          {error && <div style={{ fontSize: "12.5px", marginTop: "8px", color: 'var(--bad)' }}>{error}</div>}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px", paddingTop: "14px", borderTop: "1px solid var(--line)" }}>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary" disabled={!canAdd} style={canAdd ? undefined : { opacity: ".5" }} onClick={submit}>
              {saving ? '추가하는 중…' : '추가'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function NaesinPlanerWeek() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [token, setToken] = useAtom(tokenAtom);
  const [data, setData] = useState(null);                 // null: 아직 응답 전
  const [baseDate, setBaseDate] = useState(new Date());   // 처음엔 오늘
  const [subjectFilter, setSubjectFilter] = useState('ALL'); // ALL / KOREAN / ENGLISH / MATH
  const [selDate, setSelDate] = useState(null);           // 팝업으로 연 날짜
  const [addDate, setAddDate] = useState(null);           // 할 일 추가 팝업을 연 날짜
  const checking = useRef(new Set());                      // 체크 저장 중인 studyId (응답 전 다시 누르기 막음)

  useEffect(() => {
    if (!token) return;
    kaxios(token, setToken)
      .get('/naesinPlaner/week', { params: { type: 'NAESIN', date: fmt(baseDate) } })
      .then((res) => {setData(res.data); console.log(res.data)})
      .catch((err) => console.log(err));
  }, [token, baseDate]);

  if (!data) return null;

  // 이전 주 / 다음 주 (기준 날짜를 ±7일)
  const moveWeek = (diff) => {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + diff);
    setBaseDate(d);
  };

  // 할 일 체크/해제: 화면을 먼저 바꾸고 서버에 저장, 실패하면 되돌린다
  // 바꿀 값(next)을 서버에 보내서, 같은 요청이 겹쳐도 결과가 같다. 응답 전에는 같은 할 일을 다시 누를 수 없다
  const setChecked = (studyId, checked) =>
    setData((prev) => prev && ({
      ...prev,
      studyList: prev.studyList.map((s) => (s.studyId === studyId ? { ...s, checked } : s)),
    }));
  const toggleCheck = (task) => {
    if (checking.current.has(task.studyId)) return;   // 저장 중이면 무시
    checking.current.add(task.studyId);
    const next = !task.checked;
    setChecked(task.studyId, next);
    kaxios(token, setToken)
      .post(CHECK_URL, null, { params: { studyId: task.studyId, checked: next } })   // 서버는 @RequestParam이라 주소 파라미터로
      .catch((err) => {
        console.log(err);
        setChecked(task.studyId, !next);               // 실패하면 원래 값으로
      })
      .finally(() => checking.current.delete(task.studyId));
  };

  const todayStr = fmt(new Date());
  const planStart = parseDate(data.planStartDate);
  const planEnd = parseDate(data.planEndDate);
  const wd = (d) => DAY_NAMES[d.getDay()][0];
  const periodText = `${planStart.getMonth() + 1}월 ${planStart.getDate()}일(${wd(planStart)}) ~ ${planEnd.getMonth() + 1}월 ${planEnd.getDate()}일(${wd(planEnd)})`;
  const planTotal = Math.round((planEnd - planStart) / 86400000) + 1;
  const planElapsed = Math.min(planTotal, Math.max(0, Math.round((parseDate(todayStr) - planStart) / 86400000) + 1));
  const planPct = Math.round((planElapsed / planTotal) * 100);
  const ws = parseDate(data.weekStart);
  const we = parseDate(data.weekEnd);

  // 상단 제목, D-day
  const weekTitle = ws.getMonth() === we.getMonth()
    ? `${ws.getMonth() + 1}월 ${ws.getDate()}일 ~ ${we.getDate()}일`
    : `${ws.getMonth() + 1}월 ${ws.getDate()}일 ~ ${we.getMonth() + 1}월 ${we.getDate()}일`;
  // D-day: 1단계에서 정한 끝나는 날 기준 (시험을 골랐으면 시험이 끝나는 날, 직접 입력이면 플랜 마지막 날)
  const dday = Math.round((parseDate(data.endExamDate ?? data.planEndDate) - parseDate(todayStr)) / 86400000);
  const ddayText = dday > 0 ? `D-${dday}` : dday === 0 ? 'D-Day' : `D+${-dday}`;

  // 주간 점검 배너 (오늘이 속한 주 기준)
  const thisMonday = new Date();
  thisMonday.setDate(thisMonday.getDate() - ((thisMonday.getDay() + 6) % 7));
  const prevMonday = new Date(thisMonday);
  prevMonday.setDate(thisMonday.getDate() - 7);
  const prevSunday = new Date(thisMonday);
  prevSunday.setDate(thisMonday.getDate() - 1);

  // 진행률 링 (과목 필터와 상관없이 이번 주 전체)
  const total = data.studyList.length;
  const checkedAll = data.studyList.filter((s) => s.checked).length;
  const ratio = total ? checkedAll / total : 0;

  // 요일별 할 일 (과목 칩으로 거른다)
  const visible = subjectFilter === 'ALL' ? data.studyList : data.studyList.filter((s) => s.subject === subjectFilter);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(ws);
    d.setDate(ws.getDate() + i);
    const dateStr = fmt(d);
    const tasks = visible.filter((s) => s.studyDate === dateStr);
    const exams = (data.exams ?? []).filter((e) => e.examDate === dateStr
      && (subjectFilter === 'ALL' || !e.subject || e.subject === subjectFilter));
    const doneCnt = tasks.filter((s) => s.checked).length;
    const totalMin = tasks.reduce((a, s) => a + s.estMinutes, 0);
    const remainMin = tasks.filter((s) => !s.checked).reduce((a, s) => a + s.estMinutes, 0);
    const today = dateStr === todayStr;
    return {
      dateStr,
      today,
      dnum: String(d.getDate()),
      dname: DAY_NAMES[d.getDay()],
      label: `${d.getMonth() + 1}월 ${d.getDate()}일 (${DAY_NAMES[d.getDay()][0]})`,
      tasks,
      exams,
      allDone: tasks.length > 0 && doneCnt === tasks.length,
      nextIdx: today ? tasks.findIndex((s) => !s.checked) : -1,   // 오늘의 첫 미완료 = 다음 할 일
      hasAdd: dateStr >= todayStr && dateStr <= data.planEndDate,
      footText: tasks.length ? `${doneCnt}/${tasks.length} 끝` : '할 일 없음',
      footTitle: tasks.length ? (today && remainMin > 0 ? `남은 ${fmtMin(remainMin)}` : fmtMin(totalMin)) : '',
    };
  });
  const selDay = days.find((d) => d.dateStr === selDate);

  // 할 일 추가: 저장되면 이번 주를 다시 불러온다 (다른 주 날짜를 골랐어도 문제없음)
  const addMinDate = data.planStartDate > todayStr ? data.planStartDate : todayStr;
  const addStudy = (body) =>
    kaxios(token, setToken)
      .post('/naesinPlaner/study/add', body)
      .then(() => setBaseDate((d) => new Date(d)));

  const end = () => {
    console.log(data.planId)
    kaxios(token, setToken).post("/naesinPlaner/end", null, { params: {planId:data.planId, type:"NAESIN"}})
      .then(res=>{
        console.log(res)
        navigate(`/naesinPlaner/end/${data.planId}`)
      })
      .catch(err=>{
        console.log(err)
      })
  }

  return (
    <>
      <div className="cm-theme-naesin">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">내신플랜</span>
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
                {data.planName}
                <span className="pl-dday">{ddayText}</span>
              </h1>
              <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
                <span className="cm-qicon">?</span>
                이용 방법
              </button>
            </div>
            <div style={{ marginTop: '8px' }}>
              <div className="cm-muted" style={{ fontSize: '13px' }}>
                {periodText} · 총 {planTotal}일 중 {planElapsed}일째
              </div>
              {/* <div style={{ height: '6px', borderRadius: '3px', background: 'var(--ch-track)', marginTop: '6px', maxWidth: '320px' }}>
                <div style={{ width: `${planPct}%`, height: '100%', borderRadius: '3px', background: 'var(--ch-main)' }} />
              </div> */}
            </div>
          </div>
        </div>
        {data.isWeekCheck && (
          <div className="pl-checkbanner">
            <span className="cm-ic">📅</span>
            <div style={{ flex: 1 }}>
              <b>{thisMonday.getMonth() + 1}/{thisMonday.getDate()}(월) 주간 점검을 아직 안 했어요</b>
              <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "2px" }}>지난주({md(prevMonday)} ~ {md(prevSunday)}) 결과로 이번 주 할 일을 맞춰 보세요. 점검하지 않으면 지금 플랜 그대로 이어져요.</div>
            </div>
            <button className="cm-btn cm-primary cm-sm" onClick={() => navigate('/naesinPlaner/weekCheck')}>점검하기</button>
            <span className="cm-x" title="닫기">✕</span>
          </div>
        )}

        <div className="pl-tbox">
          <div className="pl-weekhead">
            <button aria-label="이전 주" className="pl-arrow" onClick={() => moveWeek(-7)}>‹</button>
            <h2 className="pl-weektitle">{weekTitle}</h2>
            <button aria-label="다음 주" className="pl-arrow" onClick={() => moveWeek(7)}>›</button>
            <div className="cm-pill-toggle">
              <div className="cm-opt cm-on" onClick={() => navigate('/naesinPlaner/week')}>주간</div>
              <div className="cm-opt" onClick={() => navigate('/naesinPlaner/month')}>월간</div>
            </div>
            <div className="pl-acts">
              <button type="button" className="cm-btn cm-sm cm-btn-outline pl-history-btn" title="끝난 내신 플랜을 읽기 전용으로 봐요" onClick={() => setModal('PastPlansModal')}>
                지난 플랜{' '}
                <b>{data.pastPlanList.length}</b>
              </button>
              
              <button type="button" className="cm-btn cm-sm cm-btn-outline" onClick={() => navigate('/naesinPlaner/modify')}>수정하기</button>
              
              <button type="button" className="cm-btn cm-sm cm-btn-outline dt-remove-btn" title="이 플랜을 끝내고 지난 플랜으로 옮겨요" onClick={() => setModal('EndPlanModal')}>끝내기</button>
            </div>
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
        <div className="pl-week">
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
                {it.tasks.map((x, xi) => {
                  const info = SUBJECT_INFO[x.subject] || {};
                  return (
                    <div
                      key={x.studyId}
                      className={`pl-task cm-clickable${x.checked ? ' cm-done' : ''}${xi === it.nextIdx ? ' cm-next' : ''}`}
                      style={{ borderLeftColor: info.bg }}
                      onClick={() => navigate(`/naesinPlaner/study/detail/${x.studyId}`)}
                    >
                      <div className="pl-task-top">
                        {/* 네모는 체크만 하고 상세로 가지 않는다 (카드의 다른 곳을 누르면 상세) */}
                        <span className={`pl-check${x.checked ? ' cm-on' : ''}`} role="checkbox" aria-checked={x.checked}
                          onClick={(e) => { e.stopPropagation(); toggleCheck(x); }}>{x.checked ? '✓' : ''}</span>
                        <div style={{ minWidth: "0", flex: 1 }}>
                          {xi === it.nextIdx && (
                            <div className="pl-next">다음 할 일</div>
                          )}
                          <div className="pl-task-title">{x.title}</div>
                          <div className="pl-task-meta">
                            <span style={{ color: info.text, fontWeight: 650 }}>{info.name}</span>
                            <span>· {fmtMin(x.estMinutes)}</span>
                            {x.category === 'SUGGEST' && (
                              <span
                                  className={`pl-tag${suggestTagClass(x.originType)}`}
                                  style={
                                      x.originType === 'LEVEL_TEST'
                                          ? LEVEL_TEST_TAG_STYLE
                                          : undefined
                                  }
                              >
                                  {suggestKindName(x.originType)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {it.hasAdd && (
                  <button className="pl-addday" onClick={() => { setAddDate(it.dateStr); setModal('AddModal'); }}>+ 할 일 추가</button>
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
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PastPlansModal' && <PastPlansModal plans={data.pastPlanList} onClose={() => setModal(null)} />}
      {modal === 'EndPlanModal' && <EndPlanModal planName={data.planName} onClose={() => setModal(null)} onRead={end}/>}
      {modal === 'DayModal' && selDay && <DayModal day={selDay} onToggle={toggleCheck} onClose={() => setModal(null)} />}
      {modal === 'AddModal' && addDate && (
        <AddModal
          subjects={data.subjects ?? Object.keys(SUBJECT_INFO)}
          defaultDate={addDate}
          minDate={addMinDate}
          maxDate={data.planEndDate}
          onAdd={addStudy}
          onClose={() => setModal(null)} />
      )}
    </>
  );
}
