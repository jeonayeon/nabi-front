import { useState, useEffect } from 'react';
import AiWaiting from '../../../components/common/AiWaiting';
import { useNavigate } from 'react-router-dom';
import { useAtom } from 'jotai';
import Modal from '../../../components/common/Modal';
import { jeongsiMake1Atom, jeongsiMake2Atom, jeongsiMake3Atom, jeongsiMake4Atom, tokenAtom } from '../../../atoms';
import { creditShortText } from '../../../components/planner/planCredit';
import { kaxios } from '../../../config';
import { buildDraftBody, fetchPlanDays } from '../../../components/planner/planDaysData';

/**
 * 정시 플랜 만들기 3단계 · 일정·시간 배분 (10번)
 * URL: /jeongsiPlaner/make/time
 * 정의서: 준수_통합 플래너_v16 탭
 * 2단계 AI 비율 제안을 받아 요일별 시간·쉬는 날·과목 비율을 정한다. 입력값은 jeongsiMake3Atom에 저장한다.
 */

/* ---------- 상수·헬퍼 ---------- */
const SUBJECT_META = {
  KOREAN: { name: '국어', color: '#d98fa8' },
  ENGLISH: { name: '영어', color: '#a99bd6' },
  MATH: { name: '수학', color: '#8aa3d9' },
};

const fmtHours = (n) => Math.round(n * 10) / 10;

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const dayDiff = (a, b) => {   // b - a (일)
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
};
const fmtMD = (s) => `${Number(s.slice(5, 7))}/${Number(s.slice(8, 10))}`;
const addDays = (s, n) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

