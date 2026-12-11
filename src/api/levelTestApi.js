import axiosInstance from './axiosInstance';

// ========================================
// 1. 레벨테스트 응시 완료 여부 조회
// ========================================
export const getLevelTestStatus = async (signal) => {

  const response = await axiosInstance.get(

    '/level-test/status',

    {
      signal
    }

  );

  return response.data;
};