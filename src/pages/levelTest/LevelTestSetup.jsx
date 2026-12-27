import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAtomValue } from 'jotai';
import { memberAtom } from '../../atoms';
import './LevelTestSetup.css';
import Modal from '../../components/common/Modal';
import AiWaiting from '../../components/common/AiWaiting';

import {
  getLevelTestOptions,
  startLevelTest
} from '../../api/levelTestApi';

import LevelTestCreditNotice from "../../components/levelTest/LevelTestCreditNotice";

const STAGES = ['테스트 설정', '테스트 응시', '결과 분석'];
const SUBJECT_ORDER = ['KOR', 'ENG', 'MATH'];
const GOAL_DESCRIPTIONS = {
  NAESIN: '학교 시험 및 교과 학습',
  JEONGSI: '수능 및 모의고사 대비',
  UNDECIDED: '현재 학습 수준부터 진단',
};

const ICON_PATHS = {
  KOR: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  ENG: 'M3 19 8 5l5 14M5 14h6M21 19v-8m0 4a3.5 4 0 1 0 0 .1',
  MATH: 'M3 7h7M6.5 3.5v7M14 7h7M4 15l5 5m0-5-5 5M14 16h7m-7 4h7',
  NAESIN: 'M3 21h18M5 21V9l7-6 7 6v12M9 21v-6h6v6M11 10h2',
  JEONGSI: 'M22 12a10 10 0 1 1-10-10M18 12a6 6 0 1 1-6-6M12 12l8-8M17 3v4h4',
  UNDECIDED: 'M8 17c0-3-3-4-3-8a7 7 0 0 1 14 0c0 4-3 5-3 8zM9 21h6M12 17v-5m-2-2 2 2 2-2',
  CHECK: 'M5 12l4 4L19 6',
};

function SetupIcon({ code }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={ICON_PATHS[code]} />
    </svg>
  );
}

