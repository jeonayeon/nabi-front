import { useEffect, useRef, useState } from 'react';
import { useAtom } from 'jotai';
import Modal from '../common/Modal';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { SITUATION_LIST } from './situationEdits';

/**
 * 플랜 수정하기의 상황 팝업 (내신·정시 같이 씀)
 *   POST /{naesin|jeongsi}Planer/modify/situation  목록과 계산. 서버는 저장하지 않는다
 * [적용]을 누르면 결과를 onApply(이름, 결과, 안내 글)로 넘기고, 화면이 저장 전 수정에 합친다 (situationEdits.js)
 */

const SUBJECT_INFO = {
  KOREAN: { name: '국어', bg: '#d98fa8', text: '#b5577a' },
  ENGLISH: { name: '영어', bg: '#a99bd6', text: '#7a68b8' },
  MATH: { name: '수학', bg: '#8aa3d9', text: '#4f71b8' },
};
const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];
const EXTRA = 30;                        // 하루에 더 하는 시간(분). 서버 SituationPlanner.EXTRA와 같게
const PER_MAX = 600;                     // 서버 MAX_MINUTES와 같게
const NAME_MAX = 100;                    // 서버 ITEM_NAME_MAX와 같게
const SCOPE_MAX = 500;                   // 서버 SCOPE_MAX와 같게
const RANGE_MAX = 1000;                  // 서버 RANGE_MAX와 같게
const TIME_LIST = [0, 30, 60, 90, 120];  // 오늘 가능한 시간(분)
// 범위의 단위 (code는 서버 UNIT_FORMAT과 같게)
const UNIT_LIST = [
  { code: 'PAGE', name: '쪽' },
  { code: 'CHAPTER', name: '단원' },
  { code: 'LESSON', name: '과' },
  { code: 'DAY', name: 'Day' },
  { code: 'ROUND', name: '회' },
  { code: 'LECTURE', name: '강' },
];
const BOOK_LIST = [
  { code: 'PROBLEM', name: '문제집·프린트' },
  { code: 'READ', name: '교과서·개념서' },
  { code: 'LECTURE', name: '인강' },
];
const RANGE_MODES = [
  { code: 'MORE', name: '범위가 늘었어요' },
  { code: 'LESS', name: '범위가 줄었어요' },
  { code: 'NEW', name: '새 교재가 생겼어요' },
];
const PACE_NAMES = { PROBLEM: '문제 풀기', READ: '읽기·외우기' };
const STEP_LIST = [
  { step: 2, name: '시간이 많이 부족해요' },
  { step: 1, name: '조금 부족해요' },
  { step: -1, name: '조금 남아요' },
  { step: -2, name: '많이 남아요' },
];

