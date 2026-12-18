import { useEffect, useState } from 'react';
import PremiumLock from '../../../components/common/PremiumLock';
import usePlanMembership from '../../../components/planner/usePlanMembership';
import NaesinPlanerWeek from './NaesinPlanerWeek';
import NaesinPlanerEmpty from './NaesinPlanerEmpty';
import { kaxios } from '../../../config';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';

export default function NaesinPlanerEntry() {
  const premium = usePlanMembership();             // null: 확인 중
  const [token, setToken] = useAtom(tokenAtom);
  const [isActive, setIsActive] = useState(null);   // null: 확인 중

  useEffect(() => {
    if (!token) return;
    kaxios(token, setToken)
      .get('/naesinPlaner/isActive', { params: { type: 'NAESIN' } })
      .then((res) => setIsActive(res.data))          // true / false
      .catch((err) => {
        console.log(err);
        setIsActive(false);                            // 실패하면 빈 화면으로
      });
  }, [token]);

  if (isActive === null || premium === null) return null;               // 로딩 중에는 아무것도 그리지 않음

  return (
    <div className="pl-lock">
      <PremiumLock locked={!premium} title="내신 플랜">
        {isActive ? <NaesinPlanerWeek /> : <NaesinPlanerEmpty />}
      </PremiumLock>
    </div>
  );
}