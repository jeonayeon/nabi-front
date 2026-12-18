/**
 * 플랜 수정하기: 한 번에 조정 목록(상황 팝업 네 개 + 공부 시간)과, 그 결과를 저장 전 수정(edits)에 합치는 함수 (내신·정시 같이 씀)
 */

// 수정하기 오른쪽 "한 번에 조정" 목록 (icon: 24x24 선 아이콘 path). name은 팝업 제목에도 쓴다
export const SITUATION_LIST = [
  { code: 'LATE', name: '못 한 할 일 다시 넣기', desc: '지난 날 못 한 할 일을 남은 날에 나눠 넣어요', icon: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5' },
  { code: 'TODAY', name: '오늘 할 일 미루기', desc: '오늘 할 일을 다른 날로 옮겨요', icon: 'M5 12h14M13 6l6 6-6 6' },
  { code: 'RANGE', name: '시험 범위·교재 바꾸기', desc: '범위를 고치거나 교재를 더해요', icon: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5V21h16' },
  { code: 'PACE', name: '할 일 시간 맞추기', desc: '남은 할 일의 시간을 늘리거나 줄여요', icon: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 7v5l3 2' },
];
// 같은 목록 맨 아래: 공부 시간·쉬는 날 팝업 (상황 팝업이 아니다)
export const TIME_TOOL = { code: 'TIME', name: '공부 시간·쉬는 날 바꾸기', desc: '요일별 공부 시간과 쉬는 날을 바꿔요', icon: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4' };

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
