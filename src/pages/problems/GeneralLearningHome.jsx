import ProblemUpload from './ProblemUpload';

/**
 * 일반 문제풀이 홈 (GEN-01)
 * URL: /problems/general
 * 공통 문제 업로드 컴포넌트 재사용
 */

export default function GeneralLearningHome() {
  return (
    <ProblemUpload kind="general" />
  );
}