import { useState, useEffect } from 'react';
import SubjectBadge from '../../components/common/SubjectBadge';
import {
    useNavigate,
    useParams
} from 'react-router-dom';

import Modal from '../../components/common/Modal';

import {
    getLevelTestResult
} from '../../api/levelTestApi';


const STEPS_LIST = [
    {
        no: "1",
        title: "지금 수준",
        desc: "AI 학습 진단과 정답률, 걸린 시간을 확인해요."
    },
    {
        no: "2",
        title: "영역별 결과",
        desc: "단원마다 정답률을 보고 보완할 영역을 찾아요."
    },
    {
        no: "3",
        title: "다음 할 일",
        desc: "AI 학습 제안을 확인하고 앞으로의 학습 방향을 정해요."
    }
];


// 정답률 표시
function formatRate(value) {

    if (value == null) return "-";

    return `${Number(
        Number(value).toFixed(2)
    )}%`;
}


// 시험 소요 시간 표시
function formatElapsedTime(seconds) {

    if (seconds == null) return "-";

    const minutes = Math.floor(seconds / 60);
    const remain = seconds % 60;

    return minutes > 0
        ? `${minutes}분 ${remain}초`
        : `${remain}초`;
}


// 응시 날짜 표시
function formatExamDate(value) {

    if (!value) return "-";

    const date = new Date(value);

    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}


// 문항별 채점 결과 표시
function AnswerStatus({ status }) {

    switch (status) {

        case "CORRECT":
            return (
                <span style={{ color: "var(--good)" }}>
                    ○
                </span>
            );

        case "WRONG":
            return (
                <span style={{ color: "var(--bad)" }}>
                    ✕
                </span>
            );

        case "UNKNOWN":
            return (
                <span className="cm-muted">
                    모르겠어요
                </span>
            );

        case "UNANSWERED":
            return (
                <span className="cm-muted">
                    미응답
                </span>
            );

        default:
            return <span>-</span>;
    }
}


/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 레벨테스트 결과, 이렇게 써요 이 화 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">레벨테스트 결과, 이렇게 써요</h2>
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


