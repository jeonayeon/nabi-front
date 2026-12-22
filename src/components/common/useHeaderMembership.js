import { useEffect, useState } from 'react';
import { getCurrentMembership } from '../../api/membershipApi';

function kst(value) {
  if (!value) return NaN;
  return Date.parse(/(Z|[+-]\d\d:\d\d)$/i.test(value) ? value : value + '+09:00');
}

export default function useHeaderMembership(token) {
  const [snapshot, setSnapshot] = useState(null);

  useEffect(() => {
    if (!token) {
      setSnapshot(null);
      return;
    }
    let version = 0;
    let timer;
    let due;
    let lastRequest = 0;
    let previous;

    const refresh = () => {
      clearTimeout(timer);
      const current = ++version;
      // 같은 동작에서 연속으로 들어오는 갱신 신호를 합친다.
      timer = setTimeout(async () => {
        lastRequest = Date.now();
        try {
          const data = await getCurrentMembership();
          if (current !== version) return;
          const expires = kst(data.endAt);
          const renewal = kst(data.creditPeriodEnd);
          const premium = data.type === 'PREMIUM' && expires > Date.now();
          previous = { token, premium, expires, credits: data.remainingCredits };
          setSnapshot(previous);
          const dates = [expires, renewal].filter(date => date > Date.now());
          if (dates.length) {
            const deadline = Math.min(...dates);
            clearTimeout(due);
            const schedule = () => {
              const left = deadline - Date.now();
              if (left > 0) {
                due = setTimeout(schedule, Math.min(left, 2147483647));
              } else {
                setSnapshot({ ...previous, premium: premium && expires > Date.now(), loading: true });
                refresh();
              }
            };
            schedule();
          }
        } catch {
          if (current !== version) return;
          setSnapshot({ token, error: true, premium: previous?.premium && previous.expires > Date.now() });
        }
      }, previous ? 80 : 0);
    };
    const resume = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastRequest > 1000) refresh();
    };
    refresh();
    window.addEventListener('membership-updated', refresh);
    window.addEventListener('focus', resume);
    document.addEventListener('visibilitychange', resume);
    return () => {
      version++;
      clearTimeout(timer);
      clearTimeout(due);
      window.removeEventListener('membership-updated', refresh);
      window.removeEventListener('focus', resume);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [token]);

  return snapshot?.token === token ? snapshot : { loading: true };
}
