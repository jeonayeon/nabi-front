/**
 * 플랜 만들기 · 날짜별 할 일 (내신·정시 공통)
 * - 과목별 플랜: POST /{naesin|jeongsi}Planer/plan/days → make4.days = { key, sig, days, labels }
 * - 초안       : POST /{naesin|jeongsi}Planer/draft     → make5 = { key, result }
 * 두 요청의 본문이 같다. 본문(JSON)이 같으면 같은 플랜에서 나온 결과다.
 */

const normTitle = (t) => (t ?? '').replace(/\s+/g, '').toLowerCase();   // 2단계와 같은 규칙
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** 과목별 플랜이 만들어진 과목만, 비율 제안 순서대로 */
export const planCodes = (make2, make4) =>
  (make2?.ratio?.ratios ?? []).map(r => r.subject).filter(c => make4?.subjects?.[c]?.result);

/** 1~4단계 값으로 요청 본문을 만든다. useJokbo: 족보 경향을 쓰는 플랜(내신)인지 */
export function buildDraftBody({ make1, make2, make3, make4, useJokbo }) {
  const subjects = planCodes(make2, make4).map(code => {
    const p = make4.subjects[code].result;          // 과목별 플랜 결과
    const exam = (make1?.exam?.subjects ?? []).find(s => s.subjectCode === code);
    const interp = (make2?.interp?.subjects ?? []).find(s => s.subject === code);
    return {
      subject: code,
      examDate: exam?.examDate ?? p.examDate ?? null,
      planStart: p.planStart,
      planEnd: p.planEnd,
      ratioPct: make3?.pcts?.[code] ?? 0,
      sections: p.sections,
      // 항목이 어느 교재 줄에서 왔는지(srcTitle)로 그 줄의 목차를 찾아 붙임. 없으면 null → 서버는 제안을 만들지 않음
      items: (interp?.items ?? []).map((it, i) => {
        const row = (make2?.books?.[code]?.rows ?? []).find(r => it.srcTitle && normTitle(r.title) === it.srcTitle);
        return { ...it, itemKey: it.itemKey ?? `${code}-${i + 1}`, toc: row?.toc ?? null };
      }),
    };
  });
  return {
    today: todayStr(),
    dayMinutes: make3?.dayMinutes ?? {},
    offWeekdays: make3?.offWeekdays ?? [],
    offRanges: make3?.offRanges ?? [],
    subjects,
    // 레벨테스트 학습 제안, 족보 경향 반영 여부
    appliedData: {
      levelTest: make1?.levelTest === true,
      ...(useJokbo ? { jokbo: !!make1?.jokbo } : {}),
      // 1단계에서 고른 족보. 고르지 않았으면 보내지 않고, 서버는 쓸 수 있는 족보를 모두 본다
      ...(useJokbo && Array.isArray(make1?.jokboIds) ? { jokboIds: make1.jokboIds } : {}),
      // 정시: 1단계의 "약점 분석 반영". 켜면 서버가 문제풀이 약점으로 제안을 만든다
      ...(!useJokbo ? { weakness: make1?.weakness !== false } : {}),
    },
    // 반영할 과목별 학년 및 학습 범위
    levelTestSelection: make1?.levelTest === true ? make1?.levelTestSelection ?? {} : {},
  };
}

/** AI가 다듬은 할 일 이름(labels)을 다시 써도 되는지 보는 값. 항목이 그대로면 같다 */
const labelSig = (body) => JSON.stringify(body.subjects.map(s =>
  s.items.map(i => [i.itemKey, i.name, i.itemType, i.bookKind, i.note])));

/** 이미 다듬은 이름이 있으면 본문에 붙인다. 서버는 그 과목의 이름을 다듬는 AI를 부르지 않는다 */
export const withLabels = (body, saved) =>
  (saved?.labels && saved.sig === labelSig(body) ? { ...body, labels: saved.labels } : body);

/** 날짜별 할 일을 받는다. 본문이 지난번과 같으면 다시 부르지 않는다 */
export async function fetchPlanDays(api, url, body, saved) {
  const key = JSON.stringify(body);
  if (saved?.key === key && saved.days) return saved;
  const res = await api.post(url, withLabels(body, saved));
  if (!Array.isArray(res.data?.days)) throw new Error('날짜별 할 일 응답 모양이 이상해요');
  return { key, sig: labelSig(body), days: res.data.days, labels: res.data.labels ?? {} };
}

/** 하루에 과목마다 넣은 내 할 일의 분 (제안은 뺀다) */
const myMinutes = (day) => {
  const out = {};
  (day?.slots ?? []).forEach(s => { if (!s.seedId) out[s.subject] = (out[s.subject] ?? 0) + s.minutes; });
  return out;
};

/** 초안으로 합치면서 공부 시간이 달라진 날: { 날짜: [{ subject, before, after }] } */
export function changedDays(before, after) {
  const old = Object.fromEntries((before ?? []).map(d => [d.date, myMinutes(d)]));
  const out = {};
  (after ?? []).forEach(d => {
    const a = old[d.date] ?? {}, b = myMinutes(d);
    const list = [...new Set([...Object.keys(a), ...Object.keys(b)])]
      .map(subject => ({ subject, before: a[subject] ?? 0, after: b[subject] ?? 0 }))
      .filter(x => x.before !== x.after);
    if (list.length) out[d.date] = list;
  });
  return out;
}
