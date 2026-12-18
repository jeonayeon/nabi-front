import { useEffect, useState } from 'react';
import { useAtom } from 'jotai';
import { kaxios } from '../../config';
import { tokenAtom } from '../../atoms';

/**
 * 플래너를 쓸 수 있는 프리미엄 멤버십인지 서버에 묻는다 (GET /plan/membership)
 * - 기준은 서버와 같음: PREMIUM 요금제 + 결제 완료 + 이용 기간 안
 * - 끝나는 시간(endAt)이 지나면 화면에서도 잠금으로 봄
 * 반환: null(확인 중) | true | false
 */
export default function usePlanMembership() {
  const [token, setToken] = useAtom(tokenAtom);
  const [premium, setPremium] = useState(null);

  useEffect(() => {
    if (!token) return;
    kaxios(token, setToken)
      .get('/plan/membership')
      .then((res) => {
        const { premium: ok, endAt } = res.data || {};
        setPremium(!!ok && (!endAt || new Date(endAt) > new Date()));
      })
      .catch((err) => {
        console.log(err);
        setPremium(false);
      });
  }, [token]);

  return premium;
}
