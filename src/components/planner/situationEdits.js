/**
 * 플랜 수정하기: 상황 버튼 네 개와, 그 결과를 저장 전 수정(edits)에 합치는 함수 (내신·정시 같이 씀)
 */

// 위쪽 상황 버튼
export const SITUATION_LIST = [
  { code: 'LATE', name: '밀렸어요', desc: '못 한 할 일을 다시 넣어요' },
  { code: 'TODAY', name: '오늘 시간이 없어요', desc: '오늘 할 일을 다른 날로 옮겨요' },
  { code: 'RANGE', name: '범위가 바뀌었어요', desc: '범위를 고치거나 교재를 더해요' },
  { code: 'PACE', name: '시간이 안 맞아요', desc: '남은 할 일의 시간을 맞춰요' },
];

/**
 * 팝업에서 [적용]한 결과를 edits에 합친다. 새 edits를 돌려준다
 * result: { moves: [{ studyId, day, task }], removes: [studyId], minutes: [{ studyId, minutes, task }],
 *           pace: { subject, kind, factor }, item: { itemId, subject, itemType, name, scopeText, edited }, tasks: [새 할 일] }
 */
export function mergeSituation(edits, result, newKey) {
  const next = { ...edits };
  if (result.moves?.length) {
    next.moves = { ...edits.moves };
    result.moves.forEach(({ studyId, day, task }) => {
      if (day === task.studyDate) delete next.moves[studyId];   // 저장된 날짜로 돌아오면 수정이 아니다
      else next.moves[studyId] = { day, task };
    });
  }
  if (result.removes?.length) next.removes = [...new Set([...edits.removes, ...result.removes])];
  if (result.minutes?.length) {
    next.minutes = { ...edits.minutes };
    result.minutes.forEach(({ studyId, minutes, task }) => {
      if (minutes === task.estMinutes) delete next.minutes[studyId];
      else next.minutes[studyId] = minutes;
    });
  }
  if (result.pace) next.paces = { ...edits.paces, [`${result.pace.subject}|${result.pace.kind}`]: result.pace.factor };
  if (result.item) {
    const old = result.item.itemId ? edits.items.find((x) => x.itemId === result.item.itemId) : null;
    const item = { ...result.item, key: old?.key ?? newKey(), edited: !!(old?.edited || result.item.edited) };
    next.items = [...edits.items.filter((x) => x.key !== item.key), item];
    next.adds = [...edits.adds, ...(result.tasks ?? []).map((t) => ({ ...t, key: newKey(), itemKey: item.key, category: item.itemType }))];
  }
  return next;
}

// 저장할 교재: 범위 글을 고쳤거나, 새로 넣은 할 일이 남아 있는 것만
const itemsToSave = (edits) => edits.items.filter((x) => x.edited || edits.adds.some((a) => a.itemKey === x.key));

// 서버로 보낼 때의 모양 (옮기기·빼기·추가는 화면 파일에서 만든다)
export const situationBody = (edits) => ({
  minutes: Object.entries(edits.minutes)
    .map(([id, minutes]) => ({ studyId: Number(id), minutes }))
    .filter((x) => !edits.removes.includes(x.studyId)),
  items: itemsToSave(edits).map(({ edited, ...item }) => item),
  paces: Object.entries(edits.paces).map(([key, factor]) => {
    const [subject, kind] = key.split('|');
    return { subject, kind, factor };
  }),
});

// 수정 개수: 속도는 과목·종류마다 하나, 범위는 글을 고친 교재마다 하나로 센다 (새로 넣은 할 일은 추가로 센다)
export const situationCount = (edits) => Object.keys(edits.paces).length + edits.items.filter((x) => x.edited).length;
