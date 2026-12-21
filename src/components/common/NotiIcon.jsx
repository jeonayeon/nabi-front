/**
 * 알림 그룹별 아이콘 (공통)
 * - Header 드롭다운 + 마이페이지 알림 내역에서 같이 사용
 * - group: 'study' | 'payment' | 'inquiry' | 'notice'
 */
export default function NotiIcon({ group }) {
  const base = { fill: 'none', height: 18, width: 18, stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: 1.8, viewBox: '0 0 24 24' };

  if (group === 'study') {
    // 시계
    return (
      <svg aria-hidden="true" {...base}>
        <circle className="cm-i-fill" cx="12" cy="12" r="8.5" />
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </svg>
    );
  }
  if (group === 'payment') {
    // 카드
    return (
      <svg aria-hidden="true" {...base}>
        <rect className="cm-i-fill" height="3" width="18" x="3" y="9" />
        <rect height="14" rx="2" width="18" x="3" y="5" />
        <path d="M3 9h18M3 12h18M7 16h4" />
      </svg>
    );
  }
  if (group === 'inquiry') {
    // 편지
    return (
      <svg aria-hidden="true" {...base}>
        <rect className="cm-i-fill" height="13" rx="2" width="18" x="3" y="5.5" />
        <rect height="13" rx="2" width="18" x="3" y="5.5" />
        <path d="M3.5 7l8.5 6 8.5-6" />
      </svg>
    );
  }
  // notice (기본) — 확성기
  return (
    <svg aria-hidden="true" {...base}>
      <path className="cm-i-fill" d="M4 10v4h3l8 4V6l-8 4z" />
      <path d="M4 10v4h3l8 4V6l-8 4zM7 14l1 5h3l-1-4M18 9a3 3 0 0 1 0 6" />
    </svg>
  );
}
