import axiosInstance from './axiosInstance';
import { baseUrl } from '../config';

// ========================================
// 1. 플랜 유형별 API 경로
// ========================================

const PLAN_CONFIG = {
  naesin: {
    path: '/naesinPlaner',
    type: 'NAESIN',
  },
  jeongsi: {
    path: '/jeongsiPlaner',
    type: 'JEONGSI',
  },
};

const getPlanConfig = (planTab) => {

  const config = PLAN_CONFIG[planTab];

  if (!config) {
    throw new Error('올바르지 않은 플랜 유형입니다.');
  }

  return config;
};

// ========================================
// 2. 한국 시간 기준 오늘 날짜
// ========================================

export const getTodayDate = () => {

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const date = Object.fromEntries(
    parts.map(part => [part.type, part.value])
  );

  return `${date.year}-${date.month}-${date.day}`;
};

// ========================================
// 3. 진행 중인 플랜 여부 조회
// ========================================

export const getActivePlanStatus = async (
  planTab,
  signal
) => {

  const config = getPlanConfig(planTab);

  const response = await axiosInstance.get(
    `${config.path}/isActive`,
    {
      baseURL: baseUrl,
      params: planTab === 'naesin'
        ? { type: config.type }
        : {},
      signal,
    }
  );

  if (typeof response.data !== 'boolean') {
    throw new Error('플랜 상태 정보가 올바르지 않아요.');
  }

  return response.data;
};

// ========================================
// 4. 오늘의 학습 과제 조회
// ========================================

export const getTodayTasks = async (
  planTab,
  date,
  signal
) => {

  const config = getPlanConfig(planTab);

  // 진행 중인 플랜이 있는지 먼저 확인
  const hasActivePlan = await getActivePlanStatus(
    planTab,
    signal
  );

  // 플랜이 없는 신규 회원 처리
  if (!hasActivePlan) {

    return {
      hasActivePlan: false,
      planId: null,
      planName: null,
      studyList: [],
    };

  }

  const params = { date };

  if (planTab === 'naesin') {
    params.type = config.type;
  }

  const response = await axiosInstance.get(
    `${config.path}/week`,
    {
      baseURL: baseUrl,
      params,
      signal,
    }
  );

  const data = response.data;

  if (!Array.isArray(data?.studyList)) {
    throw new Error('학습 과제 정보가 올바르지 않아요.');
  }

  // 주간 과제 중 오늘 날짜만 추출
  const studyList = data.studyList.filter(
    item => item.studyDate === date
  );

  return {
    hasActivePlan: true,
    planId: data.planId,
    planName: data.planName,
    studyList,
  };
};

// 주간 목록에서 생략되는 단계와 메모는 첫 펼침 시 조회
export const getTodayTaskDetail = async (planTab, studyId, signal) => {
  const { path } = getPlanConfig(planTab);
  const { data } = await axiosInstance.get(`${path}/study/detail`, {
    baseURL: baseUrl,
    params: { studyId },
    signal,
  });

  if (data?.studyId !== studyId) {
    throw new Error('학습 상세 정보가 올바르지 않아요.');
  }

  return data;
};

// ========================================
// 5. 학습 완료 및 완료 취소
// ========================================

export const updateTodayTaskChecked = async (
  planTab,
  studyId,
  checked
) => {

  const config = getPlanConfig(planTab);

  const response = await axiosInstance.post(
    `${config.path}/check`,
    null,
    {
      baseURL: baseUrl,
      params: {
        studyId,
        checked,
      },
    }
  );

  if (response.data !== 1) {
    throw new Error('학습 완료 상태를 저장하지 못했어요.');
  }

  return response.data;
};

// ========================================
// 6. 오늘의 학습 통계 조회
// ========================================

export const getTodayStatistics = async (signal) => {

  const response = await axiosInstance.get(
    '/today/statistics',
    { signal }
  );

  const data = response.data;

  if (
    data?.success !== true ||
    !data.summary ||
    !data.schoolScore ||
    !data.mockScore ||
    !Array.isArray(data.weekly) ||
    data.weekly.length !== 7
  ) {
    throw new Error(
      '학습 통계 응답 데이터가 올바르지 않아요.'
    );
  }

  return data;
};

// ========================================
// 7. 회원별 시험 일정 조회
// ========================================

export const getExamSchedules = async (signal) => {

  const response = await axiosInstance.get(
    '/mypage/exam/schedule/list',
    {
      baseURL: baseUrl,
      signal,
    }
  );

  if (!Array.isArray(response.data)) {
    throw new Error(
      '시험 일정 데이터가 올바르지 않아요.'
    );
  }

  return response.data;
};

