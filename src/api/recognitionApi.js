import axiosInstance from "./axiosInstance";

// ========================================
// 1. 인식 상태 조회
// ========================================

export const getRecognitionStatus = async (
    submissionId,
    signal
) => {

    const response = await axiosInstance.get(
        `/problems/${submissionId}/recognition/status`,
        { signal }
    );

    return response.data;
};


// ========================================
// 2. 인식 결과 조회
// ========================================

export const getRecognitionResult = async (
    submissionId,
    signal
) => {

    const response = await axiosInstance.get(
        `/problems/${submissionId}/recognition`,
        { signal }
    );

    return response.data;
};


// ========================================
// 3. 원본 파일 조회
// ========================================

export const getOriginalFile = async (
    fileId,
    signal
) => {

    const response = await axiosInstance.get(
        `/problems/files/${fileId}`,
        {
            responseType: "blob",
            signal
        }
    );

    return response.data;
};

// ========================================
// 4. 인식 문항 수정
// ========================================

export const updateQuestion = async (
    submissionId,
    questionId,
    data
) => {

    const response = await axiosInstance.post(
        `/problems/${submissionId}/questions/${questionId}`,
        data
    );

    return response.data;
};

// ========================================
// 5. 개별 문항 AI 재검사
// ========================================

export const retryQuestion = async (
    submissionId,
    questionId
) => {

    const response = await axiosInstance.post(

        `/problems/${submissionId}/recognition/retry`,

        {
            questionId
        },

        {
            timeout: 220000
        }

    );

    return response.data;
};

// ========================================
// 6. 인식 결과 최종 확인
// ========================================

export const confirmRecognition = async (

    submissionId,

    confirmedQuestionIds,

    acknowledgedQuestionIds = []

) => {

    const response = await axiosInstance.post(

        `/problems/${submissionId}/recognition/confirm`,

        {
            confirmedQuestionIds,
            acknowledgedQuestionIds
        }

    );

    return response.data;
};

// ========================================
// 7. 인식 문항별 크레딧 재결제
// ========================================

export const settleRecognitionPayment = async (jobId) => {

    const response = await axiosInstance.post(
        `/problems/recognition/jobs/${jobId}/payment`
    );

    return response.data;
};


// ========================================
// 8. 미완료 인식 작업 조회
// ========================================

export const getOutstandingRecognition = async (signal) => {

    const response = await axiosInstance.get(
        "/problems/recognition/outstanding",
        { signal }
    );

    return response.status === 204
        ? null
        : response.data;
};