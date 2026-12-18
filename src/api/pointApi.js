import axiosInstance from "./axiosInstance";

// ========================================
// 1. 포인트 요약 정보 조회
// ========================================
export const getPointSummary = async () => {
    const response = await axiosInstance.get(
        "/point/summary"
    );

    return response.data;
};

// ========================================
// 2. 포인트 적립 및 사용 내역 조회
// ========================================
export const getPointHistory = async (
    type = "ALL",
    page = 0,
    size = 10
) => {
    const response = await axiosInstance.get(
        "/point/history",
        {
            params: {
                type,
                page,
                size
            }
        }
    );

    return response.data;
};