import { useEffect, useState } from 'react';
import { useAtom } from 'jotai';
import { kaxios } from '../../config';
import { tokenAtom } from '../../atoms';

// 서버가 반환하는 LocalDateTime은 한국 시간이다.
function expiryTime(endAt) {
  if (typeof endAt !== 'string' || !endAt) return NaN;
  return Date.parse(/(Z|[+-]\d\d:\d\d)$/i.test(endAt) ? endAt : endAt + '+09:00');
}

export function usePlanMembershipStatus() {
  const [token, setToken] = useAtom(tokenAtom);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!token) {
      setResult(null);
      return;
    }

    const controller = new AbortController();
    let timer;
    const update = status => {
      if (!controller.signal.aborted) setResult({ token, status });
    };

    kaxios(token, setToken)
      .get('/plan/membership', { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        if (data?.premium === false) return update('free');

        const expires = expiryTime(data?.endAt);
        if (data?.premium !== true || !Number.isFinite(expires)) return update('error');

        // 장기 이용권도 브라우저의 타이머 최대 지연 시간을 넘기지 않는다.
        const checkExpiry = () => {
          const remaining = expires - Date.now();
          if (remaining <= 0) return update('free');
          timer = setTimeout(checkExpiry, Math.min(remaining, 2147483647));
        };
        if (expires > Date.now()) update('premium');
        checkExpiry();
      })
      .catch(() => update('error'));

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [token, setToken]);

  if (!token) return 'guest';
  return result?.token === token ? result.status : 'loading';
}

// 기존 플래너의 반환 형식 유지: null(확인 중) | true | false
export default function usePlanMembership() {
  const status = usePlanMembershipStatus();
  if (status === 'loading' || status === 'guest') return null;
  return status === 'premium';
}
