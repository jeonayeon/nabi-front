import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

import {
    getGradeAnalysis
} from '../../api/gradeAnalysisApi';

/**
 * 내신·모의고사 성적 분석 (REC-06)
 * URL: /records/grades
 * 정의서: 용택_학습 기록 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/records/history", tab: "풀이 내역" },
  { on: false, to: "/records/wrong-notes", tab: "오답노트" },
  { on: false, to: "/records/weakness", tab: "약점 분석" },
  { on: true, to: "/records/grades", tab: "성적 분석" },
];
// ========================================
// 1. 성적 유형
// ========================================
const GRADE_TYPE_LIST = [
    { code: "SCHOOL", name: "내신" },
    { code: "MOCK", name: "모의고사" }
];


// ========================================
// 2. 평균 등급 표시
// ========================================
function formatGrade(value) {

    if (value == null) {
        return "-";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "-";
    }

    return number.toFixed(2);
}


// ========================================
// 3. 일반 숫자 및 문자열 표시
// ========================================
function formatValue(value) {

    if (value == null || value === "") {
        return "-";
    }

    return value;
}


// ========================================
// 4. 등급 변화 표시
// ========================================
function formatGradeChange(value) {

    if (value == null) {
        return "-";
    }

    const number = Number(value);

    if (number > 0) {
        return `▲ ${number.toFixed(2)}등급`;
    }

    if (number < 0) {
        return `▼ ${Math.abs(number).toFixed(2)}등급`;
    }

    return "— 0.00등급";
}


// ========================================
// 5. 등급 변화 색상
// ========================================
function getGradeChangeColor(value) {

    if (value == null) {
        return null;
    }

    if (Number(value) > 0) {
        return "#45966B";
    }

    if (Number(value) < 0) {
        return "#D64545";
    }

    return null;
}
const STEPS_LIST = [
    {
        no: "1",
        title: "내신·모의고사 전환",
        desc: "위에서 내신과 모의고사를 바꿔 봐요."
    },
    {
        no: "2",
        title: "변화 그래프",
        desc: "학기와 시험마다 평균 등급이 어떻게 바뀌었는지 확인해요."
    },
    {
        no: "3",
        title: "전체 평균 및 상세 성적",
        desc: "전체 평균과 과목별 성적을 확인해요. 성적은 마이페이지 › 성적 관리에서 등록할 수 있어요."
    }
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 성적 분석, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">성적 분석, 이렇게 써요</h2>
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

// ========================================
// 성적 추이 그래프
// ========================================
function GradeTrendChart({ trends }) {

    // 1. 유효한 성적 데이터만 사용
    const validTrends = (trends ?? []).filter(
        item =>
            item.averageGrade != null &&
            Number.isFinite(Number(item.averageGrade)) &&
            Number(item.averageGrade) >= 1 &&
            Number(item.averageGrade) <= 9
    );


    // 2. 성적 데이터가 없는 경우
    if (validTrends.length === 0) {

        return (
            <div
                className="cm-muted"
                style={{
                    padding: "50px 16px",
                    textAlign: "center"
                }}
            >
                아직 등록된 성적이 없어요.
            </div>
        );
    }


    // 3. 그래프 기본 크기
    const width = Math.max(
        900,
        validTrends.length * 150 + 120
    );

    const height = 260;

    const paddingLeft = 60;

    const paddingRight = 60;

    const paddingTop = 30;

    const paddingBottom = 50;


    const graphWidth =
        width - paddingLeft - paddingRight;

    const graphHeight =
        height - paddingTop - paddingBottom;


    // 4. 등급 범위
    const minGrade = 1;

    const maxGrade = 9;

    const gradeTicks = [
        1, 2, 3, 4, 5, 6, 7, 8, 9
    ];


    // 5. Y축 좌표 계산
    // 등급이 낮을수록 위쪽에 표시
    const getY = (grade) => {

        return paddingTop +

            (
                (Number(grade) - minGrade) /
                (maxGrade - minGrade)
            ) * graphHeight;
    };


    // 6. 성적별 좌표 생성
    const points = validTrends.map(
        (item, index) => {

            const x =
                validTrends.length === 1

                    ? width / 2

                    : paddingLeft +
                        (
                            index /
                            (validTrends.length - 1)
                        ) * graphWidth;


            const y = getY(
                item.averageGrade
            );


            return {
                ...item,
                x,
                y
            };
        }
    );


    // 7. 선 그래프 좌표
    const polylinePoints = points

        .map(point =>
            `${point.x},${point.y}`
        )

        .join(" ");


    return (

        <div>

            <div
                style={{
                    overflowX: "auto",
                    width: "100%"
                }}
            >

                <svg
                    className="cm-chart"
                    viewBox={`0 0 ${width} ${height}`}
                    role="img"
                    aria-label="시험별 평균 등급 추이"
                    style={{
                        width: "100%",
                        minWidth: `${Math.max(
                            500,
                            validTrends.length * 120
                        )}px`,
                        height: "auto"
                    }}
                >

                    {/* 등급별 가로 기준선 */}
                    {gradeTicks.map(grade => (

                        <g key={grade}>

                            <line
                                x1={paddingLeft}
                                x2={width - paddingRight}
                                y1={getY(grade)}
                                y2={getY(grade)}
                                stroke="currentColor"
                                strokeOpacity="0.12"
                            />

                            <text
                                x={paddingLeft - 14}
                                y={getY(grade) + 4}
                                fontSize="11"
                                textAnchor="end"
                                fill="currentColor"
                                opacity="0.65"
                            >
                                {grade}등급
                            </text>

                        </g>

                    ))}


                    {/* 성적 추이 연결선 */}
                    {points.length > 1 && (

                        <polyline
                            fill="none"
                            points={polylinePoints}
                            stroke="#CF705C"
                            strokeWidth="2.5"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                        />

                    )}


                    {/* 시험별 성적 표시 */}
                    {points.map(point => (

                        <g key={point.examId}>

                            {/* 성적 위치 */}
                            <circle
                                cx={point.x}
                                cy={point.y}
                                r="5"
                                fill="#CF705C"
                            >
                                <title>
                                    {point.examName}
                                    {" "}
                                    {formatGrade(
                                        point.averageGrade
                                    )}등급
                                </title>
                            </circle>


                            {/* 평균 등급 */}
                            <text
                                x={point.x}
                                y={point.y - 12}
                                fontSize="13"
                                fontWeight="700"
                                textAnchor="middle"
                                fill="currentColor"
                            >
                                {formatGrade(
                                    point.averageGrade
                                )}
                            </text>


                            {/* 시험명 */}
                            <text
                                x={point.x}
                                y={height - 20}
                                fontSize="11"
                                textAnchor="middle"
                                fill="currentColor"
                            >
                                {point.examName.length > 16
                                    ? `${point.examName.slice(0, 15)}…`
                                    : point.examName}
                            </text>

                        </g>

                    ))}

                </svg>

            </div>


            {/* 그래프 안내 문구 */}
            <div
                className="cm-muted"
                style={{
                    fontSize: "12px",
                    textAlign: "center",
                    marginTop: "8px"
                }}
            >

                {points.length === 1

                    ? "성적이 추가되면 변화 추이를 확인할 수 있어요."

                    : "등급이 향상될수록 그래프가 위로 올라가요."
                }

            </div>

        </div>
    );
}

