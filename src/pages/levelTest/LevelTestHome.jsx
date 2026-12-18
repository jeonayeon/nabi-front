import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import Modal from '../../components/common/Modal';
import AiWaiting from '../../components/common/AiWaiting';

import LevelTestCreditNotice from "../../components/levelTest/LevelTestCreditNotice";

import {
    getLevelTestHome,
    analyzeLevelTest,
    getLevelTestHistory,
    getLevelTestCompare
} from '../../api/levelTestApi';

const STEPS_LIST = [
    {
        no: "1",
        title: "새 테스트 시작",
        desc: "학년·과목·범위를 고르고 테스트를 시작해요."
    },
    {
        no: "2",
        title: "이어서 풀기",
        desc: "중간 저장한 테스트는 남은 시간부터 이어서 풀 수 있어요."
    },
    {
        no: "3",
        title: "이전 내역",
        desc: "지난 결과와 AI 학습 진단을 다시 확인하거나 비교해요."
    },
];

// 응시 날짜 표시
function formatDate(value) {

    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "-";
    }

    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}


// 정답률 표시
function formatRate(value) {

    if (value == null) return "-";

    return `${Number(Number(value).toFixed(2))}%`;
}


// 남은 시험 시간 표시
function formatRemainingTime(seconds) {

    const totalSeconds = Math.max(
        0,
        Number(seconds) || 0
    );

    const minutes = Math.floor(totalSeconds / 60);

    const remain = totalSeconds % 60;

    return `${String(minutes).padStart(2, '0')}:`
        + `${String(remain).padStart(2, '0')}`;
}


// ========================================
// 응시 범위 표시
// ========================================

const SCOPE_NAMES = {
    SEMESTER_1: "1학기",
    MID_SEMESTER_2: "2학기 중간",
    ALL: "전체 범위"
};

function formatScopes(session) {

    return (session?.subjects ?? [])

        .map((code, index) => {

            const scope = session.scopes?.[code];

            if (!scope) return null;

            const scopeName =
                SCOPE_NAMES[scope] ?? scope;

            if (session.subjects.length === 1) {
                return scopeName;
            }

            return `${
                session.subjectNames?.[index] ?? code
            } ${scopeName}`;
        })

        .filter(Boolean)

        .join(" · ") || "-";
}


// ========================================
// 응시 날짜 및 시각 표시
// ========================================

function formatDateTime(value) {

    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "-";
    }

    const hour = String(
        date.getHours()
    ).padStart(2, "0");

    const minute = String(
        date.getMinutes()
    ).padStart(2, "0");

    return `${date.getMonth() + 1}/`
        + `${date.getDate()} ${hour}:${minute}`;
}


// ========================================
// 학습 수준 표시
// ========================================

function formatLevel(item) {

    if (item.status === "SUBMITTED") {
        return "분석 대기";
    }

    if (item.status === "ANALYZING") {
        return "분석 중";
    }

    return item.overallLevel ?? "-";
}


// ========================================
// 최근 결과 원형 그래프
// ========================================

function RecentScoreRing({ score }) {

    const rate = Math.max(
        0,
        Math.min(100, Number(score) || 0)
    );

    const radius = 40;

    const circumference =
        2 * Math.PI * radius;

    return (
        <svg
            viewBox="0 0 100 100"
            width="110"
            height="110"
            role="img"
            aria-label={`최근 정답률 ${formatRate(score)}`}
        >

            <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#F1EAE6"
                strokeWidth="9"
            />

            <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#E5806C"
                strokeWidth="9"
                strokeDasharray={
                    `${circumference * rate / 100} ${circumference}`
                }
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
            />

            <text
                x="50"
                y="48"
                textAnchor="middle"
                fontSize="18"
                fontWeight="700"
                fill="#C66450"
            >
                {formatRate(score)}
            </text>

            <text
                x="50"
                y="63"
                textAnchor="middle"
                fontSize="10"
                fill="#888"
            >
                정답률
            </text>

        </svg>
    );
}


// ========================================
// 홈 화면 정답률 추이 그래프
// ========================================

