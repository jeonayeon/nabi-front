import { planPricing } from "./planPricing";

const won = value => value.toLocaleString("ko-KR") + "원";

export default function PeriodCards({ plans, membership, selectedId, onSelect, processing }) {
  const monthly = plans.find(plan => plan.durationMonths === 1);
  // 미등록 기간은 표시만 하고 상품 ID나 결제 금액을 만들지 않는다.
  const options = [...plans];
  for (const durationMonths of [1, 6, 12]) {
    if (!plans.some(plan => plan.durationMonths === durationMonths)) {
      options.push({ durationMonths });
    }
  }
  options.sort((a, b) => a.durationMonths - b.durationMonths);

  return (
    <div className="mb-period-cards" role="group" aria-label="이용 기간 선택">
      {options.map(plan => {
        const { membershipId: id, durationMonths: months } = plan;
        const available = id != null && plan.isUse !== false && plan.price > 0;
        const selected = available && selectedId === id;
        const pricing = available && planPricing(plan, monthly);
        return (
          <button
            key={id ?? `pending-${months}`}
            type="button"
            className="mb-period-option"
            aria-pressed={selected}
            disabled={!available || processing}
            onClick={() => onSelect(id)}
          >
            <span className="mb-period-heading">
              <strong>{months}개월</strong>
              {available && id === membership?.membershipId && <small>현재 이용 중</small>}
              {available && id === membership?.nextMembershipId && <small>변경 예정</small>}
              {available && <span aria-hidden="true" className="mb-period-mark">{selected && "✓"}</span>}
            </span>
            {available ? (
              <>
                <span className="mb-period-deal">
                  {pricing.discountRate > 0 ? (
                    <>
                      <del>{won(pricing.originalPrice)}</del>
                      <b>약 {pricing.discountRate}% 할인</b>
                    </>
                  ) : "기본 요금"}
                </span>
                <strong className="mb-period-total">{won(plan.price)}</strong>
                <span className="mb-period-month">월 환산 {won(pricing.monthlyPrice)}</span>
              </>
            ) : (
              <span className="mb-period-pending">판매 준비 중</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
