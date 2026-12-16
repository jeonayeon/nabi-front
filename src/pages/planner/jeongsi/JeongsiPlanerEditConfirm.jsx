import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAtom } from 'jotai';
import { jeongsiEditAtom, tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';

/**
 * 정시 수정 내용 확인 (15번)
 * URL: /jeongsiPlaner/modify/confirm
 * 정의서: 준수_통합 플래너_v16 탭
 * 플랜 구조(시간 · 쉬는 날 · 비율)를 고쳤을 때만 거친다. 고친 값은 jeongsiEditAtom으로 받는다
 *   POST /jeongsiPlaner/modify/structure/preview  바뀌는 내용 (저장하지 않는다)
 *   POST /jeongsiPlaner/modify/structure          [확정하기]
 */

const SUBJECT_INFO = {
  KOR: { name: '국어', bg: '#d98fa8' },
  ENG: { name: '영어', bg: '#a99bd6' },
  MATH: { name: '수학', bg: '#8aa3d9' },
};
const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일'];
const OVER_LIMIT = 5;   // 시간을 넘긴 날은 많이 넘긴 순서로 5일까지만 적는다
const MOVE_LIMIT = 5;   // 옮겨지는 할 일은 5개까지만 보여주고 나머지는 더보기

/* ---------- 날짜/시간 도우미 ---------- */
const parseDate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// "2026-12-08" → "12/8 (화)"
const mdw = (s) => {
  const d = parseDate(s);
  return `${d.getMonth() + 1}/${d.getDate()} (${WEEKDAYS[(d.getDay() + 6) % 7]})`;
};
const fmtHour = (m) => `${Math.round(m / 6) / 10}시간`;
const fmtMin = (m) => (m < 60 ? `${m}분` : m % 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m / 60}시간`);
const rangeText = (r) => (r.start === r.end ? mdw(r.start) : `${mdw(r.start)} ~ ${mdw(r.end)}`);

// 고치기 전과 뒤를 비교해 바뀐 설정만 한 줄씩 적는다
const changesOf = (base, next) => {
  const list = [];
  WEEKDAYS.forEach((d) => {
    const text = (v) => (v.offWeekdays.includes(d) ? '쉬는 날' : fmtHour(v.dayMinutes[d]));
    if (text(base) !== text(next)) list.push({ name: `${d}요일`, from: text(base), to: text(next) });
  });
  const has = (list2, r) => list2.some((x) => x.start === r.start && x.end === r.end);
  next.offRanges.filter((r) => !has(base.offRanges, r)).forEach((r) => list.push({ name: rangeText(r), from: '공부하는 날', to: '쉬는 날' }));
  base.offRanges.filter((r) => !has(next.offRanges, r)).forEach((r) => list.push({ name: rangeText(r), from: '쉬는 날', to: '공부하는 날' }));
  Object.keys(next.ratio).forEach((c) => {
    if (base.ratio[c] !== next.ratio[c]) list.push({ name: `${SUBJECT_INFO[c]?.name ?? c} 비율`, from: `${base.ratio[c]}%`, to: `${next.ratio[c]}%` });
  });
  return list;
};

export default function JeongsiPlanerEditConfirm() {
  const navigate = useNavigate();
  const [token, setToken] = useAtom(tokenAtom);
  const [atomValue, setHeld] = useAtom(jeongsiEditAtom);
  const [held] = useState(atomValue);              // 확정한 뒤 비워도 화면이 그대로 있게 처음 값을 들고 있는다
  const [from, setFrom] = useState('TODAY');       // 'TODAY' | 'NEXT_MONDAY'
  const [result, setResult] = useState(null);      // 미리보기 (null: 계산하는 중)
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [showAll, setShowAll] = useState(false);   // 옮겨지는 할 일을 전부 펼쳤는지

  const body = () => ({ planId: held.planId, from, structure: held.structure, todo: held.todo });

  useEffect(() => {
    if (!token || !held) return;
    let old = false;                               // 적용할 날을 빨리 바꾸면 늦게 온 이전 응답은 버린다
    setResult(null);
    setError('');
    kaxios(token, setToken)
      .post('/jeongsiPlaner/modify/structure/preview', body())
      .then((res) => { if (!old) setResult(res.data); })
      .catch((err) => {
        console.log(err);
        if (!old) setError('바뀌는 내용을 계산하지 못했어요. 이전 화면에서 고친 값을 확인해 주세요.');
      });
    return () => { old = true; };
  }, [token, from]);

  // 확정하기 전에 새로고침·창 닫기를 하면 브라우저가 물어본다
  useEffect(() => {
    if (!held) return;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  if (!held) return <Navigate to="/jeongsiPlaner/modify" replace />;

  const nextMonday = new Date();
  nextMonday.setDate(nextMonday.getDate() + (7 - ((nextMonday.getDay() + 6) % 7)));
  const canNextWeek = fmt(nextMonday) <= held.planEnd;   // 플랜이 이번 주에 끝나면 고를 수 없다

  const confirm = () => {
    if (saving || !result) return;
    setSaving(true);
    setError('');
    kaxios(token, setToken)
      .post('/jeongsiPlaner/modify/structure', body())
      .then(() => {
        setHeld(null);
        navigate('/jeongsiPlaner/week', { replace: true });
      })
      .catch((err) => {
        console.log(err);
        setError('저장하지 못했어요. 바뀐 내용은 하나도 저장되지 않았어요.');
        setSaving(false);
      });
  };

  const STAT_BOX_LIST = [
    { number: result ? `${result.days}일` : '–', desc: '할 일이 바뀌는 날' },
    { number: result ? `+${result.added}` : '–', desc: '새로 들어가는 할 일' },
    { number: result ? `−${result.removed}` : '–', desc: '빠지는 할 일' },
    { number: result ? `${result.moved}` : '–', desc: '날짜가 옮겨지는 할 일' },
  ];
  const changes = changesOf(held.base, held.structure);
  const moves = result?.moves ?? [];
  const over = [...(result?.over ?? [])].sort((a, b) => b.minutes - a.minutes);
  const canConfirm = !!result && !saving;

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
                바뀌는 내용을 확인해요
              </h1>
            </div>
            <p>정시 플랜 수정 · 맞으면 [확정하기]를 눌러 주세요. 확정하기 전에는 지금 플랜 그대로예요.</p>
          </div>
        </div>
        <div className="pl-imp">
          <div className="cm-card">
            <div className="pl-imp-h">
              <span className="cm-n">1</span>
              <b>플랜 구조를 이렇게 고쳤어요</b>
            </div>
            {changes.map((c) => (
              <div key={c.name} style={{ padding: "4px 0" }}>
                <b>{c.name}</b>{' '}
                <span className="cm-muted">{c.from} →</span> {c.to}
              </div>
            ))}
            {held.todoCount > 0 && <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "6px" }}>할 일 · 학습 제안 탭에서 고친 {held.todoCount}개도 함께 적용돼요.</div>}
          </div>
          <div className="cm-card">
            <div className="pl-imp-h">
              <span className="cm-n">2</span>
              <b>할 일은 이렇게 바뀌어요</b>
              <span className="cm-muted" style={{ fontSize: "12.5px" }}>확정 전에는 아무것도 바뀌지 않아요</span>
            </div>
            <div className="pl-lbl" style={{ marginTop: "6px" }}>언제부터 적용할까요?</div>
            <div className="cm-pill-toggle" style={{ marginBottom: "12px" }}>
              <div className={`cm-opt${from === 'TODAY' ? ' cm-on' : ''}`} onClick={() => { if (!saving) setFrom('TODAY'); }}>오늘부터</div>
              {canNextWeek && (
                <div className={`cm-opt${from === 'NEXT_MONDAY' ? ' cm-on' : ''}`} onClick={() => { if (!saving) setFrom('NEXT_MONDAY'); }}>다음 주 월요일부터</div>
              )}
            </div>
            {error && <div style={{ color: "var(--bad)", fontSize: "13px", marginBottom: "10px" }}>{error}</div>}
            <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(4,1fr)", gap: "10px" }}>
              {STAT_BOX_LIST.map((it) => (
                <div key={it.desc} className="cm-stat-box">
                  <div className="cm-number">{it.number}</div>
                  <div className="cm-muted">{it.desc}</div>
                </div>
              ))}
            </div>
            {!result && !error && <div className="cm-muted" style={{ marginTop: "10px", fontSize: "13px" }}>바뀌는 내용을 계산하고 있어요…</div>}
            {result?.resized > 0 && <div style={{ marginTop: "10px", fontSize: "13px" }}>비율에 맞춰 예상 시간이 바뀌는 할 일이 <b>{result.resized}개</b> 있어요.</div>}
            {result && result.moved === 0 && result.resized === 0 && (
              <div className="cm-muted" style={{ marginTop: "10px", fontSize: "13px" }}>날짜나 시간이 바뀌는 할 일은 없어요. 남는 시간은 플랜에서 할 일과 학습 제안을 넣어 채울 수 있어요.</div>
            )}
            {moves.length > 0 && (
              <>
                <div className="pl-lbl" style={{ marginTop: "14px" }}>날짜가 옮겨지는 할 일</div>
                {(showAll ? moves : moves.slice(0, MOVE_LIMIT)).map((m, i) => (
                  <div key={i} className="cm-flex-between" style={{ padding: "5px 0", fontSize: "13px" }}>
                    <span>
                      <span className="cm-dot" style={{ background: SUBJECT_INFO[m.subject]?.bg }}></span>
                      {m.title}
                    </span>
                    <span style={{ whiteSpace: "nowrap" }}><span className="cm-muted">{mdw(m.from)} →</span> {mdw(m.to)}</span>
                  </div>
                ))}
                {moves.length > MOVE_LIMIT && (
                  <button className="cm-btn cm-sm cm-ghost" style={{ width: "100%", marginTop: "8px" }} type="button" onClick={() => setShowAll((prev) => !prev)}>
                    {showAll ? '접기 ▲' : `더보기 (${moves.length - MOVE_LIMIT}) ▼`}
                  </button>
                )}
              </>
            )}
            {over.length > 0 && (
              <div style={{ background: "var(--cm-amber-l)", color: "var(--cm-amber)", borderRadius: "10px", padding: "12px 14px", fontSize: "12.5px", marginTop: "12px" }}>
                <b>⚠ 공부 시간을 넘긴 날이 {over.length}일 있어요</b>
                <div style={{ marginTop: "4px" }}>
                  {over.slice(0, OVER_LIMIT).map((o) => `${mdw(o.date)} ${o.off ? `쉬는 날인데 ${fmtMin(o.minutes)}` : `+${fmtMin(o.minutes)}`}`).join(' · ')}
                  {over.length > OVER_LIMIT && ` · 그 밖에 ${over.length - OVER_LIMIT}일`}
                </div>
                <div style={{ marginTop: "4px" }}>이대로 확정해도 돼요. 줄이려면 이전 화면에서 시간을 늘리거나 할 일을 빼 주세요.</div>
              </div>
            )}
            <div className="cm-muted" style={{ fontSize: "12px", marginTop: "10px" }}>이미 체크한 할 일과 지난 날짜, 직접 넣은 할 일은 바뀌지 않아요. 같은 교재는 순서를 지켜서 옮겨요.</div>
          </div>
        </div>
        <div className="pl-imp-foot">
          <button className="cm-btn cm-btn-outline" disabled={saving} onClick={() => navigate('/jeongsiPlaner/modify')}>← 이전</button>
          <button className="cm-btn cm-primary" disabled={!canConfirm} style={canConfirm ? undefined : { opacity: ".5" }} onClick={confirm}>
            {saving ? '저장하는 중…' : '확정하기'}
          </button>
        </div>
      </div>
    </>
  );
}
