import { useEffect, useState } from 'react';
import { useAtom } from 'jotai';
import { kaxios } from '../../config';
import { tokenAtom } from '../../atoms';

/**
 * [프리미엄 잠금] 족보 경향 · 입시 컨설팅을 쓸 수 있는 프리미엄 멤버십인지 서버에 묻는다
 *   GET /premium/check → {"premium": true/false, "endAt": 끝나는 시간 또는 null}
 *
 * 플래너의 usePlanMembership 과 같은 방식이에요. (주소만 /premium/check)
 * - 기준은 서버와 같음: PREMIUM 요금제 + 결제 완료 + 이용 기간 안
 * - 끝나는 시간(endAt)이 지났으면 화면에서도 잠금으로 봄
 *
 * 반환: null(확인 중) | true(쓸 수 있음) | false(잠금)
 *
 * 사용법:
 *   const premium = usePremium();
 *   if (premium === null) return null;          // 확인 전에는 안 그림 (꼭 다른 훅들 "뒤에" 두기)
 *   <PremiumLock locked={!premium} title="입시 컨설팅"> ... </PremiumLock>
 */
export default function usePremium() {
  const [token, setToken] = useAtom(tokenAtom);
  const [premium, setPremium] = useState(null);

  useEffect(() => {
    if (!token) return;
    kaxios(token, setToken)
      .get('/premium/check')
      .then((res) => {
        const { premium: ok, endAt } = res.data || {};
        setPremium(!!ok && (!endAt || new Date(endAt) > new Date()));
      })
      .catch((err) => {
        console.log(err);
        setPremium(false); // 확인에 실패하면 잠그는 쪽으로
      });
  }, [token]);

  return premium;
}
