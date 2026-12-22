import { useState, useEffect } from 'react';
import SubjectBadge from '../../components/common/SubjectBadge';
import {
    useNavigate,
    useSearchParams
} from 'react-router-dom';

import Modal from '../../components/common/Modal';

import {
    getLevelTestCompare
} from '../../api/levelTestApi';


const STEPS_LIST = [
  { no: "1", title: "과목 고르기", desc: "비교할 과목을 골라요." },
  { no: "2", title: "정답률 추이", desc: "응시할 때마다 정답률이 어떻게 바뀌었는지 그래프로 봐요." },
  { no: "3", title: "영역별 변화", desc: "영역마다 오르고 내린 정도를 표로 확인해요." },
];


// ========================================
// 1. 과목 및 응시 범위 설정
// ========================================

const SUBJECT_OPTIONS = [
    { code: "MATH", name: "수학" },
    { code: "KOR", name: "국어" },
    { code: "ENG", name: "영어" }
];

const SCOPE_NAMES = {
    SEMESTER_1: "1학기",
    MID_SEMESTER_2: "2학기 중간 범위",
    ALL: "전체 범위"
};


// ========================================
// 2. 날짜 및 시간 표시
// ========================================

function formatDateTime(value) {

    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "-";
    }

    const month = date.getMonth() + 1;
    const day = date.getDate();

    const hour = String(
        date.getHours()
    ).padStart(2, "0");

    const minute = String(
        date.getMinutes()
    ).padStart(2, "0");

    return `${month}/${day} ${hour}:${minute}`;
}


// ========================================
// 3. 정답률 표시
// ========================================

function formatRate(value) {

    if (value == null) return "—";

    return `${Number(Number(value).toFixed(2))}%`;
}


// ========================================
// 4. 정답률 변화 표시
// ========================================

function formatChange(value) {

    if (value == null) return "—";

    const change = Number(
        Number(value).toFixed(2)
    );

    if (change > 0) {
        return `▲${change}%p`;
    }

    if (change < 0) {
        return `▼${Math.abs(change)}%p`;
    }

    return "0%p";
}


// ========================================
// 5. 증감 표시 색상
// ========================================

function getChangeColor(value) {

    if (value == null || Number(value) === 0) {
        return "var(--muted, #888)";
    }

    return Number(value) > 0
        ? "#39845A"
        : "var(--bad, #D64545)";
}


// ========================================
// 6. 응시 시간 표시
// ========================================

function formatElapsedTime(seconds) {

    if (seconds == null) return "—";

    const minutes = Math.floor(seconds / 60);

    const remain = seconds % 60;

    return minutes > 0
        ? `${minutes}분 ${remain}초`
        : `${remain}초`;
}


// ========================================
// 7. 응시 범위 표시
// ========================================

function formatScopes(session) {

    if (!session) return "-";

    return (session.subjects ?? [])

        .map((code, index) => {

            const scope = session.scopes?.[code];

            if (!scope) return null;

            const scopeName =
                SCOPE_NAMES[scope] ?? scope;

            if (session.subjects.length === 1) {
                return scopeName;
            }

            const subjectName =
                session.subjectNames?.[index] ?? code;

            return `${subjectName} ${scopeName}`;
        })

        .filter(Boolean)

        .join(" · ");
}


// ========================================
// 8. 정답률 추이 SVG 그래프
// ========================================

