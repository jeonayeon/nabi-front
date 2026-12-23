import './SolutionHistory.css';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import MathText from '../../components/common/MathText';
import SubjectBadge from '../../components/common/SubjectBadge';

import {
    getSolutionHistorySummary,
    getSolutionHistory,
    getSolutionHistoryDetail
} from '../../api/solutionHistoryApi';

/**
 * 풀이 내역 (REC-01)
 * URL: /records/history
 * 정의서: 용택_학습 기록 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: true, to: "/records/history", tab: "풀이 내역" },
  { on: false, to: "/records/wrong-notes", tab: "오답노트" },
  { on: false, to: "/records/weakness", tab: "약점 분석" },
  { on: false, to: "/level-test", tab: "레벨테스트" },
];
const CHIP_LIST = [
    { value: "ALL", chip: "전체" },
    { value: "NAESIN", chip: "내신" },
    { value: "JEONGSI", chip: "수능" },
    { value: "GENERAL", chip: "일반" },
    { value: "LEVEL_TEST", chip: "레벨테스트" },
];
const STEPS_LIST = [
  { no: "1", title: "날짜·검색으로 찾기", desc: "날짜를 넘기거나 문제 제목·단원으로 검색해요." },
  { no: "2", title: "출처·과목으로 거르기", desc: "내신·수능·일반·레벨테스트 출처와 과목으로 목록을 좁혀요." },
  { no: "3", title: "문제 다시 보기", desc: "문제를 누르면 풀이와 해설을 다시 볼 수 있어요." },
];

// ========================================
// 날짜 및 페이지 기본 설정
// ========================================
const PAGE_SIZE = 20;


// ========================================
// 1. 한국 시간 기준 오늘 날짜 조회
// ========================================
function getTodayDate() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Seoul",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const year = parts.find(p => p.type === "year").value;
    const month = parts.find(p => p.type === "month").value;
    const day = parts.find(p => p.type === "day").value;

    return `${year}-${month}-${day}`;
}


// ========================================
// 2. 날짜 이동
// ========================================
function addDays(dateString, days) {
    const [year, month, day] =
        dateString.split("-").map(Number);

    const date = new Date(
        Date.UTC(year, month - 1, day)
    );

    date.setUTCDate(date.getUTCDate() + days);

    return date.toISOString().slice(0, 10);
}


// ========================================
// 3. 화면 표시용 날짜 변환
// ========================================
function formatDisplayDate(dateString) {
    const [year, month, day] =
        dateString.split("-").map(Number);

    const date = new Date(
        Date.UTC(year, month - 1, day)
    );

    return date.toLocaleDateString("ko-KR", {
        timeZone: "UTC",
        month: "long",
        day: "numeric",
        weekday: "short"
    });
}


// ========================================
// 4. 화면 표시용 풀이 시각 변환
// ========================================
function formatDisplayTime(dateTime) {
    if (!dateTime) {
        return "-";
    }

    return dateTime.slice(11, 16);
}
// ========================================
// 5. 학습 유형 한글 변환
// ========================================
function getLearningTypeLabel(learningType) {
    switch (learningType) {
        case "NAESIN":
            return "내신";

        case "JEONGSI":
            return "수능";

        case "LEVEL_TEST": return "레벨테스트";
        case "GENERAL":
            return "일반";

        default:
            return learningType || "-";
    }
}
// ========================================
// 6. 출처 뱃지 스타일
// ========================================
function getLearningTypeBadgeClass(learningType) {
    return `cm-badge history-source history-source-${learningType}`;
}

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 풀이 내역, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">풀이 내역, 이렇게 써요</h2>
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
// 풀이내역 문항 상세 팝업
// ========================================
function SolutionDetailModal({
    record,
    onClose,
    onWrongNote
}) {

    // ========================================
    // 1. 상세 조회 상태
    // ========================================
    const [detail, setDetail] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [reloadKey, setReloadKey] = useState(0);


    // ========================================
    // 2. 문항 상세 조회
    // ========================================
    useEffect(() => {

        const controller = new AbortController();

        const loadDetail = async () => {

            setLoading(true);
            setError("");
            setDetail(null);

            try {

                const data =
                    await getSolutionHistoryDetail(
                        record.resultId,
                        controller.signal
                    );

                if (controller.signal.aborted) {
                    return;
                }

                if (
                    !data ||
                    data.resultId !== record.resultId
                ) {
                    throw new Error(
                        "문항 상세 데이터가 올바르지 않습니다."
                    );
                }

                setDetail(data);

            } catch (error) {

                if (controller.signal.aborted) {
                    return;
                }

                console.error(
                    "문항 상세 조회 실패:",
                    error
                );

                setError(
                    "문항 상세 정보를 불러오지 못했습니다."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadDetail();

        return () => controller.abort();

    }, [record.resultId, reloadKey]);


    // ========================================
    // 3. 객관식 문항 여부
    // ========================================
    const isMultipleChoice =
        detail?.questionType === "MULTIPLE_CHOICE";


    // ========================================
    // 4. 학생 답안 및 정답 표시
    // ========================================
    const formatAnswer = (answer) => {

        if (answer == null || answer === "") {
            return "미입력";
        }

        return isMultipleChoice
            ? `${answer}번`
            : String(answer);
    };


    // ========================================
    // 5. 팝업 화면
    // ========================================
    return (

        <Modal>

            <div className="cm-dialog-bg cm-show cm-modal-view">

                <div
                    className="cm-dialog cm-modal-view-body"
                    style={{
                        width: "720px",
                        maxWidth: "95vw",
                        maxHeight: "85vh",
                        overflowY: "auto"
                    }}
                >

                    {/* 팝업 닫기 */}
                    <span
                        className="cm-modal-close"
                        onClick={onClose}
                    >
                        ✕
                    </span>


                    {/* 출처 및 학습 정보 */}
                    <span
                        className={getLearningTypeBadgeClass(
                            record.learningType
                        )}
                    >
                        {getLearningTypeLabel(
                            record.learningType
                        )}
                    </span>

                    {" "}

                    <span className="cm-muted">

                        <SubjectBadge subject={record.subjectName} />
                        {record.unitName && ` › ${record.unitName}`}

                        {" · "}

                        {record.finishedAt
                            ? formatDisplayDate(
                                record.finishedAt.slice(0, 10)
                            )
                            : "-"}

                        {" "}

                        {formatDisplayTime(
                            record.finishedAt
                        )}

                        {" 채점 완료"}

                    </span>

                    <h3 style={{ marginTop: "12px" }}>
                        문항 상세
                    </h3>


                    {/* 로딩 상태 */}
                    {loading && (

                        <div
                            className="cm-muted"
                            style={{
                                textAlign: "center",
                                padding: "40px 16px"
                            }}
                        >
                            문항 상세 정보를 불러오는 중입니다.
                        </div>

                    )}


                    {/* 조회 오류 */}
                    {!loading && error && (

                        <div
                            style={{
                                textAlign: "center",
                                padding: "30px 16px"
                            }}
                        >

                            <p>{error}</p>

                            <button
                                className="cm-btn cm-btn-outline"
                                onClick={() =>
                                    setReloadKey(prev => prev + 1)
                                }
                            >
                                다시 조회
                            </button>

                        </div>

                    )}


                    {/* 실제 문항 상세 */}
                    {!loading && !error && detail && (

                        <>

                            {/* 공통 지문 */}
                            {detail.commonPassage && (

                                <div
                                    className="cm-card"
                                    style={{
                                        margin: "12px 0",
                                        whiteSpace: "pre-wrap",
                                        overflowWrap: "anywhere"
                                    }}
                                >

                                    <b>공통 지문</b>

                                    <div style={{ marginTop: "8px" }}>
                                        <MathText text={detail.commonPassage} />
                                    </div>

                                </div>

                            )}


                            {/* 개별 지문 */}
                            {detail.passage &&
                                detail.passage !==
                                detail.commonPassage && (

                                <div
                                    className="cm-card"
                                    style={{
                                        margin: "12px 0",
                                        whiteSpace: "pre-wrap",
                                        overflowWrap: "anywhere"
                                    }}
                                >

                                    <b>지문</b>

                                    <div style={{ marginTop: "8px" }}>
                                        <MathText text={detail.passage} />
                                    </div>

                                </div>

                            )}


                            {/* 문제 내용 */}
                            <div
                                className="cm-card"
                                style={{
                                    background: "var(--info-bg)",
                                    border: "none",
                                    margin: "12px 0",
                                    whiteSpace: "pre-wrap",
                                    overflowWrap: "anywhere"
                                }}
                            >

                                <b>
                                    {detail.questionNo || "-"}번 문제
                                </b>

                                <div style={{ marginTop: "8px" }}>
                                    <MathText text={detail.questionText || "-"} />
                                </div>

                            </div>


                            {/* 객관식 보기 */}
                            {Array.isArray(detail.choices) &&
                                detail.choices.length > 0 && (

                                <div style={{ marginBottom: "16px" }}>

                                    {detail.choices.map((choice) => {

                                        const isSelected =
                                            String(choice.no) ===
                                            String(detail.studentAnswer);

                                        const isAnswer =
                                            detail.answerVisible &&
                                            String(choice.no) ===
                                            String(detail.correctAnswer);

                                        return (

                                            <div
                                                key={choice.no}
                                                className="cm-card"
                                                style={{
                                                    margin: "6px 0",
                                                    padding: "12px",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "10px",
                                                    borderColor:
                                                        isAnswer
                                                            ? "var(--good)"
                                                            : isSelected
                                                                ? "var(--bad)"
                                                                : undefined
                                                }}
                                            >

                                                <b>{choice.no}.</b>

                                                <div
                                                    style={{
                                                        flex: 1,
                                                        whiteSpace: "pre-wrap",
                                                        overflowWrap: "anywhere"
                                                    }}
                                                >
                                                    <MathText text={choice.text || "-"} />
                                                </div>

                                                {isSelected && (
                                                    <span className="cm-badge cm-badge-soft">
                                                        선택한 답
                                                    </span>
                                                )}

                                                {isAnswer && (
                                                    <span
                                                        style={{
                                                            color: "var(--good)",
                                                            fontWeight: 700
                                                        }}
                                                    >
                                                        정답
                                                    </span>
                                                )}

                                            </div>

                                        );
                                    })}

                                </div>

                            )}


                            {/* 채점 결과 및 답안 */}
                            <div className="cm-row">

                                <div className="cm-col cm-card">

                                    <div className="cm-muted">
                                        최초 채점 결과
                                    </div>

                                    <b
                                        style={{
                                            fontSize: "17px",
                                            color: detail.isCorrect
                                                ? "var(--good)"
                                                : "var(--bad)"
                                        }}
                                    >
                                        {detail.isCorrect
                                            ? "○ 정답"
                                            : "✕ 오답"}
                                    </b>

                                </div>


                                <div className="cm-col cm-card">

                                    <div className="cm-muted">
                                        내가 제출한 답
                                    </div>

                                    <b>
                                      <MathText
                                          text={formatAnswer(
                                              detail.studentAnswer
                                          )}
                                      />
                                    </b>

                                </div>


                                <div className="cm-col cm-card">

                                    <div className="cm-muted">
                                        정답
                                    </div>

                                    <b>
                                      {detail.answerVisible ? (
                                          <MathText
                                              text={formatAnswer(
                                                  detail.correctAnswer
                                              )}
                                          />
                                      ) : (
                                          "비공개"
                                      )}
                                    </b>

                                </div>

                            </div>


                            {/* 학생 풀이 과정 */}
                            <div
                                className="cm-card"
                                style={{ marginTop: "12px" }}
                            >

                                <b>내 풀이 과정</b>

                                <div
                                    style={{
                                        marginTop: "8px",
                                        whiteSpace: "pre-wrap",
                                        overflowWrap: "anywhere"
                                    }}
                                >
                                    <MathText
                                        text={
                                            detail.studentSolution ||
                                            "작성된 풀이 과정이 없습니다."
                                        }
                                    />
                                </div>

                            </div>


                            {/* 정답 및 해설 */}
                            <div
                                className="cm-card"
                                style={{ marginTop: "12px" }}
                            >

                                <b>문제 해설</b>

                                <div
                                    style={{
                                        marginTop: "8px",
                                        whiteSpace: "pre-wrap",
                                        overflowWrap: "anywhere"
                                    }}
                                >

                                    {detail.answerVisible ? (
                                        <MathText
                                            text={
                                                detail.explanation ||
                                                "등록된 해설이 없습니다."
                                            }
                                        />
                                    ) : (
                                        "아직 해설을 확인할 수 없습니다."
                                    )}

                                </div>

                            </div>


                            {/* 오답 상세 분석 */}
                            {!detail.isCorrect &&
                                detail.answerVisible &&
                                detail.errorAnalysis && (

                                <div
                                    className="cm-card"
                                    style={{ marginTop: "12px" }}
                                >

                                    <b>AI 오답 분석</b>

                                    <div
                                        style={{
                                            marginTop: "8px",
                                            whiteSpace: "pre-wrap",
                                            overflowWrap: "anywhere"
                                        }}
                                    >
                                        <MathText text={detail.errorAnalysis} />
                                    </div>

                                </div>

                            )}


                            {/* 오답노트 및 재풀이 정보 */}
                            {!detail.isCorrect &&
                                detail.wrongNoteId != null && (

                                <div
                                    className="cm-card"
                                    style={{ marginTop: "12px" }}
                                >

                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            gap: "8px"
                                        }}
                                    >

                                        <b>오답 학습 상태</b>

                                        <span
                                            style={{
                                                fontWeight: 700,
                                                color: detail.resolved
                                                    ? "var(--good)"
                                                    : "var(--bad)"
                                            }}
                                        >
                                            {detail.resolved
                                                ? "해결 완료"
                                                : "미해결"}
                                        </span>

                                    </div>

                                    <div
                                        className="cm-muted"
                                        style={{ marginTop: "8px" }}
                                    >
                                        재풀이 횟수:
                                        {" "}
                                        {detail.retryCount ?? 0}
                                        {" / "}
                                        {detail.maxRetryCount ?? 3}회
                                    </div>

                                </div>

                            )}

                        </>

                    )}


                    {/* 하단 버튼 */}
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: "10px",
                            marginTop: "20px"
                        }}
                    >

                        <button
                            className="cm-btn cm-btn-outline"
                            onClick={onClose}
                        >
                            닫기
                        </button>


                        {!loading &&
                            !error &&
                            detail &&
                            !detail.isCorrect &&
                            detail.wrongNoteId != null && (

                            <button
                                className="cm-btn cm-primary"
                                onClick={() =>
                                    onWrongNote(detail.wrongNoteId)
                                }
                            >
                                오답노트 보기
                            </button>

                        )}

                    </div>

                </div>

            </div>

        </Modal>

    );
}

