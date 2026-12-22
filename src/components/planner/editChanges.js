/**
 * 플랜 수정하기: 저장하지 않은 수정(edits)을 오른쪽 "변경 내역" 목록의 한 줄씩으로 바꾼다 (내신·정시 같이 씀)
 * 한 줄: { key, tag, title, where, drop }
 *   drop(edits): 그 수정 하나만 뺀 새 edits. null이면 하나만 뺄 수 없다 ([↶ 되돌리기]로만 취소)
 */
const SUBJECT_NAMES = { KOREAN: '국어', ENGLISH: '영어', MATH: '수학' };
const PACE_NAMES = { PROBLEM: '문제 풀기', READ: '읽기·외우기' };   // SituationModal과 같게

export function editChanges(edits, studyList, mdw, fmtMin) {
  // 할 일 이름·원래 날짜를 찾을 곳: 이번 주 할 일 + 다른 주에서 옮긴 할 일
  const known = new Map(studyList.map((s) => [s.studyId, s]));
  Object.values(edits.moves).forEach((m) => {
    if (!known.has(m.task.studyId)) known.set(m.task.studyId, m.task);
  });
  const titleOf = (id) => known.get(id)?.title ?? '할 일';
  const rows = [];

  Object.entries(edits.moves).forEach(([key, m]) => {
    const id = Number(key);
    if (edits.removes.includes(id)) return;   // 옮긴 뒤 뺀 할 일은 삭제 한 줄로 보인다
    rows.push({
      key: `m${id}`, tag: '일정 변경', title: titleOf(id), where: `${mdw(m.task.studyDate)} → ${mdw(m.day)}`,
      drop: (e) => {
        const moves = { ...e.moves };
        delete moves[id];
        return { ...e, moves };
      },
    });
  });
  edits.removes.forEach((id) => rows.push({
    key: `r${id}`, tag: '삭제 예정', title: titleOf(id), where: mdw(known.get(id)?.studyDate),
    drop: (e) => ({ ...e, removes: e.removes.filter((x) => x !== id) }),
  }));
  edits.adds.filter((a) => !a.itemKey).forEach((a) => rows.push({
    key: a.key, tag: '추가 예정', title: a.title, where: `${mdw(a.studyDate)} · ${fmtMin(a.estMinutes)}`,
    drop: (e) => ({ ...e, adds: e.adds.filter((x) => x.key !== a.key) }),
  }));
  edits.suggests.forEach((s) => rows.push({
    key: s.key, tag: '추가 예정', title: s.title, where: `${mdw(s.studyDate)} · ${fmtMin(s.estMinutes)}`,
    drop: (e) => ({ ...e, suggests: e.suggests.filter((x) => x.key !== s.key) }),
  }));
  // 범위를 고친 교재 · 새 교재: 교재와 그 교재로 넣은 할 일을 함께 뺀다
  edits.items.forEach((it) => {
    const n = edits.adds.filter((a) => a.itemKey === it.key).length;
    if (!it.edited && n === 0) return;   // 저장하지 않는 교재
    rows.push({
      key: `i${it.key}`, tag: it.itemId ? '범위 변경' : '교재 추가', title: it.name,
      where: [it.scopeText, n ? `할 일 ${n}개` : null].filter(Boolean).join(' · '),
      drop: (e) => ({ ...e, items: e.items.filter((x) => x.key !== it.key), adds: e.adds.filter((a) => a.itemKey !== it.key) }),
    });
  });
  // [시간이 안 맞아요]로 바꾼 속도와 시간은 서로 묶여 있어 하나만 뺄 수 없다
  Object.keys(edits.paces).forEach((k) => {
    const [subject, kind] = k.split('|');
    rows.push({ key: `p${k}`, tag: '공부 속도', title: `${SUBJECT_NAMES[subject] ?? subject} ${PACE_NAMES[kind] ?? ''}`.trim(), where: '남은 할 일 시간에 반영', drop: null });
  });
  const resized = Object.keys(edits.minutes).map(Number).filter((id) => !edits.removes.includes(id));
  if (resized.length) rows.push({ key: 'minutes', tag: '시간 변경', title: `할 일 ${resized.length}개의 시간을 맞췄어요`, where: '', drop: null });
  return rows;
}
