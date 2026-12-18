/**
 * 학습 제안 종류의 이름. 서버가 저장한 originType으로 정한다
 * 새 종류를 만들면 여기에 이름만 더하면 된다
 */
const SUGGEST_KIND_NAME = {
  SCOPE: '범위 제안',
  JOKBO: '족보 제안',
  LEVEL_TEST: '레벨테스트',
  WEAK: '약점 제안',
  SIMILAR: '유사 문제',
};

export const suggestKindName = (originType) => SUGGEST_KIND_NAME[originType] ?? '학습 제안';

/** 제안 종류마다 태그 색을 나누는 클래스 (pl-tag · dt-chip 뒤에 붙인다). 색은 styles/planner.css */
const SUGGEST_KIND_CLASS = {
  SCOPE: ' cm-sc',
  JOKBO: ' cm-jb',
  LEVEL_TEST: ' cm-lt',
  WEAK: ' cm-wk',
  SIMILAR: ' cm-sm',
};

/** 학습 화면에서 문제 묶음을 부르는 말. 유사 문제 제안(제목이 "… 유사 문제")이면 '유사 문제', 아니면 '예제' */
export const practiceWord = (title) => (/ 유사 문제$/.test(title ?? '') ? '유사 문제' : '예제');

export const suggestTagClass = (originType) => SUGGEST_KIND_CLASS[originType] ?? '';


/** 족보 이름: "2026년 1학기 중간고사" */
const EXAM_NAME = { MIDTERM: '중간고사', FINAL: '기말고사' };
export const jokboName = (j) => `${j.year}년 ${j.semester}학기 ${EXAM_NAME[j.examType] ?? j.examType}`;
