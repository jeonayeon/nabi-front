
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
