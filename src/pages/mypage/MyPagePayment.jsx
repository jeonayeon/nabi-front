
import { useEffect, useState } from "react";
import BillingCards from "../membership/BillingCards";
import { useLocation, useNavigate } from "react-router-dom";

import {
  getPaymentHistory,
  getPaymentDetail,
  getPaymentCards,
  reconcile,
  cancelOrder,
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

const formatDateTime = (value) =>
  value
    ? `${formatDate(value)} ${value.slice(11, 19)}`
    : "-";

const getErrorMessage = (error, fallback) => {
  return error?.response?.status === 401 ? "로그인이 필요해요." : fallback;
};

// ========================================
// 2. 결제 상태 표시
// ========================================

const STATUS_MAP = {
  SUCCESS: "결제 완료",
  PENDING: "결제 대기",
  FAILED: "결제 실패",
  CANCELED: "결제 취소",
  CANCELLED: "결제 취소",
  REFUNDED: "환불 완료",
};

const TYPE_MAP = {
  PURCHASE: "신규 구매",
  RENEWAL: "갱신 결제",
  REFUND: "환불",
};

function paymentStatusLabel(payment) {
  if (payment.payType === "TOSS_TEST" && payment.type === "REFUND") {
    return { SUCCESS: "취소 완료", FAILED: "취소 실패", PENDING: "취소 확인 중" }[payment.status] || payment.status;
  }
  return payment.payType === "TOSS_TEST" && payment.status === "PENDING"
    ? "결제 결과 확인 중" : payment.status;
}

function PaymentStatus({ status }) {
  return (
    <span
      className={`cm-badge ${
        status === "SUCCESS"
          ? "cm-b-ok"
          : "cm-b-mute"
      }`}
    >
      {STATUS_MAP[status] || status || "-"}
    </span>
  );
}

function getMembershipTitle(payment) {
  const name =
    payment.membershipName || "이용권";

  return payment.durationMonths != null
    ? `${name} · ${payment.durationMonths}개월`
    : name;
}

// ========================================
// 3. 공통 정보 출력
// ========================================

function DetailRow({ label, value }) {
  return (
    <div className="mpm-limit-row">
      <span className="cm-small cm-muted">
        {label}
      </span>

      <b className="mpp-detail-value cm-small">
        {value ?? "-"}
      </b>
    </div>
  );
}

// ========================================
// 4. 이용 방법 팝업
// ========================================

function GuideModal({ onClose }) {
  const guides = [
    {
      title: "결제 수단 확인",
      desc: "현재 등록된 결제 수단을 확인할 수 있어요.",
    },
    {
      title: "결제 내역 확인",
      desc: "이용권 구매 내역과 결제 상태를 확인해요.",
    },
    {
      title: "결제 상세 확인",
      desc: "결제 금액, 이용 기간 및 주문번호를 확인해요.",
    },
  ];

  return (
    <div className="cm-modal-back">
      <section
        aria-modal="true"
        aria-label="결제 이용 방법"
        className="cm-modal cm-lg"
        role="dialog"
      >
        <div className="cm-modal-head">
          <h2>결제 수단 · 내역, 이렇게 써요</h2>

          <button
            aria-label="닫기"
            className="cm-modal-x"
            type="button"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="cm-modal-body">
          <div className="cm-stack cm-s12">
            {guides.map((item, index) => (
              <div
                className="cm-row cm-nowrap"
                key={item.title}
                style={{
                  alignItems: "flex-start",
                }}
              >
                <span className="cs-step-title">
                  <span className="cs-no">
                    {index + 1}
                  </span>
                </span>

                <div>
                  <b>{item.title}</b>

                  <p className="cm-small cm-muted">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="cm-modal-foot">
          <button
            className="cm-btn cm-dark"
            type="button"
            onClick={onClose}
          >
            확인
          </button>
        </div>
      </section>
    </div>
  );
}

// ========================================
// 5. 결제 상세 내역 팝업
// ========================================

function PaymentDetailModal({
  payment,
  loading,
  error,
  onClose,
}) {
  return (
    <div className="cm-modal-back">
      <section
        aria-modal="true"
        aria-label="결제 상세 내역"
        className="cm-modal cm-lg"
        role="dialog"
      >
        <div className="cm-modal-head">
          <div>
            <h2>결제 상세 내역</h2>

            <p className="cm-desc">
              이용권 구매 정보를 확인해요.
            </p>
          </div>

          <button
            aria-label="닫기"
            className="cm-modal-x"
            type="button"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="cm-modal-body">
          {loading && (
            <div className="mpm-loading" role="status">
              <span className="mpm-spinner" />
              결제 정보를 불러오고 있어요.
            </div>
          )}

          {!loading && error && (
            <p className="mpm-error" role="alert">
              {error}
            </p>
          )}

          {!loading && !error && payment && (
            <div className="cm-stack cm-s12">
              <div className="cm-between">
                <b style={{ fontSize: "17px" }}>
                  {getMembershipTitle(payment)}
                </b>

                <PaymentStatus status={paymentStatusLabel(payment)} />
              </div>

              {payment.testPayment && (
                <div className="mpm-usage-notice">
                  <b>테스트 결제</b>

                  <p className="cm-small cm-muted">
                    실제 카드 청구가 발생하지 않은
                    개발 전용 결제 기록이에요.
                  </p>
                </div>
              )}

              <div className="mpm-limit-list">
                <DetailRow
                  label="결제 유형"
                  value={
                    TYPE_MAP[payment.type] ||
                    payment.type
                  }
                />

                <DetailRow
                  label="결제 금액"
                  value={formatPrice(payment.amount)}
                />

                <DetailRow
                  label="실제 청구 금액"
                  value={formatPrice(
                    payment.actualAmount
                  )}
                />

                <DetailRow
                  label="사용 포인트"
                  value={`${formatNumber(
                    payment.usePoint
                  )}P`}
                />

                <DetailRow
                  label="결제 수단"
                  value={
                    payment.testPayment && !payment.cardName
                      ? "기존 테스트 결제"
                      : payment.cardName
                        ? `${payment.cardName} ${
                            payment.cardLast || ""
                          }`
                        : payment.payType || "-"
                  }
                />

                <DetailRow
                  label="결제 일시"
                  value={formatDateTime(
                    payment.paidAt
                  )}
                />

                <DetailRow
                  label="이용 시작일"
                  value={formatDate(
                    payment.periodStart
                  )}
                />

                <DetailRow
                  label="이용 종료일"
                  value={formatDate(
                    payment.periodEnd
                  )}
                />
              </div>

              <div className="mpm-usage-notice">
                <b className="cm-small">주문번호</b>

                <p className="mpp-order-no cm-tiny cm-muted">
                  {payment.orderNo || "-"}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="cm-modal-foot">
          <button
            className="cm-btn cm-dark"
            type="button"
            onClick={onClose}
          >
            확인
          </button>
        </div>
      </section>
    </div>
  );
}

// ========================================
// 7. 결제 내역 목록
// ========================================

function PaymentHistoryList({
  payments,
  onDetail,
  onCheck,
  onCancel,
  checking,
  enabled,
  onSelectPlan,
}) {
  return (
    <section className="cm-card cm-strong cm-stack cm-s12">
      <div className="cm-between">
        <h2 className="cm-sec-title">
          결제 내역
        </h2>

        <span className="cm-small cm-muted">
          총 {payments.length}건
        </span>
      </div>

      {payments.length === 0 ? (
        <div className="mpp-empty">
          <b>아직 결제 내역이 없어요.</b>

          <p className="cm-small cm-muted">
            이용권을 구매하면 결제 내역을
            확인할 수 있어요.
          </p>

          <button
            className="cm-btn"
            type="button"
            onClick={onSelectPlan}
          >
            요금제 알아보기
          </button>
        </div>
      ) : (
        <div className="mpp-table-scroll">
          <table className="mpp-history-table">
            <thead>
              <tr>
                <th>날짜</th>
                <th>내용</th>
                <th className="cm-num">금액</th>
                <th>상태</th>
                <th>상세</th>
              </tr>
            </thead>

            <tbody>
              {payments.map((payment) => (
                <tr key={payment.historyId}>
                  <td className="cm-small">
                    {formatDate(
                      payment.paidAt ||
                      payment.createdAt
                    )}
                  </td>

                  <td>
                    <div className="cm-stack cm-s8">
                      <b>
                        {getMembershipTitle(payment)}
                      </b>

                      {payment.testPayment && (
                        <span className="mpp-test-label">
                          테스트 결제
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="cm-num">
                    <b>
                      {formatPrice(payment.amount)}
                    </b>

                    {payment.testPayment && (
                      <div className="cm-tiny cm-muted">
                        실제 청구 0원
                      </div>
                    )}
                  </td>

                  <td>
                    <PaymentStatus
                      status={paymentStatusLabel(payment)}
                    />
                  </td>

                  <td>
                    <button
                      className="cm-ulink"
                      type="button"
                      onClick={() =>
                        onDetail(payment.historyId)
                      }
                    >
                      상세 보기
                    </button>
                    {payment.payType === "TOSS_TEST" && payment.status === "SUCCESS" &&
                      payment.type !== "REFUND" && !payments.some(item => item.orderNo === "CANCEL-" + payment.orderNo) && (
                      <button className="cm-btn" disabled={!enabled || checking} onClick={() => onCancel(payment.historyId)}>
                        전액 취소
                      </button>
                    )}
                    {payment.payType === "TOSS_TEST" && payment.status === "PENDING" && (
                      <button className="cm-btn" disabled={!enabled || checking} onClick={() => onCheck(payment.historyId)}>
                        {payment.type === "REFUND" ? "취소 결과 확인" : "승인 확인"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="cm-tiny cm-muted">
        테스트 결제 내역은 실제 청구 내역과
        구분하여 표시돼요.
      </p>
    </section>
  );
}

// ========================================
// 8. MyPagePayment 메인 컴포넌트
// ========================================

export default function MyPagePayment() {
  const { state } = useLocation();
  const [enabled, setEnabled] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checkMessage, setCheckMessage] = useState("");
  const cancel = async id => {
    if (checking || !window.confirm("첫 크레딧 지급 기간 중 사용 이력이 없을 때만 전액 취소됩니다. 취소하면 즉시 무료 회원으로 돌아갑니다. 계속할까요?")) return;
    setChecking(true);
    try {
      const order = await cancelOrder(id);
      if (order.status === "CANCELED") {
        window.dispatchEvent(new Event("membership-updated"));
        setCheckMessage("테스트 결제를 취소하고 무료 이용권으로 돌아왔어요.");
      }
    } catch (error) {
      const code = error.response?.status;
      setCheckMessage(code === 409
        ? "첫 지급 기간을 지났거나 크레딧 사용 이력이 있어 취소할 수 없어요."
        : code === 400 ? "토스에서 취소를 거절했어요. 현재 이용권과 잔액은 유지돼요."
          : "취소 결과를 확인하지 못했어요. 취소 요청 내역에서 결과를 다시 확인해 주세요.");
    } finally {
      await loadData();
      setChecking(false);
    }
  };

  const check = async id => {
    if (checking) return;
    setChecking(true);
    try {
      const order = await reconcile(id);
      if (["SUCCESS", "CANCELED"].includes(order.status)) window.dispatchEvent(new Event("membership-updated"));
      setCheckMessage(order.status === "PENDING" ? "결제 확인 중이에요. 추가 결제 없이 나중에 다시 확인해 주세요." : "");
      await loadData();
    } catch {
      setCheckMessage("승인 여부를 확인하지 못했어요. 나중에 다시 확인해 주세요.");
    } finally {
      setChecking(false);
    }
  };
  const navigate = useNavigate();

  const [cards, setCards] = useState([]);
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modal, setModal] = useState(null);
  const [detail, setDetail] = useState(null);

  const [detailLoading, setDetailLoading] =
    useState(false);

  const [detailError, setDetailError] =
    useState("");

  // ========================================
  // 8-1. 결제 수단 및 결제 내역 조회
  // ========================================

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [cardData, historyData] =
        await Promise.all([
          getPaymentCards(),
          getPaymentHistory(),
        ]);

      if (
        !Array.isArray(cardData) ||
        !Array.isArray(historyData)
      ) {
        throw new Error(
          "결제 정보 형식이 올바르지 않습니다."
        );
      }

      setCards(cardData);
      setPayments(historyData);

    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "결제 정보를 불러오지 못했어요."
        )
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ========================================
  // 8-2. 결제 상세 조회
  // ========================================

  const openDetail = async (historyId) => {
    if (detailLoading) return;

    setModal("DetailModal");
    setDetail(null);
    setDetailError("");
    setDetailLoading(true);

    try {
      const data =
        await getPaymentDetail(historyId);

      setDetail(data);

    } catch (error) {
      setDetailError(
        getErrorMessage(
          error,
          "결제 상세 정보를 불러오지 못했어요."
        )
      );

    } finally {
      setDetailLoading(false);
    }
  };

  // ========================================
  // 8-3. 팝업 닫기
  // ========================================

  const closeModal = () => {
    setModal(null);
  };

  // ========================================
  // 9. 화면 구성
  // ========================================

  return (
    <>
      <div className="cm-stack cm-s24 mpp-root">

        {/* 페이지 헤더 */}
        <div
          className="cm-page-head"
          style={{ marginBottom: 0 }}
        >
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

            <h1>결제 수단 · 내역</h1>

            <button
              className="cm-guide-btn"
              data-page="PAYMENT"
              type="button"
              onClick={() => setModal("GuideModal")}
            >
              <b>?</b> 이용 방법
            </button>
          </div>

          <p className="cm-ph-desc">
            등록한 결제 수단과 지난 결제 내역을 확인해요.
          </p>
        </div>

        {/* 로딩 화면 */}
        {loading && (
          <section className="cm-card">
            <div className="mpm-loading" role="status">
              <span className="mpm-spinner" />
              결제 정보를 불러오고 있어요.
            </div>
          </section>
        )}

        {/* 오류 안내 */}
        {!loading && error && (
          <section className="cm-card cm-stack cm-s12">
            <p className="mpm-error" role="alert">
              {error}
            </p>

            <button
              className="cm-btn"
              type="button"
              onClick={loadData}
            >
              다시 조회
            </button>
          </section>
        )}

        {/* 정상 조회 */}
        {!loading && !error && (
          <>
            {state?.registeredCard && <p role="status">테스트 카드를 등록했어요. 결제는 진행되지 않았어요.</p>}
            <BillingCards cards={cards} reload={loadData} busy={checking} onReady={setEnabled} />
            {checkMessage && <p role="status">{checkMessage}</p>}

            <PaymentHistoryList
              payments={payments}
              onCheck={check}
              onCancel={cancel}
              checking={checking}
              enabled={enabled}
              onDetail={openDetail}
              onSelectPlan={() =>
                navigate("/membership")
              }
            />

            <div className="cm-row">
              <button
                className="cm-textlink"
                type="button"
                onClick={() =>
                  navigate("/mypage/membership")
                }
              >
                나의 이용권 확인하기 →
              </button>
            </div>
          </>
        )}

      </div>

      {/* 이용 방법 팝업 */}
      {modal === "GuideModal" && (
        <GuideModal
          onClose={closeModal}
        />
      )}

      {/* 결제 상세 내역 팝업 */}
      {modal === "DetailModal" && (
        <PaymentDetailModal
          payment={detail}
          loading={detailLoading}
          error={detailError}
          onClose={closeModal}
        />
      )}
    </>
  );
}