// ========================================
// 학기·시험별 상세 성적표
// ========================================
function GradeDetailCard({
    exam,
    gradeType,
    expanded,
    onToggle
}) {

    const isSchool =
        gradeType === "SCHOOL";


    const subjects =
        exam.subjectGrades ?? [];


    const totalCredit = subjects.reduce(

        (sum, subject) =>
            sum + Number(subject.credit ?? 0),

        0
    );


    return (

        <div
            className="cm-card"
            style={{
                margin: "0 0 12px",
                padding: "16px"
            }}
        >

            {/* 시험명 및 평균 등급 */}
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={expanded}
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    width: "100%",
                    gap: "12px",
                    padding: "0",
                    background: "transparent",
                    border: "none",
                    color: "inherit",
                    fontFamily: "inherit",
                    cursor: "pointer",
                    textAlign: "left"
                }}
            >

                <div>

                    <b style={{ fontSize: "16px" }}>
                        {exam.examName}
                    </b>

                    <div
                        className="cm-muted"
                        style={{
                            marginTop: "6px",
                            fontSize: "12px"
                        }}
                    >

                        {isSchool

                            ? `${subjects.length}개 과목 · 총 ${totalCredit}학점`

                            : [
                                exam.examDate,
                                exam.examOrg,
                                exam.schoolGrade != null
                                    ? `${exam.schoolGrade}학년`
                                    : null
                            ].filter(Boolean).join(" · ")
                        }

                    </div>

                </div>


                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "16px"
                    }}
                >

                    <b style={{ fontSize: "18px" }}>

                        {exam.averageGrade == null

                            ? "-"

                            : `${formatGrade(
                                exam.averageGrade
                            )}등급`
                        }

                    </b>


                    <span>
                        {expanded ? "▲" : "▼"}
                    </span>

                </div>

            </button>


            {/* 상세 과목 성적 */}
            {expanded && (

                <div
                    style={{
                        marginTop: "16px",
                        overflowX: "auto"
                    }}
                >

                    {subjects.length === 0 ? (

                        <div
                            className="cm-muted"
                            style={{
                                padding: "20px",
                                textAlign: "center"
                            }}
                        >
                            등록된 상세 성적이 없어요.
                        </div>

                    ) : (

                        <table
                            style={{
                                width: "100%"
                            }}
                        >

                            <thead>

                                {isSchool ? (

                                    <tr>
                                        <th>과목명</th>
                                        <th>학점</th>
                                        <th>원점수</th>
                                        <th>과목 평균</th>
                                        <th>성취도</th>
                                        <th>등급</th>
                                    </tr>

                                ) : (

                                    <tr>
                                        <th>영역</th>
                                        <th>원점수</th>
                                        <th>표준점수</th>
                                        <th>백분위</th>
                                        <th>등급</th>
                                    </tr>

                                )}

                            </thead>


                            <tbody>

                                {subjects.map(subject => (

                                    <tr key={subject.subjectScoreId}>

                                        {/* 과목명 */}
                                        <td>

                                            {subject.subjectName
                                                || subject.area
                                                || "-"}

                                            {!isSchool &&
                                                subject.elective && (

                                                <div
                                                    className="cm-muted"
                                                    style={{
                                                        fontSize: "12px"
                                                    }}
                                                >
                                                    {subject.elective}
                                                </div>

                                            )}

                                        </td>


                                        {/* 내신 상세 컬럼 */}
                                        {isSchool ? (

                                            <>
                                                <td>
                                                    {formatValue(
                                                        subject.credit
                                                    )}
                                                </td>

                                                <td>
                                                    {formatValue(
                                                        subject.rawScore
                                                    )}
                                                </td>

                                                <td>
                                                    {formatValue(
                                                        subject.subjectAverage
                                                    )}
                                                </td>

                                                <td>
                                                    {formatValue(
                                                        subject.achievement
                                                    )}
                                                </td>
                                            </>

                                        ) : (

                                            <>
                                                <td>
                                                    {formatValue(
                                                        subject.rawScore
                                                    )}
                                                </td>

                                                <td>
                                                    {formatValue(
                                                        subject.standardScore
                                                    )}
                                                </td>

                                                <td>
                                                    {formatValue(
                                                        subject.percentile
                                                    )}
                                                </td>
                                            </>

                                        )}


                                        {/* 공통 등급 */}
                                        <td>
                                            <b>
                                                {formatValue(
                                                    subject.grade
                                                )}
                                            </b>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    )}

                </div>

            )}

        </div>
    );
}

export default function GradeAnalysis() {

    const navigate = useNavigate();


    // ========================================
    // 1. 팝업 상태
    // ========================================
    const [modal, setModal] =
        useState(null);


    // ========================================
    // 2. 성적 유형
    // ========================================
    const [gradeType, setGradeType] =
        useState("SCHOOL");


    // ========================================
    // 3. 성적 분석 데이터
    // ========================================
    const [analysis, setAnalysis] =
        useState(null);


    // ========================================
    // 4. 로딩 및 오류 상태
    // ========================================
    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    // ========================================
    // 5. 재조회 상태
    // ========================================
    const [reloadKey, setReloadKey] =
        useState(0);


    // ========================================
    // 6. 펼쳐진 상세 성적표
    // ========================================
    const [expandedExamIds, setExpandedExamIds] =
        useState([]);


    // ========================================
    // 7. 성적 분석 API 호출
    // ========================================
    useEffect(() => {

        const controller =
            new AbortController();


        const loadAnalysis = async () => {

            setLoading(true);

            setError("");

            setAnalysis(null);

            setExpandedExamIds([]);


            try {

                const data =
                    await getGradeAnalysis(

                        gradeType,

                        controller.signal
                    );


                if (controller.signal.aborted) {
                    return;
                }


                if (
                    data?.success !== true
                    || data.gradeType !== gradeType
                ) {

                    throw new Error(
                        data?.message ||
                        "성적 분석 조회에 실패했습니다."
                    );
                }


                setAnalysis(data);


                // 최근 학기 또는 시험 자동 펼치기
                if (data.examRows?.length > 0) {

                    setExpandedExamIds([
                        data.examRows[0].examId
                    ]);
                }

            } catch (err) {

                if (controller.signal.aborted) {
                    return;
                }


                console.error(
                    "성적 분석 조회 실패:",
                    err
                );


                setAnalysis(null);

                setError(
                    "성적 분석 데이터를 불러오지 못했습니다."
                );

            } finally {

                if (!controller.signal.aborted) {

                    setLoading(false);
                }
            }
        };


        loadAnalysis();


        return () => controller.abort();

    }, [gradeType, reloadKey]);


    // ========================================
    // 8. 성적 유형 변경
    // ========================================
    const handleGradeTypeChange = (type) => {

        if (gradeType === type) {
            return;
        }


        setLoading(true);

        setError("");

        setAnalysis(null);

        setExpandedExamIds([]);

        setGradeType(type);
    };


    // ========================================
    // 9. API 재조회
    // ========================================
    const handleReload = () => {

        setError("");

        setLoading(true);

        setReloadKey(prev => prev + 1);
    };


    // ========================================
    // 10. 상세 성적표 펼치기 및 접기
    // ========================================
    const handleToggleExam = (examId) => {

        setExpandedExamIds(prev =>

            prev.includes(examId)

                ? prev.filter(
                    id => id !== examId
                )

                : [...prev, examId]
        );
    };


    // ========================================
    // 11. 화면 표시용 데이터
    // ========================================
    const isSchool =
        gradeType === "SCHOOL";


    const summary =
        analysis?.summary;


    const trends =
        analysis?.trends ?? [];


    const examRows =
        analysis?.examRows ?? [];


    // ========================================
    // 12. 상단 요약 카드
    // ========================================
    const statBoxList = [

        // 최근 성적
        {
            desc:
                isSchool
                    ? "최근 학기"
                    : "최근 시험",

            color: null,

            number:
                summary?.latestExamName || "-",

            desc2:
                summary?.latestAverage == null

                    ? "등록된 성적 없음"

                    : `${formatGrade(
                        summary.latestAverage
                    )}등급`
        },


        // 지난 성적 대비
        {
            desc:
                isSchool
                    ? "지난 학기 대비"
                    : "지난 시험 대비",

            color:
                getGradeChangeColor(
                    summary?.gradeChange
                ),

            number:
                formatGradeChange(
                    summary?.gradeChange
                ),

            desc2:
                summary?.previousAverage == null

                    ? "비교할 성적 없음"

                    : `${summary.previousExamName} ${formatGrade(
                        summary.previousAverage
                    )}`
        },


        // 전체 평균
        {
            desc:
                isSchool

                    ? "전체 내신 평균"

                    : "전체 모의고사 평균",

            color: null,

            number:
                summary?.totalAverage == null

                    ? "-"

                    : `${formatGrade(
                        summary.totalAverage
                    )}등급`,

            desc2:
                isSchool

                    ? `전체 ${summary?.examCount ?? 0}개 학기 등록`

                    : `전체 ${summary?.examCount ?? 0}개 시험 등록`
        }
    ];

  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-top">
            <span className="cm-badge ph-chip">학습 기록</span>
          </div>
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <rect className="cm-i-fill" height="5" rx="1" width="14" x="5" y="4" />
                  <rect height="17" rx="2" width="14" x="5" y="4" />
                  <path d="M9 2.5h6v3H9zM8.5 12.5h7M8.5 16h4.5" />
                </svg>
              </span>
              성적 분석
            </h1>
            <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
              <span className="cm-qicon">?</span>
              이용 방법
            </button>
          </div>
          <p>내신 · 모의고사 성적과 변화 추이를 함께 봐요</p>
        </div>
      </div>
      <div className="cm-card rec-wrap">
        <div className="cm-tabbar">
          {TAB_LIST.map((it, i) => (
            <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
          ))}
        </div>
        {/* ========================================
    1. 내신 · 모의고사 전환
======================================== */}
<div
    className="cm-pill-toggle"
    style={{ marginBottom: "16px" }}
>

    {GRADE_TYPE_LIST.map(type => (

        <button
            type="button"
            key={type.code}
            className={`cm-opt${
                gradeType === type.code
                    ? " cm-on"
                    : ""
            }`}
            aria-pressed={
                gradeType === type.code
            }
            onClick={() =>
                handleGradeTypeChange(
                    type.code
                )
            }
            style={{
                border: "none",
                backgroundColor:
                    gradeType === type.code
                        ? undefined
                        : "transparent",
                fontFamily: "inherit",
                fontSize: "inherit",
                cursor: "pointer"
            }}
        >
            {type.name}
        </button>

    ))}

</div>


{/* ========================================
    2. 로딩 및 오류 처리
======================================== */}
{loading ? (

    <div
        className="cm-muted"
        style={{
            padding: "60px 20px",
            textAlign: "center"
        }}
    >
        성적 분석 데이터를 불러오는 중입니다.
    </div>

) : error ? (

    <div
        style={{
            padding: "60px 20px",
            textAlign: "center"
        }}
    >

        <p>{error}</p>

        <button
            type="button"
            className="cm-btn cm-btn-outline"
            onClick={handleReload}
        >
            다시 조회
        </button>

    </div>

) : (

    <>

        {/* ========================================
            3. 상단 성적 요약
        ======================================== */}
        <div
            className="cm-grid3"
            style={{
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
                        style={{
                            color: item.color
                        }}
                    >
                        {item.number}
                    </div>


                    <div className="cm-muted">
                        {item.desc2}
                    </div>

                </div>

            ))}

        </div>


        {/* ========================================
            4. 성적 추이 그래프
        ======================================== */}
        <div className="cm-card">

            <b>성적 추이</b>

            <GradeTrendChart
                trends={trends}
            />

        </div>


        {/* ========================================
            5. 학기별 · 시험별 상세 성적
        ======================================== */}
        <div
            className="cm-card"
            style={{
                marginBottom: "0"
            }}
        >

            <div
                className="cm-flex-between"
                style={{
                    marginBottom: "16px"
                }}
            >

                <b>

                    {isSchool

                        ? "학기별 내신 성적"

                        : "시험별 모의고사 성적"
                    }

                </b>

                <span className="cm-muted">

                    {examRows.length}개

                </span>

            </div>


            {examRows.length === 0 ? (

                <div
                    className="cm-muted"
                    style={{
                        padding: "40px 16px",
                        textAlign: "center"
                    }}
                >

                    <p>
                        아직 등록된 성적이 없어요.
                    </p>

                    <p
                        style={{
                            fontSize: "13px"
                        }}
                    >
                        마이페이지 › 성적 관리에서
                        성적을 등록해 주세요.
                    </p>

                </div>

            ) : (

                examRows.map(exam => (

                    <GradeDetailCard

                        key={`${gradeType}-${exam.examId}`}

                        exam={exam}

                        gradeType={gradeType}

                        expanded={
                            expandedExamIds.includes(
                                exam.examId
                            )
                        }

                        onToggle={() =>
                            handleToggleExam(
                                exam.examId
                            )
                        }

                    />

                ))

            )}

        </div>

    </>

)}
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
