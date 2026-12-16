
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { getLevelTestHome } from '../../api/levelTestApi';

/**
 * TOD-01 · 레벨테스트 상태별 안내 배너
 * URL: /today
 *
 * 미응시 / 응시 중 / 분석 대기 /
 * 분석 중 / 응시 완료 상태별 배너 표시
 */


// ========================================
// 공통 표시 함수
// ========================================

function formatRate(value) {

    if (value == null) return '-';

    return `${Number(Number(value).toFixed(2))}%`;
}

function formatDate(value) {

    if (!value) return '-';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '-';
    }

    return `${date.getFullYear()}.`
        + `${String(date.getMonth() + 1).padStart(2, '0')}.`
        + `${String(date.getDate()).padStart(2, '0')}`;
}


export default function LevelTestBanner() {

    const navigate = useNavigate();


    // ========================================
    // 1. 상태 관리
    // ========================================

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState('');

    const [homeData, setHomeData] = useState(null);

    const [reloadCount, setReloadCount] = useState(0);


    // ========================================
    // 2. 레벨테스트 홈 정보 조회
    // ========================================

    useEffect(() => {

        const controller = new AbortController();

        let cancelled = false;

        setLoading(true);
        setError('');
        setHomeData(null);

        const fetchLevelTestHome = async () => {

            try {

                const result = await getLevelTestHome(
                    controller.signal
                );

                if (cancelled) return;

                if (
                    result?.success !== true
                    || typeof result.isTestCompleted !== 'boolean'
                ) {

                    throw new Error(
                        '레벨테스트 응시 정보가 올바르지 않아요.'
                    );
                }

                setHomeData(result);

            } catch (err) {

                if (
                    cancelled
                    || controller.signal.aborted
                ) {
                    return;
                }

                console.error(
                    '레벨테스트 정보 조회 실패',
                    {
                        status: err.response?.status,
                        code: err.code
                    }
                );

                if (err.response?.status === 401) {

                    setError(
                        '로그인이 필요해요. 다시 로그인해 주세요.'
                    );

                } else {

                    setError(
                        err.response?.data?.message
                        || err.message
                        || '레벨테스트 정보를 불러오지 못했어요.'
                    );
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchLevelTestHome();

        return () => {

            cancelled = true;

            controller.abort();
        };

    }, [reloadCount]);


    // ========================================
    // 3. 페이지 이동
    // ========================================

    const handleLevelTest = () => {

        navigate('/level-test');
    };


    const handleViewResult = (sessionId) => {

        if (sessionId == null) return;

        navigate(
            `/level-test/results/${sessionId}`
        );
    };


    // ========================================
    // 4. 조회 중 배너 미표시
    // ========================================

    if (loading) {
        return null;
    }


    // ========================================
    // 5. 조회 오류 화면
    // ========================================

    if (error || !homeData) {

        return (

            <div
                className="cm-card lt-card"
                role="alert"
            >

                <div style={{
                    flex: 1,
                    minWidth: 0
                }}>

                    <b>
                        레벨테스트 정보를 확인하지 못했어요.
                    </b>

                    <div
                        className="cm-muted"
                        style={{ marginTop: '4px' }}
                    >
                        {error}
                    </div>

                </div>

                <button
                    type="button"
                    className="cm-btn cm-btn-outline"
                    onClick={() =>
                        setReloadCount(prev => prev + 1)
                    }
                >
                    다시 불러오기
                </button>

            </div>
        );
    }


    // ========================================
    // 6. 레벨테스트 상태 추출
    // ========================================

    const activeTest = homeData.inProgressTest;

    const recentResult = homeData.recentResult;

    const pendingAnalyses =
        homeData.pendingAnalyses ?? [];

    const pendingTest =
        pendingAnalyses[0] ?? null;


    // ========================================
    // 7. 배너 기본 설정 (미응시)
    // ========================================

    let bannerLabel =
        '맞춤 학습의 첫걸음';

    let bannerTitle =
        '레벨테스트로 나의 학습 수준을 확인해 보세요!';

    let bannerDescription =
        '과목별 실력과 취약 단원을 분석하고 '
        + '나에게 필요한 학습 방향을 확인해요.';

    let bannerMeta =
        '과목당 제한 시간 30분 · 선택 응시';

    let buttonText =
        '레벨테스트 보기 →';

    let bannerType = 'FIRST';


    // ========================================
    // 8. 상태별 배너 구성
    // ========================================

    // 8-1. 진행 중인 시험 우선 표시

    if (homeData.hasInProgressTest && activeTest) {

        bannerType = 'IN_PROGRESS';

        bannerLabel =
            '진행 중인 레벨테스트';

        bannerTitle =
            '아직 완료하지 않은 레벨테스트가 있어요!';

        bannerDescription =
            `${activeTest.gradeName ?? ''} · `
            + `${activeTest.subjectNames?.join('·') ?? ''} · `
            + `${activeTest.goalName ?? ''}`;

        const completedCount =
            (activeTest.answeredCount ?? 0)
            + (activeTest.unknownCount ?? 0);

        bannerMeta =
            `${completedCount}`
            + `/${activeTest.totalQuestionCount ?? 0}문항 진행`;

        buttonText =
            '이어서 풀기 →';


    // 8-2. 채점 완료 및 AI 분석 대기

    } else if (pendingTest) {

        if (pendingTest.status === 'ANALYZING') {

            bannerType = 'ANALYZING';

            bannerLabel =
                'AI 학습 분석 진행 중';

            bannerTitle =
                '레벨테스트 결과를 분석하고 있어요!';

            bannerDescription =
                'AI 분석 상태와 채점 결과를 확인해 보세요.';

            buttonText =
                '분석 상태 확인 →';

        } else {

            bannerType = 'SUBMITTED';

            bannerLabel =
                '레벨테스트 분석 대기';

            bannerTitle =
                '레벨테스트 채점이 완료되었어요!';

            bannerDescription =
                'AI 학습 분석을 진행하고 '
                + '나의 취약 단원과 학습 방향을 확인해요.';

            buttonText =
                '분석 진행하기 →';
        }

        bannerMeta =
            `${pendingTest.subjectNames?.join('·') ?? ''}`
            + ` · 정답률 ${formatRate(pendingTest.scoreRate)}`;


    // 8-3. 레벨테스트 분석 완료

    } else if (
        homeData.isTestCompleted
        && recentResult
    ) {

        bannerType = 'COMPLETED';

        bannerLabel =
            '나의 레벨테스트';

        bannerTitle =
            '최근 레벨테스트 결과를 확인해 보세요!';

        bannerDescription =
            '이전 응시 결과를 확인하거나 '
            + '새로운 테스트로 학습 수준을 점검해요.';

        bannerMeta =
            `최근 응시 ${formatDate(recentResult.startedAt)}`;

        buttonText =
            '레벨테스트 바로가기 →';


    // 8-4. 분석 완료 이력은 있으나
    // 최근 결과 정보가 없는 경우

    } else if (homeData.isTestCompleted) {

        bannerType = 'COMPLETED';

        bannerLabel =
            '나의 레벨테스트';

        bannerTitle =
            '레벨테스트 응시 기록을 확인해 보세요!';

        bannerDescription =
            '이전 결과를 확인하거나 다시 응시할 수 있어요.';

        bannerMeta = '';

        buttonText =
            '레벨테스트 바로가기 →';
    }


    // ========================================
    // 9. 진행률 계산
    // ========================================

    const progressRate = Math.max(
        0,
        Math.min(
            100,
            Number(activeTest?.progressRate) || 0
        )
    );


    // ========================================
    // 10. 배너 화면 출력
    // ========================================

    return (

        <div
            className={
                bannerType === 'COMPLETED'
                    ? 'cm-card lt-card'
                    : 'cm-card lt-card lt-featured-banner'
            }
            style={{ flexWrap: 'wrap' }}
        >

            {/* 레벨테스트 아이콘 */}

            <span className="cm-line-item cm-lg lt-featured-icon">

                <svg
                    aria-hidden="true"
                    fill="none"
                    height="26"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                    width="26"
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


            {/* ====================================
                11. 배너 안내 내용
            ==================================== */}

            <div
                className="lt-featured-content"
                style={{
                    flex: 1,
                    minWidth: 0
                }}
            >

                <span className="lt-featured-label">
                    {bannerLabel}
                </span>

                <b className="lt-featured-title">
                    {bannerTitle}
                </b>

                <div className="lt-featured-description">
                    {bannerDescription}
                </div>


                {/* 진행 중인 시험 진행률 */}

                {bannerType === 'IN_PROGRESS' && (

                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        marginTop: '12px',
                        maxWidth: '400px'
                    }}>

                        <div
                            role="progressbar"
                            aria-label="레벨테스트 진행률"
                            aria-valuenow={progressRate}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            style={{
                                flex: 1,
                                height: '7px',
                                background: '#EEDDD6',
                                borderRadius: '10px',
                                overflow: 'hidden'
                            }}
                        >

                            <div style={{
                                width: `${progressRate}%`,
                                height: '100%',
                                background: '#E5806C',
                                borderRadius: '10px'
                            }} />

                        </div>

                        <b style={{
                            color: '#C66450',
                            fontSize: '13px'
                        }}>
                            {progressRate}%
                        </b>

                    </div>
                )}


                {/* ====================================
                    12. 최근 시험 결과 요약
                ==================================== */}

                {bannerType === 'COMPLETED'
                    && recentResult && (

                    <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '16px 32px',
                        marginTop: '14px',
                        marginBottom: '8px'
                    }}>

                        {/* 최근 응시 과목 */}

                        <div>

                            <div
                                className="cm-muted"
                                style={{ fontSize: '12px' }}
                            >
                                최근 응시 과목
                            </div>

                            <b style={{
                                fontSize: '18px'
                            }}>
                                {recentResult.subjectNames
                                    ?.join('·') || '-'}
                            </b>

                        </div>


                        {/* 최근 정답률 */}

                        <div>

                            <div
                                className="cm-muted"
                                style={{ fontSize: '12px' }}
                            >
                                최근 정답률
                            </div>

                            <b style={{
                                fontSize: '18px'
                            }}>

                                {formatRate(
                                    recentResult.scoreRate
                                )}

                            </b>

                        </div>


                        {/* 학습 수준 */}

                        <div>

                            <div
                                className="cm-muted"
                                style={{ fontSize: '12px' }}
                            >
                                학습 수준
                            </div>

                            <b style={{
                                fontSize: '18px',
                                color: '#C66450'
                            }}>

                                {recentResult.overallLevel
                                    ?? '-'}

                            </b>

                        </div>

                    </div>
                )}


                {/* 추가 안내 정보 */}

                <div
                    className="lt-featured-meta"
                    style={{ marginTop: '8px' }}
                >
                    {bannerMeta}
                </div>

            </div>


            {/* ====================================
                13. 상태별 이동 버튼
            ==================================== */}

            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                flexWrap: 'wrap',
                gap: '8px'
            }}>

                {/* 완료 회원 최근 결과 보기 */}

                {bannerType === 'COMPLETED'
                    && recentResult && (

                    <button
                        type="button"
                        className="cm-btn cm-btn-outline"
                        onClick={() =>
                            handleViewResult(
                                recentResult.sessionId
                            )
                        }
                    >
                        최근 결과 보기
                    </button>
                )}


                {/* 레벨테스트 홈 이동 */}

                <button
                    type="button"
                    className="cm-btn cm-primary lt-featured-button"
                    onClick={handleLevelTest}
                >
                    {buttonText}
                </button>

            </div>

        </div>
    );
}
