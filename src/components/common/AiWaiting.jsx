import { useEffect, useState } from 'react';
import './AiWaiting.css';

/**
 * AI를 기다리는 동안 보여 주는 화면 (플랜 만들기 · 개념 카드 · 예제 문제 · 채점 공통)
 *
 * variant  'overlay' 화면 전체를 덮는다(버튼을 누르고 기다릴 때)
 *          'card'    페이지 자리에 카드로 보인다(화면을 처음 열 때)
 *          'inline'  작은 한 줄(팝업 안, 입력칸 아래)
 * title    무엇을 하고 있는지 ("개념 카드를 만들고 있어요")
 * desc     한 줄 설명(선택)
 * steps    진행 단계 문구. 시간이 지나면 다음 단계로 넘어가고, 마지막 단계는 끝날 때까지 머문다
 * estSec   보통 걸리는 시간(초). 진행 막대와 시간 안내에 쓴다
 * progress 실제 진행률(0~1)을 알면 넘긴다(예: 과목 2/3 완료). 없으면 시간으로 채운다
 * jeongsi  정시 테마 색
 * delayMs  이 시간 안에 끝나면 아무것도 안 보인다(저장본을 바로 받을 때 깜빡이지 않게)
 */
export default function AiWaiting({ title, desc, steps = [], estSec = 15, progress, variant = 'overlay', jeongsi = false, delayMs = 0, startedAt }) {
  const [sec, setSec] = useState(() =>
  startedAt
    ? Math.max(0, (Date.now() - startedAt) / 1000)
    : 0
  );

  useEffect(() => {
    const t0 = startedAt ?? Date.now();

    const updateElapsedTime = () => {
      setSec(Math.max(0, (Date.now() - t0) / 1000));
    };

    updateElapsedTime();

    const id = setInterval(updateElapsedTime, 250);

    return () => clearInterval(id);
  }, [startedAt]);

  if (sec * 1000 < delayMs) return null;

  // 진행 막대: 실제 진행률이 있으면 그것을, 없으면 예상 시간에 맞춰 천천히 채운다(끝나기 전에는 96%를 넘지 않는다)
  const timeP = 1 - Math.exp(-sec / (estSec * 0.55));
  const p = Math.min(0.96, progress != null ? Math.max(progress, timeP * 0.3, 0.04) : timeP * 0.95);
  const cur = steps.length ? Math.min(steps.length - 1, Math.floor(sec / (estSec / steps.length))) : -1;
  const s = Math.floor(sec);
  const timeText = s < estSec
    ? `${s}초 지났어요 · 보통 ${estSec}초쯤 걸려요`
    : `${s}초 지났어요 · 거의 다 됐어요, 조금만 기다려 주세요`;
  const theme = jeongsi ? 'cm-theme-jeongsi' : 'cm-theme-naesin';

  if (variant === 'inline') {
    return (
      <div className={`${theme} aiw-inline`} role="status">
        <span className="aiw-dots"><i></i><i></i><i></i></span>
        <span className="aiw-inline-text">
          <b>{title}</b>
          <span className="aiw-muted">{steps.length ? ` · ${steps[cur]}` : ''} · {s}초</span>
        </span>
      </div>
    );
  }

  const body = (
    <div className={`aiw-card${['page', 'card'].includes(variant) ? ' cm-card' : ''}`} role="status" aria-live="polite">
      <div className="aiw-orb"><span>✦</span></div>
      <div className="aiw-title">{title}</div>
      {desc && <div className="aiw-desc">{desc}</div>}
      {steps.length > 0 && (
        <ul className="aiw-steps">
          {steps.map((t, i) => (
            <li key={i} className={i < cur ? 'aiw-done' : i === cur ? 'aiw-cur' : ''}>
              <span className="aiw-mark">{i < cur ? '✓' : ''}</span>
              {t}
            </li>
          ))}
        </ul>
      )}
      <div className="aiw-bar"><div className="aiw-fill" style={{ width: `${Math.round(p * 100)}%` }}></div></div>
      <div className="aiw-time">{timeText}</div>
    </div>
  );

  if (variant === 'page') return <div className={`${theme} aiw-page`}>{body}</div>;
  if (variant === 'card') return <div className={theme}>{body}</div>;
  return <div className={`${theme} aiw-overlay`}>{body}</div>;
}
