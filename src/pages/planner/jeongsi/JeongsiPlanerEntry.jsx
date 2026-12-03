import PremiumLock from '../../../components/common/PremiumLock';
import JeongsiPlanerWeek from './JeongsiPlanerWeek';
import JeongsiPlanerEmpty from './JeongsiPlanerEmpty';

/**
 * 정시 플랜 메뉴 진입 — 진행 중 플랜이 있으면 주간(2번), 없으면 빈 화면(1번)
 * URL: /jeongsiPlaner/week
 * 정의서: 준수_통합 플래너_v16 <PlanerEntry.jsx>
 * hasPlan · isPremium은 더미 (GET ${url}/jeongsiPlaner/week 의 hasPlan, 헤더 정보의 membership)
 */
const HAS_PLAN = true;
const IS_PREMIUM = true;

export default function JeongsiPlanerEntry() {
  return (
    <PremiumLock locked={!IS_PREMIUM} title="정시 플랜">
      {HAS_PLAN ? <JeongsiPlanerWeek /> : <JeongsiPlanerEmpty />}
    </PremiumLock>
  );
}
