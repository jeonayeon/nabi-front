import axiosInstance from "./axiosInstance";

// ========================================
// 1. 과목별 약점 분석 조회
// ========================================
export const getWeaknessAnalysis = async (
    subjectCode = "MATH",
    signal
) => {

    const response = await axiosInstance.get(
        "/records/weakness",
        {
            params: {
                subjectCode
            },
            signal
        }
    );

    return response.data;
};