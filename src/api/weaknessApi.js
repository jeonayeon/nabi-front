import axiosInstance from './axiosInstance';

// ========================================
// 1. 회원별 약점 분석 조회
// ========================================

export const getWeakness = async (signal) => {

  const response = await axiosInstance.get(
    '/weakness',
    { signal }
  );

  const data = response.data;

  if (
    data?.success !== true ||
    !Array.isArray(data.units) ||
    !Number.isInteger(data.totalSolvedCount) ||
    !Number.isInteger(data.totalUnresolvedCount) ||
    !Number.isInteger(data.totalRetryableCount)
  ) {
    throw new Error(
      '약점 분석 데이터가 올바르지 않아요.'
    );
  }

  return data;
};