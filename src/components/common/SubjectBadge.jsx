import React from 'react';
import '../../styles/subjectBadge.css';

// 과목 코드 및 과목명 통합
const SUBJECT_MAP = {
  KOR: 'KOR',
  KOREAN: 'KOR',
  국어: 'KOR',

  ENG: 'ENG',
  ENGLISH: 'ENG',
  영어: 'ENG',

  MATH: 'MATH',
  수학: 'MATH',
};

const SUBJECT_NAMES = {
  KOR: '국어',
  ENG: '영어',
  MATH: '수학',
};

// 공통 과목 배지
export default function SubjectBadge({
  subject,
  className = '',
}) {
  const value = String(subject ?? '').trim();
  const code = SUBJECT_MAP[value.toUpperCase()];

  // 국어, 영어, 수학 이외에는 기존 텍스트 유지
  if (!code) {
    return <>{subject}</>;
  }

  return (
    <span
      className={`nabi-subject-badge ${className}`.trim()}
      data-subject={code}
    >
      {SUBJECT_NAMES[code]}
    </span>
  );
}