import axiosInstance from "./axiosInstance";

// ========================================
// 1. AI 채점 요청
// ========================================
export const requestGrading = async (
    submissionId,
    requestKey
) => {
    const response = await axiosInstance.post(
        `/problems/${submissionId}/grading`,
        { requestKey },
        { timeout: 850000 }
    );

    return response.data;
};

// ========================================
// 2. 채점 결과 조회
// ========================================
export const getGradingResult = async (
    submissionId,
    signal
) => {
    const response = await axiosInstance.get(
        `/problems/${submissionId}/grading/result`,
        { signal }
    );

    return response.data;
};