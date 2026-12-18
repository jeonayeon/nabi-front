import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import AiWaiting from '../../components/common/AiWaiting';

import {
  getLevelTestOptions,
  startLevelTest
} from '../../api/levelTestApi';

import LevelTestCreditNotice from "../../components/levelTest/LevelTestCreditNotice";

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: true, tab: "① 조건입력" },
  { on: false, tab: "② 테스트" },
  { on: false, tab: "③ 결과" },
];
const STEPS_LIST = [
  { no: "1", title: "학년·과목 고르기", desc: "학년과 볼 과목을 골라요. 여러 과목을 한 번에 골라도 돼요." },
  { no: "2", title: "목표와 학습 범위", desc: "목표와 지금까지 배운 범위를 넣으면 안 배운 단원은 빼고 나와요." },
  { no: "3", title: "테스트 시작", desc: "과목당 15문항, 약 25~30분이에요. 중간에 나가도 이어서 풀 수 있어요." },
];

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


export default function LevelTestSetup() {

  const navigate = useNavigate();

  const [modal, setModal] = useState(null);


  // ========================================
  // 1. 응시 조건 API 데이터
  // ========================================

  const [options, setOptions] = useState(null);

  const [optionsLoading, setOptionsLoading] = useState(true);

  const [optionsError, setOptionsError] = useState("");


  // ========================================
  // 2. 응시 조건 선택 State
  // ========================================

  const [gradeLevel, setGradeLevel] = useState(10);

  const [subjects, setSubjects] = useState(["MATH", "ENG"]);

  const [goal, setGoal] = useState("NAESIN");

  const [scopes, setScopes] = useState({
    MATH: "MID_SEMESTER_2",
    ENG: "MID_SEMESTER_2"
  });


  // ========================================
  // 3. AI 문제 생성 상태
  // ========================================

  const [isGenerating, setIsGenerating] = useState(false);

  const [generationError, setGenerationError] = useState("");

  const [generationStartedAt, setGenerationStartedAt] = useState(null);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // 연속 클릭에 의한 중복 API 요청 방지
  const generatingRef = useRef(false);


  // ========================================
  // 4. 응시 조건 API 조회
  // ========================================

  useEffect(() => {

    let active = true;

    const loadOptions = async () => {

      try {

        setOptionsLoading(true);

        setOptionsError("");

        const data = await getLevelTestOptions();

        if (!data?.success) {

          throw new Error("응시 조건을 불러오지 못했습니다.");
        }

        if (!active) return;

        setOptions(data);

      } catch (error) {

        if (!active) return;

        console.error("레벨테스트 조건 조회 실패:", error);

        setOptionsError(
          error.response?.data?.message
          || error.message
          || "응시 조건을 불러오지 못했습니다."
        );

      } finally {

        if (active) {

          setOptionsLoading(false);
        }
      }
    };

    loadOptions();

    return () => {
      active = false;
    };

  }, []);


  // ========================================
  // 5. 학년 선택
  // ========================================

  const handleGradeChange = (event) => {

    setGradeLevel(Number(event.target.value));

    setGenerationError("");
  };


  // ========================================
  // 6. 과목 선택 및 해제
  // ========================================

  const handleSubjectToggle = (subjectCode) => {

    if (generatingRef.current) return;

    setGenerationError("");

    if (subjects.includes(subjectCode)) {

      // 이미 선택된 과목 제거
      setSubjects(prev =>
        prev.filter(code => code !== subjectCode)
      );

      // 해당 과목의 학습 범위도 제거
      setScopes(prev => {

        const nextScopes = { ...prev };

        delete nextScopes[subjectCode];

        return nextScopes;
      });

    } else {

      // 신규 과목 선택
      setSubjects(prev => [
        ...prev,
        subjectCode
      ]);

      // 신규 과목 기본 학습 범위 설정
      setScopes(prev => ({
        ...prev,
        [subjectCode]: "MID_SEMESTER_2"
      }));
    }
  };


  // ========================================
  // 7. 학습 목표 선택
  // ========================================

  const handleGoalChange = (goalCode) => {

    setGoal(goalCode);

    setGenerationError("");
  };


  // ========================================
  // 8. 과목별 학습 범위 선택
  // ========================================

  const handleScopeChange = (
    subjectCode,
    scopeCode
  ) => {

    setScopes(prev => ({
      ...prev,
      [subjectCode]: scopeCode
    }));

    setGenerationError("");
  };


  // ========================================
  // 9. 응시 조건 유효성 검사
  // ========================================

  const validateConditions = () => {

    if (!options) {

      return "응시 조건 정보를 불러오지 못했습니다.";
    }

    if (!options.gradeOptions.some(
      item => item.gradeLevel === gradeLevel
    )) {

      return "학년을 선택해 주세요.";
    }

    if (subjects.length === 0) {

      return "과목을 1개 이상 선택해 주세요.";
    }

    if (subjects.length > 3) {

      return "과목은 최대 3개까지 선택할 수 있습니다.";
    }

    if (subjects.some(code =>
      !options.subjectOptions.some(item => item.code === code)
    )) {

      return "지원하지 않는 과목이 선택되었습니다.";
    }

    if (!options.goalOptions.some(
      item => item.code === goal
    )) {

      return "학습 목표를 선택해 주세요.";
    }

    const invalidScope = subjects.some(code =>

      !options.scopeOptions.some(
        item => item.code === scopes[code]
      )
    );

    if (invalidScope) {

      return "선택한 모든 과목의 학습 범위를 지정해 주세요.";
    }

    return null;
  };


  // ========================================
  // 10. 레벨테스트 시작
  // ========================================

  const handleStartTest = async () => {

    // 중복 요청 차단
    if (generatingRef.current) return;

    setGenerationError("");

    const validationError = validateConditions();

    if (validationError) {

      setGenerationError(validationError);

      return;
    }

    generatingRef.current = true;

    setIsGenerating(true);

    setGenerationStartedAt(Date.now());

    setElapsedSeconds(0);

    try {

      // 실제 선택한 과목의 범위만 요청
      const selectedScopes = Object.fromEntries(
        subjects.map(code => [
          code,
          scopes[code]
        ])
      );

      const requestData = {
        gradeLevel,
        subjects,
        goal,
        scopes: selectedScopes
      };

      const data = await startLevelTest(requestData);

      if (!data?.success || !data?.sessionId) {

        throw new Error(
          data?.message || "레벨테스트 생성에 실패했습니다."
        );
      }

      // 실제 생성된 세션 ID로 이동
      navigate(
        `/level-test/test/${data.sessionId}`
      );

    } catch (error) {

      console.error("레벨테스트 생성 실패:", error);

      setGenerationError(
        error.response?.data?.message
        || error.response?.data?.detail
        || error.message
        || "문제 생성 중 오류가 발생했습니다."
      );

    } finally {

      generatingRef.current = false;

      setIsGenerating(false);

      setGenerationStartedAt(null);
    }
  };


  // ========================================
  // 11. AI 생성 경과 시간
  // ========================================

  useEffect(() => {

    if (!isGenerating || !generationStartedAt) return;

    const timer = setInterval(() => {

      setElapsedSeconds(
        Math.floor(
          (Date.now() - generationStartedAt) / 1000
        )
      );

    }, 1000);

    return () => clearInterval(timer);

  }, [isGenerating, generationStartedAt]);


  // ========================================
  // 12. 화면 표시용 데이터
  // ========================================

  const gradeOptions = options?.gradeOptions || [];

  const subjectOptions = options?.subjectOptions || [];

  const goalOptions = options?.goalOptions || [];

  const scopeOptions = options?.scopeOptions || [];

  const gradeName = gradeOptions.find(
    item => item.gradeLevel === gradeLevel
  )?.label || "";

  const questionsPerSubject =
    options?.questionsPerSubject || 15;

  const totalQuestionCount =
    subjects.length * questionsPerSubject;

  const estimatedMinutesMin =
    subjects.length * (options?.estimatedMinutesMin || 25);

  const estimatedMinutesMax =
    subjects.length * (options?.estimatedMinutesMax || 30);

  const elapsedMinutes = String(
    Math.floor(elapsedSeconds / 60)
  ).padStart(2, "0");

  const remainingSeconds = String(
      elapsedSeconds % 60
  ).padStart(2, "0");


  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M6 4h11l-2.5 4L17 12H6z" />
                  <path d="M6 21V4h11l-2.5 4L17 12H6" />
                </svg>
              </span>
              레벨테스트
            </h1>
            <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
              <span className="cm-qicon">?</span>
              이용 방법
            </button>
          </div>
          <p>
            과목당 25~30분이면 수준과 약점을 확인할 수 있어요.
          </p>
        </div>
      </div>
      <div className="cm-tabbar" style={{ marginBottom: "20px" }}>
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`}>{it.tab}</div>
        ))}
      </div>
      
        <div className="cm-card">

          {/* 1. 응시 조건 조회 중 */}
          {optionsLoading && (
            <div className="cm-muted">
              응시 조건을 불러오는 중입니다...
            </div>
          )}

          {/* 2. 응시 조건 조회 오류 */}
          {optionsError && (
            <div style={{ color: "#D64545" }}>
              {optionsError}
            </div>
          )}

          {/* 3. 응시 조건 조회 성공 */}
          {!optionsLoading && !optionsError && options && (

            <fieldset
              disabled={isGenerating}
              style={{
                border: "none",
                padding: 0,
                margin: 0,
                minWidth: 0
              }}
            >

              {/* 학년 선택 */}
              <b>학년</b>

              <select
                className="cm-input"
                style={{
                  display: "block",
                  margin: "8px 0 18px",
                  maxWidth: "200px"
                }}
                value={gradeLevel}
                onChange={handleGradeChange}
              >

                {gradeOptions.map(item => (

                  <option
                    key={item.gradeLevel}
                    value={item.gradeLevel}
                  >
                    {item.label}
                  </option>

                ))}

              </select>


              {/* 과목 선택 */}
              <b>
                과목{' '}
                <span
                  className="cm-muted"
                  style={{ fontWeight: 400 }}
                >
                  여러 개 선택 가능
                </span>
              </b>

              <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                margin: "10px 0 18px"
              }}>

                {subjectOptions.map(item => (

                  <button
                    type="button"
                    key={item.code}
                    className={`cm-chip${
                      subjects.includes(item.code)
                        ? ' cm-on'
                        : ''
                    }`}
                    style={{ cursor: isGenerating ? "default" : "pointer" }}
                    aria-pressed={subjects.includes(item.code)}
                    onClick={() =>
                      handleSubjectToggle(item.code)
                    }
                  >
                    {item.label}
                  </button>

                ))}

              </div>


              {/* 학습 목표 선택 */}
              <b>목표</b>

              <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                margin: "10px 0 18px"
              }}>

                {goalOptions.map(item => (

                  <button
                    type="button"
                    key={item.code}
                    className={`cm-chip${
                      goal === item.code
                        ? ' cm-on'
                        : ''
                    }`}
                    style={{ cursor: isGenerating ? "default" : "pointer" }}
                    aria-pressed={goal === item.code}
                    onClick={() =>
                      handleGoalChange(item.code)
                    }
                  >
                    {item.label}
                  </button>

                ))}

              </div>


              {/* 과목별 학습 범위 */}
              {subjectOptions
                .filter(item =>
                  subjects.includes(item.code)
                )
                .map(subject => (

                  <div
                    key={subject.code}
                    style={{ marginBottom: "16px" }}
                  >

                    <b>학습 범위 · {subject.label}</b>

                    <select
                      className="cm-input"
                      style={{
                        display: "block",
                        marginTop: "8px"
                      }}
                      value={scopes[subject.code] || ""}
                      onChange={event =>
                        handleScopeChange(
                          subject.code,
                          event.target.value
                        )
                      }
                    >

                      {scopeOptions.map(scope => (

                        <option
                          key={scope.code}
                          value={scope.code}
                        >
                          {gradeName} {scope.label}
                        </option>

                      ))}

                    </select>

                  </div>

                ))}


              {subjects.length === 0 && (

                <div
                  className="cm-muted"
                  style={{ marginBottom: "16px" }}
                >
                  과목을 선택하면 학습 범위를 설정할 수 있어요.
                </div>

              )}


              <div className="cm-muted">
                선택한 학습 범위를 기준으로 문제를 출제해요.
              </div>

            </fieldset>

          )}

        </div>

      <div
        className="cm-card"
        style={{
          background: "var(--info-bg)",
          border: "none",
          marginTop: "14px"
        }}
      >

        {subjects.length > 0 ? (

          <>
            과목당 {questionsPerSubject}문항
            {' · '}
            총 {totalQuestionCount}문항
            {' · '}
            약 {estimatedMinutesMin}~{estimatedMinutesMax}분

            <div style={{
              marginTop: "6px",
              fontSize: "13px"
            }}>
              중간에 나가도 이어서 풀 수 있어요
            </div>
          </>

        ) : (

          "응시할 과목을 선택해 주세요."

        )}

      </div>
      {/* 문제 생성 오류 메시지 */}
      {generationError && (

        <div
          role="alert"
          style={{
            marginTop: "14px",
            padding: "12px 14px",
            color: "#D64545",
            background: "#FFF1F1",
            border: "1px solid #F1C1C1",
            borderRadius: "8px",
            fontSize: "14px"
          }}
        >
          {generationError}
        </div>

      )}
      <LevelTestCreditNotice />

      {/* 이전 / 테스트 시작 버튼 */}
      <div style={{
        display: "flex",
        justifyContent: "flex-end",
        gap: "10px",
        marginTop: "16px"
      }}>

        <button
          className="cm-btn cm-btn-outline"
          disabled={isGenerating}
          onClick={() => navigate('/level-test')}
        >
          이전
        </button>

        <button
          className="cm-btn cm-primary"
          disabled={
            optionsLoading
            || !!optionsError
            || !options
            || subjects.length === 0
            || isGenerating
          }
          onClick={handleStartTest}
        >

          {isGenerating
            ? "문제 생성 중..."
            : "테스트 시작"}

        </button>

      </div>
      {modal === 'GuideModal' && (
        <GuideModal onClose={() => setModal(null)} />
      )}


      {/* 레벨테스트 AI 문제 생성 로딩 */}
      {isGenerating && (

        <AiWaiting
          variant="overlay"
          title="AI가 레벨테스트 문제를 생성하고 있어요"
          desc={
            <span style={{ display: "block", textAlign: "center" }}>

                <span style={{ display: "block" }}>
                    선택한 {subjects.length}과목의 총 {totalQuestionCount}문항을 준비하고 있어요.
                </span>

                <span style={{
                    display: "block",
                    marginTop: "6px",
                    fontVariantNumeric: "tabular-nums"
                }}>
                    경과 시간 : {elapsedMinutes}분 {remainingSeconds}초
                </span>

            </span>
          }
          steps={[
            "선택한 학년과 학습 범위를 확인하고 있어요.",
            "기초·보통·심화 문제를 생성하고 있어요.",
            "객관식 선택지와 정답을 확인하고 있어요.",
            "최종 문제 구성을 확인하고 있어요."
          ]}
          showTips={false}
          timeout={0}
          cancelable={false}
        />

      )}

    </>
  );
}
