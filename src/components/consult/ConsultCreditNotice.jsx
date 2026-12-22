// [입시 크레딧] 추가: 입시 상담 AI 크레딧 안내 카드
//   레벨테스트 크레딧 안내(LevelTestCreditNotice)와 같은 모양 · 같은 클래스(lt-credit-*) · 같은 문구 형식
//   (팀원 파일은 안 건드리고, 스타일만 levelTest.css에서 가져다 씀)
//   - title: 기능 이름 (예: "AI 입시 상담 시작")
//   - required: 이번에 필요한 크레딧 (부족 판단 · 예상 잔액 계산) / badge: 머리 오른쪽 배지 글자 (없으면 "{required}C 사용")
//   - rows: 추가 줄 [{label, value}] (예: 대화의 "판정 표가 나오면 57C")
//   - credit: useConsultCredit()의 값 {remaining, ...} - null이면 "확인하고 있어요"
//   - compact: 팝업 · 입력창 아래처럼 좁은 곳 (예상 잔액 줄 빠짐)
import '../../styles/levelTest.css';

const formatCredit = (value) =>
  value == null ? '확인 불가' : `${value.toLocaleString('ko-KR')}C`;

export default function ConsultCreditNotice({ title, required, badge, rows = [], credit, compact = false, description }) {
  // 정책이 아직 없거나 못 불러온 경우 - 레벨테스트와 같은 문구
  if (!credit) {
    return (
      <div className={`lt-credit-notice${compact ? ' lt-credit-compact' : ''}`}>
        <span className="cm-muted">AI 크레딧 정보를 확인하고 있어요.</span>
      </div>
    );
  }
  if (required == null) {
    return (
      <div className={`lt-credit-notice${compact ? ' lt-credit-compact' : ''}`}>
        <span className="cm-muted">예상 크레딧 정보를 불러오지 못했어요. 실제 요청 시 서버에서 확인합니다.</span>
      </div>
    );
  }

  const remaining = credit.remaining ?? null;
  const insufficient = remaining !== null && remaining < required;
  const expected = remaining === null || insufficient ? null : remaining - required;

  return (
    <div className={`lt-credit-notice${compact ? ' lt-credit-compact' : ''}`} aria-live="polite">
      <div className="lt-credit-header">
        <b>{title}</b>
        <span className={`lt-credit-badge${required === 0 ? ' lt-credit-free' : ''}`}>
          {badge ?? (required === 0 ? '무료' : `${required}C 사용`)}
        </span>
      </div>

      {/* 예상 차감 및 보유 잔액 */}
      <div className="lt-credit-row">
        <span>보유 크레딧</span>
        <strong>{formatCredit(remaining)}</strong>
      </div>
      <div className="lt-credit-row">
        <span>예상 차감 크레딧</span>
        <strong className="lt-credit-amount">{required}C</strong>
      </div>
      {rows.map((r) => (
        <div key={r.label} className="lt-credit-row">
          <span>{r.label}</span>
          <strong className="lt-credit-amount">{r.value}</strong>
        </div>
      ))}
      {!compact && expected !== null && (
        <div className="lt-credit-row">
          <span>사용 후 예상 잔액</span>
          <strong>{formatCredit(expected)}</strong>
        </div>
      )}

      {/* 크레딧 부족 안내 */}
      {insufficient && (
        <div className="lt-credit-warning" role="alert">
          AI 상담에 필요한 크레딧이 부족해요. 이용권 및 크레딧 잔액을 확인해 주세요.
        </div>
      )}

      {description && <div className="lt-credit-description">{description}</div>}
    </div>
  );
}
