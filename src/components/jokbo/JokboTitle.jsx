// [족보 제목] 추가: 족보 카드 · 팝업 제목을 한 곳에서 같은 모양으로
//   예전: "2024년 · 2학년 1학기 · 중간고사 · 수학" 한 줄 (점이 많아 읽기 힘들고 과목이 맨 끝에 묻힘)
//   지금: [수학] 2학년 1학기 중간고사  2024
//         과목 태그(플래너와 같은 과목 색) → 핵심(학년 · 학기 · 시험) 굵게 → 연도는 흐리게
import SubjectBadge from '../common/SubjectBadge';
const EXAM_LABEL = { MIDTERM: '중간고사', FINAL: '기말고사' };

// 과목 색 - 플래너(SUBJECT_INFO)와 같은 색: bg 진한 색, text 글자 색, soft 연한 바탕
// 족보는 서버가 과목 이름(국어 · 수학 · 영어)으로 저장해서 이름으로 찾음
export const SUBJECT_TONE = {
  국어: { bg: '#d98fa8', text: '#b5577a', soft: '#f9ebf0' },
  영어: { bg: '#a99bd6', text: '#7a68b8', soft: '#f0edf9' },
  수학: { bg: '#8aa3d9', text: '#4f71b8', soft: '#eaf0fa' },
};
const NO_TONE = { bg: '#c9c2b6', text: '#7d766b', soft: '#f3f0ea' };

export const toneOf = (subject) => SUBJECT_TONE[subject] ?? NO_TONE;

// 카드에 넘길 CSS 변수 - 왼쪽 색 띠 · 태그 색이 이 값을 씀 (styles/jokbo.css [족보 과목 색])
export const toneStyle = (subject) => {
  const t = toneOf(subject);
  return { '--jb-s': t.bg, '--jb-st': t.text, '--jb-sl': t.soft };
};

// 과목 태그 하나
export function SubjectTag({ subject }) {
  return <SubjectBadge subject={subject} />;
}

// 족보 제목 - as: 'h3'(카드) | 'h2'(팝업)
export default function JokboTitle({ item, as = 'h3' }) {
  const Tag = as;
  return (
    <div className="jb-title">
      <SubjectTag subject={item.subject} />
      <Tag>{item.grade}학년 {item.semester}학기 {EXAM_LABEL[item.examType] ?? ''}</Tag>
      <span className="jb-t-year">{item.year}년</span>
    </div>
  );
}
