import { Link } from 'react-router-dom';

/**
 * 프리미엄 잠금 화면 (공통) — Header · Footer처럼 가져다 쓰면 됨
 *
 * 사용법:
 *   import PremiumLock from '../../components/common/PremiumLock';
 *
 *   <PremiumLock locked={!isPremium} title="입시 컨설팅">
 *     <원래 화면 />
 *   </PremiumLock>
 *
 * - locked가 true면: 원래 화면을 흐리게 깔고 그 위에 잠금 카드를 띄움
 * - locked가 false면: 원래 화면(children) 그대로 보여 줌
 * - title: "{title}은 프리미엄에서 쓸 수 있어요" 문장에 들어감
 * - 색은 화면 포인트 색(--cm-pt 계열)을 따라감 (내신 초록 · 정시 파랑 · 나머지 코랄)
 */
const BENEFITS = [
  '내신 · 정시 플랜 자동 관리',
  '학교 시험 · 수능 문제풀이',
  '입시 상담 · 로드맵 · 합격 통계',
  '족보 출제 · 오답 경향 분석',
];

function LockIcon() {
  return (
    <svg
      className="cm-icon"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect className="cm-i-fill" x="5" y="11" width="14" height="9" rx="2" />
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2" />
    </svg>
  );
}

export default function PremiumLock({
  locked,
  title = '이 기능',
  heading = `${title}은 프리미엄에서 쓸 수 있어요`,
  description = '프리미엄으로 바꾸면 바로 열려요',
  benefits = BENEFITS,
  children,
}) {
  if (!locked) return children;
  return (
    <div className="cm-lock">
      <div className="cm-lock-blur" aria-hidden="true" inert="">
        {children}
      </div>
      <div className="cm-lock-card" role="dialog" aria-label="프리미엄 전용">
        <span className="cm-lock-ico">
          <LockIcon />
        </span>
        <span className="cm-badge cm-b-hl">프리미엄 전용</span>
        <h2>{heading}</h2>
        <p className="cm-small cm-muted">{description}</p>
        <ul className="cm-lock-list">
          {benefits.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        <Link to="/mypage/membership" className="cm-btn cm-primary cm-block">
          요금제 보기
        </Link>
        <span className="cm-tiny cm-muted">해지해도 결제한 기간까지는 계속 쓸 수 있어요</span>
      </div>
    </div>
  );
}
