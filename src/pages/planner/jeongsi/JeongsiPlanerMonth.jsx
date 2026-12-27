import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';
import { suggestKindName, suggestTagClass } from '../../../components/planner/suggestKind';
import SubjectBadge from '../../../components/common/SubjectBadge';

/**
 * 정시 월간 플랜 (3번)
 * URL: /jeongsiPlaner/month
 * 정의서: 준수_통합 플래너_v16 탭
 * GET /jeongsiPlaner/month?date=YYYY-MM-DD 응답으로 화면을 그린다 (주간과 같은 응답 + monthStart, monthEnd).
 * weekStart~weekEnd는 달력 칸 범위(첫 주 월요일 ~ 마지막 주 일요일)라 그 안의 할 일이 다 온다.
 */

/* ---------- 상수 ---------- */
// 레벨테스트 학습 제안 배지 (주간 보기와 같게)
const LEVEL_TEST_TAG_STYLE = { background: '#EFE8F8', color: '#7953A4', borderColor: '#D9C8ED', whiteSpace: 'nowrap' };
const SUBJECT_INFO = {
  KOREAN: { name: '국어', bg: '#d98fa8', text: '#b5577a' },
  ENGLISH: { name: '영어', bg: '#a99bd6', text: '#7a68b8' },
  MATH: { name: '수학', bg: '#8aa3d9', text: '#4f71b8' },
};
// 할 일 체크 저장 API: POST ?studyId=&checked= 로 바꿀 값을 보낸다(서버는 그 값으로 저장)
const CHECK_URL = '/jeongsiPlaner/check';
const DAY_NAMES = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const WEEK_HEAD = ['월', '화', '수', '목', '금', '토', '일'];
const CELL_MAX = 3;   // 칸 하나에 보이는 할 일 수 (넘으면 "+N개")
// 시험 표시 (주간 화면과 같은 색)
const EXAM_TAG_STYLE = { background: 'var(--bad-bg)', color: 'var(--bad)' };
const examText = (e) => `${e.examName}${SUBJECT_INFO[e.subject] ? ` · ${SUBJECT_INFO[e.subject].name}` : ''}`;
// 칸 안 한 줄: 길면 말줄임
const SUB_STYLE = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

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

