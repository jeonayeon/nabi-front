import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import Modal from '../../components/common/Modal';
import AiWaiting from '../../components/common/AiWaiting';

import LevelTestCreditNotice from "../../components/levelTest/LevelTestCreditNotice";

import {
    getActiveLevelTestHome,
    analyzeLevelTest
} from '../../api/levelTestApi';

import LevelTestSubjectHistory, { SUBJECTS, SubjectIcon } from './LevelTestSubjectHistory';
import './LevelTestHome.css';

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

    const [confirmId, setConfirmId] = useState(null);
    const [canAnalyze, setCanAnalyze] = useState(false);
    const analysisLockRef = useRef(false);

    // ========================================
    // 2. 홈 화면 데이터 조회
    // ========================================

    useEffect(() => {

        const controller = new AbortController();

        const loadHome = async () => {

            try {

                setIsLoading(true);
                setErrorMessage("");

                const data = await getActiveLevelTestHome(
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
            || home?.hasPendingAnalysis;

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

                const data = await getActiveLevelTestHome(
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

        setConfirmId(null);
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

    const isAnalyzing =
        analyzingSessionId != null;

    const activeExpired =
        activeTest?.expired === true
        || remainingSeconds === 0;

    const completedQuestionCount =
        (activeTest?.answeredCount ?? 0)
        + (activeTest?.unknownCount ?? 0);

    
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
                        내 수준에 맞는 학습을 시작하고 과목별 변화를 확인해 보세요.
                    </p>

                </div>

            </div>

            <div className="lth-home">
                <section className="cm-card lth-hero">
                    <div className="lth-hero-main">
                        <div>
                            <div className="lth-subjects">
                                {SUBJECTS.map(subject => (
                                    <span key={subject.code}>
                                        <SubjectIcon subject={subject} />{subject.name}
                                    </span>
                                ))}
                            </div>
                            <h2>{activeTest
                                ? `${activeTest.gradeName} · ${activeTest.subjectNames.join('·')}`
                                : '어떤 과목부터 시작할까요?'}</h2>
                            <p>과목당 <b>15문항 · 30분</b>으로, 중간 저장 후 이어서 풀 수 있어요.</p>
                            <p>채점 후 AI 분석으로 학습 수준과 취약 단원을 확인해 보세요.</p>
                        </div>
                        <div className="lth-action">
                            {activeTest && (
                                <>
                                    <div className="lth-line">
                                        <b>{activeExpired ? '시험 시간 종료' : activeTest.timerRunning
                                            ? '응시 중' : completedQuestionCount ? '중간 저장' : '시작 대기'}</b>
                                        <span>남은 시간 {formatRemainingTime(remainingSeconds)}</span>
                                    </div>
                                    <progress max={activeTest.totalQuestionCount || 1}
                                        value={completedQuestionCount} aria-label="답안 진행률" />
                                    <div className="lth-answer-stats">
                                        <div className="lth-answer-stat lth-stat-answered">
                                            <span>답안 완료</span>
                                            <strong>{activeTest.answeredCount}</strong>
                                        </div>

                                        <div className="lth-answer-stat lth-stat-unknown">
                                            <span>모르겠어요</span>
                                            <strong>{activeTest.unknownCount}</strong>
                                        </div>

                                        <div className="lth-answer-stat lth-stat-unanswered">
                                            <span>미응답</span>
                                            <strong>{activeTest.unansweredCount}</strong>
                                        </div>
                                    </div>
                                </>
                            )}
                            <button type="button" className="cm-btn cm-primary lth-start lt-next"
                                disabled={isAnalyzing}
                                onClick={activeTest ? handleResumeTest : handleStartTest}>
                                {activeTest ? activeExpired ? '시험 종료 처리 확인' : '이어서 풀기'
                                    : '레벨테스트 시작'}
                            </button>
                        </div>
                    </div>
                    <div className="lth-credit">
                        <LevelTestCreditNotice summary refreshKey={home.completedCount} />
                    </div>
                </section>
                {analysisError && <p role="alert">{analysisError}</p>}
                <LevelTestSubjectHistory
                    key={`${home.completedCount}-${activeTest?.sessionId}-${home.hasPendingAnalysis}`}
                    totalCount={home.submittedCount}
                    onAnalyze={id => {
                        setCanAnalyze(false);
                        setConfirmId(id);
                    }}
                />
            </div>

            {confirmId !== null && (
                <Modal>
                    <div className="cm-dialog-bg cm-show">
                        <div className="cm-dialog lth-confirm" role="dialog" aria-modal="true"
                            aria-label="AI 학습 분석 확인">
                            <h3>AI 학습 분석을 실행할까요?</h3>
                            <LevelTestCreditNotice sessionId={confirmId} onReady={setCanAnalyze} />
                            <div className="lth-confirm-actions">
                                <button type="button" className="cm-btn cm-btn-outline"
                                    onClick={() => setConfirmId(null)}>취소</button>
                                <button type="button" className="cm-btn cm-primary"
                                    disabled={!canAnalyze || isAnalyzing}
                                    onClick={() => handleAnalyze(confirmId)}>분석 실행</button>
                            </div>
                        </div>
                    </div>
                </Modal>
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
