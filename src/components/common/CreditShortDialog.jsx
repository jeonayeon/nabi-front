import { useEffect, useRef, useState } from 'react';
import { useAtomValue } from 'jotai';
import { Link } from 'react-router-dom';
import { tokenAtom } from '../../atoms';
import { getCurrentMembership, getMembershipPlans } from '../../api/membershipApi';
import Modal from './Modal';
import './CreditShortDialog.css';

const credits = value => value.toLocaleString('ko-KR') + 'C';
const koreaDate = value => Date.parse(value.slice(0, 10) + 'T00:00:00+09:00');

export default function CreditShortDialog() {
  const token = useAtomValue(tokenAtom);
  const [error, setError] = useState(null);
  const [member, setMember] = useState(null);
  const [offer, setOffer] = useState(null);
  const dialog = useRef(null);
  const open = error && token && error.token === token;

  useEffect(() => {
    const show = ({ detail }) => {
      if (detail.token === token && Number.isFinite(detail.remaining) && detail.remaining >= 0
          && detail.required > detail.remaining) setError(previous => previous ?? detail);
    };
    window.addEventListener('credit-short', show);
    return () => { window.removeEventListener('credit-short', show); setError(null); };
  }, [token]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const element = dialog.current;
    element.showModal();
    getCurrentMembership().then(data => {
      if (!active) return;
      setMember(data);
      if (data.type === 'FREE') return getMembershipPlans().then(plans => {
        const options = plans.filter(p => p.type === 'PREMIUM' && p.price > 0 && p.durationMonths > 0);
        options.sort((a,b) => a.price/a.durationMonths - b.price/b.durationMonths);
        if (active) setOffer({
          free: plans.find(plan => plan.type === 'FREE'),
          premium: options[0],
        });
      });
    }).catch(() => {});
    return () => { active = false; element.close(); setMember(null); setOffer(null); };
  }, [open]);

  if (!open) return null;
  const {remaining, required} = error;
  const free = member?.type === 'FREE';
  const renewal = member?.creditPeriodEnd && member.creditPeriodEnd < member.endAt ? member.creditPeriodEnd : null;
  const today = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Seoul'}).format(new Date());
  return <Modal><dialog ref={dialog} className="credit-short-dialog" aria-labelledby="credit-short-title" onCancel={() => setError(null)}>
    <button className="credit-close" aria-label="닫기" onClick={() => setError(null)}>×</button>
    <div className="credit-short-icon" aria-hidden="true"><span className="hd-p hd-credit-icon">C</span></div>
    <h2 id="credit-short-title">AI 크레딧이 부족해요</h2>
    <p>학습을 계속하려면 {credits(required - remaining)}가 더 필요해요.</p>
    <section>
      <div className="credit-short-balances">
        <span>현재 보유 크레딧<strong>{credits(remaining)}</strong></span>
        <span>필요 크레딧<strong>{credits(required)}</strong></span>
      </div>
      <progress aria-label="필요 크레딧 대비 보유량" value={remaining} max={required}/>
      <div className="credit-short-deficit">부족한 크레딧 <b>{credits(required - remaining)}</b></div>
    </section>
    {member && <aside><b>나비 프리미엄{free ? '' : ' 이용 중'}</b>
      {free ? <><h3>크레딧 걱정을 줄이고, 학습에 더 집중하세요.</h3>
        <div className="credit-short-compare">
          <div>무료 회원<strong>{Number.isFinite(offer?.free?.monthlyCredits) ? credits(offer.free.monthlyCredits) : '—'}</strong>가입 시 한 번 지급</div>
          <span aria-hidden="true">→</span>
          <div>프리미엄 회원<strong>{Number.isFinite(offer?.premium?.monthlyCredits) ? credits(offer.premium.monthlyCredits) : '—'}</strong>매월 지급</div>
        </div>
        <ul><li>더 많은 문제 인식과 AI 채점</li><li>여유로운 맞춤형 AI 학습 플랜 활용</li><li>지속적인 AI 학습·입시 컨설팅 활용</li></ul>
        {offer?.premium && <small>{offer.premium.durationMonths}개월 이용권 기준 · 월 환산 {Math.round(offer.premium.price / offer.premium.durationMonths).toLocaleString('ko-KR')}원</small>}</>
      : <>{renewal && <p>다음 크레딧 갱신일 {renewal.slice(0,10)} · D-{Math.max(0,Math.round((koreaDate(renewal)-koreaDate(today))/86400000))}<br/>갱신 예정 크레딧 {credits(member.monthlyCredits)}</p>}
        <p>학습 기록, 오답노트, 성적 관리는 계속 이용할 수 있어요.</p></>}
    </aside>}
    {member && <Link className="cm-btn cm-primary" to={free ? '/membership' : '/mypage/membership'} onClick={() => setError(null)}>{free ? '프리미엄 이용권 확인하기 →' : '나의 이용권 확인하기'}</Link>}
    <button onClick={() => setError(null)}>{free ? '나중에 할게요' : '닫기'}</button>
  </dialog></Modal>;
}
