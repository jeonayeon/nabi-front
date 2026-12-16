/**
 * 학습 제안 종류의 이름. 서버가 저장한 originType으로 정한다
 * 새 종류(정시 약점 제안 · 유사 문제)를 만들면 여기에 이름만 더하면 된다
 */
const SUGGEST_KIND_NAME = {
  SCOPE: '범위 제안',
  JOKBO: '족보 제안',
  LEVEL_TEST: '레벨테스트',
};

export const suggestKindName = (originType) => SUGGEST_KIND_NAME[originType] ?? '학습 제안';
