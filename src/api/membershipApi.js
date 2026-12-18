import axiosInstance from "./axiosInstance";

// ========================================
// 1. 현재 이용권 조회
// ========================================
export const getCurrentMembership = async () => {
    const response = await axiosInstance.get(
        "/membership/current"
    );

    return response.data;
};

// ========================================
// 2. 이용 가능한 요금제 목록 조회
// ========================================
export const getMembershipPlans = async () => {
    const response = await axiosInstance.get(
        "/membership/plans"
    );

    return response.data;
};

// ========================================
// 3. 이용 기간 변경 예약
// ========================================
export const changeMembershipPeriod = async (membershipId) => {
    const response = await axiosInstance.post(
        "/membership/change-period",
        null,
        {
            params: { membershipId }
        }
    );

    return response.data;
};

// ========================================
// 4. 구독 해지 예약
// ========================================
export const cancelMembership = async () => {
    const response = await axiosInstance.post(
        "/membership/cancel"
    );

    return response.data;
};

// ========================================
// 5. 개발 전용 테스트 결제
// ========================================
export const requestTestPayment = async (data) => {
    const response = await axiosInstance.post(
        "/membership/payment/test",
        data
    );

    return response.data;
};

// ========================================
// 6. 회원별 결제 내역 조회
// ========================================
export const getPaymentHistory = async () => {
    const response = await axiosInstance.get(
        "/membership/payment/history"
    );

    return response.data;
};

// ========================================
// 7. 결제 상세 내역 조회
// ========================================
export const getPaymentDetail = async (historyId) => {
    const response = await axiosInstance.get(
        `/membership/payment/history/${historyId}`
    );

    return response.data;
};

// ========================================
// 8. 등록된 결제 수단 조회
// ========================================
export const getPaymentCards = async () => {
    const response = await axiosInstance.get(
        "/membership/payment/cards"
    );

    return response.data;
};