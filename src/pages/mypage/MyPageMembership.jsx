
import { useEffect, useState } from "react";

import {
  getCurrentMembership,
  getMembershipPlans,
  changeMembershipPeriod,
  cancelMembership,
} from "../../api/membershipApi";

// ========================================
// 1. 공통 출력 함수
// ========================================

// 숫자 천 단위 표시
const formatNumber = (value) =>
  value == null ? "-" : Number(value).toLocaleString("ko-KR");

// 결제 금액 표시
const formatPrice = (value) =>
  value == null ? "-" : `${formatNumber(value)}원`;

// 날짜 표시
const formatDate = (value) => {
  if (!value) return "-";

  return value.slice(0, 10).replaceAll("-", ".");
};

// 사용량 비율 계산
const getPercentage = (used, total) => {
  if (used == null || !total || total <= 0) return 0;

  return Math.min(100, Math.max(0, (used / total) * 100));
};

// API 오류 메시지 처리
const getErrorMessage = (error, defaultMessage) => {
  const message =
    error?.response?.data?.message ||
    error?.response?.data?.error;

  return typeof message === "string"
    ? message
    : defaultMessage;
};

// ========================================
// 2. 페이지 이용 안내
// ========================================
const LI_LIST = [
  {
    no: "1",
    title: "지금 이용권",
    desc: "현재 요금제와 다음 결제일을 확인해요.",
  },
  {
    no: "2",
    title: "서비스 사용량",
    desc: "AI 크레딧과 이미지·PDF 업로드 사용량을 확인해요.",
  },
  {
    no: "3",
    title: "기간 변경 · 구독 해지",
    desc: "기간 변경은 다음 결제일부터 적용되고, 해지해도 결제한 기간까지 이용할 수 있어요.",
  },
];

