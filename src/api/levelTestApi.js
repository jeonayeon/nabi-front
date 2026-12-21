import axiosInstance from "./axiosInstance";

// 1. 레벨테스트 응시 여부 조회 (기존 기능 복구)
export const getLevelTestStatus = async (signal) => {
    const response = await axiosInstance.get(
        "/level-test/status",
        { signal }
    );

    return response.data;
};

// 2. 레벨테스트 응시 조건 조회
export const getLevelTestOptions = async () => {
    const response = await axiosInstance.get(
        "/level-test/options"
    );

    return response.data;
};

// 3. 레벨테스트 시작 및 문제 생성
export const startLevelTest = async (data) => {
    const response = await axiosInstance.post(
        "/level-test/start",
        data,
        {
            timeout: 0
        }
    );

    return response.data;
};


// ========================================
// 4. 레벨테스트 응시 문항 조회
// ========================================

export const getLevelTestSolve = async (sessionId) => {

    const response = await axiosInstance.get(
        `/level-test/${sessionId}`
    );

    return response.data;
};


// ========================================
// 5. 학생 답안 자동 저장
// ========================================

export const saveLevelTestAnswer = async (
    sessionId,
    sessionQuestionId,
    studentAnswer
) => {

    const response = await axiosInstance.put(
        `/level-test/${sessionId}/answers/${sessionQuestionId}`,
        {
            studentAnswer
        }
    );

    return response.data;
};


// ========================================
// 6. 시험 타이머 시작 및 재시작
// ========================================

export const startLevelTestTimer = async (sessionId) => {

    const response = await axiosInstance.post(
        `/level-test/${sessionId}/timer/start`
    );

    return response.data;
};


// ========================================
// 7. 시험 타이머 일시정지
// ========================================

export const pauseLevelTestTimer = async (sessionId) => {

    const response = await axiosInstance.post(
        `/level-test/${sessionId}/timer/pause`
    );

    return response.data;
};


// ========================================
// 8. 시험 타이머 상태 조회
// ========================================

export const getLevelTestTimer = async (sessionId) => {

    const response = await axiosInstance.get(
        `/level-test/${sessionId}/timer`
    );

    return response.data;
};


// ========================================
// 9. 레벨테스트 제출 및 Java 자동 채점
// ========================================

export const submitLevelTest = async (sessionId) => {

    const response = await axiosInstance.post(
        `/level-test/${sessionId}/submit`
    );

    return response.data;
};


// ========================================
// 10. AI 종합 학습 분석
// ========================================

export const analyzeLevelTest = async (sessionId) => {

    const response = await axiosInstance.post(
        `/level-test/${sessionId}/analyze`,
        null,
        {
            timeout: 0
        }
    );

    return response.data;
};

// ========================================
// 11. 레벨테스트 결과 조회
// ========================================

export const getLevelTestResult = async (
    sessionId,
    signal
) => {

    const response = await axiosInstance.get(
        `/level-test/${sessionId}/result`,
        { signal }
    );

    return response.data;
};

// ========================================
// 12. 레벨테스트 홈 화면 조회
// ========================================

export const getLevelTestHome = async (signal) => {

    const response = await axiosInstance.get(
        '/level-test/home',
        { signal }
    );

    return response.data;
};

// ========================================
// 13. 레벨테스트 응시 기록 조회
// ========================================

export const getLevelTestHistory = async (signal) => {

    const response = await axiosInstance.get(
        '/level-test/history',
        { signal }
    );

    return response.data;
};

// ========================================
// 14. 레벨테스트 결과 비교 조회
// ========================================

export const getLevelTestCompare = async (
    sessionId,
    signal
) => {

    const response = await axiosInstance.get(
        '/level-test/compare',
        {
            params: sessionId != null
                ? { sessionId }
                : {},
            signal
        }
    );

    return response.data;
};

// 기존 활성 플랜의 레벨테스트 학습 제안 조회
export const getLevelTestPlanSuggestions = async (planType) => {
    const response = await axiosInstance.get(
        '/level-test/plan/suggestions',
        {
            params: { planType }
        }
    );

    return response.data;
};

// 신규 플랜 생성용 레벨테스트 학습 제안 조회
export const getLevelTestPlanRecommendations = async (planType) => {
    const response = await axiosInstance.get(
        '/level-test/plan/recommendations',
        {
            params: { planType }
        }
    );

    return response.data;
};

// ========================================
// 레벨테스트 AI 분석 예상 크레딧 조회
// ========================================
export const getLevelTestAnalysisCredit = async (
    sessionId = null,
    signal
) => {

    const response = await axiosInstance.get(
        "/level-test/analysis-credit",
        {
            params: sessionId != null
                ? { sessionId }
                : {},
            signal
        }
    );

    return response.data;
};
// 메인 화면은 전체 이력 대신 진행 중인 시험과 과목별 페이지를 조회해요.
export const getActiveLevelTestHome = async (signal) => {
    const response = await axiosInstance.get('/level-test/home/active', { signal });
    return response.data;
};

export const getSubjectHistory = async (subject, page, signal) => {
    const response = await axiosInstance.get('/level-test/history/subject', {
        params: { subject, page },
        signal,
    });
    return response.data;
};
