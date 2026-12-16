import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import Modal from '../../components/common/Modal';

import {
    getLevelTestHistory
} from '../../api/levelTestApi';

const STEPS_LIST = [
    {
        no: "1",
        title: "응시 목록",
        desc: "과목별로 응시한 날짜와 정답률을 확인해요."
    },
    {
        no: "2",
        title: "결과 보기",
        desc: "이전에 응시한 테스트의 결과를 다시 확인해요."
    },
    {
        no: "3",
        title: "결과 비교",
        desc: "같은 조건으로 응시한 이전 결과와 비교해요."
    },
];


// ========================================
// 과목 필터
// ========================================

const SUBJECT_FILTERS = [
    { value: "ALL", label: "전체" },
    { value: "KOR", label: "국어" },
    { value: "MATH", label: "수학" },
    { value: "ENG", label: "영어" }
];


// ========================================
// 응시 범위 표시
// ========================================

const SCOPE_NAMES = {
    SEMESTER_1: "1학기",
    MID_SEMESTER_2: "2학기 중간 범위",
    ALL: "전체 범위"
};


// ========================================
// 응시 날짜 표시
// ========================================

function formatDate(value) {

    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "-";
    }

    return `${date.getFullYear()}.`
        + `${String(date.getMonth() + 1).padStart(2, "0")}.`
        + `${String(date.getDate()).padStart(2, "0")}`;
}


// ========================================
// 응시 시각 표시
// ========================================

function formatTime(value) {

    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "-";
    }

    return `${String(date.getHours()).padStart(2, "0")}:`
        + `${String(date.getMinutes()).padStart(2, "0")}`;
}


// ========================================
// 정답률 표시
// ========================================

function formatRate(value) {

    if (value == null) return "-";

    return `${Number(Number(value).toFixed(2))}%`;
}


// ========================================
// 응시 소요 시간 표시
// ========================================

function formatElapsedTime(seconds) {

    if (seconds == null) return "-";

    const minutes = Math.floor(seconds / 60);

    const remain = seconds % 60;

    return minutes > 0
        ? `${minutes}분 ${remain}초`
        : `${remain}초`;
}


// ========================================
// 학습 수준 표시
// ========================================

function resolveLevel(item) {

    if (item.status === "SUBMITTED") {
        return "분석 대기";
    }

    if (item.status === "ANALYZING") {
        return "분석 중";
    }

    return item.overallLevel ?? "-";
}


// ========================================
// 과목별 응시 범위 표시
// ========================================

function formatScopes(item) {

    return (item.subjects ?? [])

        .map((code, index) => {

            const scope = item.scopes?.[code];

            if (!scope) return null;

            const scopeName =
                SCOPE_NAMES[scope] ?? scope;

            if (item.subjects.length === 1) {
                return scopeName;
            }

            const subjectName =
                item.subjectNames?.[index] ?? code;

            return `${subjectName} ${scopeName}`;
        })

        .filter(Boolean)

        .join(" · ");
}


/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 이전 내역, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">이전 내역, 이렇게 써요</h2>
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


