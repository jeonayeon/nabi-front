import axiosInstance from "./axiosInstance";

// ========================================
// 1. 내신·모의고사 성적 분석 조회
// ========================================
export const getGradeAnalysis = async (
    gradeType = "SCHOOL",
    signal
) => {

    const response = await axiosInstance.get(
        "/records/grades",
        {
            params: {
                gradeType
            },
            signal
        }
    );

    return response.data;
};