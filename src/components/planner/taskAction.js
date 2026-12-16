/**
 * 할 일에 어떤 버튼이 필요한지 정한다. 내신·정시 할 일 상세가 같이 쓴다.
 *  - AI 제안(SUGGEST): 시작 → 개념 카드와 점검 문제
 *  - 문제풀이가 있는 할 일(hasProblem): 풀기 → 풀이 올리기·채점
 *  - 그 밖(읽기·암기·듣기 등): null (버튼 없음, 체크만)
 * planTab: 'naesin' | 'jeongsi'
 */
export function taskAction(item, planTab) {
  if (item.category === 'SUGGEST') {
    return { label: '시작', path: `/study/concept/${item.studyId}` };
  }
  if (item.hasProblem) {
    return {
      label: '풀기',
      path: `/problems/${planTab}/upload/${item.studyId}`,
      state: { studyId: item.studyId, subjectCode: item.subject, title: item.title },   // 업로드 화면이 과목을 맞추는 데 쓴다
    };
  }
  return null;
}

/** 할 일 추가 창의 "문제를 푸는 할 일이에요" 처음 값. 학생이 직접 바꾸면 그 값을 쓴다 */
export function guessHasProblem(kind, title) {
  if (kind === 'WORKBOOK') return true;
  if (kind === 'LECTURE' || kind === 'REVIEW') return false;
  return /풀기|문제/.test(title);
}