// ========================================
// 8. 회원별 입시 목표 조회
// ========================================

export const getAdmissionGoals = async (signal) => {

  const response = await axiosInstance.get(
    '/mypage/goal',
    {
      baseURL: baseUrl,
      signal,
    }
  );

  const data = response.data;

  // 목표를 등록하지 않은 회원
  if (
    data == null ||
    data === '' ||
    data === 'null'
  ) {
    return {
      goals: [],
      updatedAt: null,
    };
  }

  if (typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('입시 목표 응답이 올바르지 않아요.');
  }

  // JSON 문자열을 배열로 변환
  let goals;

  try {
    goals = typeof data.univ === 'string'
      ? JSON.parse(data.univ)
      : data.univ ?? [];

  } catch {
    throw new Error('입시 목표 JSON 형식이 올바르지 않아요.');
  }

  if (!Array.isArray(goals)) {
    throw new Error('입시 목표 목록이 올바르지 않아요.');
  }

  // 학교 및 학과 데이터 정리
  const normalizedGoals = goals
    .map(item => ({
      univ: typeof item?.univ === 'string'
        ? item.univ.trim()
        : '',

      major: typeof item?.major === 'string'
        ? item.major.trim()
        : '',
    }))
    .filter(item => item.univ || item.major);

  return {
    goals: normalizedGoals,
    updatedAt: data.updatedAt ?? null,
  };
};

// ========================================
// 플랜 연계 문제풀이 홈 조회
// ========================================

// 날짜 이동 (시간대 차이 방지)
const shiftStudyDate = (date, days) => {

  const value = new Date(`${date}T00:00:00Z`);

  value.setUTCDate(value.getUTCDate() + days);

  return value.toISOString().slice(0, 10);
};


// 주간 플랜 데이터 조회
const getPlanWeekData = async (
  planTab,
  date,
  signal
) => {

  const config = getPlanConfig(planTab);

  const params = { date };

  if (planTab === 'naesin') {
    params.type = config.type;
  }

  const response = await axiosInstance.get(
    `${config.path}/week`,
    {
      baseURL: baseUrl,
      params,
      signal,
    }
  );

  const data = response.data;

  if (
    !Array.isArray(data?.studyList) ||
    !data.planId ||
    !data.weekStart
  ) {
    throw new Error('플랜 정보가 올바르지 않아요.');
  }

  return data;
};


// 정시·내신 문제풀이 홈 조회
export const getPlanTodayLearning = async (
  planTab,
  date,
  signal
) => {

  const hasActivePlan = await getActivePlanStatus(
    planTab,
    signal
  );

  // 진행 중인 플랜 없음
  if (!hasActivePlan) {

    return {
      hasActivePlan: false,
      planId: null,
      planName: null,
      planEndDate: null,
      endExamDate: null,
      todayTasks: [],
      overdueTasks: [],
    };

  }

  // 이번 주 플랜 조회
  const currentWeek = await getPlanWeekData(
    planTab,
    date,
    signal
  );

  const threeDaysAgo = shiftStudyDate(date, -3);

  const yesterday = shiftStudyDate(date, -1);

  let allTasks = [...currentWeek.studyList];

  // 최근 3일이 지난주에 포함되는 경우
  if (threeDaysAgo < currentWeek.weekStart) {

    const previousWeek = await getPlanWeekData(
      planTab,
      threeDaysAgo,
      signal
    );

    // 조회 도중 플랜이 변경된 경우
    if (previousWeek.planId !== currentWeek.planId) {
      throw new Error('플랜이 변경됐어요. 다시 조회해 주세요.');
    }

    allTasks = [
      ...previousWeek.studyList,
      ...allTasks,
    ];

  }

  // 중복 학습 과제 제거
  const uniqueTasks = [
    ...new Map(
      allTasks.map(item => [item.studyId, item])
    ).values()
  ];

  // 오늘의 할 일
  const todayTasks = uniqueTasks.filter(
    item => item.studyDate === date
  );

  // 최근 3일간 완료하지 않은 할 일
  const overdueTasks = uniqueTasks

    .filter(item =>
      item.studyDate >= threeDaysAgo &&
      item.studyDate <= yesterday &&
      item.checked === false
    )

    .sort((a, b) =>
      a.studyDate.localeCompare(b.studyDate) ||
      a.studyId - b.studyId
    );

  return {
    hasActivePlan: true,
    planId: currentWeek.planId,
    planName: currentWeek.planName,
    planEndDate: currentWeek.planEndDate,
    endExamDate: currentWeek.endExamDate,
    todayTasks,
    overdueTasks,
  };
};