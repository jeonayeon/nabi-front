
import { useEffect, useRef, useState } from "react";
import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  getMembershipPlans,
  getCurrentMembership,
  requestTestPayment,
} from "../../api/membershipApi";

// ========================================
// 1. 공통 출력 함수
// ========================================

const formatNumber = (value) =>
  value == null
    ? "-"
    : Number(value).toLocaleString("ko-KR");

const formatPrice = (value) =>
  value == null
    ? "-"
    : `${formatNumber(value)}원`;

const formatDate = (value) =>
  value
    ? value.slice(0, 10).replaceAll("-", ".")
    : "-";

// ========================================
// 2. Checkout 메인 컴포넌트
// ========================================

export default function Checkout() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // 요금제 선택 화면에서 전달한 membershipId
  const membershipId = Number(
    searchParams.get("membershipId")
  );

  const [plan, setPlan] = useState(null);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [error, setError] = useState("");
  const [paymentError, setPaymentError] = useState("");

  const [paymentAgreed, setPaymentAgreed] =
    useState(false);

  const [termsAgreed, setTermsAgreed] =
    useState(false);

  const [paymentResult, setPaymentResult] =
    useState(null);

  const [alreadyPremium, setAlreadyPremium] =
    useState(false);

  const [guideOpen, setGuideOpen] =
    useState(false);

  // 동일 결제 요청 재시도 시 기존 식별키 재사용
  const paymentKeyRef = useRef(null);

  // 빠른 연속 클릭 방지
  const processingRef = useRef(false);

  // ========================================
  // 3. 초기 요금제 조회
  // ========================================

  const loadData = async () => {
    setLoading(true);
    setError("");
    setPlan(null);
    setAlreadyPremium(false);
    setPaymentAgreed(false);
    setTermsAgreed(false);
    setPaymentError("");
    setPaymentResult(null);
    paymentKeyRef.current = null;

    try {
      if (
        !Number.isSafeInteger(membershipId) ||
        membershipId <= 0
      ) {
        throw new Error(
          "선택한 요금제가 없습니다."
        );
      }

      const [plans, current] = await Promise.all([
        getMembershipPlans(),
        getCurrentMembership(),
      ]);

      const selectedPlan = plans.find(
        (item) =>
          item.membershipId === membershipId &&
          item.type === "PREMIUM" &&
          item.isUse === true
      );

      if (!selectedPlan) {
        throw new Error(
          "이용 가능한 요금제를 찾을 수 없어요."
        );
      }

      if (
        selectedPlan.price <= 0 ||
        selectedPlan.durationMonths <= 0
      ) {
        throw new Error(
          "올바르지 않은 요금제 정보예요."
        );
      }

      setPlan(selectedPlan);

      // 이미 프리미엄 회원인 경우 구매 차단
      setAlreadyPremium(
        current.type === "PREMIUM"
      );

    } catch (error) {
      console.error("요금제 조회 실패:", error);

      setError(
        error?.response?.data?.message ||
        error.message ||
        "요금제 정보를 불러오지 못했어요."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [membershipId]);

  // ========================================
  // 4. 테스트 결제 요청
  // ========================================

  const handlePayment = async () => {
    if (
      processingRef.current ||
      loading ||
      alreadyPremium ||
      !plan ||
      !paymentAgreed ||
      !termsAgreed ||
      paymentResult
    ) {
      return;
    }

    processingRef.current = true;

    setProcessing(true);
    setPaymentError("");

    try {
      // 최초 결제 요청 시에만 UUID 생성
      if (!paymentKeyRef.current) {
        paymentKeyRef.current =
          crypto.randomUUID();
      }

      const result = await requestTestPayment({
        membershipId: plan.membershipId,
        amount: plan.price,
        idempotencyKey: paymentKeyRef.current,
        paymentAgreed,
        termsAgreed,
      });

      // 테스트 결제 성공 응답 확인
      if (
        result.status !== "SUCCESS" ||
        result.payType !== "TEST"
      ) {
        throw new Error(
          "테스트 결제 결과를 확인할 수 없어요."
        );
      }

      setPaymentResult(result);

    } catch (error) {
      console.error("결제 요청 실패:", error);

      const status = error?.response?.status;

      if (status === 401) {
        setPaymentError(
          "로그인 시간이 만료되었어요. 다시 로그인해 주세요."
        );

      } else if (
        status === 403 ||
        status === 404
      ) {
        setPaymentError(
          "테스트 결제를 사용할 수 없는 상태예요."
        );

      } else {
        setPaymentError(
          error?.response?.data?.message ||
          "결제 결과를 확인하지 못했어요. 다시 시도해 주세요."
        );
      }

    } finally {
      processingRef.current = false;
      setProcessing(false);
    }
  };

  // ========================================
  // 5. 결제 버튼 활성화 조건
  // ========================================

  const canPay =
    !!plan &&
    !loading &&
    !processing &&
    !error &&
    !alreadyPremium &&
    paymentAgreed &&
    termsAgreed &&
    !paymentResult;

  // ========================================
  // 6. 화면 구성
  // ========================================

  return (
    <>
      <div className="cm-root cm-area cm-screen">
        <div className="cm-container cm-thin cm-main">

          {/* 페이지 헤더 */}
          <div className="cm-page-head">
            <div className="cm-crumb">
              마이페이지
            </div>

            <div className="cm-ph-title">
              <span className="cm-ph-icon">
                <svg
                  aria-hidden="true"
                  className="cm-icon"
                  fill="none"
                  height="22"
                  width="22"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <rect
                    className="cm-i-fill"
                    height="3"
                    width="18"
                    x="3"
                    y="9"
                  />

                  <rect
                    height="14"
                    rx="2"
                    width="18"
                    x="3"
                    y="5"
                  />

                  <path d="M3 9h18M3 12h18M7 16h4" />
                </svg>
              </span>

              <h1>
                {paymentResult
                  ? "테스트 결제 완료"
                  : "결제 확인"}
              </h1>

              <button
                className="cm-guide-btn"
                data-page="CHECKOUT"
                type="button"
                onClick={() => setGuideOpen(true)}
              >
                <b>?</b> 이용 방법
              </button>
            </div>

            <p className="cm-ph-desc">
              선택한 이용권과 결제 정보를 확인해요.
            </p>
          </div>

          {/* 초기 로딩 */}
          {loading && (
            <section className="cm-card">
              <div className="mpm-loading" role="status">
                <span className="mpm-spinner" />
                결제 정보를 불러오고 있어요.
              </div>
            </section>
          )}

          {/* 조회 실패 */}
          {!loading && error && (
            <section className="cm-card cm-stack cm-s12">
              <p className="mpm-error" role="alert">
                {error}
              </p>

              <button
                className="cm-btn"
                type="button"
                onClick={() => navigate("/membership")}
              >
                요금제 다시 선택하기
              </button>
            </section>
          )}

          {/* 이미 프리미엄인 회원 */}
          {!loading &&
            !error &&
            alreadyPremium &&
            !paymentResult && (
              <section className="cm-card cm-stack cm-s12">
                <b>이미 프리미엄을 이용하고 있어요.</b>

                <p className="cm-small cm-muted">
                  이용 기간 변경은 나의 이용권에서
                  진행해 주세요.
                </p>

                <button
                  className="cm-btn cm-primary"
                  type="button"
                  onClick={() =>
                    navigate("/mypage/membership")
                  }
                >
                  나의 이용권 관리
                </button>
              </section>
            )}

          {/* 결제 요청 화면 */}
          {!loading &&
            !error &&
            plan &&
            !alreadyPremium &&
            !paymentResult && (
              <div className="cm-stack cm-s24">

                {/* 테스트 결제 안내 */}
                <div className="mpm-usage-notice">
                  <b>개발 전용 테스트 결제</b>

                  <p className="cm-small cm-muted">
                    실제 결제 및 카드 청구는 발생하지 않아요.
                    프리미엄 이용권과 크레딧 지급 기능을
                    테스트하기 위한 화면이에요.
                  </p>
                </div>

                {/* 선택한 이용권 */}
                <section className="cm-card cm-shadow cm-stack cm-s12">
                  <b style={{ fontSize: "17px" }}>
                    선택한 이용권
                  </b>

                  <div className="cm-between">
                    <span className="cm-small cm-muted">
                      요금제
                    </span>

                    <b>
                      프리미엄 · {plan.durationMonths}개월
                    </b>
                  </div>

                  <div className="cm-between">
                    <span className="cm-small cm-muted">
                      월 AI 크레딧
                    </span>

                    <b>
                      {formatNumber(plan.monthlyCredits)}C
                    </b>
                  </div>

                  <div className="cm-between">
                    <span className="cm-small cm-muted">
                      이용 기간
                    </span>

                    <b>
                      결제 승인일로부터{" "}
                      {plan.durationMonths}개월
                    </b>
                  </div>

                  <div className="cm-between">
                    <span className="cm-small cm-muted">
                      월 환산 금액
                    </span>

                    <b>
                      {formatPrice(
                        Math.round(
                          plan.price /
                          plan.durationMonths
                        )
                      )}
                    </b>
                  </div>

                  <div className="cm-between">
                    <span className="cm-small cm-muted">
                      갱신 예약 주기
                    </span>

                    <b>
                      {plan.durationMonths}개월
                    </b>
                  </div>

                  <div
                    className="cm-between"
                    style={{
                      borderTop:
                        "1px solid var(--cm-line)",
                      paddingTop: "14px",
                    }}
                  >
                    <b>테스트 결제 금액</b>

                    <b
                      className="cm-num"
                      style={{
                        fontSize: "25px",
                        color: "var(--cm-pt-d)",
                      }}
                    >
                      {formatPrice(plan.price)}
                    </b>
                  </div>

                  <div className="cm-between">
                    <span className="cm-small cm-muted">
                      실제 청구 금액
                    </span>

                    <b>0원</b>
                  </div>
                </section>

                {/* 테스트 결제 수단 */}
                <section className="cm-card cm-strong cm-stack cm-s12">
                  <b>결제 수단</b>

                  <div className="mb-paybox cm-on">
                    <b>테스트 결제</b>

                    <span className="cm-tiny cm-muted">
                      카드 등록 및 실제 PG 승인 없이 진행
                    </span>
                  </div>

                  <p className="cm-tiny cm-muted">
                    포인트는 이용권 결제에 사용할 수 없어요.
                  </p>
                </section>

                {/* 제공 혜택 */}
                <section className="cm-card cm-strong cm-stack cm-s12">
                  <b>결제 후 제공 혜택</b>

                  <div className="mpm-limit-list">

                    {[
                      [
                        "월 AI 크레딧",
                        `${formatNumber(
                          plan.monthlyCredits
                        )}C`,
                      ],
                      [
                        "월 이미지 · PDF 업로드",
                        "200페이지",
                      ],
                      [
                        "1회 이미지 업로드",
                        "10장",
                      ],
                      [
                        "PDF 파일당",
                        "15페이지",
                      ],
                      [
                        "1회 AI 채점",
                        "20문제",
                      ],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="mpm-limit-row"
                      >
                        <span className="cm-small cm-muted">
                          {label}
                        </span>

                        <b className="cm-small">
                          {value}
                        </b>
                      </div>
                    ))}

                  </div>

                  <p className="cm-tiny cm-muted">
                    프리미엄 전환 시 기존 무료 크레딧의
                    사용 기간은 종료되며 새로운 사용 기간이
                    시작돼요.
                  </p>
                </section>

                {/* 필수 동의 */}
                <section className="cm-card cm-strong cm-stack cm-s12">
                  <b>결제 동의</b>

                  <label className="cm-check">
                    <input
                      type="checkbox"
                      checked={paymentAgreed}
                      disabled={processing}
                      onChange={(e) =>
                        setPaymentAgreed(
                          e.target.checked
                        )
                      }
                    />

                    테스트 결제 및 모의 갱신 예약에
                    동의해요. (필수)
                  </label>

                  <label className="cm-check">
                    <input
                      type="checkbox"
                      checked={termsAgreed}
                      disabled={processing}
                      onChange={(e) =>
                        setTermsAgreed(
                          e.target.checked
                        )
                      }
                    />

                    이용 기간, 크레딧 갱신 및
                    해지 안내를 확인했어요. (필수)
                  </label>

                  <p className="cm-tiny cm-muted">
                    구독 해지 후에도 기존 이용 기간까지
                    프리미엄을 이용할 수 있어요.
                    테스트 결제에서는 실제 정기결제나
                    환불이 발생하지 않아요.
                  </p>
                </section>

                {/* 결제 실패 안내 */}
                {paymentError && (
                  <div
                    className="mpm-usage-notice"
                    role="alert"
                  >
                    <p className="mpm-error">
                      {paymentError}
                    </p>
                  </div>
                )}

                {/* 결제 버튼 */}
                <button
                  className="cm-btn cm-primary cm-block cm-lg"
                  type="button"
                  disabled={!canPay}
                  onClick={handlePayment}
                >
                  {processing
                    ? "테스트 결제 처리 중..."
                    : `${formatPrice(
                        plan.price
                      )} 테스트 결제하기`}
                </button>

                <p
                  className="cm-tiny cm-muted"
                  style={{ textAlign: "center" }}
                >
                  실제 결제 금액은 0원이에요.
                </p>

                <button
                  className="cm-btn cm-block"
                  type="button"
                  disabled={processing}
                  onClick={() =>
                    navigate("/membership")
                  }
                >
                  요금제 다시 선택하기
                </button>
              </div>
            )}

          {/* 결제 완료 화면 */}
          {paymentResult && (
            <div className="cm-stack cm-s24">

              <section className="cm-card cm-shadow cm-stack cm-s12">
                <div
                  style={{
                    textAlign: "center",
                    padding: "12px 0",
                  }}
                >
                  <span className="cm-badge cm-b-ink">
                    테스트 결제 성공
                  </span>

                  <h2 style={{ margin: "12px 0" }}>
                    프리미엄이 시작되었어요!
                  </h2>

                  <p className="cm-small cm-muted">
                    선택한 프리미엄 이용권이
                    정상적으로 적용되었어요.
                  </p>
                </div>

                <div className="mpm-limit-list">

                  <div className="mpm-limit-row">
                    <span>이용권</span>
                    <b>
                      프리미엄 · {plan.durationMonths}개월
                    </b>
                  </div>

                  <div className="mpm-limit-row">
                    <span>테스트 결제 금액</span>
                    <b>
                      {formatPrice(paymentResult.amount)}
                    </b>
                  </div>

                  <div className="mpm-limit-row">
                    <span>실제 청구 금액</span>
                    <b>0원</b>
                  </div>

                  <div className="mpm-limit-row">
                    <span>이용 시작일</span>
                    <b>
                      {formatDate(
                        paymentResult.periodStart
                      )}
                    </b>
                  </div>

                  <div className="mpm-limit-row">
                    <span>이용 종료일</span>
                    <b>
                      {formatDate(
                        paymentResult.periodEnd
                      )}
                    </b>
                  </div>

                  <div className="mpm-limit-row">
                    <span>월 AI 크레딧</span>

                    <b>
                      {formatNumber(plan.monthlyCredits)}C
                    </b>
                  </div>

                </div>

                <div className="mpm-usage-notice">
                  <b className="cm-small">
                    테스트 주문번호
                  </b>

                  <p
                    className="cm-tiny cm-muted"
                    style={{
                      overflowWrap: "anywhere",
                    }}
                  >
                    {paymentResult.orderNo}
                  </p>
                </div>
              </section>

              <button
                className="cm-btn cm-primary cm-block cm-lg"
                type="button"
                onClick={() =>
                  navigate(
                    "/mypage/membership",
                    { replace: true }
                  )
                }
              >
                나의 이용권 확인하기
              </button>

              <button
                className="cm-btn cm-block"
                type="button"
                onClick={() =>
                  navigate(
                    "/today",
                    { replace: true }
                  )
                }
              >
                학습 시작하기
              </button>
            </div>
          )}

        </div>
      </div>

      {/* 이용 방법 팝업 */}
      {guideOpen && (
        <div className="cm-modal-back">
          <section
            aria-modal="true"
            aria-label="결제 이용 방법"
            className="cm-modal cm-lg"
            role="dialog"
          >
            <div className="cm-modal-head">
              <h2>결제 확인, 이렇게 써요</h2>

              <button
                aria-label="닫기"
                className="cm-modal-x"
                type="button"
                onClick={() => setGuideOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="cm-modal-body">
              <div className="cm-stack cm-s12">

                <div>
                  <b>1. 이용권 확인</b>
                  <p className="cm-small cm-muted">
                    선택한 이용권의 기간과 가격을 확인해요.
                  </p>
                </div>

                <div>
                  <b>2. 테스트 결제 동의</b>
                  <p className="cm-small cm-muted">
                    필수 동의 항목을 모두 확인해요.
                    실제 카드 청구는 발생하지 않아요.
                  </p>
                </div>

                <div>
                  <b>3. 프리미엄 시작</b>
                  <p className="cm-small cm-muted">
                    테스트 결제가 완료되면 나의 이용권에서
                    프리미엄 상태와 크레딧을 확인해요.
                  </p>
                </div>

              </div>
            </div>

            <div className="cm-modal-foot">
              <button
                className="cm-btn cm-dark"
                type="button"
                onClick={() => setGuideOpen(false)}
              >
                확인
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
