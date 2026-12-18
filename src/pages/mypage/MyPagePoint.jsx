
import { useEffect, useState } from "react";

import {
  getPointSummary,
  getPointHistory,
} from "../../api/pointApi";

// ========================================
// 1. 공통 설정
// ========================================

const PAGE_SIZE = 10;

const FILTER_LIST = [
  { value: "ALL", label: "전체" },
  { value: "EARN", label: "적립" },
  { value: "USE", label: "사용" },
];

// V1 포인트 적립 정책
const EARN_LIST = [
  {
    title: "오늘의 학습 목표 달성",
    limit: "일 1회",
    reward: "+10P",
  },
  {
    title: "유효한 문제 5개 채점",
    limit: "일 4회",
    reward: "+5P",
  },
  {
    title: "오답 다시 풀기 정답",
    limit: "일 5회",
    reward: "+5P",
  },
  {
    title: "직접 학습 플랜 작성",
    limit: "주 2회",
    reward: "+10P",
  },
  {
    title: "주간 학습 목표 달성",
    limit: "주 1회",
    reward: "+20P",
  },
  {
    title: "족보 업로드 승인",
    limit: "월 10회",
    reward: "+50P",
  },
  {
    title: "족보 판매",
    limit: "적립 횟수 제한 없음",
    reward: "판매가의 70%",
  },
];

// ========================================
// 2. 공통 출력 함수
// ========================================

const formatNumber = (value) =>
  value == null
    ? "-"
    : Number(value).toLocaleString("ko-KR");

const formatPoint = (value) =>
  value == null
    ? "-"
    : `${formatNumber(value)}P`;

const formatSignedPoint = (value) => {
  if (value == null) return "-";

  const number = Number(value);

  return `${number > 0 ? "+" : ""}${formatNumber(number)}P`;
};

const formatDate = (value) =>
  value
    ? value.slice(0, 10).replaceAll("-", ".")
    : "-";

const getErrorMessage = (error, fallback) => {
  const message = error?.response?.data?.message;

  return typeof message === "string"
    ? message
    : fallback;
};

// ========================================
// 3. 이용 방법 팝업
// ========================================

