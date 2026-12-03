import PremiumLock from '../../../components/common/PremiumLock';
import NaesinPlanerWeek from './NaesinPlanerWeek';
import NaesinPlanerEmpty from './NaesinPlanerEmpty';

/**
 * 내신 플랜 메뉴 진입 — 진행 중 플랜이 있으면 주간(2번), 없으면 빈 화면(1번)
 * URL: /naesinPlaner/week
 * 정의서: 준수_통합 플래너_v16 <PlanerEntry.jsx>
 * hasPlan · isPremium은 더미 (GET ${url}/naesinPlaner/week 의 hasPlan, 헤더 정보의 membership)
 */
const HAS_PLAN = true;
const IS_PREMIUM = true;

export default function NaesinPlanerEntry() {
  return (
    <PremiumLock locked={!IS_PREMIUM} title="내신 플랜">
      {HAS_PLAN ? <NaesinPlanerWeek /> : <NaesinPlanerEmpty />}
    </PremiumLock>
  );
}
