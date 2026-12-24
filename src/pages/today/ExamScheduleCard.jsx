import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SubjectBadge from '../../components/common/SubjectBadge';

import {
  getTodayDate,
  getExamSchedules,
} from '../../api/todayApi';

import './ExamScheduleCard.css';

/**
 * TOD-04 · 시험 일정 카드
 * 실제 시험 일정 API 연동
 */

// ========================================
// 1. 상수 설정
// ========================================

const EXAM_PAGE_PATH = '/mypage/exam';


// ========================================
// 2. 날짜 변환 및 검증
// ========================================

const parseDate = (value) => {

  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return null;
  }

  const date = new Date(`${value}T00:00:00Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
};


// ========================================
// 3. D-Day 계산
// ========================================

const getDaysDifference = (from, to) => {

  const start = parseDate(from);
  const end = parseDate(to);

  if (!start || !end) {
    return null;
  }

  return Math.round(
    (end.getTime() - start.getTime()) / 86400000
  );
};


// ========================================
// 4. 날짜 표시 형식
// ========================================

const formatDate = (value) => {

  const date = parseDate(value);

  if (!date) return '-';

  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'UTC',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(date);
};


const formatDateRange = (startDate, endDate) => {

  if (!endDate || startDate === endDate) {
    return formatDate(startDate);
  }

  return `${formatDate(startDate)} ~ ${
    formatDate(endDate)
  }`;
};


// ========================================
// 5. 표시할 시험 일정 선택
// ========================================

const selectExamSchedule = (schedules, today) => {

  const candidates = schedules

    .filter(item => {

      if (!item || !parseDate(item.startDate)) {
        return false;
      }

      const endDate =
        item.endDate ?? item.startDate;

      return (
        parseDate(endDate) !== null &&
        endDate >= item.startDate &&
        endDate >= today
      );

    })

    .map(item => {

      const dDay = getDaysDifference(
        today,
        item.startDate
      );

      return {
        ...item,
        endDate: item.endDate ?? item.startDate,
        dDay,

        // 당일 → 진행 중 → 예정 시험
        priority:
          dDay === 0 ? 0 :
          dDay < 0 ? 1 : 2,
      };

    });


  candidates.sort((a, b) =>

    a.priority - b.priority ||

    a.startDate.localeCompare(b.startDate) ||

    a.endDate.localeCompare(b.endDate) ||

    Number(a.scheduleId) - Number(b.scheduleId)

  );

  return candidates[0] ?? null;
};


// ========================================
// 6. 시험 상태별 안내 메시지
// ========================================

const getExamStatus = (dDay) => {

  if (dDay === 0) {

    return {
      label: 'D-DAY',
      type: 'today',
      message:
        '오늘은 시험 시작일이에요. 준비한 실력을 보여주세요!',
    };

  }

  if (dDay < 0) {

    return {
      label: '시험 진행 중',
      type: 'ongoing',
      message:
        '시험 기간이에요. 마지막까지 힘내세요!',
    };

  }

  return {
    label: `D-${dDay}`,
    type: dDay <= 3 ? 'urgent' : 'upcoming',
    message:
      `시험까지 ${dDay}일 남았어요. 차근차근 준비해 보세요!`,
  };
};


// ========================================
// 7. 달력 아이콘
// ========================================

function CalendarIcon({ size = 22 }) {

  return (

    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >

      <rect
        x="3"
        y="5"
        width="18"
        height="16"
        rx="3"
      />

      <path d="M8 3v4M16 3v4M3 10h18" />

      <path d="M8 14h2M14 14h2M8 18h2" />

    </svg>

  );

}


// 정시 시험은 정렬된 과목 일정을 같은 날짜끼리 묶어 표시해요.
function RegularExamSubjects({ subjects, exam }) {
  const groups = new Map();
  for (const subject of subjects) {
    if (!groups.has(subject.date)) groups.set(subject.date, []);
    groups.get(subject.date).push(subject);
  }

  return (
    <div className="esc-subject-list esc-regular-list">
      {!subjects.some(subject => subject.date) && (
        <div className="esc-exam-date">
          {formatDateRange(exam.startDate, exam.endDate)}
        </div>
      )}
      {Array.from(groups, ([date, items]) => (
        <div className="esc-regular-day" key={date ?? 'unregistered'}>
          <div className="esc-exam-date">
            {date ? formatDate(date) : '과목별 날짜 미등록'}
          </div>
          <div className="esc-regular-subjects">
            <span>응시 과목</span>
            {items.map(subject => (
              <SubjectBadge
                key={subject.examSubjectId}
                subject={subject.subjectName || '과목 미등록'}
              />
            ))}
          </div>
        </div>
      ))}
      {!subjects.length && (
        <span className="esc-no-subject">등록된 시험 과목이 없어요.</span>
      )}
    </div>
  );
}

// ========================================
// 8. 시험 일정 컴포넌트
// ========================================

export default function ExamScheduleCard({ planTab }) {
  const isSchool = planTab === 'naesin';
  const examType = isSchool ? 'NAESIN' : 'JEONGSI';
  const label = isSchool ? '내신' : '모의고사·수능';

  const navigate = useNavigate();

  const [schedules, setSchedules] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [reloadCount, setReloadCount] =
    useState(0);

  const today = getTodayDate();


  // ========================================
  // 9. 시험 일정 API 조회
  // ========================================

  useEffect(() => {

    const controller = new AbortController();

    let cancelled = false;

    setLoading(true);
    setError('');

    const fetchSchedules = async () => {

      try {

        const data = await getExamSchedules(
          controller.signal
        );

        if (cancelled) return;

        setSchedules(data);

      } catch (err) {

        if (
          cancelled ||
          controller.signal.aborted
        ) {
          return;
        }

        console.error('시험 일정 조회 실패', {
          status: err.response?.status,
          code: err.code,
        });

        setSchedules([]);

        setError(
          err.response?.status === 401
            ? '로그인이 필요해요.'
            : '시험 일정을 불러오지 못했어요.'
        );

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    };

    fetchSchedules();

    return () => {

      cancelled = true;
      controller.abort();

    };

  }, [reloadCount]);


  // ========================================
  // 10. 시험 데이터 가공
  // ========================================

  const exam = selectExamSchedule(
    schedules.filter(item => item?.examType === examType),
    today
  );

  const status = exam
    ? getExamStatus(exam.dDay)
    : null;


  // 같은 과목도 날짜가 다를 수 있으므로 일정 단위로 표시해요.
  const subjects = (Array.isArray(exam?.subjects) ? exam.subjects : [])
    .filter(Boolean)
    .map(item => ({
      ...item,
      date: parseDate(item.examDate) ? item.examDate : null,
    }))
    .sort((a, b) =>
      (a.date ?? '9999-12-31').localeCompare(b.date ?? '9999-12-31')
      || (a.startTime || '24:00').localeCompare(b.startTime || '24:00')
    );

  const handleGoExam = () => {
    navigate(EXAM_PAGE_PATH);
  };


  // ========================================
  // 11. 화면 렌더링
  // ========================================

  return (

    <div className="exam-schedule-card">

      {/* 카드 헤더 */}

      <div className="cm-flex-between">

        <b>{label} 시험 일정</b>

        <button
          type="button"
          className="cm-btn cm-sm cm-btn-outline esc-link"
          onClick={handleGoExam}
        >
          시험 일정 →
        </button>

      </div>


      {/* 로딩 상태 */}

      {loading && (

        <div
          className="esc-loading"
          aria-busy="true"
          aria-label="시험 일정 불러오는 중"
        >

          <div className="esc-skeleton esc-sk-badge" />

          <div className="esc-skeleton esc-sk-title" />

          <div className="esc-skeleton esc-sk-date" />

          <div className="esc-skeleton esc-sk-subject" />

        </div>

      )}


      {/* 조회 오류 */}

      {!loading && error && (

        <div className="esc-empty" role="alert">

          <b>시험 일정을 확인하지 못했어요.</b>

          <p>{error}</p>

          <button
            type="button"
            className="cm-btn cm-btn-outline"
            onClick={() =>
              setReloadCount(prev => prev + 1)
            }
          >
            다시 불러오기
          </button>

        </div>

      )}


      {/* 예정된 시험이 없는 경우 */}

      {!loading && !error && !exam && (

        <div className="esc-empty">

          <span className="esc-empty-icon">
            <CalendarIcon size={25} />
          </span>

          <b>예정된 {label} 시험이 없어요.</b>

          <p>
            시험 일정을 등록하고
            미리 준비해 보세요.
          </p>

          <button
            type="button"
            className="cm-btn cm-primary"
            onClick={handleGoExam}
          >
            시험 일정 관리
          </button>

        </div>

      )}


      {/* 실제 시험 일정 */}

      {!loading && !error && exam && (

        <div className="esc-exam-panel">

          <div className="esc-panel-header">

            <span
              className={
                `esc-status esc-status-${status.type}`
              }
            >
              {status.label}
            </span>

            <CalendarIcon />

          </div>


          {/* 시험명 */}

          <div className="esc-exam-name">
            {exam.examName}
          </div>


          {isSchool ? (
            <>
              {/* 시험 기간 */}

              <div className="esc-exam-date">

                {formatDateRange(
                  exam.startDate,
                  exam.endDate
                )}

              </div>


              {/* 시험 과목 */}

              <div className="esc-subject-list">

                {subjects.length > 0 ? (

                  subjects.map(subject => {
                    const { date, startTime, endTime } = subject;
                    const state = !date ? '미등록' : date === today
                      ? '오늘' : date < today ? '종료' : '예정';
                    const time = [startTime, endTime]
                      .filter(Boolean).map(value => value.slice(0, 5)).join(' – ');

                    return (
                      <div
                        key={subject.examSubjectId}
                        className={date === today ? 'esc-subject is-today' : 'esc-subject'}
                      >
                        <div>
                          <SubjectBadge
                            subject={subject.subjectName || '과목 미등록'}
                          />
                          <div>{date ? formatDate(date) : '날짜 미등록'}</div>
                          {date && time && <div>{time}</div>}
                        </div>
                        {date && <b>{state}</b>}
                      </div>
                    );
                  })

                ) : (

                  <span className="esc-no-subject">
                    등록된 시험 과목이 없어요.
                  </span>

                )}

              </div>
            </>
          ) : (
            <RegularExamSubjects subjects={subjects} exam={exam} />
          )}

          {/* 시험 상태별 안내 */}

          <div className="esc-message">

            {status.message}

          </div>

        </div>

      )}

    </div>

  );

}