function ScoreTrendChart({ scoreTrend = [] }) {

    if (scoreTrend.length === 0) {

        return (
            <p className="cm-muted">
                표시할 정답률 정보가 없어요.
            </p>
        );
    }

    const width = 900;
    const height = 240;

    const padding = {
        left: 65,
        right: 65,
        top: 30,
        bottom: 45
    };

    const chartWidth =
        width - padding.left - padding.right;

    const chartHeight =
        height - padding.top - padding.bottom;

    const bottomY =
        height - padding.bottom;


    // 실제 정답률을 SVG 좌표로 변환
    const points = scoreTrend.map((item, index) => {

        const rate = Math.max(
            0,
            Math.min(100, Number(item.scoreRate))
        );

        const x = scoreTrend.length === 1

            ? width / 2

            : padding.left
                + index * chartWidth
                / (scoreTrend.length - 1);

        const y =
            bottomY - rate / 100 * chartHeight;

        return {
            ...item,
            x,
            y
        };
    });


    const polylinePoints = points

        .map(point => `${point.x},${point.y}`)

        .join(" ");


    const ticks = [0, 25, 50, 75, 100];


    return (
        <svg
            className="cm-chart"
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label="레벨테스트 정답률 추이 그래프"
            style={{
                width: "100%",
                display: "block",
                height: "auto",
                marginTop: "12px"
            }}
        >

            {/* Y축 및 가로 기준선 */}

            {ticks.map(tick => {

                const y =
                    bottomY - tick / 100 * chartHeight;

                return (
                    <g key={tick}>

                        <line
                            x1={padding.left}
                            x2={width - padding.right}
                            y1={y}
                            y2={y}
                            stroke="currentColor"
                            opacity="0.12"
                            strokeDasharray="4 4"
                        />

                        <text
                            x={padding.left - 12}
                            y={y + 4}
                            textAnchor="end"
                            fontSize="12"
                            fill="currentColor"
                            opacity="0.6"
                        >
                            {tick}%
                        </text>

                    </g>
                );
            })}


            {/* X축 */}

            <line
                x1={padding.left}
                x2={width - padding.right}
                y1={bottomY}
                y2={bottomY}
                stroke="currentColor"
                opacity="0.2"
            />


            {/* 정답률 연결선 */}

            {points.length > 1 && (

                <polyline
                    points={polylinePoints}
                    fill="none"
                    stroke="#E68066"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

            )}


            {/* 실제 응시 기록별 점 및 라벨 */}

            {points.map(point => (

                <g key={point.sessionId}>

                    <circle
                        cx={point.x}
                        cy={point.y}
                        r="5"
                        fill="#E68066"
                    />

                    <text
                        x={point.x}
                        y={point.y - 13}
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="700"
                        fill="currentColor"
                    >
                        {formatRate(point.scoreRate)}
                    </text>

                    <text
                        x={point.x}
                        y={bottomY + 25}
                        textAnchor="middle"
                        fontSize="12"
                        fill="currentColor"
                        opacity="0.7"
                    >
                        {formatDateTime(point.startedAt)}
                    </text>

                </g>

            ))}

        </svg>
    );
}


/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 결과 비교, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">결과 비교, 이렇게 써요</h2>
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