export default function LevelTestResult() {

    const navigate = useNavigate();
    const { sessionId } = useParams();


    // ========================================
    // 1. 상태 관리
    // ========================================

    const [modal, setModal] = useState(null);

    const [result, setResult] = useState(null);

    const [isLoading, setIsLoading] = useState(true);

    const [errorMessage, setErrorMessage] = useState("");

    const [showAllQuestions, setShowAllQuestions] =
        useState(false);

    const [reloadKey, setReloadKey] = useState(0);

    const [selectedSubject, setSelectedSubject] =
        useState("ALL");


    // ========================================
    // 2. 결과 조회
    // ========================================

    useEffect(() => {

        const controller = new AbortController();

        const loadResult = async () => {

            try {

                setIsLoading(true);
                setErrorMessage("");
                setResult(null);
                setSelectedSubject("ALL");
                setShowAllQuestions(false);

                const data = await getLevelTestResult(
                    sessionId,
                    controller.signal
                );

                if (controller.signal.aborted) return;

                if (!data.success) {

                    throw new Error(
                        "레벨테스트 결과 조회 실패"
                    );
                }

                setResult(data);

            } catch (error) {

                if (controller.signal.aborted) return;

                console.error(
                    "레벨테스트 결과 조회 실패:",
                    error
                );

                setErrorMessage(
                    error.response?.data?.message
                    || error.message
                    || "결과를 불러오지 못했습니다."
                );

            } finally {

                if (!controller.signal.aborted) {

                    setIsLoading(false);
                }
            }
        };

        loadResult();

        return () => controller.abort();

    }, [sessionId, reloadKey]);


    // ========================================
    // 3. 로딩 처리
    // ========================================

    if (isLoading) {

        return (
            <div
                className="cm-card"
                style={{ textAlign: "center", padding: "40px" }}
            >
                레벨테스트 결과를 불러오고 있어요.
            </div>
        );
    }


    // ========================================
    // 4. 조회 실패 처리
    // ========================================

    if (errorMessage || !result) {

        return (
            <div className="cm-card">

                <b>결과를 불러올 수 없어요.</b>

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
    // 5. 실제 결과 데이터 구성
    // ========================================

    const score = result.score ?? {};

    const analysis = result.analysis;

    const subjectNames = result.subjectNames ?? [];

    const subjectScores = score.subjectScores ?? [];

    const questionResults = result.questionResults ?? [];

    const unitResults = result.unitResults ?? [];

    const isMultiSubject = subjectNames.length > 1;


    // 과목별 필터
    const filteredUnits = unitResults.filter(unit =>
        selectedSubject === "ALL"
        || unit.subjectCode === selectedSubject
    );

    const filteredQuestions = questionResults.filter(question =>
        selectedSubject === "ALL"
        || question.subjectCode === selectedSubject
    );

    const visibleQuestions = filteredQuestions;


    // 상단 통계 카드
    const statBoxList = [

        {
            desc: "지금 수준",
            fontSize: "17px",
            number: analysis?.overallLevel ?? "분석 대기",
            desc2: "AI 학습 진단"
        },

        {
            desc: "정답률",
            fontSize: null,
            number: formatRate(score.scoreRate),
            desc2:
                `${score.totalQuestionCount ?? 0}문항 중 `
                + `${score.correctCount ?? 0}개 정답`
        },

        {
            desc: "걸린 시간",
            fontSize: "17px",
            number: formatElapsedTime(
                result.elapsedSeconds
            ),
            desc2:
                `제한 ${result.timeLimitMinutes ?? "-"}분`
        },

        {
            desc: "모르겠어요",
            fontSize: null,
            number: `${score.unknownCount ?? 0}문항`,
            desc2: "약점에 반영"
        }
    ];


    // ========================================
    // 6. 실제 결과 화면
    // ========================================

    return (
        <>
            <div
                className="cm-muted"
                style={{ marginBottom: "6px" }}
            >
                레벨테스트 › 결과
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
                                    <path d="M6 21V4h11l-2.5 4L17 12H6" />
                                </svg>

                            </span>

                            레벨테스트 결과 ·{" "}
                            {subjectNames.map((name, index) => (
                                <SubjectBadge key={index} subject={name} />
                            ))}
                        </h1>

                        <button
                            className="cm-helpbtn"
                            onClick={() => setModal('GuideModal')}
                        >
                            <span className="cm-qicon">?</span>
                            이용 방법
                        </button>

                    </div>

                    <p>
                        {formatExamDate(result.startedAt)} 응시
                        {" · "}
                        {score.totalQuestionCount}문항
                        {" · "}
                        {result.gradeName} {result.goalName} 기준
                    </p>

                </div>
            </div>

            {analysis && (

              <div className="lt-credit-notice">

                <div className="lt-credit-header">

                  <b>AI 종합 학습 분석 완료</b>

                  <span className="lt-credit-badge lt-credit-free">
                    추가 차감 없음
                  </span>

                </div>

                <div className="cm-muted">
                  이미 완료된 AI 분석 결과와 학습 기록은
                  추가 크레딧 차감 없이 확인할 수 있어요.
                </div>

              </div>

            )}

            {/* 상단 통계 카드 */}

            <div
                className="cm-grid3"
                style={{
                    gridTemplateColumns: "repeat(4,1fr)",
                    marginBottom: "16px"
                }}
            >

                {statBoxList.map((it, i) => (

                    <div key={i} className="cm-stat-box">

                        <div className="cm-muted">
                            {it.desc}
                        </div>

                        <div
                            className="cm-number"
                            style={{ fontSize: it.fontSize }}
                        >
                            {it.number}
                        </div>

                        <div className="cm-muted">
                            {it.desc2}
                        </div>

                    </div>
                ))}

            </div>


            {/* AI 종합 총평 */}

            <div
                className="cm-card"
                style={{ marginBottom: "16px" }}
            >

                <b>총평</b>

                <p
                    className="cm-muted"
                    style={{
                        marginTop: "8px",
                        lineHeight: 1.6
                    }}
                >

                    {analysis?.summary
                        ?? "AI 종합 학습 분석이 아직 완료되지 않았습니다."}

                </p>

                {analysis?.caution && (

                    <p
                        className="cm-muted"
                        style={{
                            marginTop: "10px",
                            fontSize: "12px",
                            lineHeight: 1.6
                        }}
                    >
                        ※ {analysis.caution}
                    </p>
                )}

            </div>


            {/* 다과목 응시 결과 */}

            {isMultiSubject && (

                <div
                    className="cm-card"
                    style={{ marginBottom: "16px" }}
                >

                    <b>과목별 결과</b>

                    <div
                        className="cm-row"
                        style={{
                            marginTop: "12px",
                            flexWrap: "wrap"
                        }}
                    >

                        {subjectScores.map(subject => (

                            <div
                                key={subject.subjectCode}
                                className="cm-stat-box"
                                style={{
                                    flex: 1,
                                    minWidth: "120px"
                                }}
                            >

                                <div className="cm-muted">
                                    <SubjectBadge subject={subject.subjectName} />
                                </div>

                                <div className="cm-number">
                                    {formatRate(subject.scoreRate)}
                                </div>

                                <div className="cm-muted">
                                    {subject.correctCount}
                                    /{subject.totalQuestionCount}문항
                                </div>

                            </div>
                        ))}

                    </div>

                </div>
            )}


            {/* 다과목 필터 */}

            {isMultiSubject && (

                <div style={{
                    display: "flex",
                    gap: "8px",
                    marginBottom: "14px",
                    flexWrap: "wrap"
                }}>

                    <button
                        className={
                            selectedSubject === "ALL"
                                ? "cm-btn cm-primary"
                                : "cm-btn cm-btn-outline"
                        }
                        onClick={() => {
                            setSelectedSubject("ALL");
                            setShowAllQuestions(false);
                        }}
                    >
                        전체
                    </button>

                    {subjectScores.map(subject => (

                        <button
                            key={subject.subjectCode}
                            className={
                                selectedSubject === subject.subjectCode
                                    ? "cm-btn cm-primary"
                                    : "cm-btn cm-btn-outline"
                            }
                            onClick={() => {
                                setSelectedSubject(subject.subjectCode);
                                setShowAllQuestions(false);
                            }}
                        >
                            <SubjectBadge subject={subject.subjectName} />
                        </button>
                    ))}

                </div>
            )}


            {/* 영역별 결과 및 문항별 결과 */}

            <div
                className="cm-row"
                style={{ alignItems: "flex-start" }}
            >

                {/* 영역별 결과 */}

                <div className="cm-col" style={{ flex: 1.1 }}>

                    <div className="cm-card cm-lockbox">

                        <b>영역별 결과</b>

                        {filteredUnits.map(unit => (

                            <div
                                key={`${unit.subjectCode}-${unit.unitName}`}
                                style={{
                                    margin: "14px 0 6px"
                                }}
                            >

                                <b>

                                    {isMultiSubject && (
                                        <>
                                            <SubjectBadge subject={unit.subjectName} />
                                            {" · "}
                                        </>
                                    )}

                                    {unit.unitName}

                                </b>

                                <div
                                    className="cm-bar-bg"
                                    style={{ margin: "6px 0" }}
                                >

                                    <div
                                        className="cm-bar-fill"
                                        style={{
                                            width:
                                                `${unit.correctRate ?? 0}%`
                                        }}
                                    />

                                </div>

                                <div className="cm-flex-between">

                                    <span className="cm-muted">

                                        {unit.correctCount}
                                        /{unit.totalQuestionCount}

                                    </span>

                                    <b>
                                        {formatRate(unit.correctRate)}
                                    </b>

                                </div>

                            </div>
                        ))}

                    </div>

                </div>


                {/* 문항별 결과 */}

                <div className="cm-col" style={{ flex: 1.4 }}>

                    <div className="cm-card">

                        <b>문항별 결과</b>

                        <table style={{
                            marginTop: "8px",
                            width: "100%"
                        }}>

                            <thead>
                                <tr>
                                    <th>번호</th>

                                    {isMultiSubject && (
                                        <th>과목</th>
                                    )}

                                    <th>단원</th>
                                    <th>결과</th>
                                </tr>
                            </thead>

                            <tbody>

                                {visibleQuestions.map(question => (

                                    <tr key={question.sessionQuestionId}>

                                        <td>
                                            {question.questionOrder}번
                                        </td>

                                        {isMultiSubject && (

                                            <td>
                                                <SubjectBadge subject={question.subjectName} />
                                            </td>
                                        )}

                                        <td>
                                            {question.unitName}
                                        </td>

                                        <td>
                                            <AnswerStatus
                                                status={question.answerStatus}
                                            />
                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>


            {/* 하단 버튼 */}

            <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "14px",
                flexWrap: "wrap",
                gap: "10px"
            }}>

                <div style={{
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap"
                }}>

                    <button
                        className="cm-btn cm-btn-outline"
                        onClick={() =>
                            navigate('/records/wrong-notes')
                        }
                    >
                        오답노트 보기
                    </button>

                    <button
                        className="cm-btn cm-btn-outline"
                        onClick={() =>
                            setModal('RecommendationModal')
                        }
                        disabled={!analysis}
                    >
                        학습 제안 보기
                    </button>

                    {result.goal === "NAESIN" && (

                        <button
                            className="cm-btn cm-btn-outline"
                            onClick={() =>
                                navigate('/naesinPlaner/week')
                            }
                        >
                            내신 플랜 만들기
                        </button>
                    )}

                </div>

                <button
                    type="button"
                    className="cm-btn cm-btn-outline"
                    onClick={() =>
                        navigate(`/level-test/compare?sessionId=${sessionId}`)
                    }
                >
                    이전 결과와 비교
                </button>

            </div>


            {/* 기존 안내 팝업 */}

            {modal === 'GuideModal' && (

                <GuideModal
                    onClose={() => setModal(null)}
                />
            )}


            {/* AI 학습 제안 팝업 */}

            {modal === 'RecommendationModal' && analysis && (

                <Modal>

                    <div className="cm-dialog-bg cm-show">

                        <div
                            className="cm-dialog"
                            style={{
                                width: "640px",
                                maxWidth: "92vw",
                                maxHeight: "80vh",
                                overflowY: "auto"
                            }}
                        >

                            <span
                                className="cm-modal-close"
                                onClick={() => setModal(null)}
                            >
                                ✕
                            </span>

                            <h2 className="gd-title">
                                AI 학습 제안
                            </h2>

                            <p
                                className="cm-muted"
                                style={{
                                    lineHeight: 1.7,
                                    marginBottom: "16px"
                                }}
                            >
                                {analysis.studyDirection}
                            </p>

                            {(analysis.recommendations ?? []).map(item => (

                                <div
                                    key={item.priority}
                                    className="cm-card"
                                    style={{ marginBottom: "12px" }}
                                >

                                    <span className="cm-badge">
                                        우선순위 {item.priority}
                                    </span>

                                    <h3 style={{ margin: "10px 0" }}>
                                        <SubjectBadge subject={item.subjectName} /> · {item.unitName}
                                    </h3>

                                    <b>추천 이유</b>

                                    <p
                                        className="cm-muted"
                                        style={{ lineHeight: 1.6 }}
                                    >
                                        {item.reason}
                                    </p>

                                    <b>추천 학습 방법</b>

                                    <p
                                        className="cm-muted"
                                        style={{ lineHeight: 1.6 }}
                                    >
                                        {item.studyMethod}
                                    </p>

                                </div>
                            ))}

                            {!(analysis.recommendations ?? []).length && (

                                <p className="cm-muted">
                                    현재 제공할 학습 제안이 없습니다.
                                </p>
                            )}

                            <button
                                className="cm-btn cm-primary"
                                style={{ width: "100%" }}
                                onClick={() => setModal(null)}
                            >
                                확인
                            </button>

                        </div>

                    </div>

                </Modal>
            )}

        </>
    );
}
