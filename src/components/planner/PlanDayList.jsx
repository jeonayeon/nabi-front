import { useState } from 'react';
import { suggestKindName, suggestTagClass } from './suggestKind';

/**
 * 플랜 만들기 · 날짜별 할 일 목록 (내신·정시 공통)
 * - SubjectDayList : 과목별 플랜 확인 화면. 한 과목을 구간 → 날짜로 보여 준다. 구간이 길면 주별로 한 번 더 접는다
 * - DraftDayList   : 초안 확인 화면. 모든 과목을 합쳐 주 → 날짜로 보여 준다
 */

const SUBJECT_META = {
  KOREAN: { name: '국어', color: '#d98fa8' },
  ENGLISH: { name: '영어', color: '#a99bd6' },
  MATH: { name: '수학', color: '#8aa3d9' },
};
const nameOfSubject = (code) => SUBJECT_META[code]?.name ?? code;
const LONG_SECTION_DAYS = 10;     // 구간이 이보다 길면 주별로 접는다
const fmtMD = (s) => `${Number(s.slice(5, 7))}/${Number(s.slice(8, 10))}`;
const fmtMin = (m) => {
  if (m < 60) return `${m}분`;
  return m % 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m / 60}시간`;
};
const sumMinutes = (todos) => todos.reduce((a, t) => a + t.minutes, 0);

/** 월요일마다 끊어 주별로 묶는다 */
const byWeek = (days) => {
  const weeks = [];
  days.forEach(d => {
    if (!weeks.length || d.weekday === '월') weeks.push([]);
    weeks[weeks.length - 1].push(d);
  });
  return weeks;
};

/** 여러 개를 따로 펼치고 접는다 */
function useOpen(first) {
  const [open, setOpen] = useState(() => new Set(first));
  const toggle = (id) => setOpen(prev => {
    const next = new Set(prev);
    if (!next.delete(id)) next.add(id);
    return next;
  });
  const setAll = (ids, on) => setOpen(prev => {
    const next = new Set(prev);
    ids.forEach(id => (on ? next.add(id) : next.delete(id)));
    return next;
  });
  return { open, toggle, setAll };
}

const Caret = ({ on }) => <span className="pd-car" aria-hidden="true">{on ? '▲' : '▼'}</span>;

function WeekHead({ no, days, todos, on, onClick, extra }) {
  return (
    <button type="button" className="pd-wk" aria-expanded={on} onClick={onClick}>
      <span className="pd-wk-t"><b>{no}주</b>{fmtMD(days[0].date)} ~ {fmtMD(days[days.length - 1].date)}{extra}</span>
      <span className="pd-n">할 일 {todos.length}개 · {fmtMin(sumMinutes(todos))}</span>
      <Caret on={on} />
    </button>
  );
}

const TodoTag = ({ todo }) => {
  if (!todo.seedId) return null;
  if (todo.originType === 'LEVEL_TEST') return <span className="pl-tag cm-lt pd-lt">레벨테스트</span>;
  return <span className={`pl-tag${suggestTagClass(todo.originType)}`}>{suggestKindName(todo.originType)}</span>;
};

function DayRow({ day, todos, left, emptyText, eveText, changes, showSubject }) {
  return (
    <div className="pd-day">
      <div className="pd-date">
        {fmtMD(day.date)} ({day.weekday})
        {eveText && <div className="pd-eve">{eveText}</div>}
      </div>
      <div className="pd-list">
        {todos.length === 0 && <div className="pd-none">{emptyText}</div>}
        {todos.map((t, i) => (
          <div key={i} className="pd-todo">
            <i style={{ background: SUBJECT_META[t.subject]?.color ?? '#999' }}></i>
            <span>{showSubject && <b className="pd-sub">{nameOfSubject(t.subject)}</b>}{t.title} <TodoTag todo={t} /></span>
            <em>{fmtMin(t.minutes)}</em>
          </div>
        ))}
        {changes && (
          <div className="pd-chg">
            바뀐 시간: {changes.map(c => `${nameOfSubject(c.subject)} ${fmtMin(c.before)} → ${fmtMin(c.after)}`).join(' · ')}
          </div>
        )}
      </div>
      <div className="pd-sum">
        {todos.length > 0 && <b>{fmtMin(sumMinutes(todos))}</b>}
        {left > 0 && <small>{fmtMin(left)} 남아요</small>}
      </div>
    </div>
  );
}

/** 할 일이 없는 날의 이유 */
const whyEmpty = (day, code) => {
  if (day.off) return '쉬는 날이에요';
  if (!day.available) return '공부할 시간이 없는 날이에요';
  const codes = Object.keys(day.minutes ?? {});
  if (code && day.eve && !codes.includes(code)) {
    const names = codes.map(nameOfSubject).join('·');
    return `${names} 시험 전날이라 다른 과목은 쉬어요`;
  }
  return '할 일이 없는 날이에요';
};

/** sections: 과목별 플랜의 구간, lineOf(sec): 구간에서 할 범위 문구 목록, days: 날짜별 할 일 */
export function SubjectDayList({ code, sections, days, lineOf }) {
  const { open, toggle, setAll } = useOpen(['s0', 's0w0']);
  const ids = sections.map((_, i) => `s${i}`);
  const allOpen = ids.every(id => open.has(id));
  const todosOf = (day) => (day.slots ?? []).filter(t => t.subject === code);
  const row = (day) => {
    const todos = todosOf(day);
    return (
      <DayRow key={day.date} day={day} todos={todos} emptyText={whyEmpty(day, code)}
        left={todos.length ? (day.minutes?.[code] ?? 0) - sumMinutes(todos) : 0}
        eveText={day.eve && day.minutes?.[code] != null ? '시험 전날' : ''} />
    );
  };

  return (
    <div className="cm-card">
      <div className="cm-flex-between">
        <div className="cm-section-title" style={{ margin: 0 }}>날짜별 할 일</div>
        <button type="button" className="cm-btn cm-btn-outline cm-sm" onClick={() => setAll(ids, !allOpen)}>{allOpen ? '모두 접기' : '모두 펼치기'}</button>
      </div>
      <div className="cm-muted" style={{ margin: "6px 0 12px" }}>
        구간을 누르면 날짜마다 할 일이 나와요. 초안에서 다른 과목과 합치면 날짜와 시간이 조금 바뀔 수 있어요.
      </div>
      {sections.map((sec, i) => {
        const id = ids[i], on = open.has(id);
        const list = days.filter(d => sec.startDate <= d.date && d.date <= sec.endDate);
        const todos = list.flatMap(todosOf);
        const lines = lineOf(sec);
        return (
          <div key={sec.sectionNo} className="pd-sec">
            <button type="button" className="pd-h" aria-expanded={on} onClick={() => toggle(id)}>
              <span className="cm-badge">{sec.sectionNo}</span>
              <span className="pd-term">{fmtMD(sec.startDate)} ~ {fmtMD(sec.endDate)}</span>
              <span className="pd-goal">
                <b>{sec.goal}</b>
                {sec.kind === 'FINAL_CHECK' && <span className="cm-badge" style={{ marginLeft: "6px" }}>시험 직전 점검</span>}
                <span className="cm-muted pd-lines">{lines.length ? lines.join(' · ') : '이 구간에 배정된 학습이 없어요'}</span>
              </span>
              <span className="pd-n">할 일 {todos.length}개<br />{fmtMin(sumMinutes(todos))}</span>
              <Caret on={on} />
            </button>
            {on && (
              <div className="pd-b">
                {list.length <= LONG_SECTION_DAYS ? list.map(row) : byWeek(list).map((week, w) => {
                  const wid = `${id}w${w}`, won = open.has(wid);
                  return (
                    <div key={wid}>
                      <WeekHead no={w + 1} days={week} todos={week.flatMap(todosOf)} on={won} onClick={() => toggle(wid)} />
                      {won && week.map(row)}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** days: 초안의 날짜별 할 일, changes: changedDays() 결과 (과목별 플랜과 견줄 수 없으면 빈 객체) */
export function DraftDayList({ days, changes }) {
  const { open, toggle, setAll } = useOpen(['w0']);
  const [onlyChanged, setOnlyChanged] = useState(false);
  const weeks = byWeek(days);
  const ids = weeks.map((_, i) => `w${i}`);
  const allOpen = ids.every(id => open.has(id));
  const changedCount = Object.keys(changes).length;

  return (
    <div className="cm-card">
      <div className="cm-flex-between">
        <div className="cm-section-title" style={{ margin: 0 }}>날짜별 할 일</div>
        <button type="button" className="cm-btn cm-btn-outline cm-sm" onClick={() => setAll(ids, !allOpen)}>{allOpen ? '모두 접기' : '모두 펼치기'}</button>
      </div>
      <div className="cm-muted" style={{ margin: "6px 0 12px" }}>
        모든 과목을 합친 일정이에요. 주를 누르면 날짜마다 할 일이 나와요.
      </div>
      {changedCount > 0 && (
        <div className="pd-note">
          <span>
            과목별 플랜에서 본 것과 공부 시간이 다른 날이 <b>{changedCount}일</b> 있어요.
            남는 시간에 학습 제안을 먼저 넣고, 그래도 남은 시간은 모자란 과목에 줬기 때문이에요.
          </span>
          <button type="button" className="cm-btn cm-btn-outline cm-sm"
            onClick={() => { if (!onlyChanged) setAll(ids, true); setOnlyChanged(v => !v); }}>
            {onlyChanged ? '전체 보기' : '바뀐 날만 보기'}
          </button>
        </div>
      )}
      <div className="pd-sec">
        {weeks.map((week, w) => {
          const id = ids[w], on = open.has(id);
          const count = week.filter(d => changes[d.date]).length;
          if (onlyChanged && count === 0) return null;
          return (
            <div key={id}>
              <WeekHead no={w + 1} days={week} todos={week.flatMap(d => d.slots ?? [])} on={on} onClick={() => toggle(id)}
                extra={count > 0 && <span className="pd-cnt">바뀐 날 {count}일</span>} />
              {on && week.filter(d => !onlyChanged || changes[d.date]).map(d => (
                <DayRow key={d.date} day={d} todos={d.slots ?? []} left={d.spare ?? 0} emptyText={whyEmpty(d)} showSubject
                  eveText={d.eve ? `${Object.keys(d.minutes ?? {}).map(nameOfSubject).join('·')} 시험 전날` : ''}
                  changes={changes[d.date]} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