function GuideModal({ onClose }) {
  return (
    <div className="cm-modal-back">
      <section
        aria-modal="true"
        aria-label="이용권 이용 방법"
        className="cm-modal cm-lg"
        role="dialog"
      >
        <div className="cm-modal-body">
          <button
            aria-label="닫기"
            className="cm-modal-x gd-x"
            type="button"
            onClick={onClose}
          >
            ✕
          </button>

          <span className="cm-badge cm-b-mute">
            처음 오셨나요? · 페이지 안내
          </span>

          <h2 style={{ fontSize: "22px", margin: "8px 0 2px" }}>
            이용권, 이렇게 써요
          </h2>

          <p className="cm-muted cm-small">
            이 화면에서 할 수 있는 일 3가지예요.
          </p>

          <ol
            className="cm-stack cm-s12"
            style={{
              listStyle: "none",
              padding: 0,
              margin: "14px 0 0",
            }}
          >
            {LI_LIST.map((item) => (
              <li
                key={item.no}
                className="cm-row cm-nowrap"
                style={{ alignItems: "flex-start" }}
              >
                <span
                  className="cs-step-title"
                  style={{ margin: 0 }}
                >
                  <span className="cs-no">{item.no}</span>
                </span>

                <div>
                  <b>{item.title}</b>
                  <div className="cm-small cm-muted">
                    {item.desc}
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <p
            className="cm-tiny cm-muted"
            style={{ marginTop: "12px" }}
          >
            안내는 페이지 맨 위 [이용 방법]으로 언제든
            다시 볼 수 있어요.
          </p>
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
// 3. 이용 기간 변경 팝업
// ========================================
function PayModal({
  membership,
  plans,
  onClose,
  onSubmit,
  processing,
  error,
}) {
  const [selectedId, setSelectedId] = useState(
    membership.nextMembershipId || membership.membershipId
  );

  const premiumPlans = plans
    .filter((plan) => plan.type === "PREMIUM")
    .sort((a, b) => a.durationMonths - b.durationMonths);

  const currentSelectedId =
    membership.nextMembershipId || membership.membershipId;

  return (
    <div className="cm-modal-back">
      <section
        aria-label="이용 기간 바꾸기"
        aria-modal="true"
        className="cm-modal"
        role="dialog"
      >
        <div className="cm-modal-head">
          <div>
            <h2>이용 기간 바꾸기</h2>

            <p className="cm-desc">
              {formatDate(membership.nextPayAt)} 다음 결제부터
              적용돼요. 지금 이용 기간은 그대로 유지돼요.
            </p>
          </div>

          <button
            aria-label="닫기"
            className="cm-modal-x"
            type="button"
            disabled={processing}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="cm-modal-body">
          <div className="cm-stack cm-s8">
            {premiumPlans.map((plan) => {
              const isCurrent =
                plan.membershipId === membership.membershipId;

              const isScheduled =
                plan.membershipId === membership.nextMembershipId;

              return (
                <button
                  key={plan.membershipId}
                  className={`cm-kv-box cm-sub-cyc${
                    selectedId === plan.membershipId
                      ? " cm-on"
                      : ""
                  }`}
                  type="button"
                  disabled={processing}
                  onClick={() =>
                    setSelectedId(plan.membershipId)
                  }
                >
                  <span
                    className="cm-grow"
                    style={{ textAlign: "left" }}
                  >
                    <b>{plan.durationMonths}개월</b>

                    {isCurrent && (
                      <span
                        className="cm-badge cm-b-mute"
                        style={{ marginLeft: "6px" }}
                      >
                        지금
                      </span>
                    )}

                    {isScheduled && (
                      <span
                        className="cm-badge cm-b-mute"
                        style={{ marginLeft: "6px" }}
                      >
                        변경 예정
                      </span>
                    )}

                    <span
                      className="cm-tiny cm-muted"
                      style={{ display: "block" }}
                    >
                      월 환산{" "}
                      {formatPrice(
                        Math.round(
                          plan.price / plan.durationMonths
                        )
                      )}
                      {" · "}
                      {plan.durationMonths}개월마다 자동 결제
                    </span>
                  </span>

                  <b className="cm-small">
                    {formatPrice(plan.price)}
                  </b>
                </button>
              );
            })}
          </div>

          {premiumPlans.length === 0 && (
            <p className="cm-small cm-muted">
              이용 가능한 요금제가 없어요.
            </p>
          )}

          <p
            className="cm-tiny cm-muted"
            style={{ marginTop: "12px" }}
          >
            기간을 변경해도 즉시 결제되지 않아요.
            이미 결제한 기간은 끝까지 이용할 수 있어요.
          </p>

          {error && (
            <p className="mpm-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="cm-modal-foot">
          <button
            className="cm-btn"
            type="button"
            disabled={processing}
            onClick={onClose}
          >
            취소
          </button>

          <button
            className="cm-btn cm-primary"
            type="button"
            disabled={
              processing ||
              !premiumPlans.some(
                (plan) => plan.membershipId === selectedId
              ) ||
              selectedId === currentSelectedId
            }
            onClick={() => onSubmit(selectedId)}
          >
            {processing
              ? "처리 중..."
              : selectedId === membership.membershipId
                ? "변경 예약 취소"
                : "이 기간으로 바꾸기"}
          </button>
        </div>
      </section>
    </div>
  );
}

// ========================================
// 4. 구독 해지 팝업
// ========================================
function CancelModal({
  membership,
  onClose,
  onSubmit,
  processing,
  error,
}) {
  return (
    <div className="cm-modal-back">
      <section
        aria-label="구독 해지"
        aria-modal="true"
        className="cm-modal cm-sm"
        role="dialog"
      >
        <div className="cm-modal-head">
          <div>
            <h2>구독을 해지할까요?</h2>

            <p className="cm-desc">
              {formatDate(membership.endAt)} 이용 기간 종료
              시점까지 프리미엄을 사용할 수 있어요.
            </p>
          </div>

          <button
            aria-label="닫기"
            className="cm-modal-x"
            type="button"
            disabled={processing}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="cm-modal-body">
          <div className="cm-stack cm-s8">
            <p className="cm-small">
              다음 자동 결제가 중단돼요.
            </p>

            <p className="cm-small">
              현재 이용권과 AI 크레딧은 이용 기간 동안
              유지돼요.
            </p>

            <p className="cm-small">
              이용 기간이 종료되면 무료 이용권으로
              전환돼요.
            </p>

            <p className="cm-tiny cm-muted">
              구독 해지 시 자동 환불은 진행되지 않아요.
            </p>
          </div>

          {error && (
            <p className="mpm-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="cm-modal-foot">
          <button
            className="cm-btn"
            type="button"
            disabled={processing}
            onClick={onClose}
          >
            계속 쓰기
          </button>

          <button
            className="cm-btn cm-danger"
            type="button"
            disabled={processing}
            onClick={onSubmit}
          >
            {processing ? "처리 중..." : "해지하기"}
          </button>
        </div>
      </section>
    </div>
  );
}

// ========================================
// 5. 공통 사용량 진행률
// ========================================
function UsageProgress({ used, total, label }) {
  const percentage = getPercentage(used, total);

  return (
    <div
      className="mpm-progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percentage)}
    >
      <div
        className={`mpm-progress-fill${
          percentage >= 90 ? " mpm-progress-warning" : ""
        }`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

// ========================================
// 6. AI 크레딧 카드
// ========================================
function CreditCard({ membership }) {
  return (
    <section className="cm-card cm-strong cm-stack cm-s12">
      <div className="cm-between">
        <div>
          <b className="mpm-card-title">AI 크레딧</b>

          <p className="cm-small cm-muted">
            AI 채점 및 학습 기능에 사용되는 크레딧이에요.
          </p>
        </div>

        <span className="cm-badge cm-b-mute">
          {formatDate(membership.creditPeriodEnd)} 갱신
        </span>
      </div>

      <div className="mpm-credit-amount">
        <strong>
          {formatNumber(membership.remainingCredits)}C
        </strong>

        <span className="cm-muted">
          / {formatNumber(membership.monthlyCredits)}C
        </span>
      </div>

      <UsageProgress
        used={membership.usedCredits}
        total={membership.monthlyCredits}
        label="AI 크레딧 사용률"
      />

      <div className="cm-between cm-small">
        <span className="cm-muted">
          사용 {formatNumber(membership.usedCredits)}C
        </span>

        <b>
          남은 크레딧{" "}
          {formatNumber(membership.remainingCredits)}C
        </b>
      </div>

      <div className="mpm-period cm-tiny cm-muted">
        사용 기간: {formatDate(membership.creditPeriodStart)}
        {" ~ "}
        {formatDate(membership.creditPeriodEnd)} 갱신 전까지
      </div>

      <p className="cm-tiny cm-muted">
        사용하지 않은 크레딧은 다음 사용 기간으로
        이월되지 않아요.
      </p>
    </section>
  );
}

// ========================================
// 7. 이미지 · PDF 업로드 사용량 카드
// ========================================
function UploadUsageCard({ membership }) {
  const complete =
    membership.uploadUsageComplete === true &&
    membership.usedUploadPages != null &&
    membership.remainingUploadPages != null;

  return (
    <section className="cm-card cm-strong cm-stack cm-s12">
      <div className="cm-between">
        <div>
          <b className="mpm-card-title">
            이미지 · PDF 업로드
          </b>

          <p className="cm-small cm-muted">
            이미지 1장과 PDF 1페이지를 각각 1페이지로
            계산해요.
          </p>
        </div>

        <span className="cm-badge cm-b-mute">
          월 {formatNumber(membership.monthlyUploadLimit)}페이지
        </span>
      </div>

      {complete ? (
        <>
          <div className="mpm-credit-amount">
            <strong>
              {formatNumber(membership.usedUploadPages)}
            </strong>

            <span className="cm-muted">
              / {formatNumber(membership.monthlyUploadLimit)}
              페이지 사용
            </span>
          </div>

          <UsageProgress
            used={membership.usedUploadPages}
            total={membership.monthlyUploadLimit}
            label="월 업로드 사용률"
          />

          <div className="cm-between cm-small">
            <span className="cm-muted">
              다음 갱신일{" "}
              {formatDate(membership.creditPeriodEnd)}
            </span>

            <b>
              남은 업로드{" "}
              {formatNumber(membership.remainingUploadPages)}
              페이지
            </b>
          </div>
        </>
      ) : (
        <div className="mpm-usage-notice">
          <b>사용량 확인 필요</b>

          <p className="cm-small cm-muted">
            전체 업로드 페이지 수를 아직 정확하게
            확인할 수 없어요.
          </p>

          {membership.unknownUploadFileCount > 0 && (
            <p className="cm-tiny cm-muted">
              페이지 수 미확인 파일{" "}
              {membership.unknownUploadFileCount}개
            </p>
          )}
        </div>
      )}

      <p className="cm-tiny cm-muted">
        직접 입력한 문제는 이미지·PDF 업로드 사용량에
        포함되지 않아요.
      </p>
    </section>
  );
}

// ========================================
// 8. 서비스 이용 한도 카드
// ========================================
function ServiceLimitCard({ membership }) {
  const limits = [
    {
      title: "이미지 업로드",
      value: `1회 최대 ${formatNumber(
        membership.imageUploadLimit
      )}장`,
    },
    {
      title: "PDF 업로드",
      value: `파일당 최대 ${formatNumber(
        membership.pdfPageLimit
      )}페이지`,
    },
    {
      title: "이미지 파일 크기",
      value: `파일당 최대 ${formatNumber(
        membership.imageSizeLimit
      )}MB`,
    },
    {
      title: "AI 채점",
      value: `1회 최대 ${formatNumber(
        membership.gradingQuestionLimit
      )}문제`,
    },
    {
      title: "다시 풀기",
      value: `문제당 최대 ${formatNumber(
        membership.retryLimit
      )}회`,
    },
  ];

  return (
    <section className="cm-card cm-strong cm-stack cm-s12">
      <b className="mpm-card-title">서비스 이용 한도</b>

      <p className="cm-small cm-muted">
        현재 이용권에 적용되는 서비스 정책이에요.
      </p>

      <div className="mpm-limit-list">
        {limits.map((item) => (
          <div className="mpm-limit-row" key={item.title}>
            <span className="cm-small cm-muted">
              {item.title}
            </span>

            <b className="cm-small">{item.value}</b>
          </div>
        ))}
      </div>
    </section>
  );
}

// ========================================
// 9. MyPageMembership 메인 컴포넌트
// ========================================
export default function MyPageMembership() {
  const [membership, setMembership] = useState(null);
  const [plans, setPlans] = useState([]);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [notice, setNotice] = useState("");

  const [modal, setModal] = useState(null);

  // ========================================
  // 9-1. 현재 이용권 조회
  // ========================================
  const loadMembership = async () => {
    const data = await getCurrentMembership();

    setMembership(data);

    return data;
  };

  // ========================================
  // 9-2. 페이지 초기 데이터 조회
  // ========================================
  const initialize = async () => {
    setLoading(true);
    setError("");

    try {
      await loadMembership();
    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "이용권 정보를 불러오지 못했어요."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initialize();
  }, []);

  // ========================================
  // 9-3. 이용 기간 변경 팝업 열기
  // ========================================
  const openPayModal = async () => {
    if (processing) return;

    setProcessing(true);
    setError("");
    setModalError("");

    try {
      const data = await getMembershipPlans();

      setPlans(data);
      setModal("PayModal");
    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "요금제 목록을 불러오지 못했어요."
        )
      );
    } finally {
      setProcessing(false);
    }
  };

  // ========================================
  // 9-4. 이용 기간 변경 요청
  // ========================================
  const handleChangePeriod = async (membershipId) => {
    if (processing) return;

    setProcessing(true);
    setModalError("");
    setNotice("");

    try {
      await changeMembershipPeriod(membershipId);
    } catch (error) {
      setModalError(
        getErrorMessage(
          error,
          "이용 기간 변경에 실패했어요."
        )
      );

      setProcessing(false);
      return;
    }

    setModal(null);
    setNotice("이용 기간 변경 요청이 처리되었어요.");

    try {
      await loadMembership();
    } catch {
      setError(
        "변경 요청은 완료됐지만 최신 정보를 불러오지 못했어요. 다시 조회해 주세요."
      );
    } finally {
      setProcessing(false);
    }
  };

  // ========================================
  // 9-5. 구독 해지 요청
  // ========================================
  const handleCancel = async () => {
    if (processing) return;

    setProcessing(true);
    setModalError("");
    setNotice("");

    try {
      await cancelMembership();
    } catch (error) {
      setModalError(
        getErrorMessage(
          error,
          "구독 해지 요청에 실패했어요."
        )
      );

      setProcessing(false);
      return;
    }

    setModal(null);
    setNotice("구독 해지가 예약되었어요.");

    try {
      await loadMembership();
    } catch {
      setError(
        "해지 요청은 완료됐지만 최신 정보를 불러오지 못했어요. 다시 조회해 주세요."
      );
    } finally {
      setProcessing(false);
    }
  };

  // ========================================
  // 9-6. 팝업 닫기
  // ========================================
  const closeModal = () => {
    if (processing) return;

    setModal(null);
    setModalError("");
  };

  // ========================================
  // 9-7. 현재 회원 상태 계산
  // ========================================
  const premium = membership?.type === "PREMIUM";

  const cancelScheduled =
    membership?.cancelScheduled === true;

  const canChangePeriod =
    premium &&
    !cancelScheduled &&
    membership?.autoPayment === true &&
    !!membership?.nextPayAt;

  // ========================================
  // 9-8. 화면 구성
  // ========================================
  return (
    <>
      <div className="cm-stack cm-s24 mpm-root">
        {/* 페이지 헤더 */}
        <div
          className="cm-page-head"
          style={{ marginBottom: 0 }}
        >
          <div className="cm-crumb">마이페이지</div>

          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg
                aria-hidden="true"
                className="cm-icon"
                fill="none"
                height="22"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
                width="22"
              >
                <path
                  className="cm-i-fill"
                  d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"
                />

                <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" />
              </svg>
            </span>

            <h1>이용권</h1>

            <button
              className="cm-guide-btn"
              data-page="MEMBERSHIP_MY"
              type="button"
              onClick={() => setModal("GuideModal")}
            >
              <b>?</b> 이용 방법
            </button>
          </div>

          <p className="cm-ph-desc">
            현재 이용권과 서비스 사용량을 확인하고 관리해요.
          </p>
        </div>

        {/* 초기 로딩 */}
        {loading && (
          <section className="cm-card cm-stack cm-s12">
            <div className="mpm-loading" role="status">
              <span className="mpm-spinner" />
              이용권 정보를 불러오고 있어요.
            </div>
          </section>
        )}

        {/* 오류 */}
        {error && (
          <section className="cm-card cm-stack cm-s8">
            <p className="mpm-error" role="alert">
              {error}
            </p>

            <button
              className="cm-btn"
              type="button"
              disabled={loading || processing}
              onClick={initialize}
            >
              다시 조회
            </button>
          </section>
        )}

        {/* 처리 결과 */}
        {notice && (
          <div className="mpm-success-notice" role="status">
            {notice}
          </div>
        )}

        {/* 이용권 정보 */}
        {!loading && membership && (
          <>
            <section className="cm-card cm-shadow cm-stack cm-s12">
              <div className="mpm-membership-head">
                <div className="cm-stack cm-s8">
                  <div className="cm-row">
                    <b style={{ fontSize: "19px" }}>
                      {premium
                        ? `프리미엄 · ${membership.durationMonths}개월`
                        : "무료 이용권"}
                    </b>

                    <span
                      className={`cm-badge ${
                        cancelScheduled || !premium
                          ? "cm-b-mute"
                          : "cm-b-ink"
                      }`}
                    >
                      {cancelScheduled
                        ? "해지 예정"
                        : premium
                          ? "이용 중"
                          : "FREE"}
                    </span>
                  </div>

                  {!premium && (
                    <p className="cm-small cm-muted">
                      무료 학습 기능을 이용하고 있어요.
                    </p>
                  )}

                  {premium && (
                    <>
                      <p className="cm-small cm-muted">
                        이용 기간{" "}
                        {formatDate(membership.startAt)}
                        {" ~ "}
                        {formatDate(membership.endAt)}
                      </p>

                      {!cancelScheduled &&
                        membership.autoPayment && (
                          <p className="cm-small cm-muted">
                            다음 결제{" "}
                            {formatDate(membership.nextPayAt)}
                            {" · "}
                            {formatPrice(
                              membership.nextPrice ??
                                membership.price
                            )}
                            {" · 자동 결제"}
                          </p>
                        )}

                      {!cancelScheduled &&
                        !membership.autoPayment && (
                          <p className="cm-small cm-muted">
                            자동 갱신이 설정되어 있지 않아요.
                          </p>
                        )}
                    </>
                  )}
                </div>

                <div className="cm-row mpm-actions">
                  <a
                    href="/membership"
                    className={
                      premium
                        ? "cm-btn"
                        : "cm-btn cm-primary"
                    }
                  >
                    {premium
                      ? "요금제 보기"
                      : "프리미엄 알아보기"}
                  </a>

                  {canChangePeriod && (
                    <button
                      className="cm-btn"
                      type="button"
                      disabled={processing}
                      onClick={openPayModal}
                    >
                      기간 바꾸기
                    </button>
                  )}

                  {premium && !cancelScheduled && (
                    <button
                      className="cm-btn"
                      type="button"
                      disabled={processing}
                      onClick={() => {
                        setModalError("");
                        setModal("CancelModal");
                      }}
                    >
                      구독 해지
                    </button>
                  )}
                </div>
              </div>

              {/* 변경 예정 이용권 */}
              {premium &&
                !cancelScheduled &&
                membership.nextMembershipId != null && (
                  <div className="mpm-usage-notice">
                    <b className="cm-small">
                      이용 기간 변경 예정
                    </b>

                    <p className="cm-small cm-muted">
                      {formatDate(membership.nextPayAt)}
                      부터 {membership.nextDurationMonths}
                      개월 이용권이 적용돼요.
                    </p>

                    <p className="cm-small">
                      다음 결제 금액{" "}
                      <b>{formatPrice(membership.nextPrice)}</b>
                    </p>
                  </div>
                )}

              {/* 구독 해지 예정 안내 */}
              {premium && cancelScheduled && (
                <div className="mpm-usage-notice">
                  <b className="cm-small">
                    구독 해지가 예약되었어요.
                  </b>

                  <p className="cm-small cm-muted">
                    {formatDate(membership.endAt)} 이용 기간
                    종료 시점까지 프리미엄을 이용할 수 있으며,
                    이후 무료 이용권으로 전환돼요.
                  </p>
                </div>
              )}
            </section>

            {/* AI 크레딧 */}
            <CreditCard membership={membership} />

            {/* 월 업로드 사용량 */}
            <UploadUsageCard membership={membership} />

            {/* 회원 등급별 이용 한도 */}
            <ServiceLimitCard membership={membership} />

            {/* 결제 내역 이동 */}
            <div className="cm-row">
              <a
                className="cm-textlink"
                href="/mypage/payment"
              >
                결제 내역 및 결제 수단 확인 →
              </a>
            </div>
          </>
        )}
      </div>

      {/* 안내 팝업 */}
      {modal === "GuideModal" && (
        <GuideModal onClose={closeModal} />
      )}

      {/* 이용 기간 변경 팝업 */}
      {modal === "PayModal" && membership && (
        <PayModal
          membership={membership}
          plans={plans}
          onClose={closeModal}
          onSubmit={handleChangePeriod}
          processing={processing}
          error={modalError}
        />
      )}

      {/* 구독 해지 팝업 */}
      {modal === "CancelModal" && membership && (
        <CancelModal
          membership={membership}
          onClose={closeModal}
          onSubmit={handleCancel}
          processing={processing}
          error={modalError}
        />
      )}
    </>
  );
}