function HomeScoreTrend({ sessions = [] }) {

    if (sessions.length < 2) {
        return null;
    }

    const width = 900;
    const height = 200;

    const left = 65;
    const right = 65;
    const top = 25;
    const bottom = 155;

    const chartWidth = width - left - right;

    const chartHeight = bottom - top;


    // 점수 라벨과 Y축 숫자가 겹치지 않도록
    // 그래프 양쪽에 추가 여백 적용

    const innerPadding = 45;

    const points = sessions.map((item, index) => {

        const rate = Math.max(
            0,
            Math.min(100, Number(item.scoreRate))
        );

        return {

            ...item,

            x: left + innerPadding
                + index
                * (chartWidth - innerPadding * 2)
                / (sessions.length - 1),

            y: bottom
                - rate / 100 * chartHeight
        };
    });

    const linePoints = points

        .map(point => `${point.x},${point.y}`)

        .join(" ");

    return (

        <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label="최근 레벨테스트 정답률 추이"
            style={{
                width: "100%",
                height: "auto",
                display: "block",
                marginTop: "12px"
            }}
        >

            {[0, 25, 50, 75, 100].map(tick => {

                const y =
                    bottom - tick / 100 * chartHeight;

                return (

                    <g key={tick}>

                        <line
                            x1={left}
                            x2={width - right}
                            y1={y}
                            y2={y}
                            stroke="#E5E1DD"
                            strokeDasharray="4 4"
                        />

                        <text
                            x={left - 12}
                            y={y + 4}
                            textAnchor="end"
                            fontSize="12"
                            fill="#888"
                        >
                            {tick}%
                        </text>

                    </g>
                );
            })}

            <polyline
                points={linePoints}
                fill="none"
                stroke="#E5806C"
                strokeWidth="2.5"
                strokeLinejoin="round"
            />

            {points.map(point => (

                <g key={point.sessionId}>

                    <circle
                        cx={point.x}
                        cy={point.y}
                        r="5"
                        fill="#E5806C"
                    />

                    <text
                        x={point.x}
                        y={point.y - 12}
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="700"
                        fill="currentColor"
                    >
                        {formatRate(point.scoreRate)}
                    </text>

                    <text
                        x={point.x}
                        y={bottom + 24}
                        textAnchor="middle"
                        fontSize="12"
                        fill="#888"
                    >
                        {formatDateTime(point.startedAt)}
                    </text>

                </g>

            ))}

        </svg>
    );
}