function initialGrade(member) {
  const grade = Number(member?.grade);
  const offset = { MIDDLE: 6, HIGH: 9 }[member?.schoolLevel];
  return offset && [1, 2, 3].includes(grade) ? offset + grade : 10;
}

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

  const member = useAtomValue(memberAtom);
  const [gradeLevel, setGradeLevel] = useState(() => initialGrade(member));

  const [subjects, setSubjects] = useState([]);

  const [goal, setGoal] = useState("");

  const [scopes, setScopes] = useState({});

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

        setGradeLevel(prev => data.gradeOptions.some(item => item.gradeLevel === prev)
          ? prev : data.gradeOptions[0]?.gradeLevel);
        setSubjects(prev => prev.filter(code => data.subjectOptions.some(item => item.code === code)));
        setOptions(data);

      } catch (error) {

        if (!active) return;

        console.error("레벨테스트 조건 조회 실패", error.response?.status);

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

      console.error("레벨테스트 생성 실패", error.response?.status);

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

  const subjectOptions = [...(options?.subjectOptions || [])].sort(
    (a, b) => SUBJECT_ORDER.indexOf(a.code) - SUBJECT_ORDER.indexOf(b.code)
  );
  const selectedSubjects = subjectOptions.filter(item => subjects.includes(item.code));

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
            학년과 지금까지 배운 범위에 맞춰 나만의 테스트를 구성해 보세요.
          </p>
        </div>
      </div>
      <div className="lt-setup">
        <ol
          className="cs-flow-line"
          aria-label="레벨테스트 진행 단계"
          style={{
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            margin: "0 0 20px"
          }}
        >
          {STAGES.map((stage, index) => (
            <li
              key={stage}
              aria-current={index === 0 ? 'step' : undefined}
            >
              {index > 0 && (
                <span className="cs-flow-arrow" aria-hidden="true">
                  →
                </span>
              )}

              <span className="cs-no">{index + 1}</span>
              {stage}
            </li>
          ))}
        </ol>

        {optionsLoading && <div className="cm-card" role="status">응시 조건을 불러오고 있어요.</div>}
        {optionsError && <div className="cm-card" role="alert">{optionsError}</div>}

        {options && (
          <div className="lts-layout">
            <div className="cm-card lts-form">
              <fieldset disabled={isGenerating}>
                <legend>학년</legend>
                <div className="lts-grades">
                  {gradeOptions.map(item => (
                    <label key={item.gradeLevel}>
                      <input type="radio" name="grade" value={item.gradeLevel}
                        checked={gradeLevel === item.gradeLevel} onChange={handleGradeChange} />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset disabled={isGenerating}>
                <legend>응시 과목 <small>여러 과목을 선택할 수 있어요</small></legend>
                <div className="lts-choices">
                  {subjectOptions.map(item => {
                    const selected = subjects.includes(item.code);
                    return (
                      <button key={item.code} type="button" className="lts-subject"
                        data-subject={item.code} aria-pressed={selected}
                        onClick={() => handleSubjectToggle(item.code)}>
                        <SetupIcon code={item.code} />
                        <b>{item.label}</b>
                        <small>{questionsPerSubject}문항</small>
                        {selected && <span className="lts-check"><SetupIcon code="CHECK" /></span>}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset disabled={isGenerating}>
                <legend>학습 목표</legend>
                <div className="lts-choices lts-goals">
                  {goalOptions.map(item => (
                    <label key={item.code}>
                      <input type="radio" name="goal" value={item.code}
                        checked={goal === item.code} onChange={() => handleGoalChange(item.code)} />
                      <span className="lts-goal">
                        <SetupIcon code={item.code} />
                        <b>{item.label}</b>
                        <small>{GOAL_DESCRIPTIONS[item.code]}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset disabled={isGenerating}>
                <legend>과목별 학습 범위</legend>
                {subjectOptions.map(subject => {
                  const enabled = subjects.includes(subject.code);
                  return (
                    <label className="lts-scope" key={subject.code} data-subject={subject.code}>
                      <b>{subject.label}</b>
                      <select className="cm-input" disabled={!enabled} value={scopes[subject.code] || ''}
                        onChange={event => handleScopeChange(subject.code, event.target.value)}>
                        <option value="" disabled>
                          {enabled ? '학습 범위를 선택해 주세요' : '과목을 먼저 선택해 주세요'}
                        </option>
                        {scopeOptions.map(scope => (
                          <option key={scope.code} value={scope.code}>{gradeName} {scope.label}</option>
                        ))}
                      </select>
                    </label>
                  );
                })}
              </fieldset>
            </div>

            <aside className="cm-card lts-summary" aria-label="테스트 요약">
              <div aria-live="polite" aria-atomic="true">
                <div className="lts-summary-title">
                  <h2>나의 테스트</h2>
                  <span>{subjects.length}과목</span>
                </div>
                <p>{gradeName} · {goalOptions.find(item => item.code === goal)?.label ?? '학습 목표 미선택'}</p>
                <div className="lts-totals">
                  <div><small>전체 문항</small><b>{totalQuestionCount}문항</b></div>
                  <div><small>예상 소요 시간</small>
                    <b>{subjects.length ? `${estimatedMinutesMin}~${estimatedMinutesMax}분` : '—'}</b>
                  </div>
                </div>
                {selectedSubjects.map(subject => (
                  <div className="lts-range" data-subject={subject.code} key={subject.code}>
                    <b>{subject.label}</b>
                    <span>{scopeOptions.find(item => item.code === scopes[subject.code])?.label ?? '범위 미선택'}</span>
                  </div>
                ))}
                {!subjects.length && <p>응시할 과목을 하나 이상 선택해 주세요.</p>}
              </div>
              <div className="lts-credit"><LevelTestCreditNotice summary /></div>
              {generationError && <p role="alert">{generationError}</p>}
              <button type="button" className="cm-btn cm-primary lts-start lt-next"
                disabled={isGenerating || !!validateConditions()} onClick={handleStartTest}>
                {isGenerating ? '문제 생성 중…' : '테스트 시작'}
              </button>
              <small>중간 저장 후 이어서 풀 수 있어요.</small>
            </aside>
          </div>
        )}
        <button type="button" className="cm-btn cm-btn-outline" style={{ marginTop: "20px" }}
          disabled={isGenerating} onClick={() => navigate('/level-test')}>
          ← 레벨테스트 홈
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