export default function LevelTestHistory() {

    const navigate = useNavigate();


    // ========================================
    // 1. 상태 관리
    // ========================================

    const [modal, setModal] = useState(null);

    const [history, setHistory] = useState(null);

    const [isLoading, setIsLoading] = useState(true);

    const [errorMessage, setErrorMessage] = useState("");

    const [reloadKey, setReloadKey] = useState(0);

    const [selectedSubject, setSelectedSubject] =
        useState("ALL");


    // ========================================
    // 2. 실제 응시 기록 조회
    // ========================================

    useEffect(() => {

        const controller = new AbortController();

        const loadHistory = async () => {

            try {

                setIsLoading(true);
                setErrorMessage("");

                const data = await getLevelTestHistory(
                    controller.signal
                );

                if (controller.signal.aborted) {
                    return;
                }

                if (data?.success !== true) {

                    throw new Error(
                        "레벨테스트 응시 기록 조회에 실패했습니다."
                    );
                }

                setHistory(data);

            } catch (error) {

                if (controller.signal.aborted) {
                    return;
                }

                console.error(
                    "응시 기록 조회 실패:",
                    error
                );

                setErrorMessage(
                    error.response?.data?.message
                    || error.message
                    || "응시 기록을 불러오지 못했습니다."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        loadHistory();

        return () => controller.abort();

    }, [reloadKey]);


    // ========================================
    // 3. 새 테스트 시작
    // ========================================

    const handleStartTest = () => {

        // 진행 중인 시험이 있으면 홈으로 이동
        if (history?.hasInProgressTest) {

            navigate('/level-test');

            return;
        }

        navigate('/level-test/setup');
    };


    // ========================================
    // 4. 결과 보기
    // ========================================

    const handleViewResult = (sessionId) => {

        navigate(
            `/level-test/results/${sessionId}`
        );
    };


    // ========================================
    // 5. 결과 비교 페이지 이동
    // ========================================

    const handleCompare = (item) => {

        if (!item.canCompare) {
            return;
        }

        navigate(
            `/level-test/compare?sessionId=${item.sessionId}`,
            {
                state: {
                    sessionId: item.sessionId
                }
            }
        );
    };


    // ========================================
    // 6. 로딩 처리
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
                응시 기록을 불러오고 있어요.
            </div>
        );
    }


    // ========================================
    // 7. 오류 처리
    // ========================================

    if (errorMessage || !history) {

        return (
            <div className="cm-card">

                <b>응시 기록을 불러올 수 없어요.</b>

                <p className="cm-muted">
                    {errorMessage}
                </p>

                <div style={{
                    display: "flex",
                    gap: "10px"
                }}>

                    <button
                        className="cm-btn cm-btn-outline"
                        onClick={() => navigate('/level-test')}
                    >
                        레벨테스트 홈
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
    // 8. 응시 기록 및 과목 필터
    // ========================================

    const histories = history.histories ?? [];

    const filteredHistories = histories.filter(item =>

        selectedSubject === "ALL"

        || item.subjects?.includes(selectedSubject)
    );


    // 선택한 과목의 개별 정답률
    // 전체 필터에서는 시험 전체 정답률 사용

    const getDisplayScore = (item) => {

        if (selectedSubject === "ALL") {

            return item.scoreRate;
        }

        const subjectResult =
            item.subjectResults?.find(
                subject =>
                    subject.subjectCode === selectedSubject
            );

        return subjectResult?.scoreRate ?? null;
    };


    // ========================================
    // 9. 필터 기준 통계 계산
    // ========================================

    const latestScore = filteredHistories.length > 0

        ? getDisplayScore(filteredHistories[0])

        : null;


    const scoreRates = filteredHistories

        .map(getDisplayScore)

        .filter(value => value != null)

        .map(Number)

        .filter(Number.isFinite);


    const highestScore = scoreRates.length > 0

        ? Math.max(...scoreRates)

        : null;


    const statBoxList = [

        {
            desc: "전체 응시",
            number: `${filteredHistories.length}회`,
            desc2: "제출 완료 기준"
        },

        {
            desc: "최근 정답률",
            number: formatRate(latestScore),
            desc2: "최근 응시 결과"
        },

        {
            desc: "최고 정답률",
            number: formatRate(highestScore),
            desc2: "응시 기록 기준"
        }
    ];


    // ========================================
    // 10. 화면 출력
    // ========================================

    return (
        <>

            {/* 레벨테스트 홈으로 이동 */}

            <div
                className="cm-back-link"
                onClick={() => navigate('/level-test')}
            >
                ← 레벨테스트
            </div>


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

                            이전 내역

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
                        응시한 레벨테스트 결과를 다시 보거나
                        이전 결과와 비교해요.
                    </p>

                </div>

                <button
                    className="cm-btn cm-primary"
                    onClick={handleStartTest}
                >

                    {history.hasInProgressTest

                        ? "진행 중인 테스트"

                        : "새 테스트 시작"}

                </button>

            </div>


            {/* ========================================
                11. 상단 응시 통계 카드
            ======================================== */}

            <div
                className="cm-grid3"
                style={{
                    gridTemplateColumns: "repeat(3, 1fr)",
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

                        <div className="cm-number">
                            {item.number}
                        </div>

                        <div className="cm-muted">
                            {item.desc2}
                        </div>

                    </div>

                ))}

            </div>


            {/* ========================================
                12. 응시 기록 및 과목 필터
            ======================================== */}

            <div className="cm-card">

                <div style={{
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "8px",
                    marginBottom: "16px"
                }}>

                    <b style={{ marginRight: "4px" }}>
                        과목
                    </b>

                    {SUBJECT_FILTERS.map(subject => (

                        <button
                            key={subject.value}
                            className={
                                selectedSubject === subject.value

                                    ? "cm-btn cm-sm cm-primary"

                                    : "cm-btn cm-sm cm-btn-outline"
                            }
                            onClick={() =>
                                setSelectedSubject(subject.value)
                            }
                        >
                            {subject.label}
                        </button>

                    ))}

                </div>


                {/* 응시 기록이 없는 경우 */}

                {filteredHistories.length === 0 ? (

                    <div style={{
                        textAlign: "center",
                        padding: "45px 20px"
                    }}>

                        <b>
                            {selectedSubject === "ALL"

                                ? "아직 응시 기록이 없어요."

                                : "해당 과목의 응시 기록이 없어요."}
                        </b>

                        <p className="cm-muted">
                            레벨테스트에 응시하면 결과가 여기에 표시돼요.
                        </p>

                        <button
                            className="cm-btn cm-primary"
                            onClick={handleStartTest}
                        >

                            {history.hasInProgressTest

                                ? "이어서 풀기"

                                : "테스트 시작"}

                        </button>

                    </div>

                ) : (

                    <div style={{ overflowX: "auto" }}>

                        <table style={{ width: "100%" }}>

                            <thead>

                                <tr>
                                    <th>응시</th>
                                    <th>과목</th>
                                    <th>정답률</th>
                                    <th>학습 수준</th>
                                    <th>걸린 시간</th>
                                    <th></th>
                                </tr>

                            </thead>

                            <tbody>

                                {filteredHistories.map((item, index) => (

                                    <tr key={item.sessionId}>

                                        {/* 응시 날짜 */}

                                        <td style={{
                                            whiteSpace: "nowrap"
                                        }}>

                                            <div>

                                                {formatDate(item.startedAt)}

                                                {index === 0 && (

                                                    <span
                                                        className="cm-badge cm-badge-soft"
                                                        style={{
                                                            marginLeft: "6px"
                                                        }}
                                                    >
                                                        최근
                                                    </span>

                                                )}

                                            </div>

                                            <div
                                                className="cm-muted"
                                                style={{ marginTop: "4px" }}
                                            >

                                                {formatTime(item.startedAt)}

                                            </div>

                                        </td>


                                        {/* 과목 및 학년 */}

                                        <td>

                                            <b>

                                                {item.subjectNames?.join("·")}

                                            </b>

                                            <div
                                                className="cm-muted"
                                                style={{
                                                    marginTop: "4px",
                                                    fontSize: "12px"
                                                }}
                                            >

                                                {item.gradeName}

                                                {" · "}

                                                {item.goalName}

                                            </div>

                                            {formatScopes(item) && (

                                                <div
                                                    className="cm-muted"
                                                    style={{
                                                        fontSize: "12px",
                                                        marginTop: "3px"
                                                    }}
                                                >

                                                    {formatScopes(item)}

                                                </div>

                                            )}

                                        </td>


                                        {/* 정답률 */}

                                        <td>

                                            <b>

                                                {formatRate(
                                                    getDisplayScore(item)
                                                )}

                                            </b>

                                            {selectedSubject === "ALL" && (

                                                <div
                                                    className="cm-muted"
                                                    style={{
                                                        fontSize: "12px",
                                                        marginTop: "4px"
                                                    }}
                                                >

                                                    {item.correctCount}
                                                    /{item.totalQuestionCount}문항

                                                </div>

                                            )}

                                        </td>


                                        {/* AI 학습 수준 */}

                                        <td>

                                            <span
                                                className={
                                                    item.status === "COMPLETED"

                                                        ? "cm-badge cm-badge-soft"

                                                        : "cm-badge"
                                                }
                                            >

                                                {resolveLevel(item)}

                                            </span>

                                        </td>


                                        {/* 시험 소요 시간 */}

                                        <td style={{
                                            whiteSpace: "nowrap"
                                        }}>

                                            {formatElapsedTime(
                                                item.elapsedSeconds
                                            )}

                                        </td>


                                        {/* 관리 버튼 */}

                                        <td style={{
                                            textAlign: "right",
                                            whiteSpace: "nowrap"
                                        }}>

                                            <div style={{
                                                display: "flex",
                                                justifyContent: "flex-end",
                                                gap: "6px"
                                            }}>

                                                <button
                                                    className="cm-btn cm-sm cm-btn-outline"
                                                    disabled={!item.canViewResult}
                                                    onClick={() =>
                                                        handleViewResult(
                                                            item.sessionId
                                                        )
                                                    }
                                                >

                                                    결과 보기

                                                </button>

                                                <button
                                                    className="cm-btn cm-sm cm-btn-outline"
                                                    disabled={!item.canCompare}
                                                    title={
                                                        item.canCompare

                                                            ? "이전 결과와 비교"

                                                            : "동일 조건의 이전 비교 대상이 없습니다."
                                                    }
                                                    onClick={() =>
                                                        handleCompare(item)
                                                    }
                                                    style={{
                                                        opacity:
                                                            item.canCompare
                                                                ? 1
                                                                : 0.45
                                                    }}
                                                >

                                                    결과 비교

                                                </button>

                                            </div>

                                            {item.canAnalyze && (

                                                <button
                                                    className="cm-small-link"
                                                    style={{
                                                        background: "none",
                                                        border: "none",
                                                        cursor: "pointer",
                                                        marginTop: "8px"
                                                    }}
                                                    onClick={() =>
                                                        navigate('/level-test')
                                                    }
                                                >
                                                    AI 분석 진행 →
                                                </button>

                                            )}

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}


                {/* 전체 조회 건수 */}

                <div
                    className="cm-muted"
                    style={{
                        marginTop: "16px",
                        fontSize: "13px"
                    }}
                >

                    전체 {filteredHistories.length}개 응시 기록

                </div>

            </div>


            {/* 이용 방법 팝업 */}

            {modal === 'GuideModal' && (

                <GuideModal
                    onClose={() => setModal(null)}
                />

            )}

        </>
    );
}