const mdw = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return `${m}/${d} (${DAY_NAMES[new Date(y, m - 1, d).getDay()]})`;
};
const fmtMin = (m) => (m < 60 ? `${m}분` : m % 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m / 60}시간`);
const sumMin = (list) => list.reduce((a, t) => a + t.nowMinutes, 0);

function Chips({ list, value, onPick }) {
  return (
    <div className="pl-chips">
      {list.map((it) => (
        <button key={it.code} type="button" className={`pl-chip${value === it.code ? ' cm-on' : ''}`} aria-pressed={value === it.code} onClick={() => onPick(it.code)}>
          {it.bg && <span className="cm-dot" style={{ background: it.bg }}></span>}
          {it.name}
        </button>
      ))}
    </div>
  );
}

function Task({ subject, title, right }) {
  const info = SUBJECT_INFO[subject] || {};
  return (
    <>
      <span className="ps-title"><b style={{ color: info.text }}>{info.name}</b> · {title}</span>
      <span className="ps-right">{right}</span>
    </>
  );
}

// 고를 수 있는 할 일 목록
function CheckList({ tasks, picked, onToggle, dateOf }) {
  return (
    <div className="ps-list">
      {tasks.map((t) => (
        <label key={t.studyId} className="ps-row">
          <input type="checkbox" checked={picked.includes(t.studyId)} onChange={() => onToggle(t.studyId)} />
          <Task subject={t.subject} title={t.title} right={`${dateOf ? `${mdw(dateOf(t))} · ` : ''}${fmtMin(t.nowMinutes)}`} />
        </label>
      ))}
    </div>
  );
}

// 빈 시간에 다 안 들어갈 때: 하루 30분까지 더 할지 묻는다
function ExtraAsk({ text, extra, onPick }) {
  return (
    <div className="ps-ask">
      <b>{text}</b>
      <div style={{ margin: '4px 0 8px' }}>하루 {EXTRA}분까지 더 할까요?</div>
      <Chips list={[{ code: 'fill', name: '아니요, 빈 시간에만' }, { code: 'extra', name: `네, 하루 ${EXTRA}분까지 더` }]} value={extra ? 'extra' : 'fill'} onPick={(c) => onPick(c === 'extra')} />
    </div>
  );
}

function Foot({ onBack, onClose, can, label, onDone }) {
  return (
    <div className="pl-mfoot">
      {onBack && <button className="cm-btn cm-btn-outline" onClick={onBack}>← 이전</button>}
      <span style={{ flex: 1 }}></span>
      <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
      <button className="cm-btn cm-primary" disabled={!can} style={can ? undefined : { opacity: '.5' }} onClick={onDone}>{label}</button>
    </div>
  );
}

/* ---------- 밀렸어요 · 오늘 시간이 없어요 ---------- */
// 밀린 할 일을 따라잡는 방법. 하루에 얼마나 더 할지 고른다
function CatchUp({ paces, picked, onBack, onApply, onClose }) {
  const [per, setPer] = useState(paces[0]?.per);
  if (paces.length === 0) {
    return (
      <>
        <p className="cm-muted">남은 기간에 넣을 수 있는 날이 없어요.</p>
        <Foot onBack={onBack} can={false} label="적용" onClose={onClose} />
      </>
    );
  }
  const now = paces.find((p) => p.per === per);
  const mine = now.moves.filter((m) => picked.includes(m.studyId)).length;
  const pushed = now.moves.length - mine;                 // 순서를 지키려고 함께 밀리는 할 일
  const end = (p) => mdw(p.moves[p.moves.length - 1].day); // 서버가 날짜 순서로 준다. 이날 뒤로는 원래 계획 그대로
  const apply = () => onApply('밀린 할 일 따라잡기', { moves: now.moves },
    `밀린 할 일 ${mine}개를 ${end(now)}까지 따라잡아요${now.left.length ? ` · ${now.left.length}개는 남았어요` : ''}`);
  return (
    <>
      <div className="pl-lbl">하루에 얼마나 더 할까요?</div>
      <Chips list={paces.map((p) => ({ code: p.per, name: `${fmtMin(p.per)}쯤 · ${end(p)}까지` }))} value={per} onPick={setPer} />
      <div className="ps-hint">
        {end(now)}까지 따라잡고, 그 뒤는 원래 계획 그대로예요. 가장 많이 늘어나는 날은 {fmtMin(now.most)} 더 해요.
        {now.over > 0 && ` 정해 둔 공부 시간을 넘기는 날이 ${now.over}일 있어요.`}
      </div>
      <div className="pl-lbl">이렇게 옮겨요 <span className="cm-muted">밀린 할 일 {mine}개{pushed > 0 && ` · 함께 밀리는 할 일 ${pushed}개`}</span></div>
      <div className="ps-list">
        {now.moves.map((m) => (
          <div key={m.studyId} className="ps-row"><Task subject={m.task.subject} title={m.task.title} right={<>{fmtMin(m.task.nowMinutes)} · {mdw(m.task.studyDate)} → <b>{mdw(m.day)}</b></>} /></div>
        ))}
      </div>
      {pushed > 0 && <div className="ps-hint">같은 교재의 순서를 지키려고 뒤의 할 일도 조금씩 밀려요.</div>}
      {now.left.length > 0 && <div className="ps-hint">{now.left.length}개는 남은 기간에 넣을 수 없어서 지난 날짜에 그대로 남아요.</div>}
      <Foot onBack={onBack} can label="적용" onClose={onClose} onDone={apply} />
    </>
  );
}

function PlaceBody({ late, first, call, busy, onApply, onClose }) {
  const tasks = first.tasks;
  const [picked, setPicked] = useState(tasks.map((t) => t.studyId));
  const [time, setTime] = useState(late ? null : 0);      // 오늘 가능한 시간. 직접 고르면 null
  const [plan, setPlan] = useState(null);                 // 계산한 결과. 밀렸어요는 { paces }, 오늘 시간이 없어요는 { fill, extra }
  const [extra, setExtra] = useState(false);

  if (tasks.length === 0) {
    return (
      <>
        <p className="cm-muted">{late ? '밀린 할 일이 없어요.' : '오늘 남은 할 일이 없어요.'}</p>
        <Foot can label="확인" onClose={onClose} onDone={onClose} />
      </>
    );
  }

  if (plan && late) return <CatchUp paces={plan.paces} picked={picked} onBack={() => setPlan(null)} onApply={onApply} onClose={onClose} />;

  if (plan) {
    const now = extra ? plan.extra : plan.fill;
    const mine = now.moves.filter((m) => picked.includes(m.studyId));
    const pushed = now.moves.length - mine.length;        // 순서를 지키려고 함께 옮겨지는 할 일
    const more = plan.fill.left.length > 0 && plan.extra.left.length < plan.fill.left.length;
    const apply = () => onApply('오늘 할 일 옮기기', { moves: now.moves },
      `할 일 ${mine.length}개를 옮겼어요${now.left.length ? ` · ${now.left.length}개는 남았어요` : ''}`);
    return (
      <>
        {more
          ? <ExtraAsk text={`빈 시간에 ${plan.fill.left.length}개가 안 들어가요`} extra={extra} onPick={setExtra} />
          : plan.fill.left.length > 0 && <div className="ps-ask"><b>빈 시간에 {plan.fill.left.length}개가 안 들어가요</b><div>하루 {EXTRA}분씩 더 해도 넣을 자리가 없어요. 공부 시간을 늘리거나 할 일을 빼 보세요.</div></div>}
        <div className="pl-lbl">이렇게 옮겨요 <span className="cm-muted">{mine.length}개</span></div>
        {now.moves.length === 0
          ? <p className="cm-muted">옮길 수 있는 할 일이 없어요.</p>
          : (
            <div className="ps-list">
              {now.moves.map((m) => (
                <div key={m.studyId} className="ps-row"><Task subject={m.task.subject} title={m.task.title} right={<>{fmtMin(m.task.nowMinutes)} → <b>{mdw(m.day)}</b></>} /></div>
              ))}
            </div>
          )}
        {pushed > 0 && <div className="ps-hint">같은 교재의 순서를 지키려고 뒤의 할 일 {pushed}개도 함께 옮겨요.</div>}
        {now.left.length > 0 && <div className="ps-hint">못 넣은 {now.left.length}개는 오늘 그대로 남아요.</div>}
        <Foot onBack={() => { setPlan(null); setExtra(false); }} can={now.moves.length > 0} label="적용" onClose={onClose} onDone={apply} />
      </>
    );
  }

  const toggle = (id) => {
    setTime(null);
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };
  // 가능한 시간 안에 들어가는 할 일은 오늘 남기고 나머지를 고른다
  const pickTime = (minutes) => {
    let room = minutes;
    setTime(minutes);
    setPicked(tasks.filter((t) => {
      if (t.nowMinutes > room) return true;
      room -= t.nowMinutes;
      return false;
    }).map((t) => t.studyId));
  };
  const chosen = tasks.filter((t) => picked.includes(t.studyId));
  const go = () => call({ ids: picked }).then((res) => { if (res) setPlan(res); });

  return (
    <>
      {!late && (
        <>
          <div className="pl-lbl">오늘 얼마나 할 수 있어요?</div>
          <Chips list={TIME_LIST.map((m) => ({ code: m, name: m ? fmtMin(m) : '전혀 못 해요' }))} value={time} onPick={pickTime} />
        </>
      )}
      <div className="cm-flex-between">
        <div className="pl-lbl">{late ? '다시 넣을 할 일' : '다른 날로 옮길 할 일'} <span className="cm-muted">{chosen.length}개 · {fmtMin(sumMin(chosen))}</span></div>
        <button type="button" className="ps-link" onClick={() => { setTime(null); setPicked(chosen.length === tasks.length ? [] : tasks.map((t) => t.studyId)); }}>{chosen.length === tasks.length ? '모두 해제' : '모두 선택'}</button>
      </div>
      <CheckList tasks={tasks} picked={picked} onToggle={toggle} dateOf={late ? (t) => t.studyDate : null} />
      <div className="ps-hint">{late ? '매일 조금씩 더 해서 따라잡아요. 같은 교재는 순서를 지켜요.' : '내일부터의 빈 시간에 넣어요. 같은 교재는 순서를 지켜요.'}</div>
      <Foot can={picked.length > 0 && !busy} label={busy ? '계산하는 중…' : late ? '따라잡을 날 찾기' : '옮길 날 찾기'} onClose={onClose} onDone={go} />
    </>
  );
}

/* ---------- 범위가 바뀌었어요 ---------- */
function RangeBody({ first, subjects, call, busy, onApply, onClose }) {
  const items = first.items;
  const [mode, setMode] = useState(items.length ? 'MORE' : 'NEW');
  const [itemId, setItemId] = useState(items[0]?.itemId ?? null);
  const [unit, setUnit] = useState(items[0]?.itemType === 'LECTURE' ? 'LECTURE' : 'PAGE');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState(subjects[0]);
  const [book, setBook] = useState('PROBLEM');
  const [name, setName] = useState('');
  const [plan, setPlan] = useState(null);                 // 계산한 결과 { per, fill, extra }
  const [extra, setExtra] = useState(false);
  const [picked, setPicked] = useState([]);               // 줄일 때 뺄 할 일
  const [scope, setScope] = useState(items[0]?.scopeText ?? '');

  const item = items.find((x) => x.itemId === itemId);
  const isNew = mode === 'NEW';
  const lecture = isNew ? book === 'LECTURE' : item?.itemType === 'LECTURE';
  const reset = () => { setPlan(null); setExtra(false); };
  const pickItem = (id) => {
    const next = items.find((x) => x.itemId === id);
    setItemId(id);
    setUnit(next.itemType === 'LECTURE' ? 'LECTURE' : 'PAGE');
    setPicked([]);
    setScope(next.scopeText ?? '');
    reset();
  };
  const pickMode = (code) => {
    setMode(code);
    setUnit((code === 'NEW' ? book === 'LECTURE' : item?.itemType === 'LECTURE') ? 'LECTURE' : 'PAGE');
    reset();
  };
  const num = (set) => (e) => { set(e.target.value.replace(/\D/g, '').slice(0, 4)); reset(); };

  const a = Number(from);
  const b = Number(to || from);
  const rangeOk = a >= 1 && b >= a && b - a < RANGE_MAX;
  const ready = rangeOk && (!isNew || name.trim() !== '');
  const ask = (per) => {
    const range = { unit, from: a, to: b, ...(per ? { per } : {}), ...(isNew ? { subject, name: name.trim(), bookKind: book } : { itemId }) };
    call({ range }).then((res) => { if (res) setPlan(res); });
  };

  const modeChips = <Chips list={items.length ? RANGE_MODES : RANGE_MODES.slice(2)} value={mode} onPick={pickMode} />;
  const itemSelect = (
    <>
      <div className="pl-lbl">교재</div>
      <select className="cm-input" aria-label="교재" value={itemId ?? ''} onChange={(e) => pickItem(Number(e.target.value))}>
        {items.map((x) => <option key={x.itemId} value={x.itemId}>{SUBJECT_INFO[x.subject]?.name} · {x.name}{x.scopeText ? ` (${x.scopeText})` : ''}</option>)}
      </select>
    </>
  );

  if (mode === 'LESS') {
    const remain = item.remain;
    const scopeChanged = scope.trim() !== (item.scopeText ?? '');
    const apply = () => onApply('범위 줄이기', {
      removes: picked,
      ...(scopeChanged ? { item: { itemId, subject: item.subject, itemType: item.itemType, name: item.name, scopeText: scope.trim(), edited: true } } : {}),
    }, picked.length ? `할 일 ${picked.length}개를 뺐어요` : '범위를 고쳤어요');
    return (
      <>
        {modeChips}
        {itemSelect}
        <div className="cm-flex-between">
          <div className="pl-lbl">이제 안 해도 되는 할 일 <span className="cm-muted">{picked.length} / {remain.length}개</span></div>
          {remain.length > 0 && <button type="button" className="ps-link" onClick={() => setPicked(picked.length === remain.length ? [] : remain.map((t) => t.studyId))}>{picked.length === remain.length ? '모두 해제' : '모두 선택'}</button>}
        </div>
        {remain.length === 0
          ? <p className="cm-muted">이 교재는 남은 할 일이 없어요.</p>
          : <CheckList tasks={remain} picked={picked} dateOf={(t) => t.nowDate} onToggle={(id) => setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))} />}
        <div className="pl-lbl">바뀐 범위 <span className="cm-muted">선택</span></div>
        <input className="cm-input" aria-label="바뀐 범위" placeholder="예) 1~3단원" maxLength={SCOPE_MAX} value={scope} onChange={(e) => setScope(e.target.value)} />
        <Foot can={picked.length > 0 || scopeChanged} label="적용" onClose={onClose} onDone={apply} />
      </>
    );
  }

  const now = plan && (extra ? plan.extra : plan.fill);
  const more = plan && plan.fill.leftText && (plan.extra.tasks.length > 0 && plan.extra.leftText !== plan.fill.leftText);
  const unitName = UNIT_LIST.find((x) => x.code === unit).name;
  const apply = () => {
    const before = isNew ? '' : item.scopeText ?? '';
    onApply(isNew ? '새 교재 넣기' : '범위 늘리기', {
      item: {
        itemId: isNew ? null : itemId,
        subject: isNew ? subject : item.subject,
        itemType: isNew ? (book === 'LECTURE' ? 'LECTURE' : 'BOOK') : item.itemType,
        name: isNew ? name.trim() : item.name,
        scopeText: [before, now.rangeText].filter(Boolean).join(', ').slice(0, SCOPE_MAX),
      },
      tasks: now.tasks,
    }, `할 일 ${now.tasks.length}개를 넣었어요${now.leftText ? ` · 못 넣은 범위: ${now.leftText}` : ''}`);
  };
  const step = (diff) => ask(Math.min(PER_MAX, Math.max(1, plan.per + diff)));
  const perStep = plan && plan.per >= 60 ? 10 : 1;

  return (
    <>
      {modeChips}
      {isNew ? (
        <>
          <div className="pl-lbl">과목</div>
          <Chips list={subjects.map((code) => ({ code, ...SUBJECT_INFO[code] }))} value={subject} onPick={(c) => { setSubject(c); reset(); }} />
          <div className="pl-lbl">종류</div>
          <Chips list={BOOK_LIST} value={book} onPick={(c) => { setBook(c); setUnit(c === 'LECTURE' ? 'LECTURE' : unit === 'LECTURE' ? 'PAGE' : unit); reset(); }} />
          <div className="pl-lbl">교재 이름</div>
          <input className="cm-input" aria-label="교재 이름" placeholder="예) 쎈 수학1" maxLength={NAME_MAX} value={name} onChange={(e) => { setName(e.target.value); reset(); }} />
        </>
      ) : itemSelect}
      <div className="pl-lbl">{isNew ? '공부할 범위' : '더 해야 하는 범위'}</div>
      {!lecture && <Chips list={UNIT_LIST.filter((x) => x.code !== 'LECTURE')} value={unit} onPick={(c) => { setUnit(c); reset(); }} />}
      <div className="ps-range">
        <input className="cm-input" inputMode="numeric" aria-label="시작" placeholder="시작" value={from} onChange={num(setFrom)} />
        <span className="cm-muted">~</span>
        <input className="cm-input" inputMode="numeric" aria-label="끝" placeholder="끝" value={to} onChange={num(setTo)} />
        <span className="cm-muted">{unitName}</span>
      </div>
      {from && to && !rangeOk && <div className="ps-bad">범위의 숫자를 확인해 주세요.</div>}
      {plan && (
        <>
          <div className="pl-lbl">1{unitName === 'Day' ? '일치' : unitName}에 걸리는 시간</div>
          <div className="pl-step" style={{ width: '180px' }}>
            <button type="button" aria-label="시간 줄이기" disabled={busy || plan.per <= 1} onClick={() => step(-perStep)}>−</button>
            <b>{fmtMin(plan.per)}</b>
            <button type="button" aria-label="시간 늘리기" disabled={busy || plan.per >= PER_MAX} onClick={() => step(perStep)}>+</button>
          </div>
          {more
            ? <ExtraAsk text={`빈 시간에 다 안 들어가요 (남는 범위: ${plan.fill.leftText})`} extra={extra} onPick={setExtra} />
            : plan.fill.leftText && <div className="ps-ask"><b>빈 시간에 다 안 들어가요 (남는 범위: {plan.fill.leftText})</b><div>하루 {EXTRA}분씩 더 해도 넣을 자리가 없어요. 공부 시간을 늘리거나 범위를 나눠 보세요.</div></div>}
          {now.tasks.length > 0 && (
            <>
              <div className="pl-lbl">이렇게 넣어요 <span className="cm-muted">{now.tasks.length}개 · {mdw(now.tasks[now.tasks.length - 1].studyDate)}에 {now.leftText ? `${now.rangeText}까지 끝나요` : '다 끝나요'}</span></div>
              <div className="ps-list">
                {now.tasks.map((t, i) => <div key={i} className="ps-row"><Task subject={t.subject} title={t.title} right={<>{fmtMin(t.estMinutes)} · <b>{mdw(t.studyDate)}</b></>} /></div>)}
              </div>
              {now.leftText && <div className="ps-hint">못 넣은 범위: {now.leftText}</div>}
            </>
          )}
        </>
      )}
      {plan
        ? <Foot can={now.tasks.length > 0 && !busy} label={busy ? '계산하는 중…' : '적용'} onClose={onClose} onDone={apply} />
        : <Foot can={ready && !busy} label={busy ? '계산하는 중…' : '넣을 날 찾기'} onClose={onClose} onDone={() => ask()} />}
    </>
  );
}

/* ---------- 시간이 안 맞아요 ---------- */
function PaceBody({ first, call, busy, onApply, onClose }) {
  const list = first.paces.filter((p) => p.count > 0).map((p) => ({ ...p, code: `${p.subject}|${p.kind}`, bg: SUBJECT_INFO[p.subject]?.bg, name: `${SUBJECT_INFO[p.subject]?.name} ${PACE_NAMES[p.kind]}` }));
  const [code, setCode] = useState(list[0]?.code ?? null);
  const [step, setStep] = useState(null);
  const [plan, setPlan] = useState(null);
  const now = list.find((p) => p.code === code);

  if (!now) {
    return (
      <>
        <p className="cm-muted">시간을 맞출 남은 할 일이 없어요.</p>
        <Foot can label="확인" onClose={onClose} onDone={onClose} />
      </>
    );
  }
  const ask = (s) => {
    setStep(s);
    setPlan(null);
    call({ subject: now.subject, pace: now.kind, step: s }).then((res) => { if (res) setPlan(res); });
  };
  const stuck = plan && plan.factor === plan.factorBefore;
  const apply = () => onApply('시간 맞추기', { minutes: plan.minutes, moves: plan.moves, pace: { subject: now.subject, kind: now.kind, factor: plan.factor } },
    `${now.name} 시간을 맞췄어요`);

  return (
    <>
      <div className="pl-lbl">어떤 공부의 시간이 안 맞나요?</div>
      <Chips list={list} value={code} onPick={(c) => { setCode(c); setStep(null); setPlan(null); }} />
      <div className="ps-hint">남은 할 일 {now.count}개 · {fmtMin(now.minutes)}{now.factor !== 1 && ` · 지금은 처음 어림의 ${now.factor}배예요`}</div>
      <div className="pl-lbl">정해진 시간이 어땠나요?</div>
      <Chips list={STEP_LIST.map((s) => ({ code: s.step, name: s.name }))} value={step} onPick={ask} />
      {busy && <p className="cm-muted">계산하는 중…</p>}
      {stuck && <div className="ps-ask"><b>더 {step > 0 ? '늘릴' : '줄일'} 수 없어요</b><div>이미 가장 {step > 0 ? '긴' : '짧은'} 시간으로 맞춰져 있어요.</div></div>}
      {plan && !stuck && (
        <>
          <div className="ps-sum">
            <span>남은 할 일 {now.count}개</span>
            <b>{fmtMin(plan.minutesBefore)} → {fmtMin(plan.minutesAfter)}</b>
          </div>
          {plan.moves.length > 0 && <div className="ps-hint">하루 공부 시간을 넘는 할 일 {plan.moves.length}개는 다른 날로 옮겨요.</div>}
          {plan.over.length > 0 && (
            <div className="ps-ask">
              <b>공부 시간을 넘기는 날이 {plan.over.length}일 있어요</b>
              <div>{plan.over.slice(0, 5).map((o) => `${mdw(o.date)} +${fmtMin(o.minutes)}`).join(' · ')}{plan.over.length > 5 && ` · 그 밖에 ${plan.over.length - 5}일`}</div>
            </div>
          )}
          <div className="ps-hint">저장하면 다음에 만드는 플랜도 이 시간에 맞춰요. 인강, 학습 제안, 직접 넣은 할 일은 바뀌지 않아요.</div>
        </>
      )}
      <Foot can={!!plan && !stuck && !busy} label="적용" onClose={onClose} onDone={apply} />
    </>
  );
}

const BODY = { LATE: PlaceBody, TODAY: PlaceBody, RANGE: RangeBody, PACE: PaceBody };

export default function SituationModal({ type, kind, planId, todo, structure, subjects, onApply, onClose }) {
  const [token, setToken] = useAtom(tokenAtom);
  const [first, setFirst] = useState(null);               // 처음 목록 (null: 아직 응답 전)
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const last = useRef(0);                                 // 빨리 바꾸면 늦게 온 이전 응답은 버린다

  const call = (body) => {
    const no = ++last.current;
    setBusy(true);
    setError('');
    return kaxios(token, setToken)
      .post(`/${type}Planer/modify/situation`, { planId, kind, todo, structure, ...body })
      .then((res) => {
        if (no !== last.current) return null;
        setBusy(false);
        return res.data;
      })
      .catch((err) => {
        console.log(err);
        if (no !== last.current) return null;
        setBusy(false);
        setError('계산하지 못했어요. 잠시 뒤 다시 해 주세요.');
        return null;
      });
  };

  useEffect(() => {
    call({}).then((res) => { if (res) setFirst(res); });
    return () => { last.current += 1; };
  }, []);

  const Body = BODY[kind];
  const apply = (label, result, text) => {
    onApply(label, result, text);
    onClose();
  };

  return (
    <Modal>
      <div className={`cm-dialog-bg cm-show cm-modal-view${type === 'jeongsi' ? ' cm-theme-jeongsi' : ''}`}>
        <div className="cm-dialog cm-modal-view-body" style={{ width: '640px', maxWidth: '94vw' }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>{SITUATION_LIST.find((s) => s.code === kind).name}</h3>
          <p className="cm-sub">[적용]해도 [저장하기] 전까지는 되돌릴 수 있어요.</p>
          {error && <div className="ps-bad" role="alert">{error}</div>}
          {first
            ? <Body late={kind === 'LATE'} first={first} subjects={subjects} call={call} busy={busy} onApply={apply} onClose={onClose} />
            : !error && <p className="cm-muted">불러오는 중…</p>}
        </div>
      </div>
    </Modal>
  );
}
