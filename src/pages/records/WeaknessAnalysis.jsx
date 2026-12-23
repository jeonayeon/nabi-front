import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import SubjectBadge from '../../components/common/SubjectBadge';

import {
    getWeaknessAnalysis
} from '../../api/weaknessAnalysisApi';

/**
 * 과목별 약점 분석 (REC-05)
 * URL: /records/weakness
 * 정의서: 용택_학습 기록 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/records/history", tab: "풀이 내역" },
  { on: false, to: "/records/wrong-notes", tab: "오답노트" },
  { on: true, to: "/records/weakness", tab: "약점 분석" },
  { on: false, to: "/level-test", tab: "레벨테스트" },
];
// ========================================
// 과목 목록
// ========================================
const SUBJECT_LIST = [
    { code: "MATH", name: "수학" },
    { code: "KOR", name: "국어" },
    { code: "ENG", name: "영어" }
];


// ========================================
// 과목명 변환
// ========================================
const SUBJECT_NAMES = {
    MATH: "수학",
    KOR: "국어",
    ENG: "영어"
};


// ========================================
// 백분율 표시
// ========================================
function formatPercentage(value) {

    if (value == null) {
        return "-";
    }

    return `${Number(value)}%`;
}


// ========================================
// 그래프 너비 변환
// ========================================
function getBarWidth(value) {

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "0%";
    }

    return `${Math.min(100, Math.max(0, number))}%`;
}
// ========================================
// 정답률에 따른 그래프 색상
// ========================================
function getAccuracyColor(value) {

    if (value == null) {
        return "#D1D5DB";
    }

    if (value < 50) {
        return "#D64545";
    }

    if (value < 70) {
        return "#B7791F";
    }

    return "#45966B";
}
const STEPS_LIST = [
  { no: "1", title: "약점 단원 순위", desc: "정답률이 낮은 단원부터 순서대로 보여줘요." },
  { no: "2", title: "오답 원인 비율", desc: "자주 틀리는 원인을 비율로 확인해요." },
  { no: "3", title: "보강 현황", desc: "틀린 문제 중 몇 개를 해결했는지 보고 미해결 오답으로 바로 가요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 약점 분석, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">약점 분석, 이렇게 써요</h2>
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

export default function WeaknessAnalysis() {
    const navigate = useNavigate();
    // ========================================
    // 1. 팝업 상태
    // ========================================
    const [modal, setModal] = useState(null);
    // ========================================
    // 2. 선택 과목
    // ========================================
    const [subjectCode, setSubjectCode] =
        useState("MATH");
    // ========================================
    // 3. 약점 분석 데이터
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
    // 6. 과목별 약점 분석 조회
    // ========================================
    useEffect(() => {
        const controller = new AbortController();
        const loadAnalysis = async () => {
            setLoading(true);
            setError("");
            setAnalysis(null);
            try {
                const data =
                    await getWeaknessAnalysis(
                        subjectCode,
                        controller.signal
                    );
                if (controller.signal.aborted) {
                    return;
                }
                if (
                    data?.success !== true
                    || data.subjectCode !== subjectCode
                ) {
                    throw new Error(
                        data?.message ||
                        "약점 분석 조회에 실패했습니다."
                    );
                }
                setAnalysis(data);
            } catch (err) {
                if (controller.signal.aborted) {
                    return;
                }
                console.error(
                    "약점 분석 조회 실패:",
                    err
                );
                setAnalysis(null);
                setError(
                    "약점 분석 데이터를 불러오지 못했습니다."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };
        loadAnalysis();
        return () => controller.abort();
    }, [subjectCode, reloadKey]);
    // ========================================
    // 7. 과목 변경
    // ========================================
    const handleSubjectChange = (code) => {
        if (subjectCode === code) {
            return;
        }
        setAnalysis(null);
        setError("");
        setLoading(true);
        setSubjectCode(code);
    };
    // ========================================
    // 8. API 재조회
    // ========================================
    const handleReload = () => {
        setError("");
        setLoading(true);
        setReloadKey(prev => prev + 1);
    };
    // ========================================
    // 9. 화면 표시용 데이터
    // ========================================
    const subjectName =
        SUBJECT_NAMES[subjectCode];
    const summary =
        analysis?.summary;
    const weakUnits =
        analysis?.weakUnits ?? [];
    const wrongReasons =
        analysis?.wrongReasons ?? [];
    const reinforcement =
        analysis?.reinforcement;
    const unresolvedCount =
        reinforcement?.unresolvedCount ?? 0;
    // ========================================
    // 10. 상단 요약 통계 구성
    // ========================================
    const statBoxList = [
        {
            desc: "분석한 문제",
            fontSize: null,
            number: loading
                ? "-"
                : `${summary?.analyzedCount ?? 0}문제`
        },
        {
            desc: "평균 정답률",
            fontSize: null,
            number: formatPercentage(
                summary?.accuracy
            )
        },
        {
            desc: "보강 완료율",
            fontSize: null,
            number: formatPercentage(
                summary?.completionRate
            )
        },
        {
            desc: "가장 많은 오답 원인",
            fontSize: "17px",
            number:
                summary?.topReasonLabel || "-"
        }
    ];
    // ========================================
    // 11. 미해결 오답노트 이동
    // ========================================
    const handleOpenWrongNotes = () => {

        if (unresolvedCount === 0) {
            return;
        }

        navigate("/records/wrong-notes", {
            state: {
                subjectCode,
                status: "ACTIVE"
            }
        });
    };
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
              약점 분석
            </h1>
            <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
              <span className="cm-qicon">?</span>
              이용 방법
            </button>
          </div>
          <p>내 풀이 기록을 바탕으로 과목별 약점을 순위로 보여줘요</p>
        </div>
      </div>
      <div className="cm-card rec-wrap">
        <div className="cm-tabbar">
          {TAB_LIST.map((it, i) => (
            <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
          ))}
        </div>
        <div className="cm-subtab">

          {SUBJECT_LIST.map((subject) => (

              <button
                  type="button"
                  key={subject.code}
                  className={`cm-st${
                      subjectCode === subject.code
                          ? " cm-on"
                          : ""
                  }`}
                  onClick={() =>
                      handleSubjectChange(subject.code)
                  }
                  aria-pressed={
                      subjectCode === subject.code
                  }
                  style={{
                      cursor: "pointer",
                      background: "transparent",
                      border: "none",
                      borderBottom:
                          subjectCode === subject.code
                              ? "2px solid #DC806B"
                              : "2px solid transparent",
                      fontFamily: "inherit",
                      fontSize: "inherit"
                  }}
                  >
                  {subject.name}
              </button>

          ))}

        </div>
        <div className="cm-muted" style={{ margin: "-4px 0 14px" }}>
          업로드한 문제를 채점·분석한 결과가 쌓여서 만들어져요 · 조회 시 최신 학습 기록이 반영돼요
        </div>
        {/* 약점 분석 조회 상태 */}
        {loading ? (

            <div
                className="cm-muted"
                style={{
                    padding: "60px 20px",
                    textAlign: "center"
                }}
            >
                약점 분석 데이터를 불러오는 중입니다.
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
        <div
            className="cm-grid3"
            style={{
                gridTemplateColumns: "repeat(4,1fr)",
                gap: "16px",
                marginBottom: "16px"
            }}
        >
            {statBoxList.map((it) => (
                <div key={it.desc} className="cm-stat-box">
                    <div className="cm-muted">
                        {it.desc}
                    </div>

                    <div
                        className="cm-number"
                        style={{ fontSize: it.fontSize }}
                    >
                        {it.number}
                    </div>
                </div>
            ))}
        </div>
        <div className="cm-row" style={{ alignItems: "stretch", gap: "16px" }}>
          <div className="cm-col" style={{ flex: 1.3, display: "flex", flexDirection: "column" }}>
            <div className="cm-card cm-lockbox" style={{ flex: 1, margin: "0" }}>
              <div className="cm-flex-between">
                <b>약점 단원 · <SubjectBadge subject={subjectName} /></b>
                <span className="cm-muted">정답률 낮은 순</span>
              </div>
              {weakUnits.length === 0 ? (

              <div
                  className="cm-muted"
                  style={{
                      textAlign: "center",
                      padding: "40px 16px"
                  }}
              >

                  {summary?.analyzedCount === 0
                      ? "아직 분석할 풀이 기록이 없어요."
                      : summary?.incorrectCount === 0
                          ? "현재 확인된 약점 단원이 없어요."
                          : "아직 분류된 약점 단원이 없어요."}

              </div>

          ) : (

              weakUnits.map((unit, index) => (

                  <div
                      key={unit.unitName}
                      style={{
                          margin:
                              index === 0
                                  ? "10px 0 6px"
                                  : "20px 0 6px"
                      }}
                  >

                      {/* 단원 순위 및 단원명 */}
                      <b>
                          {unit.rank}. {unit.unitName}
                      </b>


                      {/* 정답률 그래프 */}
                      <div
                          className="cm-bar-bg"
                          style={{
                              margin: "8px 0"
                          }}
                      >

                          <div
                              className="cm-bar-fill"
                              style={{
                                  width: getBarWidth(
                                      unit.accuracy
                                  ),

                                  backgroundColor:
                                      getAccuracyColor(
                                          unit.accuracy
                                      )
                              }}
                          ></div>

                      </div>


                      {/* 오답 수 및 정답률 */}
                      <div className="cm-flex-between">

                          <span className="cm-muted">

                              오답 {unit.incorrectCount}개
                              {" / "}
                              전체 {unit.solvedCount}문제

                          </span>

                          <b
                              style={{
                                  color: getAccuracyColor(
                                      unit.accuracy
                                  )
                              }}
                          >
                              {formatPercentage(
                                  unit.accuracy
                              )}
                          </b>

                      </div>


                      {/* 가장 많은 오답 원인 */}
                      <div
                          className="cm-muted"
                          style={{
                              marginTop: "4px",
                              fontSize: "13px"
                          }}
                      >

                          주된 원인: {
                              unit.topReasonLabel ||
                              "분석된 원인 없음"
                          }

                      </div>

                  </div>

              ))

          )}
            </div>
          </div>
          <div className="cm-col" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div
                className="cm-card"
                style={{ margin: "0" }}
            >

                <b>오답 원인 · <SubjectBadge subject={subjectName} /></b>


                {wrongReasons.length === 0 ? (

                    <div
                        className="cm-muted"
                        style={{
                            textAlign: "center",
                            padding: "30px 12px"
                        }}
                    >

                        아직 분석된 오답 원인이 없어요.

                    </div>

                ) : (

                    wrongReasons.map((reason) => (

                        <div key={reason.reasonType}>

                            {/* 오답 원인 및 비율 */}
                            <div
                                className="cm-flex-between"
                                style={{
                                    margin: "14px 0 4px",
                                    gap: "8px"
                                }}
                            >

                                <span>
                                    {reason.reasonLabel}
                                </span>

                                <span>
                                    {formatPercentage(
                                        reason.percentage
                                    )}
                                </span>

                            </div>


                            {/* 오답 원인 비율 그래프 */}
                            <div className="cm-bar-bg">

                                <div
                                    className="cm-bar-fill"
                                    style={{
                                        width: getBarWidth(
                                            reason.percentage
                                        )
                                    }}
                                ></div>

                            </div>


                            {/* 오답 원인별 개수 */}
                            <div
                                className="cm-muted"
                                style={{
                                    fontSize: "12px",
                                    marginTop: "4px"
                                }}
                            >
                                {reason.count}개
                            </div>

                        </div>

                    ))

                )}

            </div>
            <div
            className="cm-card"
            style={{ margin: "0", flex: 1 }}
            >

                  <b>보강 현황</b>


                  {/* 해결 현황 */}
                  <div
                      className="cm-muted"
                      style={{ margin: "10px 0" }}
                  >

                      {(reinforcement?.totalWrongCount ?? 0) === 0
                          ? "아직 보강할 오답노트가 없어요."

                          : `오답노트 ${reinforcement.totalWrongCount}개 중 ${reinforcement.resolvedCount}개 해결`
                      }

                  </div>


                  {/* 보강 완료율 그래프 */}
                  <div
                      className="cm-bar-bg"
                      style={{ margin: "8px 0" }}
                  >

                      <div
                          className="cm-bar-fill"
                          style={{
                              width: getBarWidth(
                                  reinforcement?.completionRate
                              ),
                              backgroundColor: "#45966B"
                          }}
                      ></div>

                  </div>


                  {/* 보강 완료율 */}
                  <div
                      className="cm-flex-between"
                      style={{ marginBottom: "14px" }}
                  >

                      <span className="cm-muted">
                          보강 완료율
                      </span>

                      <b style={{ color: "#45966B" }}>

                          {formatPercentage(
                              reinforcement?.completionRate
                          )}

                      </b>

                  </div>


                  {/* 미해결 오답노트 이동 */}
                  <button
                      type="button"
                      className="cm-btn cm-sm cm-btn-outline"
                      disabled={unresolvedCount === 0}
                      onClick={handleOpenWrongNotes}
                      style={{
                          cursor:
                              unresolvedCount === 0
                                  ? "not-allowed"
                                  : "pointer",

                          opacity:
                              unresolvedCount === 0
                                  ? 0.5
                                  : 1
                      }}
                  >

                      {unresolvedCount === 0

                          ? (reinforcement?.totalWrongCount ?? 0) === 0
                              ? "미해결 오답 없음"
                              : "모든 오답 해결 완료"

                          : `미해결 오답 ${unresolvedCount}개 보기`
                      }

                  </button>

              </div>
          </div>
        </div>
        </>
        )}
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
