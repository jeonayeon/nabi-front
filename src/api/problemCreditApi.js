import axiosInstance from "./axiosInstance";

// 문제풀이 크레딧 정책 및 현재 잔액 조회
export const getProblemCreditPolicy = async (signal) => {

    const response = await axiosInstance.get(
        "/problems/credit-policy",
        { signal }
    );

    return response.data;
};