const STEPS_LIST = [
  { no: "1", title: "주 · 월 넘겨 보기", desc: "위 박스에서 주를 넘기거나 주간/월간을 바꿔 봐요." },
  { no: "2", title: "할 일 체크", desc: "네모를 누르면 체크, 할 일을 누르면 상세가 열려요." },
  { no: "3", title: "수정 · 끝내기", desc: "지난 플랜을 보거나 플랜을 고치고 끝낼 수 있어요." },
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

/* 팝업: ✕ 지난 정시 플랜 끝난 플랜은 읽기만 할 수 있어요. */
function PastPlansModal({ onClose, plans }) {
  const navigate = useNavigate();
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>지난 정시 플랜 <span className="cm-muted" style={{ fontSize: "14px", fontWeight: 500 }}>{plans.length}개</span></h3>
          <p className="cm-sub">끝난 플랜은 읽기만 할 수 있어요.</p>
          {plans.length === 0 && <p className="cm-muted">지난 플랜이 없어요.</p>}
          {/* 제목과 닫기는 두고 목록만 스크롤 */}
          <div className="pl-pastlist">
          {plans.map((p) => (
            <div key={p.planId} className="cm-ritem pl-pastrow" onClick={() => navigate(`/jeongsiPlaner/past/${p.planId}`)}>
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

/* 팝업: ✕ 11월 9일 (월) 할 일 (주간 화면과 같은 모양: 네모는 체크, 줄은 상세) */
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
          <p className="cm-sub">정시 플랜 · {day.tasks.length}개 · 계획 {fmtMin(total)} · 체크 {done} / {day.tasks.length}</p>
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
              <div key={t.studyId} className="dt-day cm-link" onClick={() => navigate(`/jeongsiPlaner/study/detail/${t.studyId}`)}>
                {/* 네모는 체크만 하고 상세로 가지 않는다 */}
                <span className={`pl-check${t.checked ? ' cm-on' : ''}`} role="checkbox" aria-checked={t.checked}
                  onClick={(e) => { e.stopPropagation(); onToggle(t); }}>{t.checked ? '✓' : ''}</span>
                {' '}
                {t.category === 'SUGGEST' && <span className={`pl-tag${suggestTagClass(t.originType)}`} style={{ margin: "0", ...(t.originType === 'LEVEL_TEST' ? LEVEL_TEST_TAG_STYLE : {}) }}>{suggestKindName(t.originType)}</span>}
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

export default function JeongsiPlanerMonth() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [token, setToken] = useAtom(tokenAtom);
  const [data, setData] = useState(null);                 // null: 아직 응답 전
  const [baseDate, setBaseDate] = useState(new Date());   // 보고 있는 달 (처음엔 오늘)
  const [subjectFilter, setSubjectFilter] = useState('ALL'); // ALL / KOREAN / ENGLISH / MATH
  const [selDate, setSelDate] = useState(null);           // 팝업으로 연 날짜
  const checking = useRef(new Set());                      // 체크 저장 중인 studyId (응답 전 다시 누르기 막음)

  useEffect(() => {
    if (!token) return;
    kaxios(token, setToken)
      .get('/jeongsiPlaner/month', { params: { date: fmt(baseDate) } })
      .then((res) => setData(res.data))
      .catch((err) => console.log(err));
  }, [token, baseDate]);

  if (!data) return null;

  // 이전 달 / 다음 달 (그 달 1일로)
  const moveMonth = (diff) => setBaseDate((d) => new Date(d.getFullYear(), d.getMonth() + diff, 1));

  // 할 일 체크/해제: 화면을 먼저 바꾸고 서버에 저장, 실패하면 되돌린다 (주간 화면과 같은 방식)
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
      .post(CHECK_URL, null, { params: { studyId: task.studyId, checked: next } })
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
  const ms = parseDate(data.monthStart);
  const monthTitle = `${ms.getFullYear()}년 ${ms.getMonth() + 1}월`;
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

  // 진행률 링: 과목 필터와 상관없이 이 달(1일~말일) 전체
  const monthTasks = data.studyList.filter((s) => s.studyDate >= data.monthStart && s.studyDate <= data.monthEnd);
  const total = monthTasks.length;
  const checkedAll = monthTasks.filter((s) => s.checked).length;
  const ratio = total ? checkedAll / total : 0;

  // 달력 칸: weekStart(첫 주 월요일)부터 weekEnd(마지막 주 일요일)까지, 7칸씩 한 줄
  const visible = subjectFilter === 'ALL' ? data.studyList : data.studyList.filter((s) => s.subject === subjectFilter);
  const cells = [];
  for (let d = parseDate(data.weekStart); fmt(d) <= data.weekEnd; d.setDate(d.getDate() + 1)) {
    const dateStr = fmt(d);
    const inMonth = dateStr >= data.monthStart && dateStr <= data.monthEnd;
    const inPlan = dateStr >= data.planStartDate && dateStr <= data.planEndDate;
    const tasks = visible.filter((s) => s.studyDate === dateStr);
    const exams = (data.exams ?? []).filter((e) => e.examDate === dateStr
      && (subjectFilter === 'ALL' || !e.subject || e.subject === subjectFilter));
    const doneCnt = tasks.filter((s) => s.checked).length;
    cells.push({
      dateStr,
      dnum: String(d.getDate()),
      label: `${d.getMonth() + 1}월 ${d.getDate()}일 (${DAY_NAMES[d.getDay()][0]})`,
      inMonth,
      inPlan,
      today: dateStr === todayStr,
      tasks,
      exams,
      // 지난 날·오늘은 "체크/전체", 앞으로 올 날은 "N개"
      count: tasks.length === 0 ? '' : dateStr <= todayStr ? `${doneCnt}/${tasks.length}` : `${tasks.length}개`,
    });
  }
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  const selDay = cells.find((c) => c.dateStr === selDate);

  const end = () => {
    kaxios(token, setToken).post("/jeongsiPlaner/end", null, { params: { planId: data.planId } })
      .then(() => navigate(`/jeongsiPlaner/end/${data.planId}`))
      .catch((err) => console.log(err));
  };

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
            <button className="cm-btn cm-primary cm-sm" onClick={() => navigate('/jeongsiPlaner/weekCheck')}>점검하기</button>
            <span className="cm-x" title="닫기">✕</span>
          </div>
        )}
        <div className="pl-tbox">
          <div className="pl-weekhead">
            <button aria-label="이전 달" className="pl-arrow" onClick={() => moveMonth(-1)}>‹</button>
            <h2 className="pl-weektitle">{monthTitle}</h2>
            <button aria-label="다음 달" className="pl-arrow" onClick={() => moveMonth(1)}>›</button>
            <div className="cm-pill-toggle">
              <div className="cm-opt" onClick={() => navigate('/jeongsiPlaner/week')}>주간</div>
              <div className="cm-opt cm-on" onClick={() => navigate('/jeongsiPlaner/month')}>월간</div>
            </div>
            <div className="pl-acts">
              <button type="button" className="cm-btn cm-sm cm-btn-outline pl-history-btn" title="끝난 정시 플랜을 읽기 전용으로 봐요" onClick={() => setModal('PastPlansModal')}>
                지난 플랜{' '}
                <b>{data.pastPlanList.length}</b>
              </button>
              
              <button type="button" className="cm-btn cm-sm cm-btn-outline" onClick={() => navigate('/jeongsiPlaner/modify')}>수정하기</button>
              
              <button type="button" className="cm-btn cm-sm cm-btn-outline dt-remove-btn" title="이 플랜을 끝내고 지난 플랜으로 옮겨요" onClick={() => setModal('EndPlanModal')}>끝내기</button>
            </div>
          </div>
          <div className="pl-filterrow">
            <div aria-label="과목 고르기" className="pl-chips" role="group">
              <span className={`pl-chip${subjectFilter === 'ALL' ? ' cm-on' : ''}`} onClick={() => setSubjectFilter('ALL')}>전체</span>
              {(data.subjects ?? Object.keys(SUBJECT_INFO)).map((code) => {
                const info = SUBJECT_INFO[code] || {};
                return (
                  <span key={code} className={`pl-chip${subjectFilter === code ? ' cm-on' : ''}`} onClick={() => setSubjectFilter(code)}>
                    <span className="cm-dot" style={{ background: info.bg }}></span>
                    {info.name}
                  </span>
                );
              })}
            </div>
            <div className="pl-ring">
              <svg aria-label={`이번 달 할 일 ${Math.round(ratio * 100)}% 끝`} height="40" role="img" viewBox="0 0 46 46" width="40">
                <circle cx="23" cy="23" fill="none" r="18" stroke="var(--ch-track)" strokeWidth="7" />
                <circle cx="23" cy="23" fill="none" r="18" stroke="var(--ch-main)" strokeDasharray={`${(ratio * 113.1).toFixed(1)} 113.1`} strokeLinecap="round" strokeWidth="7" transform="rotate(-90 23 23)" />
              </svg>
              <div>
                <div className="cm-lb">이번 달 할 일</div>
                <div className="cm-ct">
                  <b>{checkedAll}</b>
                  {' '}/ {total}개
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="cm-card">
          <div className="cal-grid" style={{ marginBottom: "6px" }}>
            {WEEK_HEAD.map((h) => (
              <div key={h} style={{ textAlign: "center", fontWeight: 600 }}>{h}</div>
            ))}
          </div>
          {rows.map((row, ri) => (
            <div key={ri} className="cal-grid" style={{ marginBottom: "6px" }}>
              {row.map((c) => {
                // 다른 달의 날: 흐리게 비워 둔다
                if (!c.inMonth) return <div key={c.dateStr} className="cal-cell" style={{ minHeight: "112px", minWidth: 0, opacity: ".35" }}></div>;
                // 이 달이지만 플랜 기간 밖
                if (!c.inPlan) {
                  return (
                    <div key={c.dateStr} className="cal-cell" style={{ minHeight: "112px", minWidth: 0, color: "var(--muted)", background: "transparent" }}>
                      <b style={{ opacity: ".5" }}>{c.dnum}</b>
                      <div style={{ fontSize: "11px", opacity: ".6", marginTop: "4px" }}>플랜 기간 아님</div>
                    </div>
                  );
                }
                const more = c.exams.length + c.tasks.length - CELL_MAX;
                return (
                  <div key={c.dateStr} className={`cal-cell${c.today ? ' cm-today' : ''}`} style={{ minHeight: "112px", minWidth: 0, cursor: "pointer" }}
                    onClick={() => { setSelDate(c.dateStr); setModal('DayModal'); }}>
                    <div className="cm-flex-between" style={{ marginBottom: "4px" }}>
                      <b>
                        {c.dnum}
                        {c.today && <span style={{ color: "var(--accent-text)" }}> 오늘</span>}
                      </b>
                      <span className="cm-muted" style={{ fontSize: "11px" }}>{c.count}</span>
                    </div>
                    {[...c.exams.map((e, ei) => (
                      <div key={`exam-${ei}`} className="cm-sub" style={{ ...SUB_STYLE, background: "var(--bad)" }}>시험 · {examText(e)}</div>
                    )), ...c.tasks.map((t) => {
                      const info = SUBJECT_INFO[t.subject] || {};
                      return (
                        <div key={t.studyId} className="cm-sub" title={`${info.name}·${t.title}`}
                          style={{ ...SUB_STYLE, background: info.bg, opacity: t.checked ? ".55" : undefined }}>
                          {info.name}·{t.title}
                        </div>
                      );
                    })].slice(0, CELL_MAX)}
                    {more > 0 && <div className="cm-muted" style={{ fontSize: "11px" }}>+{more}개 더</div>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PastPlansModal' && <PastPlansModal plans={data.pastPlanList} onClose={() => setModal(null)} />}
      {modal === 'EndPlanModal' && <EndPlanModal planName={data.planName} onClose={() => setModal(null)} onRead={end} />}
      {modal === 'DayModal' && selDay && <DayModal day={selDay} onToggle={toggleCheck} onClose={() => setModal(null)} />}
    </>
  );
}