function GuideModal({ onClose }) {

  const guides = [
    {
      title: "포인트 내역",
      desc: "전체 · 적립 · 사용으로 구분하여 내역을 확인해요.",
    },
    {
      title: "포인트 모으기",
      desc: "학습 활동과 족보 업로드 승인, 판매를 통해 적립할 수 있어요.",
    },
    {
      title: "포인트 사용하기",
      desc: "학교별 족보 구매에 사용할 수 있으며, 이용권 결제에는 사용할 수 없어요.",
    },
    {
      title: "포인트 유지",
      desc: "사용하지 않은 포인트는 소멸되지 않아요. AI 크레딧과 별도로 관리돼요.",
    },
  ];

  return (
    <div className="cm-modal-back">
      <section
        aria-modal="true"
        aria-label="포인트 이용 방법"
        className="cm-modal cm-lg"
        role="dialog"
      >
        <div className="cm-modal-head">
          <h2>포인트, 이렇게 써요</h2>

          <button
            className="cm-modal-x"
            aria-label="닫기"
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
                style={{ alignItems: "flex-start" }}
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
// 4. 보유 포인트 요약
// ========================================

function PointSummaryCard({ summary }) {
  return (
    <section className="cm-card cm-shadow cm-pt-sum">

      <div className="mpt-balance">
        <span className="cm-small cm-muted">
          현재 보유 포인트
        </span>

        <div className="cm-num cm-pt-big">
          {formatPoint(summary.currentPoints)}
        </div>

        <span className="cm-tiny cm-muted">
          적립한 포인트는 소멸되지 않아요.
        </span>
      </div>

      {/* 누적 적립 및 사용 */}
      <div className="mpt-summary-group">

        <b className="cm-small">전체 누적</b>

        <div className="cm-between">
          <span className="cm-small cm-muted">
            적립
          </span>

          <b className="cm-num cm-pt-plus">
            {formatSignedPoint(
              summary.totalEarnedPoints
            )}
          </b>
        </div>

        <div className="cm-between">
          <span className="cm-small cm-muted">
            사용
          </span>

          <b className="cm-num">
            {formatPoint(summary.totalUsedPoints)}
          </b>
        </div>

      </div>

      {/* 이번 달 적립 및 사용 */}
      <div className="mpt-summary-group">

        <b className="cm-small">이번 달</b>

        <div className="cm-between">
          <span className="cm-small cm-muted">
            적립
          </span>

          <b className="cm-num cm-pt-plus">
            {formatSignedPoint(
              summary.monthlyEarnedPoints
            )}
          </b>
        </div>

        <div className="cm-between">
          <span className="cm-small cm-muted">
            사용
          </span>

          <b className="cm-num">
            {formatPoint(
              summary.monthlyUsedPoints
            )}
          </b>
        </div>

      </div>

      <div className="mpt-point-notice">
        <b className="cm-small">
          포인트 사용 안내
        </b>

        <p className="cm-tiny cm-muted">
          학교별 족보 구매에 사용할 수 있어요.
          이용권 결제, 현금 출금 및 AI 크레딧
          전환은 지원하지 않아요.
        </p>
      </div>

    </section>
  );
}

// ========================================
// 5. 포인트 적립 방법
// ========================================

function PointEarnCard() {
  return (
    <section className="cm-card cm-strong cm-pt-earn-card">

      <b>포인트 적립 방법</b>

      <p className="cm-tiny cm-muted">
        적용 예정인 V1 포인트 적립 정책이에요.
      </p>

      {EARN_LIST.map((item) => (
        <div
          key={item.title}
          className="cm-between cm-pt-earn-li mpt-earn-row"
        >
          <span className="cm-small">
            {item.title}

            <span
              className="cm-tiny cm-muted"
              style={{ display: "block" }}
            >
              {item.limit}
            </span>
          </span>

          <b className="cm-small cm-pt-plus">
            {item.reward}
          </b>
        </div>
      ))}

      <p className="cm-tiny cm-muted">
        무료 회원과 프리미엄 회원에게
        동일한 적립 기준이 적용돼요.
      </p>

    </section>
  );
}

// ========================================
// 6. 포인트 내역
// ========================================

function PointHistoryTable({
  histories,
  loading,
  error,
  filter,
  onRetry,
}) {

  const emptyMessage =
    filter === "EARN"
      ? "아직 적립한 포인트가 없어요."
      : filter === "USE"
        ? "아직 사용한 포인트가 없어요."
        : "아직 포인트 내역이 없어요.";

  if (loading) {
    return (
      <div className="cm-card">
        <div className="mpm-loading" role="status">
          <span className="mpm-spinner" />
          포인트 내역을 불러오고 있어요.
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cm-card cm-stack cm-s12">

        <p className="mpm-error" role="alert">
          {error}
        </p>

        <button
          className="cm-btn"
          type="button"
          onClick={onRetry}
        >
          다시 조회
        </button>

      </div>
    );
  }

  return (
    <div className="cm-tablebox cm-pt-hist mpt-table">

      <table>
        <thead>
          <tr>
            <th>날짜</th>
            <th>내용</th>
            <th className="cm-num">포인트</th>
            <th className="cm-num">잔액</th>
          </tr>
        </thead>

        <tbody>

          {histories.length === 0 ? (
            <tr>
              <td colSpan={4}>
                <div className="mpt-empty">

                  <svg
                    aria-hidden="true"
                    width="36"
                    height="36"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                    />

                    <path d="M12 7v5l3 2M3 3v5h5" />
                  </svg>

                  <b>{emptyMessage}</b>

                  <span className="cm-small cm-muted">
                    포인트 변동이 발생하면
                    이곳에서 확인할 수 있어요.
                  </span>

                </div>
              </td>
            </tr>
          ) : (
            histories.map((item) => (
              <tr key={item.pointId}>

                <td className="cm-small">
                  {formatDate(item.createdAt)}
                </td>

                <td className="mpt-history-content">
                  {item.content}
                </td>

                <td
                  className={`cm-num cm-bold ${
                    item.amount > 0
                      ? "cm-pt-plus"
                      : ""
                  }`}
                >
                  {formatSignedPoint(item.amount)}
                </td>

                <td className="cm-num cm-muted">
                  {formatPoint(item.balance)}
                </td>

              </tr>
            ))
          )}

        </tbody>
      </table>
    </div>
  );
}

// ========================================
// 7. 페이지네이션
// ========================================

function PointPagination({
  page,
  totalPages,
  onChange,
}) {

  if (totalPages <= 1) return null;

  // 한 번에 최대 5개 페이지 번호 표시
  const start = Math.floor(page / 5) * 5;

  const end = Math.min(
    start + 5,
    totalPages
  );

  const pages = Array.from(
    { length: end - start },
    (_, index) => start + index
  );

  return (
    <nav
      aria-label="포인트 내역 페이지"
      className="cm-pager"
    >

      <button
        aria-label="이전 페이지"
        disabled={page === 0}
        type="button"
        onClick={() => onChange(page - 1)}
      >
        ‹
      </button>

      {pages.map((number) => (
        <button
          key={number}
          aria-current={
            page === number ? "page" : undefined
          }
          className={
            page === number ? "cm-on" : ""
          }
          type="button"
          onClick={() => onChange(number)}
        >
          {number + 1}
        </button>
      ))}

      <button
        aria-label="다음 페이지"
        disabled={page >= totalPages - 1}
        type="button"
        onClick={() => onChange(page + 1)}
      >
        ›
      </button>

    </nav>
  );
}

// ========================================
// 8. MyPagePoint 메인 컴포넌트
// ========================================

export default function MyPagePoint() {

  const [guideOpen, setGuideOpen] =
    useState(false);

  const [summary, setSummary] =
    useState(null);

  const [histories, setHistories] =
    useState([]);

  const [filter, setFilter] =
    useState("ALL");

  const [page, setPage] =
    useState(0);

  const [totalPages, setTotalPages] =
    useState(0);

  const [totalElements, setTotalElements] =
    useState(0);

  const [summaryLoading, setSummaryLoading] =
    useState(true);

  const [historyLoading, setHistoryLoading] =
    useState(true);

  const [summaryError, setSummaryError] =
    useState("");

  const [historyError, setHistoryError] =
    useState("");

  const [summaryReload, setSummaryReload] =
    useState(0);

  const [historyReload, setHistoryReload] =
    useState(0);

  // ========================================
  // 8-1. 포인트 요약 조회
  // ========================================

  useEffect(() => {

    let active = true;

    setSummaryLoading(true);
    setSummaryError("");

    getPointSummary()
      .then((data) => {

        if (!active) return;

        if (
          !data ||
          typeof data.currentPoints !== "number"
        ) {
          throw new Error(
            "포인트 요약 정보가 올바르지 않습니다."
          );
        }

        setSummary(data);

      })
      .catch((error) => {

        if (!active) return;

        setSummaryError(
          getErrorMessage(
            error,
            "포인트 정보를 불러오지 못했어요."
          )
        );

      })
      .finally(() => {

        if (active) {
          setSummaryLoading(false);
        }

      });

    return () => {
      active = false;
    };

  }, [summaryReload]);

  // ========================================
  // 8-2. 포인트 이력 조회
  // ========================================

  useEffect(() => {

    let active = true;

    setHistoryLoading(true);
    setHistoryError("");

    getPointHistory(
      filter,
      page,
      PAGE_SIZE
    )
      .then((data) => {

        if (!active) return;

        if (
          !data ||
          !Array.isArray(data.content)
        ) {
          throw new Error(
            "포인트 내역 형식이 올바르지 않습니다."
          );
        }

        setHistories(data.content);

        setTotalPages(data.totalPages ?? 0);

        setTotalElements(
          data.totalElements ?? 0
        );

      })
      .catch((error) => {

        if (!active) return;

        setHistoryError(
          getErrorMessage(
            error,
            "포인트 내역을 불러오지 못했어요."
          )
        );

      })
      .finally(() => {

        if (active) {
          setHistoryLoading(false);
        }

      });

    return () => {
      active = false;
    };

  }, [filter, page, historyReload]);

  // ========================================
  // 8-3. 필터 변경
  // ========================================

  const handleFilterChange = (value) => {

    setFilter(value);

    // 필터 변경 시 첫 페이지로 이동
    setPage(0);
  };

  // ========================================
  // 9. 화면 구성
  // ========================================

  return (
    <>
      <div className="cm-stack cm-s24 mpt-root">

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
                <circle
                  className="cm-i-fill"
                  cx="12"
                  cy="12"
                  r="9"
                />

                <circle
                  cx="12"
                  cy="12"
                  r="9"
                />

                <path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3" />
              </svg>
            </span>

            <h1>포인트</h1>

            <button
              className="cm-guide-btn"
              data-page="POINT"
              type="button"
              onClick={() => setGuideOpen(true)}
            >
              <b>?</b> 이용 방법
            </button>

          </div>

          <p className="cm-ph-desc">
            모은 포인트와 사용 내역을 확인해요.
          </p>

        </div>

        {/* 포인트 본문 */}
        <div className="cm-pt-two mpt-layout">

          {/* 왼쪽: 포인트 내역 */}
          <section className="mpt-history-section">

            <div className="mpt-history-head">

              <div>
                <h2
                  className="cm-sec-title"
                  style={{ margin: 0 }}
                >
                  포인트 내역
                </h2>

                {!historyLoading &&
                  !historyError && (
                    <span className="cm-tiny cm-muted">
                      총 {formatNumber(totalElements)}건
                    </span>
                  )}
              </div>

              <div
                className="cm-chips"
                role="group"
                aria-label="포인트 내역 유형"
              >
                {FILTER_LIST.map((item) => (
                  <button
                    key={item.value}
                    className={`cm-chip${
                      filter === item.value
                        ? " cm-on"
                        : ""
                    }`}
                    aria-pressed={
                      filter === item.value
                    }
                    type="button"
                    onClick={() =>
                      handleFilterChange(
                        item.value
                      )
                    }
                  >
                    {item.label}
                  </button>
                ))}
              </div>

            </div>

            <PointHistoryTable
              histories={histories}
              loading={historyLoading}
              error={historyError}
              filter={filter}
              onRetry={() =>
                setHistoryReload(
                  (value) => value + 1
                )
              }
            />

            {!historyLoading && !historyError && (
              <PointPagination
                page={page}
                totalPages={totalPages}
                onChange={setPage}
              />
            )}

          </section>

          {/* 오른쪽: 포인트 요약 및 적립 정책 */}
          <aside className="cm-stack cm-s12">

            {summaryLoading && (
              <div className="cm-card">
                <div
                  className="mpm-loading"
                  role="status"
                >
                  <span className="mpm-spinner" />
                  포인트 정보를 불러오고 있어요.
                </div>
              </div>
            )}

            {!summaryLoading && summaryError && (
              <div className="cm-card cm-stack cm-s12">

                <p className="mpm-error" role="alert">
                  {summaryError}
                </p>

                <button
                  className="cm-btn"
                  type="button"
                  onClick={() =>
                    setSummaryReload(
                      (value) => value + 1
                    )
                  }
                >
                  다시 조회
                </button>

              </div>
            )}

            {!summaryLoading &&
              !summaryError &&
              summary && (
                <PointSummaryCard
                  summary={summary}
                />
              )}

            <PointEarnCard />

          </aside>

        </div>

      </div>

      {guideOpen && (
        <GuideModal
          onClose={() => setGuideOpen(false)}
        />
      )}

    </>
  );
}
