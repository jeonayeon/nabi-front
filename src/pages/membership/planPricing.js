// 판매 금액과 기준 월 요금은 모두 서버 상품 목록에서 가져온다.
export function planPricing(plan, monthlyPlan) {
  const originalPrice = monthlyPlan && plan
    ? monthlyPlan.price * plan.durationMonths
    : 0;
  const discountAmount = Math.max(0, originalPrice - (plan?.price ?? 0));

  return {
    monthlyPrice: plan ? Math.round(plan.price / plan.durationMonths) : null,
    originalPrice,
    discountAmount,
    discountRate: originalPrice ? Math.round(100 * discountAmount / originalPrice) : 0,
  };
}