export default function SolutionHistory() {
  const navigate = useNavigate();

  // ========================================
  // 1. 팝업 상태
  // ========================================
  const [modal, setModal] = useState(null);

  // 선택한 풀이내역 문항
  const [selectedRecord, setSelectedRecord] =
      useState(null);

  // ========================================
  // 2. 날짜 및 필터 상태
  // ========================================
  const [selectedDate, setSelectedDate] =
      useState(getTodayDate);

  const [learningType, setLearningType] =
      useState("ALL");

  const [subjectCode, setSubjectCode] =
      useState("ALL");


  // ========================================
  // 3. 검색 상태
  // ========================================
  const [keyword, setKeyword] = useState("");

  const [debouncedKeyword, setDebouncedKeyword] =
      useState("");


  // ========================================
  // 4. 월간 통계 상태
  // ========================================
  const [summary, setSummary] = useState(null);

  const [summaryLoading, setSummaryLoading] =
      useState(true);

  const [summaryError, setSummaryError] =
      useState("");


  // ========================================
  // 5. 풀이내역 상태
  // ========================================
  const [records, setRecords] = useState([]);

  const [historyLoading, setHistoryLoading] =
      useState(true);

  const [historyError, setHistoryError] =
      useState("");


  // ========================================
  // 6. 페이지네이션 상태
  // ========================================
  const [page, setPage] = useState(0);

  const [totalCount, setTotalCount] = useState(0);

  const [totalPages, setTotalPages] = useState(0);

  const [hasNext, setHasNext] = useState(false);


  // ========================================
  // 7. 재조회 상태
  // ========================================
  const [reloadKey, setReloadKey] = useState(0);

  // ========================================
  // 8. 검색어 입력 지연 처리
  // ========================================
  useEffect(() => {
      const timer = setTimeout(() => {
          setDebouncedKeyword(keyword.trim());
          setPage(0);
      }, 300);

      return () => clearTimeout(timer);
  }, [keyword]);

  // ========================================
  // 9. 월간 풀이 통계 조회
  // ========================================
  useEffect(() => {
      const controller = new AbortController();

      const loadSummary = async () => {
          setSummaryLoading(true);
          setSummaryError("");

          try {
              const today = getTodayDate();

              const [year, month] =
                  today.split("-").map(Number);

              const data =
                  await getSolutionHistorySummary(
                      year,
                      month,
                      controller.signal
                  );

              if (controller.signal.aborted) {
                  return;
              }

              setSummary(data);

          } catch (error) {

              if (controller.signal.aborted) {
                  return;
              }

              console.error(
                  "월간 풀이 통계 조회 실패:",
                  error
              );

              setSummary(null);

              setSummaryError(
                  "월간 풀이 통계를 불러오지 못했습니다."
              );

          } finally {

              if (!controller.signal.aborted) {
                  setSummaryLoading(false);
              }
          }
      };

      loadSummary();

      return () => controller.abort();

  }, [reloadKey]);

  // ========================================
  // 10. 날짜별 풀이내역 조회
  // ========================================
  useEffect(() => {
      const controller = new AbortController();

      const loadHistory = async () => {

          setHistoryLoading(true);
          setHistoryError("");

          try {
              const data = await getSolutionHistory(
                  {
                      date: selectedDate,

                      learningType:
                          learningType === "ALL"
                              ? undefined
                              : learningType,

                      subjectCode:
                          subjectCode === "ALL"
                              ? undefined
                              : subjectCode,

                      keyword:
                          debouncedKeyword || undefined,

                      page,

                      size: PAGE_SIZE
                  },
                  controller.signal
              );

              if (controller.signal.aborted) {
                  return;
              }

              if (data?.success !== true) {
                  throw new Error(
                      data?.message ||
                      "풀이내역 조회 실패"
                  );
              }

              setRecords(
                  Array.isArray(data.records)
                      ? data.records
                      : []
              );

              setTotalCount(data.totalCount ?? 0);

              setTotalPages(data.totalPages ?? 0);

              setHasNext(data.hasNext ?? false);

          } catch (error) {

              if (controller.signal.aborted) {
                  return;
              }

              console.error(
                  "풀이내역 조회 실패:",
                  error
              );

              setRecords([]);
              setTotalCount(0);
              setTotalPages(0);
              setHasNext(false);

              setHistoryError(
                  "풀이내역을 불러오지 못했습니다."
              );

          } finally {

              if (!controller.signal.aborted) {
                  setHistoryLoading(false);
              }
          }
      };

      loadHistory();

      return () => controller.abort();

    }, [
        selectedDate,
        learningType,
        subjectCode,
        debouncedKeyword,
        page,
        reloadKey
    ]);

  // ========================================
  // 11. 날짜 변경
  // ========================================
  const handleDateChange = (days) => {

      const nextDate = addDays(
          selectedDate,
          days
      );

      // 미래 날짜 선택 방지
      if (nextDate > getTodayDate()) {
          return;
      }

      setSelectedDate(nextDate);
      setPage(0);
  };


  // ========================================
  // 12. 출처 변경
  // ========================================
  const handleLearningTypeChange = (value) => {
      setLearningType(value);
      setPage(0);
  };


  // ========================================
  // 13. 과목 변경
  // ========================================
  const handleSubjectChange = (value) => {
      setSubjectCode(value);
      setPage(0);
  };


  // ========================================
  // 15. 페이지 이동
  // ========================================
  const handlePageChange = (nextPage) => {

      if (
          nextPage < 0 ||
          nextPage >= totalPages
      ) {
          return;
      }

      setPage(nextPage);
  };


  // ========================================
  // 16. API 재조회
  // ========================================
  const handleReload = () => {
      setReloadKey(prev => prev + 1);
  };

  // ========================================
  // 17. 문항 상세 팝업 열기
  // ========================================
  const handleOpenDetail = (record) => {

      setSelectedRecord(record);

      setModal("SolutionDetailModal");
  };


  // ========================================
  // 18. 문항 상세 팝업 닫기
  // ========================================
  const handleCloseDetail = () => {

      setModal(null);

      setSelectedRecord(null);
  };


  // ========================================
  // 19. 오답노트 페이지 이동
  // ========================================
  const handleOpenWrongNote = (wrongNoteId) => {

      setModal(null);

      setSelectedRecord(null);

      navigate("/records/wrong-notes", {
          state: {
              wrongNoteId
          }
      });
  };

  // 아래에 API 조회 코드 추가 예정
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
              풀이 내역
            </h1>
            <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
              <span className="cm-qicon">?</span>
              이용 방법
            </button>
          </div>
          <p>
            {summaryLoading ? (
                "월간 풀이 통계를 불러오는 중..."
            ) : summaryError ? (
                <>
                    {summaryError}
                    <button
                        className="cm-helpbtn"
                        onClick={handleReload}
                    >
                        다시 조회
                    </button>
                </>
            ) : (
                <>
                    이번 달 {summary?.solvedCount ?? 0}문제
                    {" · "}
                    정답률 {
                        summary?.accuracy == null
                            ? "-"
                            : `${Number(summary.accuracy)}%`
                    }
                </>
            )}
        </p>
        </div>
      </div>
      <div className="cm-card rec-wrap">
        <div className="cm-tabbar">
          {TAB_LIST.map((it, i) => (
            <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
          ))}
        </div>
        <div className="cm-f-panel">
          <div className="cm-f-top">
            <span className="cm-f-k">날짜</span>
            <div className="cm-date-nav" style={{ margin: "0" }}>
              <button
                  type="button"
                  className="cm-nv"
                  onClick={() => handleDateChange(-1)}
                  aria-label="이전 날짜"
                  style={{
                      cursor: "pointer",
                      background: "none",
                      border: "none"
                  }}
              >
                  ‹
              </button>

              <span>
                  {formatDisplayDate(selectedDate)}
              </span>

              <button
                  type="button"
                  className="cm-nv"
                  onClick={() => handleDateChange(1)}
                  disabled={selectedDate >= getTodayDate()}
                  aria-label="다음 날짜"
                  style={{
                      background: "none",
                      border: "none",
                      cursor:
                          selectedDate >= getTodayDate()
                              ? "not-allowed"
                              : "pointer",
                      opacity:
                          selectedDate >= getTodayDate()
                              ? 0.3
                              : 1
                  }}
              >
                  ›
              </button>
            </div>
            <div className="cm-search-box">
              <span className="cm-ic">
                <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <input
                  className="cm-input"
                  placeholder="문제 내용, 단원으로 검색"
                  style={{ paddingLeft: "36px" }}
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  maxLength={200}
              />
            </div>
          </div>
          <div className="cm-f-row">
            <span className="cm-f-k">출처</span>
            <div className="cm-f-chips">
              {CHIP_LIST.map((it) => (
                  <button
                      type="button"
                      key={it.value}
                      className={`cm-chip history-source history-source-${it.value}${
                          learningType === it.value
                              ? ' cm-on'
                              : ''
                      }`}
                      onClick={() =>
                          handleLearningTypeChange(it.value)
                      }
                      aria-pressed={learningType === it.value}
                      style={{ cursor: "pointer" }}
                  >
                      {it.chip}
                  </button>
              ))}
          </div>
            <span className="cm-f-k" style={{ marginLeft: "20px" }}>과목</span>
            <select
              className="cm-input"
              value={subjectCode}
              onChange={(e) =>
                  handleSubjectChange(e.target.value)
              }
            >
              <option value="ALL">전체</option>
              <option value="MATH">수학</option>
              <option value="KOREAN">국어</option>
              <option value="ENGLISH">영어</option>
            </select>
            
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          <b style={{ fontSize: "15px" }}>
            풀이 기록{' '}
            <span
              className="cm-muted"
              style={{ fontWeight: 400 }}
            >
              {historyLoading
                  ? "· 조회 중"
                  : historyError
                      ? "· 조회 실패"
                      : `· ${totalCount}개`
              }
            </span>
          </b>
        </div>
        <div className="cm-card solution-history-table-card">
        <table className="solution-history-table">

            <colgroup>
            <col style={{ width: "110px" }} />
            <col style={{ width: "76px" }} />
            <col />
            <col style={{ width: "165px" }} />
            <col style={{ width: "60px" }} />
            <col style={{ width: "80px" }} />
            </colgroup>

            <tbody>
              <tr>
                <th>출처</th>
                <th>과목</th>
                <th>문제</th>
                <th>단원</th>
                <th>결과</th>
                <th>시간</th>
              </tr>
              {historyLoading ? (
                // 1. 로딩 상태
                <tr>
                    <td
                        colSpan={6}
                        className="cm-muted"
                        style={{
                            textAlign: "center",
                            padding: "40px 16px"
                        }}
                    >
                        풀이내역을 불러오는 중입니다.
                    </td>
                </tr>
              ) : historyError ? (
                // 2. 조회 실패 상태
                <tr>
                    <td
                        colSpan={6}
                        style={{
                            textAlign: "center",
                            padding: "40px 16px"
                        }}
                    >
                        <div style={{ marginBottom: "12px" }}>
                            {historyError}
                        </div>

                        <button
                            className="cm-helpbtn"
                            onClick={handleReload}
                        >
                            다시 조회
                        </button>
                    </td>
                </tr>
              ) : records.length === 0 ? (
                // 3. 조회 데이터 없음
                <tr>
                    <td
                        colSpan={6}
                        className="cm-muted"
                        style={{
                            textAlign: "center",
                            padding: "40px 16px"
                        }}
                    >
                        해당 조건의 풀이내역이 없습니다.
                    </td>
                </tr>
              ) : (
                // 4. 실제 풀이내역 출력
                records.map((item) => (
                  <tr
                      key={`${item.origin}-${item.resultId}`}
                      style={{ cursor: "pointer" }}
                      onClick={() => handleOpenDetail(item)}
                      tabIndex={0}
                      onKeyDown={(e) => {

                          if (
                              e.key === "Enter" ||
                              e.key === " "
                          ) {
                              e.preventDefault();

                              handleOpenDetail(item);
                          }
                      }}
                  >
                        {/* 출처 */}
                        <td className="solution-history-source">
                            <span
                                className={getLearningTypeBadgeClass(
                                    item.learningType
                                )}
                            >
                                {getLearningTypeLabel(
                                    item.learningType
                                )}
                            </span>
                        </td>
                        {/* 과목 */}
                        <td style={{ whiteSpace: "nowrap" }}>
                            <SubjectBadge subject={item.subjectName || item.subjectCode} />
                        </td>
                        {/* 문제 내용 */}
                        <td className="solution-history-question">
                            <div className="solution-history-math">
                                <MathText
                                    text={item.questionText || "-"}
                                    compact={true}
                                />
                            </div>
                        </td>

                        {/* 과목 및 단원 */}
                        {/* 단원 */}
                        <td className="cm-muted">
                            {item.unitName || "-"}
                        </td>

                        {/* 정오답 결과 */}
                        <td
                            style={{
                                color: item.isCorrect
                                    ? "var(--good)"
                                    : "var(--bad)"
                            }}
                        >
                            {item.isCorrect ? "○" : "✕"}
                        </td>

                        {/* 풀이 시각 */}
                        <td>
                            {formatDisplayTime(
                                item.finishedAt
                            )}
                        </td>
                    </tr>
                  ))
                )}
            </tbody>
          </table>
        </div>
        {/* 페이지네이션 */}
        {!historyLoading && !historyError && totalPages > 0 && (

            <nav className="cm-pager" aria-label="풀이내역 페이지 이동">

                {/* 첫 페이지 */}
                <button
                    type="button"
                    aria-label="첫 페이지"
                    disabled={page === 0}
                    onClick={() => handlePageChange(0)}
                >
                    «
                </button>

                {/* 이전 페이지 */}
                <button
                    type="button"
                    aria-label="이전 페이지"
                    disabled={page === 0}
                    onClick={() => handlePageChange(page - 1)}
                >
                    ‹
                </button>

                {/* 페이지 번호 */}
                {Array.from(
                    { length: Math.min(9, totalPages) },
                    (_, i) =>
                        Math.max(
                            0,
                            Math.min(page - 4, totalPages - 9)
                        ) + i
                ).map(p => (
                    <button
                        type="button"
                        key={p}
                        className={p === page ? "cm-on" : ""}
                        aria-current={p === page ? "page" : undefined}
                        onClick={() => handlePageChange(p)}
                    >
                        {p + 1}
                    </button>
                ))}

                {/* 다음 페이지 */}
                <button
                    type="button"
                    aria-label="다음 페이지"
                    disabled={!hasNext}
                    onClick={() => handlePageChange(page + 1)}
                >
                    ›
                </button>

                {/* 마지막 페이지 */}
                <button
                    type="button"
                    aria-label="마지막 페이지"
                    disabled={page >= totalPages - 1}
                    onClick={() => handlePageChange(totalPages - 1)}
                >
                    »
                </button>

            </nav>
        )}
      </div>
      {/* 이용 방법 팝업 */}
      {modal === "GuideModal" && (
          <GuideModal
              onClose={() => setModal(null)}
          />
      )}
      {/* 실제 문항 상세 팝업 */}
      {modal === "SolutionDetailModal" &&
          selectedRecord && (

          selectedRecord.origin === 'PLAN' || selectedRecord.origin === 'LEVEL_TEST' ? (
            <Modal><div className="cm-dialog-bg cm-show"><div className="cm-dialog" role="dialog" aria-label="문항 상세">
              <h3>{selectedRecord.questionNo}번 문제</h3>
              <p>{selectedRecord.unitName} · {selectedRecord.isCorrect ? '정답' : '오답'}</p>
              <MathText text={selectedRecord.questionText} />
              <div className="cm-flex-between">
                <button className="cm-btn" onClick={handleCloseDetail}>닫기</button>
                <button className="cm-btn cm-primary" onClick={() => navigate(selectedRecord.origin === 'LEVEL_TEST'
                  ? `/level-test/results/${selectedRecord.attemptId}`
                  : `/${selectedRecord.learningType === 'NAESIN' ? 'naesin' : 'jeongsi'}Planer/study/detail/${selectedRecord.studyId}`)}>학습 결과 보기</button>
              </div>
            </div></div></Modal>
          ) : <SolutionDetailModal
              key={selectedRecord.resultId}
              record={selectedRecord}
              onClose={handleCloseDetail}
              onWrongNote={handleOpenWrongNote}
          />

      )}
    </>
  );
}
