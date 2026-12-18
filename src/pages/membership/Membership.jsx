
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getCurrentMembership,
  getMembershipPlans,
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

// ========================================
// 2. 요금제별 기능 비교
// V1 정책 기준
// 추후 정책 조회 API 연동 예정
// ========================================

const FEATURE_LIST = [
  {
    title: "월 AI 크레딧",
    free: "300C",
    premium: "3,000C",
    icon: "zap",
    dynamic: true,
  },
  {
    title: "월 이미지 · PDF 업로드",
    free: "20페이지",
    premium: "200페이지",
    icon: "file",
  },
  {
    title: "1회 이미지 업로드",
    free: "3장",
    premium: "10장",
    icon: "image",
  },
  {
    title: "PDF 파일당 페이지",
    free: "3페이지",
    premium: "15페이지",
    icon: "file",
  },
  {
    title: "이미지 파일 크기",
    free: "5MB",
    premium: "10MB",
    icon: "image",
  },
  {
    title: "1회 AI 채점",
    free: "5문제",
    premium: "20문제",
    icon: "check",
  },
  {
    title: "문제 다시 풀기",
    free: "3회",
    premium: "3회",
    icon: "retry",
  },
  {
    title: "AI 해설 · 질문",
    free: "크레딧 차감",
    premium: "크레딧 차감",
    icon: "chat",
  },
  {
    title: "AI 학습 플랜",
    free: "크레딧 차감",
    premium: "크레딧 차감",
    icon: "calendar",
  },
  {
    title: "AI 입시 컨설팅",
    free: "크레딧 차감",
    premium: "크레딧 차감",
    icon: "school",
  },
  {
    title: "학교별 족보",
    free: "포인트 사용",
    premium: "포인트 사용",
    icon: "book",
  },
];

// ========================================
// 3. 기능별 아이콘
// ========================================

const ICON_PATHS = {
  zap: "M13 2L4 14h7l-1 8 10-12h-7z",
  file: "M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6",
  image: "M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5",
  check: "M4 4h16v16H4zM8 12l3 3 5-6",
  retry: "M3 10a9 9 0 1 1 2 8M3 4v6h6",
  chat: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5",
  calendar: "M3 5h18v16H3zM7 3v4M17 3v4M3 10h18",
  school: "M2 9l10-5 10 5-10 5zM6 11v5c0 2 12 2 12 0v-5M22 9v7",
  book: "M3 5h7l2 2 2-2h7v15h-7l-2 1-2-1H3zM12 7v14",
};

function FeatureIcon({ type }) {
  return (
    <span className="mb-feat-ico">
      <svg
        className="cm-icon"
        aria-hidden="true"
        fill="none"
        height="16"
        width="16"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <path d={ICON_PATHS[type] || ICON_PATHS.check} />
      </svg>
    </span>
  );
}

// ========================================
// 4. 요금제 선택 메인 컴포넌트
// ========================================