/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 레벨테스트, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">레벨테스트, 이렇게 써요</h2>
          <p className="gd-sub">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="gd-steps">
            {STEPS_LIST.map((it, i) => (
              <li key={i}>
                <span className="gd-no">{it.no}</span>
                <div>
                  <b>{it.title}</b>
                  <div className="gd-desc">{it.desc}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="gd-note">안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.</p>
          <div className="gd-foot">
            <label className="gd-check">
              <input type="checkbox" />
              {' '}다시 보지 않기
            </label>
            <button className="cm-btn cm-primary" onClick={onClose}>시작하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}


export default function LevelTestHome() {

    const navigate = useNavigate();


    // ========================================
    // 1. 상태 관리
    // ========================================

    const [modal, setModal] = useState(null);

    const [home, setHome] = useState(null);

    const [isLoading, setIsLoading] = useState(true);

    const [errorMessage, setErrorMessage] = useState("");

    const [reloadKey, setReloadKey] = useState(0);

    const [analyzingSessionId, setAnalyzingSessionId] =
        useState(null);

    const [analysisError, setAnalysisError] =
        useState("");

    const [remainingSeconds, setRemainingSeconds] =
        useState(null);

    const analysisLockRef = useRef(false);

    // 대시보드 추가 데이터

    const [historyData, setHistoryData] =
        useState(null);

    const [compareData, setCompareData] =
        useState(null);

    const [dashboardLoading, setDashboardLoading] =
        useState(false);

    const [dashboardError, setDashboardError] =
        useState("");

    const [dashboardReloadKey, setDashboardReloadKey] =
        useState(0);


    // ========================================
    // 2. 홈 화면 데이터 조회
    // ========================================

    useEffect(() => {

        const controller = new AbortController();

        const loadHome = async () => {

            try {

                setIsLoading(true);
                setErrorMessage("");

                const data = await getLevelTestHome(
                    controller.signal
                );

                if (controller.signal.aborted) {
                    return;
                }

                if (data?.success !== true) {

                    throw new Error(
                        "레벨테스트 홈 조회에 실패했습니다."
                    );
                }

                setHome(data);

                setRemainingSeconds(
                    data.inProgressTest?.remainingSeconds
                    ?? null
                );

            } catch (error) {

                if (controller.signal.aborted) {
                    return;
                }

                console.error(
                    "레벨테스트 홈 조회 실패:",
                    error
                );

                setErrorMessage(
                    error.response?.data?.message
                    || error.message
                    || "홈 정보를 불러오지 못했습니다."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        loadHome();

        return () => controller.abort();

    }, [reloadKey]);


    // ========================================
    // 3. 진행 중인 테스트 남은 시간 표시
    // ========================================

    useEffect(() => {

        const activeTest = home?.inProgressTest;

        if (!activeTest) {
            return;
        }

        setRemainingSeconds(
            activeTest.remainingSeconds
        );

        // 일시정지 상태는 시간이 감소하지 않음
        if (!activeTest.timerRunning
                || activeTest.expired) {

            return;
        }

        const initialSeconds =
            activeTest.remainingSeconds;

        const startedAt = performance.now();

        const timer = setInterval(() => {

            const elapsed = Math.floor(
                (performance.now() - startedAt) / 1000
            );

            const nextSeconds = Math.max(
                0,
                initialSeconds - elapsed
            );

            setRemainingSeconds(nextSeconds);

            if (nextSeconds === 0) {

                clearInterval(timer);
            }

        }, 1000);

        return () => clearInterval(timer);

    }, [home]);


    // ========================================
    // 4. 홈 화면 서버 상태 동기화
    // ========================================

    useEffect(() => {

        const shouldRefresh =
            home?.inProgressTest?.timerRunning === true
            || home?.inProgressTest?.expired === true
            || home?.pendingAnalyses?.some(
                item => item.status === "ANALYZING"
            );

        if (!shouldRefresh) {
            return;
        }

        const controller = new AbortController();

        let refreshing = false;

        const refreshHome = async () => {

            if (refreshing
                    || analysisLockRef.current) {
                return;
            }

            refreshing = true;

            try {

                const data = await getLevelTestHome(
                    controller.signal
                );

                if (!controller.signal.aborted
                        && data?.success === true) {

                    setHome(data);
                }

            } catch (error) {

                if (!controller.signal.aborted) {

                    console.error(
                        "홈 상태 동기화 실패:",
                        error
                    );
                }

            } finally {

                refreshing = false;
            }
        };

        const timer = setInterval(
            refreshHome,
            15000
        );

        return () => {

            clearInterval(timer);

            controller.abort();
        };

    }, [
        home?.inProgressTest?.timerRunning,
        home?.inProgressTest?.expired,
        home?.hasPendingAnalysis,
        home?.pendingAnalyses?.some(
            item => item.status === "ANALYZING"
        )
    ]);


    // ========================================
    // 대시보드 응시 기록 및 비교 데이터 조회
    // ========================================

    useEffect(() => {

        if (!home || (home.submittedCount ?? 0) === 0) {

            setHistoryData(null);
            setCompareData(null);
            setDashboardLoading(false);
            setDashboardError("");

            return;
        }

        const controller = new AbortController();

        const loadDashboard = async () => {

            try {

                setDashboardLoading(true);
                setDashboardError("");
                setHistoryData(null);
                setCompareData(null);


                // 1. 실제 응시 기록 조회

                const historyResult =
                    await getLevelTestHistory(
                        controller.signal
                    );

                if (controller.signal.aborted) {
                    return;
                }

                if (historyResult?.success !== true) {

                    throw new Error(
                        "응시 기록 조회에 실패했습니다."
                    );
                }

                setHistoryData(historyResult);


                // 2. 최근 분석 완료 시험 확인

                const recentSession =
                    historyResult.histories?.find(
                        item =>
                            String(item.sessionId)
                            === String(
                                home.recentResult?.sessionId
                            )
                    );


                // 3. 비교 가능한 경우에만 그래프 데이터 조회

                if (
                    recentSession
                    && recentSession.canCompare === true
                ) {

                    const compareResult =
                        await getLevelTestCompare(

                            recentSession.sessionId,

                            controller.signal
                        );

                    if (controller.signal.aborted) {
                        return;
                    }

                    if (compareResult?.success !== true) {

                        throw new Error(
                            "정답률 추이 조회에 실패했습니다."
                        );
                    }

                    if (compareResult.canCompare === true) {

                        setCompareData(compareResult);
                    }
                }

            } catch (error) {

                if (controller.signal.aborted) {
                    return;
                }

                console.error(
                    "레벨테스트 대시보드 조회 실패:",
                    error
                );

                setDashboardError(
                    "일부 학습 기록을 불러오지 못했어요."
                );

            } finally {

                if (!controller.signal.aborted) {

                    setDashboardLoading(false);
                }
            }
        };

        loadDashboard();

        return () => controller.abort();

    }, [

        home?.submittedCount,

        home?.completedCount,

        home?.recentResult?.sessionId,

        dashboardReloadKey

    ]);


    // ========================================
    // 5. 새 테스트 시작
    // ========================================

    const handleStartTest = () => {

        if (home?.hasInProgressTest) {
            return;
        }

        navigate('/level-test/setup');
    };


    // ========================================
    // 6. 진행 중인 시험 이어서 풀기
    // ========================================

    const handleResumeTest = () => {

        const activeTest = home?.inProgressTest;

        if (!activeTest) {
            return;
        }

        navigate(
            `/level-test/test/${activeTest.sessionId}`
        );
    };


    // ========================================
    // 7. AI 학습 분석 실행 및 재시도
    // ========================================

    const handleAnalyze = async (sessionId) => {

        if (analysisLockRef.current) {
            return;
        }

        analysisLockRef.current = true;

        setAnalyzingSessionId(sessionId);
        setAnalysisError("");

        try {

            const data = await analyzeLevelTest(
                sessionId
            );

            if (data?.success !== true) {

                throw new Error(
                    "AI 학습 분석에 실패했습니다."
                );
            }

            navigate(
                `/level-test/results/${sessionId}`
            );

        } catch (error) {

            console.error(
                "AI 학습 분석 실패:",
                error
            );

            setAnalysisError(
                error.response?.data?.message
                || error.message
                || "AI 학습 분석에 실패했습니다."
            );

            // 서버의 최신 분석 상태 다시 조회
            setReloadKey(prev => prev + 1);

        } finally {

            analysisLockRef.current = false;

            setAnalyzingSessionId(null);
        }
    };


    // ========================================
    // 8. 로딩 화면
    // ========================================

    if (isLoading) {

        return (
            <div
                className="cm-card"
                style={{
                    textAlign: "center",
                    padding: "40px"
                }}
            >
                레벨테스트 정보를 불러오고 있어요.
            </div>
        );
    }


    // ========================================
    // 9. 조회 오류 화면
    // ========================================

    if (errorMessage || !home) {

        return (
            <div className="cm-card">

                <b>레벨테스트 정보를 불러올 수 없어요.</b>

                <p className="cm-muted">
                    {errorMessage}
                </p>

                <button
                    className="cm-btn cm-primary"
                    onClick={() =>
                        setReloadKey(prev => prev + 1)
                    }
                >
                    다시 불러오기
                </button>

            </div>
        );
    }


    // ========================================
    // 10. 화면 표시 데이터
    // ========================================

    const activeTest = home.inProgressTest;

    const recentResult = home.recentResult;

    const pendingAnalyses =
        home.pendingAnalyses ?? [];

    const submittedCount =
        home.submittedCount ?? 0;

    const completedCount =
        home.completedCount ?? 0;

    const isAnalyzing =
        analyzingSessionId != null;

    const activeExpired =
        activeTest?.expired === true
        || remainingSeconds === 0;

    const completedQuestionCount =
        (activeTest?.answeredCount ?? 0)
        + (activeTest?.unknownCount ?? 0);

    
    // ========================================
    // 대시보드 화면 표시 데이터
    // ========================================

    const recentHistories =
        (historyData?.histories ?? []).slice(0, 3);

    const highestScoreRate =
        historyData?.highestScoreRate ?? null;

    const trendSessions =
        compareData?.comparisonSessions ?? [];

    const trendBaseSession =
        compareData?.baseSession ?? null;

    const hasTrend =
        compareData?.canCompare === true
        && trendSessions.length >= 2;


    const dashboardStats = [

        {
            label: "전체 응시",

            value: `${submittedCount}회`,

            desc: `분석 완료 ${completedCount}회`
        },

        {
            label: "최근 정답률",

            value: formatRate(
                recentResult?.scoreRate
            ),

            desc: recentResult

                ? `${formatDate(
                    recentResult.startedAt
                )} 응시`

                : "분석 완료 기록 없음"
        },

        {
            label: "최고 정답률",

            value: dashboardLoading
                && !historyData

                ? "조회 중"

                : formatRate(highestScoreRate),

            desc: "전체 제출 기록 기준"
        },

        {
            label: "최근 학습 수준",

            value: recentResult?.overallLevel ?? "-",

            desc: recentResult

                ? `${
                    recentResult.subjectNames?.join("·") ?? ""
                } · ${recentResult.gradeName ?? ""}`

                : "AI 분석 결과 기준"
        }

    ];


    // ========================================
    // 11. 메인 화면
    // ========================================

    return (
        <>
            {/* 페이지 헤더 */}

            <div className="cm-pagehead">

                <div className="ph-main">

                    <div className="ph-row">

                        <h1>

                            <span className="cm-icon">

                                <svg
                                    aria-hidden="true"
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
                                        d="M6 4h11l-2.5 4L17 12H6z"
                                    />
                                    <path d="M6 21V4h11l-2.5 4L17 12H6" />
                                </svg>

                            </span>

                            레벨테스트

                        </h1>

                        <button
                            className="cm-helpbtn"
                            onClick={() =>
                                setModal('GuideModal')
                            }
                        >

                            <span className="cm-qicon">
                                ?
                            </span>

                            이용 방법

                        </button>

                    </div>

                    <p>
                        과목당 15문항으로 지금 수준과
                        약점을 확인해요 · 제한 시간 30분
                    </p>

                </div>

            </div>

            <LevelTestCreditNotice
              refreshKey={reloadKey}
            />               

            {/* ========================================
                12. 진행 중인 레벨테스트
            ======================================== */}

            {activeTest && (

                <div
                    className="cm-card"
                    style={{ marginBottom: "16px" }}
                >

                    <div
                        className="cm-flex-between"
                        style={{ gap: "12px" }}
                    >

                        <div>

                            <span className="cm-badge">
                                진행 중인 레벨테스트
                            </span>

                            <h3 style={{ margin: "10px 0 4px" }}>

                                {activeTest.gradeName}
                                {" · "}
                                {activeTest.subjectNames?.join("·")}

                            </h3>

                            <span className="cm-muted">

                                {activeTest.goalName} 기준
                                {" · "}

                                {activeExpired
                                    ? "시험 시간 종료"
                                    : activeTest.timerRunning
                                        ? "시험 진행 중"
                                        : activeTest.remainingSeconds
                                            === activeTest.timeLimitMinutes * 60
                                            ? "시험 시작 대기"
                                            : "중간 저장된 테스트"}

                            </span>

                        </div>

                        <div style={{ textAlign: "right" }}>

                            <div className="cm-muted">
                                남은 시간
                            </div>

                            <div
                                className="cm-number"
                                style={{
                                    color:
                                        remainingSeconds <= 60
                                        ? "var(--bad)"
                                        : undefined
                                }}
                            >

                                {formatRemainingTime(
                                    remainingSeconds
                                )}

                            </div>

                        </div>

                    </div>


                    {/* 응시 진행률 */}

                    <div style={{ marginTop: "18px" }}>

                        <div className="cm-flex-between">

                            <span className="cm-muted">
                                응시 진행률
                            </span>

                            <b>
                              {completedQuestionCount}
                              /{activeTest.totalQuestionCount}문항
                              {" · "}
                              {activeTest.progressRate ?? 0}%
                            </b>

                        </div>

                        <div
                            className="cm-bar-bg"
                            style={{ margin: "8px 0" }}
                        >

                            <div
                                className="cm-bar-fill"
                                style={{
                                    width:
                                        `${activeTest.progressRate ?? 0}%`
                                }}
                            />

                        </div>

                        <div className="cm-muted">

                            답안 선택 {activeTest.answeredCount}개
                            {" · "}
                            모르겠어요 {activeTest.unknownCount}개
                            {" · "}
                            미응답 {activeTest.unansweredCount}개

                        </div>

                    </div>


                    <button
                        className="cm-btn cm-primary"
                        style={{
                            width: "100%",
                            marginTop: "16px"
                        }}
                        disabled={isAnalyzing}
                        onClick={handleResumeTest}
                    >

                        {activeExpired
                            ? "시험 종료 처리 확인"
                            : "이어서 풀기"}

                    </button>

                </div>
            )}


            {/* ========================================
                13. AI 분석 미완료 시험
            ======================================== */}

            {pendingAnalyses.length > 0 && (

                <div
                    className="cm-card"
                    style={{ marginBottom: "16px" }}
                >

                    <b>AI 학습 분석 미완료</b>

                    <p
                        className="cm-muted"
                        style={{ margin: "6px 0 14px" }}
                    >
                        채점은 완료되었지만 AI 학습 분석이
                        끝나지 않은 테스트예요.
                    </p>

                    {pendingAnalyses.map(item => (

                        <div
                            key={item.sessionId}
                            style={{
                                padding: "14px",
                                marginBottom: "10px",
                                border: "1px solid var(--line)",
                                borderRadius: "12px",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: "12px"
                            }}
                        >

                            <div>

                                <b>

                                    {item.gradeName}
                                    {" · "}
                                    {item.subjectNames?.join("·")}

                                </b>

                                <div
                                    className="cm-muted"
                                    style={{ marginTop: "5px" }}
                                >

                                    {formatDate(item.submittedAt)}
                                    {" 제출 · 정답률 "}

                                    {formatRate(item.scoreRate)}

                                </div>

                            </div>

                            <div style={{
                                display: "flex",
                                gap: "8px",
                                flexWrap: "wrap"
                            }}>

                                <button
                                    className="cm-btn cm-btn-outline"
                                    disabled={isAnalyzing}
                                    onClick={() =>
                                        navigate(
                                            `/level-test/results/${item.sessionId}`
                                        )
                                    }
                                >
                                    채점 결과 보기
                                </button>

                                <button
                                    className="cm-btn cm-primary"
                                    disabled={
                                        isAnalyzing
                                        || item.status === "ANALYZING"
                                    }
                                    onClick={() =>
                                        handleAnalyze(item.sessionId)
                                    }
                                >

                                    {item.status === "ANALYZING"
                                        ? "분석 진행 중"
                                        : "AI 분석 진행"}

                                </button>

                            </div>

                        </div>

                    ))}

                    {analysisError && (

                        <p
                            role="alert"
                            style={{
                                color: "var(--bad)",
                                marginTop: "8px"
                            }}
                        >

                            {analysisError}

                        </p>
                    )}

                </div>
            )}


            {/* ========================================
                레벨테스트 요약 통계
            ======================================== */}

            {submittedCount > 0 && (

                <div
                    className="cm-grid3"
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(180px, 1fr))",
                        gap: "14px",
                        marginBottom: "16px"
                    }}
                >

                    {dashboardStats.map(item => (

                        <div
                            key={item.label}
                            className="cm-stat-box"
                        >

                            <div className="cm-muted">
                                {item.label}
                            </div>

                            <div
                                className="cm-number"
                                style={{
                                    fontSize:
                                        item.label === "최근 학습 수준"
                                            ? "25px"
                                            : undefined
                                }}
                            >
                                {item.value}
                            </div>

                            <div className="cm-muted">
                                {item.desc}
                            </div>

                        </div>

                    ))}

                </div>

            )}



            
            {/* ========================================
                14. 레벨테스트 메인 카드
            ======================================== */}

            <div
                className="lt-home"
                style={{ marginBottom: "16px" }}
            >

                {/* 새 테스트 시작 */}

                <div
                    className="cm-card lt-pick"
                    style={{
                        background: "#FFF3ED",
                        borderColor: "#EED9D0",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                    }}
                >

                    <span className="lt-pick-ic">

                        <span className="cm-icon">

                            <svg
                                aria-hidden="true"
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
                                    d="M6 4h11l-2.5 4L17 12H6z"
                                />

                                <path d="M6 21V4h11l-2.5 4L17 12H6" />

                            </svg>

                        </span>

                    </span>

                    <b style={{ fontSize: "19px" }}>
                        새 테스트 시작
                    </b>

                    <p className="cm-muted">

                        나의 현재 실력을 확인하고
                        과목별 취약 단원을 파악해요.

                    </p>

                    <div style={{
                        borderTop: "1px solid #EED9D0",
                        paddingTop: "12px"
                    }}>

                        <ul
                            className="lt-pick-meta"
                            style={{ lineHeight: 2 }}
                        >

                            <li>
                                학년·과목·학습 범위 직접 선택
                            </li>

                            <li>
                                과목당 15문항 · 제한 시간 30분
                            </li>

                            <li>
                                중간 저장 후 이어서 풀기
                            </li>

                            <li>
                                AI 학습 수준 및 취약 단원 분석
                            </li>

                        </ul>

                    </div>

                    <div style={{
                        marginTop: "auto",
                        paddingTop: "12px"
                    }}>

                        <button
                            className="cm-btn cm-primary"
                            disabled={
                                home.hasInProgressTest
                                || isAnalyzing
                            }
                            onClick={handleStartTest}
                            style={{
                                width: "100%",
                                opacity:
                                    home.hasInProgressTest
                                    || isAnalyzing
                                        ? 0.5
                                        : 1
                            }}
                        >

                            테스트 시작 →

                        </button>

                        {home.hasInProgressTest && (

                            <p
                                className="cm-muted"
                                style={{
                                    fontSize: "12px",
                                    textAlign: "center"
                                }}
                            >

                                진행 중인 테스트를 먼저 완료해 주세요.

                            </p>

                        )}

                    </div>

                </div>


                {/* 최근 레벨테스트 결과 */}

                <div
                    className="cm-card lt-pick"
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                    }}
                >

                    <span className="lt-pick-ic">

                        <span className="cm-icon">

                            <svg
                                aria-hidden="true"
                                fill="none"
                                height="22"
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.8"
                                viewBox="0 0 24 24"
                                width="22"
                            >

                                <rect
                                    x="5"
                                    y="4"
                                    width="14"
                                    height="17"
                                    rx="2"
                                />

                                <rect
                                    x="9"
                                    y="2"
                                    width="6"
                                    height="4"
                                    rx="1"
                                />

                                <path d="m8 13 3 3 5-6" />

                            </svg>

                        </span>

                    </span>

                    <b style={{ fontSize: "19px" }}>

                        {recentResult

                            ? "최근 레벨테스트 결과"

                            : "나의 학습 진단"}

                    </b>


                    {recentResult ? (

                        <>

                            <p className="cm-muted">

                                {formatDate(
                                    recentResult.startedAt
                                )}

                                {" · "}

                                {recentResult.gradeName}

                                {" · "}

                                {recentResult.subjectNames?.join("·")}

                            </p>


                            <div style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "15px",
                                padding: "6px 0"
                            }}>

                                <div>

                                    <div className="cm-muted">
                                        최근 정답률
                                    </div>

                                    <div
                                        className="cm-number"
                                        style={{ fontSize: "32px" }}
                                    >

                                        {formatRate(
                                            recentResult.scoreRate
                                        )}

                                    </div>

                                    <div
                                        className="cm-muted"
                                        style={{ marginTop: "6px" }}
                                    >

                                        {recentResult.correctCount}
                                        /{recentResult.totalQuestionCount}
                                        문항 정답

                                    </div>

                                </div>

                                <RecentScoreRing
                                    score={recentResult.scoreRate}
                                />

                            </div>


                            <div
                                className="cm-flex-between"
                                style={{
                                    borderTop:
                                        "1px solid var(--line, #eee)",
                                    paddingTop: "12px"
                                }}
                            >

                                <span className="cm-muted">
                                    학습 수준
                                </span>

                                <span
                                    className="cm-badge cm-badge-soft"
                                >

                                    {recentResult.overallLevel ?? "-"}

                                </span>

                            </div>


                            <div style={{
                                display: "flex",
                                gap: "8px",
                                marginTop: "auto",
                                paddingTop: "12px",
                                flexWrap: "wrap"
                            }}>

                                <button
                                    className="cm-btn cm-btn-outline"
                                    style={{ flex: 1 }}
                                    onClick={() =>
                                        navigate(
                                            `/level-test/results/${recentResult.sessionId}`
                                        )
                                    }
                                >

                                    최근 결과 보기 →

                                </button>

                                <button
                                    className="cm-btn cm-btn-outline"
                                    style={{ flex: 1 }}
                                    onClick={() =>
                                        navigate('/level-test/history')
                                    }
                                >

                                    이전 내역

                                </button>

                            </div>

                        </>

                    ) : (

                        <>

                            <p className="cm-muted">

                                레벨테스트와 AI 분석을 완료하면
                                나의 학습 진단 결과를 확인할 수 있어요.

                            </p>

                            <ul
                                className="lt-pick-meta"
                                style={{ lineHeight: 2 }}
                            >

                                <li>과목별 정답률 확인</li>

                                <li>현재 학습 수준 진단</li>

                                <li>취약 단원 및 학습 방향 확인</li>

                                <li>이전 응시 결과와 비교</li>

                            </ul>

                            {submittedCount > 0 && (

                                <button
                                    className="cm-btn cm-btn-outline"
                                    style={{ marginTop: "auto" }}
                                    onClick={() =>
                                        navigate('/level-test/history')
                                    }
                                >

                                    이전 내역 보기

                                </button>

                            )}

                        </>

                    )}

                </div>

            </div>

            
            {/* ========================================
                15. 최근 정답률 추이
            ======================================== */}

            {recentResult && (

                <div
                    className="cm-card"
                    style={{ marginBottom: "16px" }}
                >

                    <div className="cm-flex-between">

                        <b>최근 정답률 추이</b>

                        {trendBaseSession && (

                            <span className="cm-badge cm-badge-soft">

                                {trendBaseSession.subjectNames
                                    ?.join("·")}

                            </span>

                        )}

                    </div>


                    {dashboardLoading ? (

                        <p className="cm-muted">
                            정답률 추이를 불러오고 있어요.
                        </p>

                    ) : hasTrend ? (

                        <>

                            <p className="cm-muted">

                                {trendBaseSession.gradeName}

                                {" · "}

                                {trendBaseSession.goalName}

                                {" · "}

                                {formatScopes(trendBaseSession)}

                                {" · 동일 조건 응시 기록"}

                            </p>

                            <HomeScoreTrend
                                sessions={trendSessions}
                            />

                            <div
                                className="cm-flex-between"
                                style={{
                                    flexWrap: "wrap",
                                    gap: "10px"
                                }}
                            >

                                <span
                                    className="cm-muted"
                                    style={{ fontSize: "12px" }}
                                >

                                    전체 시험 정답률 기준이며,
                                    문제 난이도에 따라 차이가 있을 수 있어요.

                                </span>

                                <button
                                    className="cm-btn cm-btn-outline"
                                    onClick={() =>
                                        navigate(
                                            `/level-test/compare?sessionId=${compareData.baseSessionId}`
                                        )
                                    }
                                >

                                    자세한 결과 비교 →

                                </button>

                            </div>

                        </>

                    ) : dashboardError ? (

                        <p className="cm-muted">
                            정답률 추이를 확인하지 못했어요.
                        </p>

                    ) : (

                        <div style={{
                            padding: "24px 10px",
                            textAlign: "center"
                        }}>

                            <b>
                                비교 가능한 이전 응시 기록이 없어요.
                            </b>

                            <p className="cm-muted">

                                같은 조건으로 두 번 이상 응시하면
                                정답률 변화를 확인할 수 있어요.

                            </p>

                        </div>

                    )}

                </div>

            )}
            
            {/* ========================================
                16. 최근 응시 내역
            ======================================== */}

            {submittedCount > 0 && (

                <div
                    className="cm-card"
                    style={{ marginBottom: "16px" }}
                >

                    <div className="cm-flex-between">

                        <b>최근 응시 내역</b>

                        <button
                            className="cm-btn cm-sm cm-btn-outline"
                            onClick={() =>
                                navigate('/level-test/history')
                            }
                        >

                            전체 내역 보기 →

                        </button>

                    </div>

                    <p className="cm-muted">

                        최근 제출한 레벨테스트
                        최대 3개의 기록이에요.

                    </p>


                    {dashboardLoading && !historyData ? (

                        <p className="cm-muted">

                            응시 기록을 불러오고 있어요.

                        </p>

                    ) : recentHistories.length === 0 ? (

                        <p className="cm-muted">

                            표시할 응시 기록이 없어요.

                        </p>

                    ) : (

                        <div style={{ overflowX: "auto" }}>

                            <table style={{ width: "100%" }}>

                                <thead>

                                    <tr>

                                        <th>응시</th>

                                        <th>과목</th>

                                        <th>응시 범위</th>

                                        <th>정답률</th>

                                        <th>학습 수준</th>

                                        <th></th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {recentHistories.map(item => (

                                        <tr key={item.sessionId}>

                                            <td style={{
                                                whiteSpace: "nowrap"
                                            }}>

                                                {formatDateTime(
                                                    item.startedAt
                                                )}

                                                {item.latest && (

                                                    <span
                                                        className="cm-badge cm-badge-soft"
                                                        style={{
                                                            marginLeft: "5px"
                                                        }}
                                                    >

                                                        최근

                                                    </span>

                                                )}

                                            </td>

                                            <td>

                                                <b>
                                                    {item.subjectNames
                                                        ?.join("·")}
                                                </b>

                                                <div
                                                    className="cm-muted"
                                                    style={{
                                                        fontSize: "12px",
                                                        marginTop: "3px"
                                                    }}
                                                >

                                                    {item.gradeName}

                                                </div>

                                            </td>

                                            <td>

                                                {formatScopes(item)}

                                            </td>

                                            <td>

                                                <b>

                                                    {formatRate(
                                                        item.scoreRate
                                                    )}

                                                </b>

                                            </td>

                                            <td>

                                                <span
                                                    className="cm-badge cm-badge-soft"
                                                >

                                                    {formatLevel(item)}

                                                </span>

                                            </td>

                                            <td style={{
                                                textAlign: "right",
                                                whiteSpace: "nowrap"
                                            }}>

                                                <button
                                                    className="cm-btn cm-sm cm-btn-outline"
                                                    disabled={
                                                        !item.canViewResult
                                                    }
                                                    onClick={() =>
                                                        navigate(
                                                            `/level-test/results/${item.sessionId}`
                                                        )
                                                    }
                                                >

                                                    결과 보기

                                                </button>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}


                    {dashboardError && (

                        <div
                            role="alert"
                            style={{
                                marginTop: "12px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                flexWrap: "wrap",
                                gap: "10px"
                            }}
                        >

                            <span className="cm-muted">

                                {dashboardError}

                            </span>

                            <button
                                className="cm-btn cm-sm cm-btn-outline"
                                onClick={() =>
                                    setDashboardReloadKey(
                                        prev => prev + 1
                                    )
                                }
                            >

                                다시 불러오기

                            </button>

                        </div>

                    )}

                </div>

            )}

            {/* 이용 방법 팝업 */}

            {modal === 'GuideModal' && (

                <GuideModal
                    onClose={() => setModal(null)}
                />
            )}


            {/* AI 분석 로딩 화면 */}

            {isAnalyzing && (

                <AiWaiting
                    variant="overlay"
                    title="AI가 학습 결과를 분석하고 있어요"
                    desc="정답률과 단원별 성취도를 바탕으로 학습 수준을 확인하고 있어요."
                    steps={[
                        "채점 결과 확인 중",
                        "단원별 성취도 분석 중",
                        "학습 수준 및 약점 분석 중",
                        "종합 학습 결과 정리 중"
                    ]}
                    showTips={true}
                    timeout={0}
                    cancelable={false}
                />
            )}

        </>
    );
}
