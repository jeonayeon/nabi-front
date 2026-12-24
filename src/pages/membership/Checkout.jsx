import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams, useNavigate } from "react-router-dom";
import {
  getCurrentMembership, getMembershipPlans, getPaymentCards, getPaymentHistory, purchase, reconcile,
} from "../../api/membershipApi";
import BillingCards from "./BillingCards";
import { planPricing } from "./planPricing";

const won = value => value.toLocaleString("ko-KR") + "원";

// 한국 날짜를 기준으로 월말을 해당 월의 마지막 날로 제한한다.
function nextDate(months) {
  const now = new Date(Date.now() + 9 * 3600000);
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + months + 1, 0));
  end.setUTCDate(Math.min(now.getUTCDate(), end.getUTCDate()));
  return end.toISOString().slice(0, 10);
}

export default function Checkout() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get("membershipId"));
  const { state } = useLocation();
  const [data, setData] = useState(null);
  const [cardId, setCardId] = useState(null);
  const [ready, setReady] = useState(false);
  const [paymentAgreed, setPayment] = useState(false);
  const [termsAgreed, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState(null);
  const lock = useRef(false);

  useEffect(() => {
    let active = true;
    setData(null);
    setNotice("");
    setResult(null);
    setPayment(false);
    setTerms(false);
    setReady(false);
    Promise.all([getMembershipPlans(), getCurrentMembership(), getPaymentCards(), getPaymentHistory()])
      .then(([plans, current, cards, orders]) => {
        if (!active) return;
        const plan = plans.find(p => p.membershipId === id && p.type === "PREMIUM" && p.isUse && p.price > 0);
        const pending = orders.find(o => o.payType === "TOSS_TEST" && o.status === "PENDING");
        if (pending?.type === "REFUND") {
          setNotice("결제 내역에서 기존 취소 결과를 확인해 주세요.");
          return setResult({ status: "PENDING" });
        }
        if (pending) return setResult(pending);
        if (!plan || current.type !== "FREE") return setNotice("구매 가능한 이용권과 현재 구독 상태를 확인해 주세요.");
        const usable = cards.filter(card => card.tossTest);
        setCardId((usable.find(card => card.cardId === state?.registeredCard) || usable[0])?.cardId);
        setData({ plan, cards, monthly: plans.find(p => p.type === "PREMIUM" && p.durationMonths === 1) });
      }).catch(() => { if (active) setNotice("이용권 정보를 불러오지 못했어요."); });
    return () => { active = false; };
  }, [id, state]);

  async function submit(pending) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setNotice("");
    try {
      const order = pending ? await reconcile(pending.historyId) : await purchase({
        membershipId: data.plan.membershipId, amount: data.plan.price, cardId,
        idempotencyKey: crypto.randomUUID(), paymentAgreed, termsAgreed,
      });
      if (order?.payType !== "TOSS_TEST" || !order.historyId) throw new Error();
      setResult(order);

      // 결제 성공 시 멤버십 정보 갱신 및 이동
      if (order.status === "SUCCESS") {
        window.dispatchEvent(new Event("membership-updated"));

        navigate("/mypage/membership", {
          replace: true
        });
      }
    } catch (error) {
      const code = error.response?.status;
      if (code === 409) {
        setResult({ status: "PENDING" });
        setNotice("상품 금액이 변경됐거나 이미 진행 중인 결제 또는 구독이 있어요. 내역을 먼저 확인해 주세요.");
      } else if ([400, 401, 403, 404].includes(code)) {
        setNotice("결제 설정, 상품 또는 카드 정보를 확인해 주세요.");
      } else {
        setResult(pending || { status: "PENDING" });
        setNotice("새로 결제하기 전에 결제 내역에서 기존 주문을 확인해 주세요.");
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const { plan, monthly, cards } = data || {};
  const pricing = planPricing(plan, monthly);
  const success = result?.status === "SUCCESS";
  const pending = result?.status === "PENDING";

  const backToPlans = (
    <Link className="nb-checkout-back" to="/membership">
      요금제 돌아가기
    </Link>
  );

  return (
    <main className="cm-root cm-area cm-screen nb-checkout-page">
      <div className="cm-container cm-main cm-stack cm-s16 nb-checkout">
        <header className="nb-checkout-heading">
          <h1>프리미엄 이용권 결제</h1>
        <p className="cm-muted">토스페이먼츠 테스트 · 실제 청구 금액 0원 · 자동 청구 실행 중지</p>
        </header>
        {notice && <p role="alert">{notice}</p>}
        {result ? (
          <section className="cm-card cm-stack cm-s16" role="status">
            <svg className="cm-icon" width="36" height="36" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d={success ? "M7 12l3 3 7-7" : "M12 6v8m0 2v2"} />
            </svg>
            <h2>{success ? "테스트 결제 완료" : pending ? "결제 결과 확인 중" : "테스트 카드 승인 실패"}</h2>
            {success && <>
              <p>프리미엄 {result.durationMonths}개월 · 승인 금액 {won(result.amount)}</p>
              <p>이용 기간 {result.periodStart.slice(0, 10)} ~ {result.periodEnd.slice(0, 10)}</p>
              <p>다음 결제 예정일 {result.periodEnd.slice(0, 10)}</p>
              <Link className="cm-btn cm-primary" to="/mypage/membership">
                내 이용권 확인하기
              </Link>
            </>}
            {pending && result.historyId && <button className="cm-btn" disabled={busy}
              onClick={() => submit(result)}>기존 주문 승인 확인</button>}
            {result.status === "FAILED" && <>
              <p>카드 승인이 거절되었거나 결제 시간이 만료됐어요. 카드 정보를 확인해 주세요.</p>
              <button className="cm-btn" onClick={() => window.location.reload()}>결제 수단 변경 및 다시 시도</button>
            </>}
            <Link className="cm-btn" to="/mypage/payment">결제 내역 보기</Link>
          </section>
        ) : !plan ? (
          !notice && <div className="mpm-loading" role="status"><span className="mpm-spinner" />결제 정보를 확인하고 있어요.</div>
        ) : (
          <div className="nb-checkout-grid">
            <div className="cm-stack cm-s16">
              <section className="cm-card cm-stack cm-s8 nb-checkout-plan">
                <h2>프리미엄 · {plan.durationMonths}개월</h2>
                <p>매월 {plan.monthlyCredits.toLocaleString()}C 지급 · 미사용분 이월 없음</p>
                {state?.registeredCard && <p>카드를 등록했어요. 이용권 구매는 아래에서 진행해 주세요.</p>}
              </section>
              <BillingCards cards={cards} planId={plan.membershipId} selected={cardId}
                onSelect={setCardId} onReady={setReady} busy={busy} />
              <section className="cm-card cm-stack cm-s12 nb-checkout-consent">
                <h2>결제 동의</h2>
                <label><input type="checkbox" checked={paymentAgreed} disabled={busy}
                  onChange={e => setPayment(e.target.checked)} /> 테스트 이용권 구매에 동의합니다.</label>
                <label><input type="checkbox" checked={termsAgreed} disabled={busy}
                  onChange={e => setTerms(e.target.checked)} /> {plan.durationMonths}개월마다 {won(plan.price)} 정기결제 예약에 동의합니다.</label>
                <p className="cm-small cm-muted">해지 시 다음 갱신이 중단되며 결제한 기간까지 이용할 수 있어요.</p>
              </section>
            </div>
            <aside className="cm-card cm-stack cm-s16">
              <h2>결제 요약</h2>
              {monthly && <p className="cm-between">정상가 <b>{won(pricing.originalPrice)}</b></p>}
              <p className="cm-between">할인 <b>−{won(pricing.discountAmount)}</b></p>
              <p className="cm-between">월 환산 <b>{won(pricing.monthlyPrice)}</b></p>
              <p className="cm-between">다음 결제 예정일 <b>{nextDate(plan.durationMonths)}</b></p>
              <div className="nb-checkout-total">
                <p className="cm-between">테스트 승인 금액 <b>{won(plan.price)}</b></p>
                <p className="cm-between">실제 청구 금액 <strong>0원</strong></p>
              </div>
              <button className="cm-btn cm-primary cm-block"
                disabled={!ready || !cardId || !paymentAgreed || !termsAgreed || busy}
                onClick={() => submit(null)}>{busy ? "승인 확인 중" : "테스트 결제하기"}</button>
              {backToPlans}
            </aside>
          </div>
        )}
        {(result || !plan) && backToPlans}
      </div>
    </main>
  );
}
