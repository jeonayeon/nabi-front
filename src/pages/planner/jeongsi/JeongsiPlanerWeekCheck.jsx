import WeekCheck from '../../../components/planner/WeekCheck';

/**
 * 정시 월요일 주간 점검 (5번)
 * URL: /jeongsiPlaner/weekCheck
 * 정의서: 준수_통합 플래너_v16 탭 · 프롬프트 11번(월요일 점검)
 * 화면과 API 연결은 내신·정시가 같아서 components/planner/WeekCheck.jsx 하나로 쓴다
 */
export default function JeongsiPlanerWeekCheck() {
  return <WeekCheck type="JEONGSI" />;
}