export default function LevelTestCompare() {

    const navigate = useNavigate();

    const [searchParams, setSearchParams] =
        useSearchParams();

    const requestedSessionId =
        searchParams.get("sessionId");


    // ========================================
    // 1. 상태 관리
    // ========================================

    const [modal, setModal] = useState(null);

    const [compareData, setCompareData] =
        useState(null);

    const [isLoading, setIsLoading] =
        useState(true);

    const [errorMessage, setErrorMessage] =
        useState("");

    const [reloadKey, setReloadKey] =
        useState(0);

    const [selectedSubject, setSelectedSubject] =
        useState("MATH");


    // ========================================
    // 2. 실제 결과 비교 데이터 조회
    // ========================================

    useEffect(() => {

        const controller = new AbortController();

        const loadCompare = async () => {

            try {

                setIsLoading(true);
                setErrorMessage("");

                const data = await getLevelTestCompare(

                    requestedSessionId,

                    controller.signal
                );

                if (controller.signal.aborted) {
                    return;
                }

                if (data?.success !== true) {

                    throw new Error(
                        "레벨테스트 비교 조회에 실패했습니다."
                    );
                }

                setCompareData(data);


                // 기존 선택 과목 유지
                // 해당 과목이 없으면 첫 번째 과목 선택

                setSelectedSubject(previous => {

                    const subjects =
                        data.subjectComparisons ?? [];

                    const exists = subjects.some(
                        item =>
                            item.subjectCode === previous
                    );

                    return exists

                        ? previous

                        : subjects[0]?.subjectCode
                            ?? "MATH";
                });

            } catch (error) {

                if (controller.signal.aborted) {
                    return;
                }

                console.error(
                    "결과 비교 조회 실패:",
                    error
                );

                setErrorMessage(
                    error.response?.data?.message
                    || error.message
                    || "비교 정보를 불러오지 못했습니다."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        loadCompare();

        return () => controller.abort();

    }, [requestedSessionId, reloadKey]);


    // ========================================
    // 3. 기준 시험 변경
    // ========================================

    const handleSessionChange = (sessionId) => {

        setSearchParams({
            sessionId: String(sessionId)
        });
    };


    // ========================================
    // 4. 결과 페이지 이동
    // ========================================

    const handleViewResult = (sessionId) => {

        if (sessionId == null) return;

        navigate(
            `/level-test/results/${sessionId}`
        );
    };


    // ========================================
    // 5. 로딩 화면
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
                레벨테스트 비교 정보를 불러오고 있어요.
            </div>
        );
    }


    // ========================================
    // 6. 오류 화면
    // ========================================

    if (errorMessage || !compareData) {

        return (
            <div className="cm-card">

                <b>결과 비교 정보를 불러올 수 없어요.</b>

                <p className="cm-muted">
                    {errorMessage}
                </p>

                <div style={{
                    display: "flex",
                    gap: "8px",
                    flexWrap: "wrap"
                }}>

                    <button
                        className="cm-btn cm-btn-outline"
                        onClick={() =>
                            navigate('/level-test/history')
                        }
                    >
                        이전 내역 보기
                    </button>

                    <button
                        className="cm-btn cm-primary"
                        onClick={() =>
                            setReloadKey(prev => prev + 1)
                        }
                    >
                        다시 불러오기
                    </button>

                </div>

            </div>
        );
    }


    // ========================================
    // 7. 화면 표시 데이터
    // ========================================

    const baseSession =
        compareData.baseSession;

    const availableSessions =
        compareData.availableSessions ?? [];

    const comparisonSessions =
        compareData.comparisonSessions ?? [];

    const subjectComparisons =
        compareData.subjectComparisons ?? [];

    const selectedComparison =
        subjectComparisons.find(
            item =>
                item.subjectCode === selectedSubject
        );

    const scoreTrend =
        selectedComparison?.scoreTrend ?? [];

    const unitTrends =
        selectedComparison?.unitTrends ?? [];

    const weakUnits =
        selectedComparison?.persistentWeakUnits ?? [];

    const previousSession =
        comparisonSessions.length >= 2

            ? comparisonSessions[0]

            : null;

    const currentSession =
        comparisonSessions[
            comparisonSessions.length - 1
        ] ?? null;


    // ========================================
    // 8. 상단 통계 데이터
    // ========================================

    const statBoxList = [

        {
            desc: "이전 정답률",

            number: formatRate(
                selectedComparison?.previousScoreRate
            ),

            desc2: previousSession

                ? formatDateTime(
                    previousSession.startedAt
                )

                : "이전 비교 대상 없음"
        },

        {
            desc: "현재 정답률",

            number: formatRate(
                selectedComparison?.currentScoreRate
            ),

            desc2: currentSession

                ? formatDateTime(
                    currentSession.startedAt
                )

                : "-"
        },

        {
            desc: "정답률 변화",

            number: formatChange(
                selectedComparison?.scoreChange
            ),

            desc2: "비교 목록 최초 응시 대비",

            color: getChangeColor(
                selectedComparison?.scoreChange
            )
        }
    ];


    // ========================================
    // 9. 메인 화면
    // ========================================

    return (
        <>

            {/* 페이지 경로 */}

            <button type="button"
                className="lt-nav-link lt-back"
                onClick={() =>
                    navigate('/level-test/history')
                }
            >
                이전 내역
            </button>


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

                                    <path
                                        d="M6 21V4h11l-2.5 4L17 12H6"
                                    />

                                </svg>

                            </span>

                            결과 비교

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
                        같은 조건으로 응시한 시험의 정답률과
                        영역별 변화를 확인해요.
                    </p>

                </div>

            </div>


            {/* ========================================
                10. 응시 기록 없는 경우
            ======================================== */}

            {!baseSession ? (

                <div
                    className="cm-card"
                    style={{
                        textAlign: "center",
                        padding: "45px 20px"
                    }}
                >

                    <b>
                        아직 비교할 수 있는 응시 기록이 없어요.
                    </b>

                    <p className="cm-muted">
                        같은 조건으로 레벨테스트에 두 번 이상
                        응시하면 결과를 비교할 수 있어요.
                    </p>

                    <button
                        className="cm-btn cm-primary"
                        onClick={() =>
                            navigate('/level-test')
                        }
                    >
                        레벨테스트 홈
                    </button>

                </div>

            ) : (

                <>

                    {/* ====================================
                        11. 기준 시험 선택
                    ==================================== */}

                    <div
                        className="cm-card"
                        style={{ marginBottom: "16px" }}
                    >

                        <b>비교 기준 시험</b>

                        <div style={{
                            display: "flex",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "12px",
                            marginTop: "10px"
                        }}>

                            <select
                                aria-label="비교 기준 시험"
                                value={String(
                                    compareData.baseSessionId
                                )}
                                onChange={event =>
                                    handleSessionChange(
                                        event.target.value
                                    )
                                }
                                style={{
                                    flex: "1 1 300px",
                                    minWidth: 0,
                                    padding: "10px 14px",
                                    border: "1px solid var(--line, #ddd)",
                                    borderRadius: "10px",
                                    background: "var(--card, #fff)",
                                    fontSize: "14px"
                                }}
                            >

                                {availableSessions.map(item => (

                                    <option
                                        key={item.sessionId}
                                        value={item.sessionId}
                                    >

                                        {formatDateTime(item.startedAt)}

                                        {" · "}

                                        {item.subjectNames?.map((name, index) => (
                                            <SubjectBadge
                                                key={`${name}-${index}`}
                                                subject={name}
                                            />
                                        ))}

                                        {" · "}

                                        {formatScopes(item)}

                                        {!item.canCompare
                                            ? " (이전 비교 대상 없음)"
                                            : ""}

                                    </option>

                                ))}

                            </select>

                            <button
                                className="cm-btn cm-btn-outline"
                                onClick={() =>
                                    handleViewResult(
                                        baseSession.sessionId
                                    )
                                }
                            >
                                기준 시험 결과 보기
                            </button>

                        </div>

                        <p
                            className="cm-muted"
                            style={{
                                marginTop: "10px",
                                marginBottom: 0
                            }}
                        >

                            {baseSession.gradeName}

                            {" · "}

                            {baseSession.goalName}

                            {" · "}

                            {formatScopes(baseSession)}

                            {" · "}

                            {baseSession.totalQuestionCount}문항

                        </p>

                    </div>


                    {/* ====================================
                        12. 과목 선택
                    ==================================== */}

                    <div
                        className="cm-flex-between"
                        style={{
                            marginBottom: "14px",
                            flexWrap: "wrap",
                            gap: "10px"
                        }}
                    >

                        <div className="cm-pill-toggle">

                            {SUBJECT_OPTIONS.map(item => {

                                const enabled =
                                    subjectComparisons.some(
                                        subject =>
                                            subject.subjectCode
                                            === item.code
                                    );

                                return (
                                    <button
                                        key={item.code}
                                        type="button"
                                        disabled={!enabled}
                                        aria-pressed={
                                            selectedSubject
                                            === item.code
                                        }
                                        className={
                                            `cm-opt${
                                                selectedSubject
                                                    === item.code
                                                    ? " cm-on"
                                                    : ""
                                            }`
                                        }
                                        onClick={() =>
                                            setSelectedSubject(
                                                item.code
                                            )
                                        }
                                        style={{
                                            opacity:
                                                enabled ? 1 : 0.4,
                                            cursor:
                                                enabled
                                                    ? "pointer"
                                                    : "not-allowed"
                                        }}
                                    >
                                        {item.name}
                                    </button>
                                );
                            })}

                        </div>

                        <span className="cm-muted">

                            비교 대상 {compareData.comparisonCount}회

                            {" · 마지막 "}

                            {formatDateTime(
                                baseSession.startedAt
                            )}

                        </span>

                    </div>


                    {/* ====================================
                        13. 비교 대상 없음 안내
                    ==================================== */}

                    {!compareData.canCompare && (

                        <div
                            className="cm-card"
                            style={{ marginBottom: "16px" }}
                        >

                            <b>
                                동일 조건의 이전 응시 기록이 없어요.
                            </b>

                            <p className="cm-muted">
                                현재 시험의 결과만 확인할 수 있어요.
                                같은 조건으로 다시 응시하면
                                정답률 변화를 비교할 수 있어요.
                            </p>

                            <button
                                className="cm-btn cm-btn-primary cm-primary"
                                onClick={() =>
                                    navigate('/level-test')
                                }
                            >
                                레벨테스트 홈
                            </button>

                        </div>

                    )}


                    {/* ====================================
                        14. 정답률 비교 통계
                    ==================================== */}

                    <div
                        className="cm-grid3"
                        style={{
                            gridTemplateColumns:
                                "repeat(3, 1fr)",
                            marginBottom: "16px"
                        }}
                    >

                        {statBoxList.map(item => (

                            <div
                                key={item.desc}
                                className="cm-stat-box"
                            >

                                <div className="cm-muted">
                                    {item.desc}
                                </div>

                                <div
                                    className="cm-number"
                                    style={{ color: item.color }}
                                >
                                    {item.number}
                                </div>

                                <div className="cm-muted">
                                    {item.desc2}
                                </div>

                            </div>

                        ))}

                    </div>


                    {/* ====================================
                        15. 정답률 추이 그래프
                    ==================================== */}

                    <div
                        className="cm-card"
                        style={{ marginBottom: "16px" }}
                    >

                        <div className="cm-flex-between">

                            <b>정답률 추이</b>

                            <span className="cm-muted">

                                <SubjectBadge subject={selectedComparison?.subjectName} />

                            </span>

                        </div>

                        <ScoreTrendChart
                            scoreTrend={scoreTrend}
                        />

                    </div>


                    {/* ====================================
                        16. 학습 수준 및 소요 시간 비교
                    ==================================== */}

                    {compareData.canCompare
                        && previousSession
                        && currentSession && (

                        <div
                            className="cm-card"
                            style={{ marginBottom: "16px" }}
                        >

                            <b>응시 결과 변화</b>

                            <p className="cm-muted">
                                학습 수준과 소요 시간은
                                시험 전체 기준이에요.
                            </p>

                            <table
                                style={{
                                    width: "100%",
                                    marginTop: "10px"
                                }}
                            >

                                <thead>
                                    <tr>
                                        <th>비교 항목</th>
                                        <th>이전</th>
                                        <th>현재</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    <tr>
                                        <td>학습 수준</td>
                                        <td>
                                            {previousSession.overallLevel
                                                ?? "—"}
                                        </td>
                                        <td>
                                            {currentSession.overallLevel
                                                ?? "—"}
                                        </td>
                                    </tr>

                                    <tr>

                                        <td>걸린 시간</td>

                                        <td>
                                            {formatElapsedTime(
                                                previousSession.elapsedSeconds
                                            )}
                                        </td>

                                        <td>
                                            {formatElapsedTime(
                                                currentSession.elapsedSeconds
                                            )}
                                        </td>

                                    </tr>

                                    <tr>

                                        <td>전체 정답 문항</td>

                                        <td>
                                            {previousSession.correctCount}
                                            /{previousSession.totalQuestionCount}
                                        </td>

                                        <td>
                                            {currentSession.correctCount}
                                            /{currentSession.totalQuestionCount}
                                        </td>

                                    </tr>

                                    <tr>

                                        <td>상세 결과</td>

                                        <td>
                                            <button
                                                className="cm-btn cm-sm cm-btn-outline"
                                                onClick={() =>
                                                    handleViewResult(
                                                        previousSession.sessionId
                                                    )
                                                }
                                            >
                                                결과 보기
                                            </button>
                                        </td>

                                        <td>
                                            <button
                                                className="cm-btn cm-sm cm-btn-outline"
                                                onClick={() =>
                                                    handleViewResult(
                                                        currentSession.sessionId
                                                    )
                                                }
                                            >
                                                결과 보기
                                            </button>
                                        </td>

                                    </tr>

                                </tbody>

                            </table>

                        </div>

                    )}


                    {/* ====================================
                        17. 단원별 성취도 추이
                    ==================================== */}

                    <div
                        className="cm-card"
                        style={{ marginBottom: "16px" }}
                    >

                        <b>영역별 추이</b>

                        <p className="cm-muted">
                            출제되지 않은 단원은 — 로 표시해요.
                        </p>

                        {unitTrends.length === 0 ? (

                            <p className="cm-muted">
                                표시할 단원별 결과가 없어요.
                            </p>

                        ) : (

                            <div style={{
                                overflowX: "auto"
                            }}>

                                <table style={{
                                    width: "100%",
                                    marginTop: "8px"
                                }}>

                                    <thead>

                                        <tr>

                                            <th>영역</th>

                                            {comparisonSessions.map(item => (

                                                <th
                                                    key={item.sessionId}
                                                    style={{
                                                        whiteSpace: "nowrap"
                                                    }}
                                                >

                                                    {formatDateTime(
                                                        item.startedAt
                                                    )}

                                                    {item.sessionId
                                                        === baseSession.sessionId
                                                        && (

                                                        <span
                                                            className="cm-badge cm-badge-soft"
                                                            style={{
                                                                marginLeft: "5px"
                                                            }}
                                                        >
                                                            기준
                                                        </span>

                                                    )}

                                                </th>

                                            ))}

                                            <th>변화</th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {unitTrends.map(unit => (

                                            <tr key={unit.unitName}>

                                                <td>
                                                    {unit.unitName}
                                                </td>

                                                {comparisonSessions.map(
                                                    session => {

                                                        const score =
                                                            unit.scores?.find(
                                                                item =>
                                                                    item.sessionId
                                                                    === session.sessionId
                                                            );

                                                        const included =
                                                            score?.included
                                                            === true;

                                                        return (

                                                            <td
                                                                key={
                                                                    session.sessionId
                                                                }
                                                            >

                                                                {included ? (

                                                                    <>

                                                                        <b>
                                                                            {formatRate(
                                                                                score.correctRate
                                                                            )}
                                                                        </b>

                                                                        <div
                                                                            className="cm-muted"
                                                                            style={{
                                                                                fontSize: "12px",
                                                                                marginTop: "3px"
                                                                            }}
                                                                        >
                                                                            {score.correctCount}
                                                                            /{score.totalQuestionCount}
                                                                        </div>

                                                                    </>

                                                                ) : (

                                                                    <span
                                                                        className="cm-muted"
                                                                        title="해당 시험 미출제 단원"
                                                                    >
                                                                        —
                                                                    </span>

                                                                )}

                                                            </td>
                                                        );
                                                    }
                                                )}

                                                <td>

                                                    <b style={{
                                                        color:
                                                            getChangeColor(
                                                                unit.change
                                                            ),
                                                        whiteSpace: "nowrap"
                                                    }}>

                                                        {formatChange(
                                                            unit.change
                                                        )}

                                                    </b>

                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </div>


                    {/* ====================================
                        18. 반복 취약 단원 안내
                    ==================================== */}

                    {compareData.canCompare && (

                        <div
                            className="cm-card"
                            style={{
                                background: "var(--info-bg)",
                                border: "none",
                                marginBottom: "16px"
                            }}
                        >

                            <b>반복 취약 단원</b>

                            {weakUnits.length > 0 ? (

                                <>

                                    <p className="cm-muted">

                                        두 번 이상 출제되고
                                        출제된 시험마다 정답률이
                                        50% 미만인 단원이에요.

                                        미응답 문항 수도 함께 확인해 주세요.

                                    </p>

                                    <div style={{
                                        display: "flex",
                                        flexWrap: "wrap",
                                        gap: "7px",
                                        marginTop: "12px"
                                    }}>

                                        {weakUnits.map(unit => (

                                            <span
                                                key={unit.unitName}
                                                className="cm-badge cm-badge-soft"
                                            >

                                                {unit.unitName}

                                                {" · "}

                                                {formatRate(
                                                    unit.latestRate
                                                )}

                                            </span>

                                        ))}

                                    </div>

                                    <p
                                        className="cm-muted"
                                        style={{
                                            marginTop: "12px",
                                            lineHeight: 1.6
                                        }}
                                    >

                                        {weakUnits[0].message}

                                    </p>

                                </>

                            ) : (

                                <p className="cm-muted">

                                    현재 비교 조건에서
                                    반복 취약 단원으로
                                    분류된 영역이 없어요.

                                </p>

                            )}

                            <div style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                marginTop: "14px"
                            }}>

                                <button
                                    className="cm-btn cm-sm cm-primary"
                                    onClick={() =>
                                        navigate('/records/weakness')
                                    }
                                >
                                    약점 보완 학습 보기
                                </button>

                            </div>

                        </div>

                    )}


                    {/* ====================================
                        19. 비교 결과 해석 주의사항
                    ==================================== */}

                    {compareData.caution && (

                        <p
                            className="cm-muted"
                            style={{
                                fontSize: "12px",
                                lineHeight: 1.6,
                                marginTop: "12px"
                            }}
                        >

                            ※ {compareData.caution}

                        </p>

                    )}

                </>

            )}


            {/* 이용 방법 팝업 */}

            {modal === 'GuideModal' && (

                <GuideModal
                    onClose={() => setModal(null)}
                />

            )}

        </>
    );
}
