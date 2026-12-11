import axiosInstance from './axiosInstance';

// ========================================
// 1. 오답노트 목록 조회
// ========================================
export const getWrongNotes = async (
  filters = {},
  signal
) => {
  const response = await axiosInstance.get(
    '/wrong-notes',
    {
      params: filters,
      signal,
    }
  );

  return response.data;
};

// ========================================
// 2. 오답노트 상세 조회
// ========================================
export const getWrongNoteDetail = async (
  wrongNoteId,
  signal
) => {
  const response = await axiosInstance.get(
    `/wrong-notes/${wrongNoteId}`,
    {
      signal,
    }
  );

  return response.data;
};

// ========================================
// 3. 오답노트 재풀이 및 채점
// ========================================
export const retryWrongNote = async (
  wrongNoteId,
  studentAnswer,
  studentSolution,
  expectedRetryCount
) => {

  const response = await axiosInstance.post(

    `/wrong-notes/${wrongNoteId}/retry`,

    {
      studentAnswer,
      studentSolution: studentSolution || null,
      expectedRetryCount
    },

    {
      timeout: 220000
    }

  );

  return response.data;
};