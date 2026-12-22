import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { billingAvailable, changeCard, finishRegistration, startRegistration } from "../../api/membershipApi";

const client = import.meta.env.VITE_TOSS_CLIENT_KEY || "";
export const testClient = /^test_ck_[a-zA-Z0-9_-]{12,}$/.test(client) && !client.includes("live_");
const stateKey = "nabi-billing-registration";
let sdk;

function loadSdk() {
  if (!sdk) {
    sdk = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://js.tosspayments.com/v2/standard";
      script.onload = () => resolve(window.TossPayments);
      script.onerror = () => { sdk = null; reject(new Error()); };
      document.head.append(script);
    });
  }
  return sdk;
}

// 인증 쿼리를 라우터 및 후속 요청에 남기지 않는다.
let callback;
if (window.location.pathname === "/checkout/card-return") {
  callback = new URLSearchParams(window.location.search);
  window.history.replaceState(null, "", window.location.pathname);
}

export function BillingReturn() {
  const navigate = useNavigate();
  const started = useRef(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const params = callback;
    callback = null;
    const saved = sessionStorage.getItem(stateKey);
    sessionStorage.removeItem(stateKey);
    async function finish() {
      const state = JSON.parse(saved);
      if (!testClient || !state || !params || state.requestId !== params.get("requestId")) throw new Error();
      if (params.get("result") !== "ok") {
        setMessage("카드 등록을 취소했거나 인증을 완료하지 못했어요.");
        return;
      }
      if (!params.get("authKey") || state.customerKey !== params.get("customerKey")) throw new Error();
      const { cardId } = await finishRegistration(state.requestId, {
        customerKey: state.customerKey, authKey: params.get("authKey"),
      });
      const target = Number.isSafeInteger(state.planId)
        ? "/checkout?membershipId=" + state.planId : "/mypage/payment";
      navigate(target, { replace: true, state: { registeredCard: cardId } });
    }
    finish().catch(() => setMessage("카드 등록 결과를 확인하지 못했어요. 결제 수단 목록을 먼저 확인해 주세요."));
  }, [navigate]);

  return (
    <main className="cm-screen cm-container cm-main">
      <section className="cm-card cm-stack cm-s16" role="status">
        <h2>테스트 카드 등록</h2>
        <p>{message || "카드 등록을 확인하고 있어요."}</p>
        {message && <Link className="cm-btn" to="/mypage/payment">결제 수단 확인</Link>}
        <p>카드 등록 단계에서는 이용권 결제가 진행되지 않아요.</p>
      </section>
    </main>
  );
}

export default function BillingCards({ cards, planId, selected, onSelect, reload, busy, onReady }) {
  const [enabled, setEnabled] = useState(false);
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState("");
  const lock = useRef(false);
  useEffect(() => {
    let active = true;
    if (testClient) billingAvailable().then(value => {
      if (active) setEnabled(value === true);
    }).catch(() => setEnabled(false));
    return () => { active = false; };
  }, []);
  useEffect(() => { onReady?.(enabled && !working); }, [enabled, working, onReady]);

  async function run(action) {
    if (!enabled || lock.current || busy) return;
    lock.current = true;
    setWorking(true);
    setMessage("");
    try {
      await action();
    } catch (error) {
      setMessage(error.response?.status === 409
        ? "결제 확인 중이거나 구독에 연결된 카드예요. 다른 기본 카드로 변경하거나 결제 내역을 확인해 주세요."
        : "카드 처리를 완료하지 못했어요. 테스트 결제 설정과 등록 상태를 확인해 주세요.");
    } finally {
      lock.current = false;
      setWorking(false);
    }
  }

  async function register() {
    const TossPayments = await loadSdk();
    const state = await startRegistration();
    sessionStorage.setItem(stateKey, JSON.stringify({ ...state, planId }));
    const url = location.origin + "/checkout/card-return?requestId=" + state.requestId;
    await TossPayments(client).payment({ customerKey: state.customerKey }).requestBillingAuth({
      method: "CARD", successUrl: url + "&result=ok", failUrl: url + "&result=fail",
    });
  }

  const disabled = busy || working || !enabled;
  return (
    <section className="cm-card cm-stack cm-s12">
      <h2 className="cm-sec-title">결제 수단</h2>
      {!cards.length && <p>등록된 결제 수단이 없어요.</p>}
      {cards.map(card => (
        <div key={card.cardId} className="nb-card-line">
          <label>
            {onSelect && <input type="radio" name="billing-card" checked={selected === card.cardId}
              disabled={disabled || !card.tossTest} onChange={() => onSelect(card.cardId)} />}
            <b>{card.cardName} · **** {card.last}</b>
          </label>
          <span className="cm-badge cm-b-mute">{card.tossTest ? "토스 테스트" : "기존 수단 · 사용 불가"}</span>
          {card.isDefault && <span className="cm-badge cm-b-ok">기본</span>}
          <span className="cm-small cm-muted">{card.createdAt?.slice(0, 10)} 등록</span>
          {reload && card.tossTest && <>
            {!card.isDefault && <button className="cm-btn" disabled={disabled} onClick={() => {
              if (window.confirm("기본 카드와 다음 테스트 갱신에 사용할 카드를 변경할까요?"))
                run(async () => { await changeCard(card.cardId, false); await reload(); });
            }}>기본 카드 설정</button>}
            <button className="cm-btn" disabled={disabled} onClick={() => {
              if (window.confirm("나비에서 이 카드를 삭제할까요? 결제 내역은 유지돼요."))
                run(async () => { await changeCard(card.cardId, true); await reload(); });
            }}>삭제</button>
          </>}
        </div>
      ))}
      <button className="cm-btn cm-block" disabled={disabled} onClick={() => run(register)}>+ 새 테스트 카드 등록</button>
      {!enabled && <p className="cm-small">테스트 결제 설정과 허용 계정을 확인해야 카드를 등록할 수 있어요.</p>}
      <p className="cm-small cm-muted">토스 등록창에서 지원하는 테스트 카드만 사용하세요. 테스트 인증은 실제 본인인증을 대체하지 않아요.</p>
      {message && <p role="alert">{message}</p>}
    </section>
  );
}
