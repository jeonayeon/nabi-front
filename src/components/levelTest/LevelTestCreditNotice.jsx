import { useEffect, useState } from "react";

import {
  getLevelTestAnalysisCredit
} from "../../api/levelTestApi";

import {
  getCurrentMembership
} from "../../api/membershipApi";


export default function LevelTestCreditNotice({
  sessionId = null,
  refreshKey = 0,
  compact = false,
  summary = false,
  onReady
}) {

  // ========================================
  // 1. 상태 관리
  // ========================================

  const [creditPolicy, setCreditPolicy] = useState(null);

  const [membership, setMembership] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // ========================================
  // 2. 크레딧 정보 조회
  // ========================================

  useEffect(() => {

    const controller = new AbortController();

    const loadCredit = async () => {

      try {

        setLoading(true);
        setError("");
        setCreditPolicy(null);
        setMembership(null);

        const [policyData, membershipData] =
          await Promise.all([

            getLevelTestAnalysisCredit(
              sessionId,
              controller.signal
            ),

            getCurrentMembership()

          ]);

        if (controller.signal.aborted) return;

        if (!policyData?.success) {

          throw new Error(
            "크레딧 정책을 불러올 수 없습니다."
          );

        }

        setCreditPolicy(policyData);
        setMembership(membershipData);
        onReady?.(!policyData.analysisInProgress && !policyData.analysisCompleted
          && (policyData.requiredCredits === 0 ||
              Number.isFinite(membershipData?.remainingCredits)));

      } catch (err) {

        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.message
          || err.message
          || "크레딧 정보를 조회하지 못했습니다."
        );

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    loadCredit();

    return () => controller.abort();

  }, [sessionId, refreshKey, onReady]);


  // ========================================
  // 3. 화면 표시 데이터
  // ========================================

  if (summary) {
    if (loading) return <span>AI 분석 크레딧 확인 중…</span>;
    if (error || !creditPolicy) return <span>AI 분석 비용 정보를 불러오지 못했어요.</span>;
    return (
      <>
        <span>보유 <b>{membership?.remainingCredits?.toLocaleString("ko-KR") ?? "—"}C</b></span>
        <span>AI 분석 실행 시 <b>{creditPolicy.firstAnalysisFree
          ? `최초 1회 무료 · 이후 ${creditPolicy.paidAnalysisCredits}C`
          : `${creditPolicy.requiredCredits}C`}</b></span>
        <span>응시와 결과 조회는 무료예요.</span>
      </>
    );
  }

  if (loading) {

    return (
      <div className="lt-credit-notice">
        <span className="cm-muted">
          AI 크레딧 정보를 확인하고 있어요.
        </span>
      </div>
    );

  }

  if (error || !creditPolicy) {

    return (
      <div className="lt-credit-notice">
        <span className="cm-muted">
          예상 크레딧 정보를 불러오지 못했어요.
          실제 분석 요청 시 서버에서 확인합니다.
        </span>
      </div>
    );

  }

  const requiredCredits =
    creditPolicy.requiredCredits;

  const remainingCredits =
    membership?.remainingCredits ?? null;

  const insufficient =
    remainingCredits !== null
    && remainingCredits < requiredCredits;

  const expectedBalance =
    remainingCredits === null || insufficient
      ? null
      : remainingCredits - requiredCredits;

  const formatCredit = value =>
    value === null
      ? "확인 불가"
      : `${value.toLocaleString("ko-KR")}C`;


  // ========================================
  // 4. 크레딧 안내 화면
  // ========================================

  return (

    <div
      className={
        `lt-credit-notice${compact ? " lt-credit-compact" : ""}`
      }
      aria-live="polite"
    >

      <div className="lt-credit-header">

        <b>AI 종합 학습 분석</b>

        <span
          className={
            `lt-credit-badge${requiredCredits === 0
              ? " lt-credit-free"
              : ""}`
          }
        >

          {creditPolicy.analysisCompleted
            ? "무료 조회"
            : creditPolicy.firstAnalysisFree
              ? "최초 무료"
              : requiredCredits === 0
                ? "무료 분석"
                : `${requiredCredits}C 사용`}

        </span>

      </div>


      {/* 예상 차감 및 보유 잔액 */}

      <div className="lt-credit-row">

        <span>보유 크레딧</span>

        <strong>
          {formatCredit(remainingCredits)}
        </strong>

      </div>

      <div className="lt-credit-row">

        <span>예상 차감 크레딧</span>

        <strong className="lt-credit-amount">
          {requiredCredits}C
        </strong>

      </div>

      {expectedBalance !== null && (

        <div className="lt-credit-row">

          <span>분석 후 예상 잔액</span>

          <strong>
            {formatCredit(expectedBalance)}
          </strong>

        </div>

      )}


      {/* 크레딧 부족 안내 */}

      {insufficient && (

        <div
          className="lt-credit-warning"
          role="alert"
        >

          AI 분석에 필요한 크레딧이 부족해요.
          이용권 및 크레딧 잔액을 확인해 주세요.

        </div>

      )}


      {/* AI 분석 진행 안내 */}

      {creditPolicy.analysisInProgress && (

        <div className="lt-credit-description">
          이미 AI 학습 분석이 진행 중이에요.
          기존 분석 상태를 확인해 주세요.
        </div>

      )}


      {/* 정책 설명 */}

      <div className="lt-credit-description">
        {compact && !creditPolicy.analysisCompleted &&
        /^AI 종합 학습 분석에\s*[\d,]+C가 사용됩니다\.$/.test(
          creditPolicy.message?.trim() ?? ""
        )
          ? "AI 분석 실패 시 차감된 크레딧은 전액 복구돼요."
          : (
            <>
              {creditPolicy.message}

              {!creditPolicy.analysisCompleted && (
                <> AI 분석 실패 시 크레딧은 전액 복구돼요.</>
              )}
            </>
          )}
      </div>

    </div>

  );

}