const DAYS = ['월', '화', '수', '목', '금', '토', '일'];
const weekdayOf = (s) => {   // 'YYYY-MM-DD' → '월'~'일'
  const [y, m, d] = s.split('-').map(Number);
  return DAYS[(new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7];
};
// 0, 30, 60, ... 720분(12시간). 하루 최대를 바꾸려면 length만 고치면 된다
const TIME_OPTIONS = Array.from({ length: 25 }, (_, i) => i * 30);

const CHIP_LIST_M = [
  { on: false, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: true, chip: "기타" },
];

/* 팝업: ✕ AI 오류 신고 과목 간 시간 배분 제안 어떤 점이 틀렸나요? 하나만 */
function ReportModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">과목 간 시간 배분 제안</p>
          <div className="pl-lbl" style={{ marginTop: "4px" }}>
            어떤 점이 틀렸나요?{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>하나만 골라 주세요</span>
          </div>
          <div className="pl-chips">
            {CHIP_LIST_M.map((it, i) => (
              <span key={i} className={`pl-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</span>
            ))}
          </div>
          <div className="pl-lbl">
            자세히 알려 주세요{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>선택</span>
          </div>
          <textarea className="cm-input" placeholder="예) 영어가 약점인데 비율이 가장 낮아요" rows="3" />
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

export default function JeongsiPlanerMakeTime() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const navigate = useNavigate();
  const [jeongsiMake2] = useAtom(jeongsiMake2Atom);
  const [jeongsiMake3, setJeongsiMake3] = useAtom(jeongsiMake3Atom);

  const [offStart, setOffStart] = useState('');
  const [offEnd, setOffEnd] = useState('');
  const [offError, setOffError] = useState('');
  const [jeongsiMake1] = useAtom(jeongsiMake1Atom);
  const [jeongsiMake4, setJeongsiMake4] = useAtom(jeongsiMake4Atom);
  const [token, setToken] = useAtom(tokenAtom);
  const [planLoading, setPlanLoading] = useState(false);
  const [planDone, setPlanDone] = useState(0);      // 끝난 과목 수 (로딩 화면의 n/3)
  const [planError, setPlanError] = useState('');

  const ratio = jeongsiMake2?.ratio;
  const proposal = ratio?.ratios ?? [];
  const sig = JSON.stringify(proposal.map(r => [r.subject, r.pct]));   // 제안이 바뀌었는지 보는 표
  const baseline = Object.fromEntries(proposal.map(r => [r.subject, r.pct]));

  // 저장된 수정값이 지금 제안에서 나온 게 아니면 제안값으로 새로 시작한다
  const synced = (prev) =>
    prev?.fromSig === sig ? prev : { ...prev, fromSig: sig, pcts: baseline, edited: [] };
  useEffect(() => { setJeongsiMake3(prev => synced(prev)); }, [sig]);

  const cur = synced(jeongsiMake3);
  const dayMinutes = cur.dayMinutes ?? {};   // 안 고른 요일은 0
  const offWeekdays = cur.offWeekdays ?? [];
  const offRanges = cur.offRanges ?? [];
  // 쉬는 요일은 저장된 시간이 있어도 0으로 본다 (쉬는 요일을 풀면 원래 값이 돌아온다)
  const effMinutes = (d) => (offWeekdays.includes(d) ? 0 : (dayMinutes[d] ?? 0));
  const totalMinutes = DAYS.reduce((a, d) => a + effMinutes(d), 0);
  const weekHours = totalMinutes / 60;

  // 날짜로 빼기 가능한 범위: 오늘 ~ 가장 늦은 시험일
  const minDate = todayStr();
  const examDates = (jeongsiMake1?.exam?.subjects ?? []).map(s => s.examDate).filter(Boolean).sort();
  const maxDate = examDates[examDates.length - 1];

  const setDay = (day, minutes) =>
    setJeongsiMake3(prev => ({ ...prev, dayMinutes: { ...(prev?.dayMinutes ?? {}), [day]: minutes } }));

  const toggleOffDay = (d) => setJeongsiMake3(prev => {
    const list = prev?.offWeekdays ?? [];
    return { ...prev, offWeekdays: list.includes(d) ? list.filter(x => x !== d) : [...list, d] };
  });
  const addOffRange = () => {
    if (!offStart) { setOffError('시작하는 날을 골라 주세요'); return; }
    const start = offStart;
    const end = offEnd || offStart;
    if (end < start) { setOffError('끝나는 날이 시작하는 날보다 빨라요'); return; }
    if (dayDiff(start, end) + 1 > 14) { setOffError('한 번에 14일까지 뺄 수 있어요'); return; }
    if (start < minDate || (maxDate && end > maxDate)) { setOffError('플랜 기간 안의 날짜만 뺄 수 있어요'); return; }
    if (offRanges.some(r => start <= r.end && r.start <= end)) { setOffError('이미 뺀 날짜와 겹쳐요'); return; }
    setJeongsiMake3(prev => ({
      ...prev,
      offRanges: [...(prev?.offRanges ?? []), { start, end }].sort((a, b) => (a.start < b.start ? -1 : 1)),
    }));
    setOffStart(''); setOffEnd(''); setOffError('');
  };
  const removeOffRange = (start) =>
    setJeongsiMake3(prev => ({ ...prev, offRanges: (prev?.offRanges ?? []).filter(r => r.start !== start) }));

  const rows = proposal.map(r => ({ code: r.subject, pct: cur.pcts[r.subject] ?? 0 }));
  const sum = rows.reduce((a, r) => a + r.pct, 0);
  const single = rows.length === 1;
  const changed = rows.some(r => r.pct !== baseline[r.code]);

  const step = (code, delta) => setJeongsiMake3(prev => {
    const s = synced(prev);
    const next = Math.min(100, Math.max(0, (s.pcts[code] ?? 0) + delta));
    if (next === s.pcts[code]) return s;
    return { ...s, pcts: { ...s.pcts, [code]: next }, edited: [...new Set([...(s.edited ?? []), code])] };
  });
  // 범위에 필요한 시간(2단계에서 AI가 어림)과 지금 고른 시간을 과목별로 비교한다. 모자라도 막지 않고 안내만 한다
  // 쓸 수 있는 시간 = 플랜 시작일(지났으면 오늘)부터 그 과목 시험 전날(시험이 없으면 플랜 마지막 날)까지,
  //                  쉬는 요일·뺀 날짜를 빼고 요일별 시간을 더한 것 × 과목 비율
  const availHours = (code) => {
    const examDate = (jeongsiMake1?.exam?.subjects ?? []).find(s => s.subjectCode === code)?.examDate;
    const planStart = jeongsiMake1?.planStart;
    const start = planStart && planStart > minDate ? planStart : minDate;
    const end = examDate ? addDays(examDate, -1) : jeongsiMake1?.planEnd;
    if (!end || end < start) return 0;
    let minutes = 0;
    for (let d = start; d <= end; d = addDays(d, 1)) {
      if (offRanges.some(r => r.start <= d && d <= r.end)) continue;
      minutes += effMinutes(weekdayOf(d));
    }
    return minutes * (cur.pcts?.[code] ?? 0) / 100 / 60;
  };
  // 과목별 값을 더해 하나로 비교한다 (어림이 있는 과목만). 쉬는 요일·뺀 날짜는 availHours에 이미 들어 있다
  const needRows = rows
    .map(({ code }) => ({ code, need: (jeongsiMake2?.needTime?.subjects ?? []).find(n => n.subject === code) }))
    .filter(r => r.need?.hours);
  const needTotal = needRows.reduce((a, r) => a + r.need.hours, 0);
  const haveTotal = needRows.reduce((a, r) => a + availHours(r.code), 0);
  const needRough = needRows.some(r => r.need.rough);
  const haveRounded = Math.round(haveTotal);   // 과목 비율을 곱해서 소수가 나오므로 정수로 보여 주고, 비교도 보이는 숫자로 한다
  // 시험 전날까지 실제로 공부하는 날 수 (쉬는 요일·뺀 날짜 제외). 과목마다 시험일이 다르면 가장 늦은 시험 기준
  const studyDays = (() => {
    const ends = needRows.map(r => ((jeongsiMake1?.exam?.subjects ?? []).find(s => s.subjectCode === r.code)?.examDate))
      .map(e => (e ? addDays(e, -1) : jeongsiMake1?.planEnd)).filter(Boolean).sort();
    const end = ends[ends.length - 1];
    const planStart = jeongsiMake1?.planStart;
    const start = planStart && planStart > minDate ? planStart : minDate;
    let n = 0;
    if (end) for (let d = start; d <= end; d = addDays(d, 1)) {
      if (!offRanges.some(r => r.start <= d && d <= r.end) && effMinutes(weekdayOf(d)) > 0) n += 1;
    }
    return n;
  })();
  const showShort = totalMinutes > 0 && needRows.length > 0 && haveRounded < needTotal;

  const resetToProposal = () =>
    setJeongsiMake3(prev => ({ ...prev, fromSig: sig, pcts: baseline, edited: [] }));

  // 과목 하나의 플랜 생성 요청 본문. 이 값이 그대로 캐시 키가 된다
  const buildPlanBody = (code) => {
    const sub = (jeongsiMake2?.interp?.subjects ?? []).find(s => s.subject === code);
    const exam = (jeongsiMake1?.exam?.subjects ?? []).find(s => s.subjectCode === code);
    const pct = cur.pcts?.[code] ?? 0;
    return {
      today: todayStr(),
      planStart: jeongsiMake1?.planStart,
      planEnd: jeongsiMake1?.planEnd,
      subject: code,
      examDate: exam?.examDate ?? null,
      ratioPct: pct,
      weeklyMinutes: Math.round(totalMinutes * pct / 100),
      items: (sub?.items ?? []).map((it, i) => ({ ...it, itemKey: it.itemKey ?? `${code}-${i + 1}` })),
      wish: jeongsiMake2?.books?.[code]?.wish ?? '',
    };
  };

  // [다음]: 과목마다 한 번씩 동시에 부르고, 모두 끝나면 다음 화면으로 간다
  const goNext = async () => {
    if (planLoading) return;
    setPlanError('');
    setPlanDone(0);
    setPlanLoading(true);
    const saved = jeongsiMake4?.subjects ?? {};

    const results = await Promise.all(rows.map(async ({ code }) => {
      const body = buildPlanBody(code);
      const key = JSON.stringify(body);
      // 입력이 지난번과 같으면 AI를 다시 부르지 않는다
      if (saved[code]?.key === key && saved[code]?.result) {
        setPlanDone(d => d + 1);
        return { code, key, result: saved[code].result, ok: true, cached: true };
      }
      try {
        const res = await kaxios(token, setToken).post('/jeongsiPlaner/plan', body);
        const result = res.data;
        if (!result || !Array.isArray(result.sections)) throw new Error('플랜 응답 모양이 이상해요');
        setPlanDone(d => d + 1);
        return { code, key, body, result, ok: true };
      } catch (err) {
        console.log(err);
        return { code, ok: false, short: creditShortText(err) };
      }
    }));

    // 성공한 과목은 실패한 과목이 있어도 저장해 둔다 (다시 누르면 실패한 과목만 다시 부른다)
    const subjects = { ...saved };
    results.forEach(r => {
      if (r.ok && !r.cached) subjects[r.code] = { key: r.key, body: r.body, result: r.result };
    });

    // 과목마다 날짜별 할 일을 나눈다. 실패해도 넘어가고, 과목 화면에서 다시 불러올 수 있다
    let days = null;
    if (results.every(r => r.ok)) {
      try {
        const body = buildDraftBody({ make1: jeongsiMake1, make2: jeongsiMake2, make3: cur, make4: { subjects }, useJokbo: false });
        days = await fetchPlanDays(kaxios(token, setToken), '/jeongsiPlaner/plan/days', body, jeongsiMake4?.days);
      } catch (err) {
        console.log(err);
      }
    }

    setJeongsiMake4(prev => {
      const viewed = { ...(prev?.viewed ?? {}) };
      results.forEach(r => {
        if (!r.ok || r.cached) return;          // 저장된 결과를 그대로 쓴 과목은 건드리지 않는다 (다시 만들기로 바꾼 결과를 지키려고)
        delete viewed[r.code];                  // 새로 만든 과목은 다시 확인해야 한다
      });
      return { ...prev, subjects, viewed, days };
    });
    setPlanLoading(false);

    const failed = results.filter(r => !r.ok).map(r => SUBJECT_META[r.code]?.name ?? r.code);
    if (failed.length > 0) {
      setPlanError(results.find(r => r.short)?.short ?? `${failed.join(', ')} 플랜을 만들지 못했어요. 다시 눌러 주세요.`);
      return;
    }
    navigate('/jeongsiPlaner/make/subjects');
  };

  const bannerText = single
    ? '과목이 하나라 100%로 정해졌어요.'
    : ratio?.aiFailed
      ? 'AI 제안을 받지 못해 기본 비율로 나눴어요. 숫자를 바로 바꿀 수 있어요.'
      : 'AI가 시험 범위·약점을 보고 먼저 제안했어요. 숫자를 바로 바꿀 수 있어요.';
  const canReport = !single && !ratio?.aiFailed;  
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
                일정·시간 배분
              </h1>
            </div>
            <p>공부 가능 시간과 과목별 비중을 정해요</p>
          </div>
        </div>
        <div className="pl-progress-banner" style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", marginBottom: "4px" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-done">✓</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 500 }}>기간·목표시험</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--accent)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-done">✓</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 500 }}>내가 하는 학습</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--accent)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-on">3</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 650 }}>일정·시간배분</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--line)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle">4</div>
            <div style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 500 }}>초안 확인</div>
          </div>
        </div>
        {needRows.length > 0 && (
          <div style={{ background: showShort ? "var(--cm-amber-l)" : "var(--info-bg)", borderRadius: "10px", padding: "12px 14px", fontSize: "12.5px", marginBottom: "14px", marginTop: "14px" }}>
            <div>
              범위를 다 하려면 <b>약 {needTotal}시간</b>이 필요해요
            </div>
            <div className="cm-muted" style={{ marginTop: "2px" }}>
              {/* 사람마다 걸리는 시간이 달라서 항상 붙인다 */}
              공부하는 속도는 사람마다 달라서 대략적인 추정치예요{needRough && ' · 분량을 알 수 없는 자료는 보통 분량으로 어림했어요'}
            </div>
            <div style={{ marginTop: "4px" }}>
              시험 전날까지 공부할 수 있는 시간: <b style={{ color: showShort ? "var(--cm-amber)" : undefined }}>약 {haveRounded}시간</b>
              <span className="cm-muted"> (공부하는 날 {studyDays}일)</span>
            </div>
            {showShort && (
              <div style={{ marginTop: "6px", color: "var(--cm-amber)" }}>
                <b>⚠ 범위에 비해 공부 시간이 부족해 보여요.</b> 이대로도 만들 수 있지만, 할 일마다 시간이 짧게 잡혀요.
              </div>
            )}
          </div>
        )}
        <div className="cm-card">
          <div className="cm-section-title">요일별 공부 가능 시간</div>
          <div className="cm-muted" style={{ marginBottom: "10px" }}>학교·학원이 있는 날은 적게, 쉬는 날은 많이 넣어요.</div>
          <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(7,1fr)" }}>
            {DAYS.map(d => (
              <div key={d}>
                <b>{d}</b>
                <select
                  className="cm-input"
                  style={{ marginTop: "6px" }}
                  value={effMinutes(d)}
                  disabled={offWeekdays.includes(d)}
                  onChange={e => setDay(d, Number(e.target.value))}
                >
                  {TIME_OPTIONS.map(m => (
                    <option key={m} value={m}>{m / 60}시간</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <div className="cm-muted" style={{ marginTop: "10px" }}>
            {totalMinutes === 0 ? '하루 이상 공부 시간을 정해 주세요' : `주 합계 ${fmtHours(weekHours)}시간`}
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
            {DAYS.map(d => (
              <span
                key={d}
                className={`pl-chip${offWeekdays.includes(d) ? ' cm-on' : ''}`}
                style={{ cursor: 'pointer' }}
                onClick={() => toggleOffDay(d)}
              >{d}</span>
            ))}
          </div>
          <div className="pl-lbl" style={{ marginTop: "14px" }}>날짜로 빼기</div>
          <div className="pl-offrow">
            <input className="cm-input" type="date" min={minDate} max={maxDate} value={offStart}
              onChange={e => { setOffStart(e.target.value); setOffError(''); }} />
            {' '}
            <span className="cm-muted">~</span>
            {' '}
            <input className="cm-input" type="date" min={minDate} max={maxDate} value={offEnd}
              onChange={e => { setOffEnd(e.target.value); setOffError(''); }} />
            <button className="cm-btn cm-sm cm-primary" onClick={addOffRange}>+ 빼기</button>
          </div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "6px" }}>하루만 빼려면 끝나는 날을 비워 두거나 같은 날로 둬요 · 한 번에 14일까지</div>
          {offError && <div style={{ color: "#d64545", fontSize: "12.5px", marginTop: "6px" }}>{offError}</div>}
          {offRanges.length > 0 && (
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "10px" }}>
              {offRanges.map(r => (
                <span key={r.start} className="pl-chip cm-on" style={{ cursor: 'pointer' }} onClick={() => removeOffRange(r.start)}>
                  {r.start === r.end ? fmtMD(r.start) : `${fmtMD(r.start)} ~ ${fmtMD(r.end)}`} ✕
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="cm-card">
          <div className="cm-section-title">과목 간 시간 배분</div>
          {rows.length === 0 ? (
            <div className="cm-muted">받은 비율이 없어요. 이전 단계에서 다시 진행해 주세요.</div>
          ) : (
            <>
              <div style={{ background: "var(--info-bg)", borderRadius: "10px", padding: "12px 14px", fontSize: "12.5px", color: "var(--muted)", marginBottom: "12px" }}>
                <span className="pl-okrow" style={{ display: "flex" }}>
                  <span>{bannerText}</span>
                  {canReport && (
                    <span className="ai-rep" data-ai-key="pct-jeongsi-make" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
                  )}
                </span>
              </div>
              {rows.map(({ code, pct }) => {
                const meta = SUBJECT_META[code] ?? { name: code, color: '#999' };
                return (
                  <div key={code} className="cm-flex-between" style={{ marginBottom: "10px" }}>
                    <span className="cm-dot" style={{ background: meta.color }}></span>
                    <b style={{ flex: 1 }}>{meta.name}</b>
                    <div className="cm-bar-bg" style={{ flex: 3, margin: "0 10px" }}>
                      <div className="cm-bar-fill" style={{ width: `${pct}%` }}></div>
                    </div>
                    <button className="cm-btn cm-sm cm-btn-outline" onClick={() => step(code, -5)} disabled={single || pct <= 0}>－</button>
                    <span style={{ width: "42px", textAlign: "center", display: "inline-block" }}>{pct}%</span>
                    <button className="cm-btn cm-sm cm-btn-outline" onClick={() => step(code, 5)} disabled={single || pct >= 100}>＋</button>
                    <span className="cm-muted" style={{ width: "70px", textAlign: "right" }}>주 {fmtHours(pct * weekHours / 100)}h</span>
                  </div>
                );
              })}
              <div className="cm-flex-between">
                <button type="button"
                  className="cm-btn cm-sm cm-btn-outline"
                  disabled={!changed}
                  onClick={resetToProposal}
                  style={{ opacity: changed ? 1 : 0.4, cursor: changed ? 'pointer' : 'default' }}
                >제안대로 되돌리기</button>
                <b style={{ color: sum === 100 ? "var(--ink)" : "#d64545" }}>내가 정한 값 합계 {sum}% · 주 {fmtHours(weekHours)}시간</b>
              </div>
              {sum !== 100 && (
                <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "6px" }}>합이 100%가 되어야 다음으로 갈 수 있어요.</div>
              )}
            </>
          )}
        </div>
        <br/>
        {planError && <div style={{ color: "#d64545", fontSize: "12.5px", marginBottom: "8px", textAlign: "right" }}>{planError}</div>}
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button className="cm-btn cm-btn-outline" disabled={planLoading} onClick={() => navigate("/jeongsiPlaner/make/study")}>이전</button>
          <button className="cm-btn cm-primary" disabled={sum !== 100 || totalMinutes === 0 || planLoading} onClick={goNext}>다음 · 과목별 플랜 확인</button>
        </div>
      </div>
      {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
      {planLoading && (
        <AiWaiting jeongsi title="과목별 플랜을 만들고 있어요" desc={`과목마다 구간과 날짜별 할 일을 나누고 있어요 · ${planDone}/${rows.length} 과목 완료`}
          steps={['기간을 구간으로 나누기', '구간별 목표 정하기', '날짜별 할 일 나누기']} estSec={40}
          progress={rows.length ? planDone / rows.length : undefined} />
      )}
    </>
  );
}