export default function Membership() {
  const navigate = useNavigate();

  const [plans, setPlans] = useState([]);
  const [currentMembership, setCurrentMembership] =
    useState(null);

  const [selectedId, setSelectedId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ========================================
  // 4-1. 초기 요금제 및 현재 이용권 조회
  // ========================================

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [planData, currentData] =
        await Promise.all([
          getMembershipPlans(),
          getCurrentMembership(),
        ]);

      if (!Array.isArray(planData)) {
        throw new Error(
          "요금제 목록 형식이 올바르지 않습니다."
        );
      }

      const free = planData.find(
        (plan) => plan.type === "FREE"
      );

      const premium = planData
        .filter(
          (plan) => plan.type === "PREMIUM"
        )
        .sort(
          (a, b) =>
            a.durationMonths - b.durationMonths
        );

      if (!free || premium.length === 0) {
        throw new Error(
          "이용 가능한 요금제가 없습니다."
        );
      }

      setPlans(planData);
      setCurrentMembership(currentData);

      // 프리미엄 회원은 현재 이용권 선택
      const currentPlan = premium.find(
        (plan) =>
          plan.membershipId ===
          currentData.membershipId
      );

      // 무료 회원은 기본 1개월권 선택
      const defaultPlan =
        currentPlan ||
        premium.find(
          (plan) => plan.durationMonths === 1
        ) ||
        premium[0];

      setSelectedId(defaultPlan.membershipId);
    } catch (error) {
      console.error(
        "이용권 정보 조회 실패:",
        error
      );

      setError(
        "요금제 정보를 불러오지 못했어요. 다시 시도해 주세요."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ========================================
  // 4-2. 무료 및 프리미엄 요금제 분리
  // ========================================

  const freePlan = plans.find(
    (plan) => plan.type === "FREE"
  );

  const premiumPlans = plans
    .filter(
      (plan) => plan.type === "PREMIUM"
    )
    .sort(
      (a, b) =>
        a.durationMonths - b.durationMonths
    );

  const monthlyPlan = premiumPlans.find(
    (plan) => plan.durationMonths === 1
  );

  const selectedPlan = plans.find(
    (plan) => plan.membershipId === selectedId
  );

  const selectedFree =
    selectedPlan?.type === "FREE";

  // 무료 탭에서도 프리미엄 비교 유지
  const premiumPlan = selectedFree
    ? monthlyPlan || premiumPlans[0]
    : selectedPlan ||
      monthlyPlan ||
      premiumPlans[0];

  // ========================================
  // 4-3. 현재 회원 등급 확인
  // ========================================

  const isPremium =
    currentMembership?.type === "PREMIUM";

  const isCurrentPlan =
    isPremium &&
    currentMembership?.membershipId ===
      premiumPlan?.membershipId;

  const cancelScheduled =
    currentMembership?.cancelScheduled === true;

  // ========================================
  // 4-4. 월 환산 금액 및 할인율 계산
  // ========================================

  const monthlyPrice = premiumPlan
    ? Math.round(
        premiumPlan.price /
          premiumPlan.durationMonths
      )
    : null;

  const originalPrice =
    monthlyPlan && premiumPlan
      ? monthlyPlan.price *
        premiumPlan.durationMonths
      : 0;

  const discountRate =
    originalPrice > 0 && premiumPlan
      ? Math.max(
          0,
          Math.round(
            (1 -
              premiumPlan.price /
                originalPrice) *
              100
          )
        )
      : 0;

  const discountAmount =
    premiumPlan && originalPrice > 0
      ? Math.max(
          0,
          originalPrice - premiumPlan.price
        )
      : 0;

  // ========================================
  // 4-5. 프리미엄 이용권 선택
  // ========================================

  const handlePremiumClick = () => {
    if (!premiumPlan) return;

    // 기존 프리미엄 회원은 이용권 관리로 이동
    if (isPremium) {
      navigate("/mypage/membership");
      return;
    }

    // 선택한 이용권 ID를 Checkout으로 전달
    navigate(
      `/checkout?membershipId=${premiumPlan.membershipId}`
    );
  };

  // ========================================
  // 4-6. 기능 비교 데이터 구성
  // ========================================

  const features = FEATURE_LIST.map(
    (feature) => {
      if (!feature.dynamic) {
        return feature;
      }

      return {
        ...feature,
        free:
          freePlan?.monthlyCredits != null
            ? `${formatNumber(
                freePlan.monthlyCredits
              )}C`
            : "-",
        premium:
          premiumPlan?.monthlyCredits != null
            ? `${formatNumber(
                premiumPlan.monthlyCredits
              )}C`
            : "-",
      };
    }
  );

  // ========================================
  // 5. 화면 구성
  // ========================================

  return (
    <div className="cm-root cm-area cm-screen">
      <div className="cm-container cm-narrow cm-main">

        {/* 페이지 헤더 */}
        <div
          className="cm-page-head"
          style={{ textAlign: "center" }}
        >
          <div className="cm-crumb">
            마이페이지
          </div>

          <div
            className="cm-ph-title"
            style={{
              justifyContent: "center",
            }}
          >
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
                <path
                  className="cm-i-fill"
                  d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"
                />

                <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" />
              </svg>
            </span>

            <h1>요금제 선택</h1>
          </div>

          <p className="cm-ph-desc">
            나에게 맞는 이용권을 선택하고
            학습을 시작해 보세요.
          </p>

          {!loading && currentMembership && (
            <div className="mb-current-info">
              현재 이용권{" "}
              <b>
                {isPremium
                  ? `프리미엄 · ${currentMembership.durationMonths}개월`
                  : "무료 이용권"}
              </b>

              {cancelScheduled && (
                <span className="cm-badge cm-b-mute">
                  해지 예정
                </span>
              )}
            </div>
          )}

          {/* 이용 기간 선택 탭 */}
          {!loading && !error && (
            <div style={{ marginTop: "14px" }}>
              <div
                className="cm-seg"
                role="group"
                aria-label="이용 기간 선택"
              >
                {freePlan && (
                  <button
                    className={
                      selectedId ===
                      freePlan.membershipId
                        ? "cm-on"
                        : ""
                    }
                    aria-pressed={
                      selectedId ===
                      freePlan.membershipId
                    }
                    type="button"
                    onClick={() =>
                      setSelectedId(
                        freePlan.membershipId
                      )
                    }
                  >
                    무료
                  </button>
                )}

                {premiumPlans.map(
                  (plan) => (
                    <button
                      key={
                        plan.membershipId
                      }
                      className={
                        selectedId ===
                        plan.membershipId
                          ? "cm-on"
                          : ""
                      }
                      aria-pressed={
                        selectedId ===
                        plan.membershipId
                      }
                      type="button"
                      onClick={() =>
                        setSelectedId(
                          plan.membershipId
                        )
                      }
                    >
                      {plan.durationMonths}
                      개월
                    </button>
                  )
                )}
              </div>
            </div>
          )}
        </div>

        {/* 로딩 */}
        {loading && (
          <section className="cm-card">
            <div
              className="mpm-loading"
              role="status"
            >
              <span className="mpm-spinner" />
              요금제 정보를 불러오고 있어요.
            </div>
          </section>
        )}

        {/* 오류 */}
        {!loading && error && (
          <section className="cm-card cm-stack cm-s12">
            <p
              className="mpm-error"
              role="alert"
            >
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

        {/* 요금제 비교 */}
        {!loading &&
          !error &&
          freePlan &&
          premiumPlan && (
            <>
              <section className="mb-compare">
                <div className="mb-compare-scroll">
                  <div className="mb-cmp-grid mb-live-grid">

                    {/* 기능 비교 항목 */}
                    <div className="mb-cmp-col mb-cmp-feat">
                      <div className="mb-cmp-head">
                        <span className="mb-feat-title">
                          기능 비교
                        </span>

                        <span className="cm-small cm-muted">
                          요금제별 제공 혜택을
                          확인해 보세요.
                        </span>

                        <div className="mb-feat-legend">
                          <span>
                            <i className="mb-dot" />
                            무료 · 기본 학습
                          </span>

                          <span>
                            <i className="mb-dot mb-dot-p" />
                            프리미엄 · 더 넉넉한 사용량
                          </span>
                        </div>
                      </div>

                      {features.map(
                        (feature) => (
                          <div
                            key={feature.title}
                            className="mb-cmp-cell"
                          >
                            <FeatureIcon
                              type={feature.icon}
                            />

                            {feature.title}
                          </div>
                        )
                      )}
                    </div>

                    {/* 무료 요금제 */}
                    <div
                      className={`mb-cmp-col mb-cmp-free${
                        selectedFree
                          ? " mb-plan-selected"
                          : ""
                      }`}
                    >
                      <div className="mb-cmp-head">
                        <span className="cm-eyebrow">
                          무료
                        </span>

                        <div className="mb-amount">
                          {formatPrice(
                            freePlan.price
                          )}
                        </div>

                        <span className="cm-small cm-muted">
                          기본 학습 기능
                        </span>

                        <span className="cm-tiny cm-muted">
                          매월{" "}
                          {formatNumber(
                            freePlan.monthlyCredits
                          )}
                          C 제공
                        </span>

                        <button
                          className="cm-btn cm-block"
                          disabled={!isPremium}
                          type="button"
                          onClick={() =>
                            navigate(
                              "/mypage/membership"
                            )
                          }
                        >
                          {isPremium
                            ? "이용권 관리"
                            : "지금 쓰는 중"}
                        </button>
                      </div>

                      {features.map(
                        (feature) => (
                          <div
                            key={feature.title}
                            className="mb-cmp-cell"
                          >
                            {feature.free}
                          </div>
                        )
                      )}
                    </div>

                    {/* 프리미엄 요금제 */}
                    <div className="mb-cmp-col mb-cmp-prem">
                      <span className="mb-cmp-ribbon">
                        {isCurrentPlan
                          ? "이용 중"
                          : discountRate > 0
                            ? `${discountRate}% 할인`
                            : "추천"}
                      </span>

                      <div className="mb-cmp-head">
                        <span className="cm-eyebrow">
                          프리미엄 ·{" "}
                          {premiumPlan.durationMonths}
                          개월
                        </span>

                        <div className="mb-amount">
                          {formatPrice(
                            premiumPlan.price
                          )}
                        </div>

                        <span className="cm-small cm-muted">
                          월 환산{" "}
                          {formatPrice(
                            monthlyPrice
                          )}
                        </span>

                        {discountRate > 0 && (
                          <div className="mb-price-saving">
                            <del>
                              {formatPrice(
                                originalPrice
                              )}
                            </del>

                            <b>
                              {formatPrice(
                                discountAmount
                              )}{" "}
                              절약
                            </b>
                          </div>
                        )}

                        <span className="cm-tiny cm-muted">
                          {premiumPlan.durationMonths}
                          개월마다 자동 결제
                        </span>

                        <button
                          className="cm-btn cm-primary cm-block"
                          type="button"
                          onClick={handlePremiumClick}
                        >
                          {isCurrentPlan
                            ? "현재 이용권 관리"
                            : isPremium
                              ? "이용 기간 변경"
                              : "프리미엄 시작하기"}
                        </button>
                      </div>

                      {features.map(
                        (feature) => (
                          <div
                            key={feature.title}
                            className="mb-cmp-cell"
                          >
                            <svg
                              className="mb-cmp-check"
                              aria-hidden="true"
                              fill="none"
                              height="16"
                              width="16"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="3"
                              viewBox="0 0 24 24"
                            >
                              <path d="M5 12.5l4.5 4.5L19 7.5" />
                            </svg>

                            <b>
                              {feature.premium}
                            </b>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* 이용권 정책 안내 */}
              <section className="cm-card cm-strong cm-stack cm-s12 mb-policy-card">
                <b>이용권 안내</b>

                <div className="mb-policy-row">
                  <span>AI 크레딧</span>
                  <p>
                    무료 회원은 매월 1일,
                    프리미엄 회원은 구매일
                    기준으로 매월 갱신돼요.
                  </p>
                </div>

                <div className="mb-policy-row">
                  <span>크레딧 이월</span>
                  <p>
                    사용하지 않은 크레딧은
                    다음 기간으로 이월되지 않아요.
                  </p>
                </div>

                <div className="mb-policy-row">
                  <span>이용 기간 변경</span>
                  <p>
                    다음 결제일부터 변경한
                    기간이 적용돼요.
                  </p>
                </div>

                <div className="mb-policy-row">
                  <span>구독 해지</span>
                  <p>
                    해지하더라도 결제한
                    이용 기간까지 프리미엄을
                    사용할 수 있어요.
                  </p>
                </div>

                <div className="mb-policy-row">
                  <span>포인트</span>
                  <p>
                    족보 구매 등에 사용할 수
                    있으며, 이용권 결제에는
                    사용할 수 없어요.
                  </p>
                </div>
              </section>

              <p className="cm-tiny cm-muted mb-policy-note">
                AI 기능별 크레딧 차감량 및
                서비스 이용 한도는 운영 정책에
                따라 변경될 수 있어요.
              </p>

              <div className="mb-back-actions">
                <button
                  className="cm-btn"
                  type="button"
                  onClick={() =>
                    navigate(
                      "/mypage/membership"
                    )
                  }
                >
                  나의 이용권으로 돌아가기
                </button>
              </div>
            </>
          )}
      </div>
    </div>
  );
}
