import axiosInstance from "./axiosInstance";

// ========================================
// 1. 월간 풀이 통계 조회
// ========================================
export const getSolutionHistorySummary = async (
    year,
    month,
    signal
) => {
    const response = await axiosInstance.get(
        "/records/history/summary",
        {
            params: {
                year,
                month
            },
            signal
        }
    );

    return response.data;
};


// ========================================
// 2. 날짜별 풀이내역 조회
// ========================================
export const getSolutionHistory = async (
    {
        date,
        learningType,
        subjectCode,
        planType,
        keyword,
        page = 0,
        size = 20
    } = {},
    signal
) => {
    const response = await axiosInstance.get(
        "/records/history",
        {
            params: {
                date,
                learningType,
                subjectCode,
                planType,
                keyword,
                page,
                size
            },
            signal
        }
    );

    return response.data;
};

// ========================================
// 3. 풀이내역 문항 상세 조회
// ========================================
export const getSolutionHistoryDetail = async (
    resultId,
    signal
) => {
    const response = await axiosInstance.get(
        `/records/history/${resultId}`,
        { signal }
    );

    return response.data;
};