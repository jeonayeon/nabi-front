import { useState, useEffect } from 'react';
import { useAtom } from 'jotai';
import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../config';
import { tokenAtom } from '../../atoms';



/**
 * 알림 내역
 * URL: /mypage/notiList
 *
 *   프론트 그룹 → category 매핑
 *   study   → PLAN, AI, JOKBO, CONSULT
 *   payment → PAYMENT
 *   inquiry → REPORT, CERT
 *   notice  → NOTICE, SYSTEM
 */



/* ── 칩 필터 ── */
const CHIPS = [
  { key: 'all',     label: '전체' },
  { key: 'study',   label: '학습' },
  { key: 'payment', label: '이용권 · 결제' },
  { key: 'inquiry', label: '문의' },
  { key: 'notice',  label: '공지사항' },
];

/* ── category → 프론트 그룹 ── */
const CATEGORY_GROUP = {
  PLAN: 'study',
  AI: 'study',
  JOKBO: 'study',
  CONSULT: 'study',
  PAYMENT: 'payment',
  REPORT: 'inquiry',
  CERT: 'inquiry',
  NOTICE: 'notice',
  SYSTEM: 'notice',
};

/* ── 그룹별 아이콘 (원본 디자인 그대로) ── */
function NotiIcon({ group }) {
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
  // notice (기본)
  // 확성기
  return (
    <svg aria-hidden="true" {...base}>
      <path className="cm-i-fill" d="M4 10v4h3l8 4V6l-8 4z" />
      <path d="M4 10v4h3l8 4V6l-8 4zM7 14l1 5h3l-1-4M18 9a3 3 0 0 1 0 6" />
    </svg>
  );
}

/* ── 그룹별 한글 라벨 ── */
const GROUP_LABEL = {
  study: '학습',
  payment: '이용권 · 결제',
  inquiry: '문의',
  notice: '공지사항',
};

/* ── 시간 포맷 ── */
function formatTime(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return '방금';
  if (mins < 60) return `${mins}분 전`;
  if (hours < 24) return `${hours}시간 전`;
  if (days < 7) return `${days}일 전`;
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}




export default function MyPageNotiList() {


  const [token, setToken] = useAtom(tokenAtom);
  const navigate = useNavigate();

  const [notiList, setNotiList] = useState([]);
  const [activeChip, setActiveChip] = useState('all');
  

  /* 알림 목록 가져오기 */
  useEffect(() => {
    const fetchList = async () => {
      try {
        const res = await kaxios(token, setToken).post('/member/fcmNoticeListAll');
        setNotiList(res.data);
      } catch (e) {
        console.log('알림 목록 조회 실패', e);
      }
    };
    fetchList();
  }, []);



  /* 칩 필터 적용 */
  const filtered = activeChip === 'all'
    ? notiList
    : notiList.filter(n => CATEGORY_GROUP[n.category] === activeChip);


  /* 5개까지만 보여주고 나머지는 더보기 */
  const [showAll, setShowAll] = useState(false)
  const display = showAll ? filtered : filtered.slice(0, 5) // showAll이 true면 filtered 전체를, false면 filtered에서 앞에 5개만 잘라서 보여준다


  /* 안 읽은 알림 수 */
  const unreadCount = notiList.filter(n => !n.isRead).length;

  /* 알림 클릭 → 읽음 처리 + 이동 */
  const handleClick = async (noti) => {
    if (!noti.isRead) {
      try {
        await kaxios(token, setToken).post('/member/fcmNoticeConfirm', null, {
          params: { notiId: noti.notiId }
        });
        setNotiList(prev => prev.map(n =>
          n.notiId === noti.notiId ? { ...n, isRead: true } : n
        ));
      } catch (e) {
        console.log('읽음 처리 실패', e);
      }
    }
    if (noti.linkUrl) navigate(noti.linkUrl);
  };



  return (
    <div className="cm-stack cm-s24">
      <div className="cm-page-head" style={{ marginBottom: 0 }}>
        <div className="cm-crumb">마이페이지</div>
        <div className="cm-ph-row">
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22"
                stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
                strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
            </span>
            <h1>알림 내역</h1>
            {unreadCount > 0 && (
              <span className="cm-small cm-muted">
                안 읽은 알림 <b className="cm-red">{unreadCount}</b>
              </span>
            )}
          </div>
          <div className="cm-ph-actions">
            <a className="cm-btn cm-sm cm-ghost" onClick={() => navigate('/mypage/notiSetting')}>알림 설정</a>
          </div>
        </div>
      </div>

      {/* 칩 필터 */}
      <div className="cm-chips" role="tablist">
        {CHIPS.map((chip) => (
          <button
            key={chip.key}
            className={`cm-chip${activeChip === chip.key ? ' cm-on' : ''}`}
            aria-selected={activeChip === chip.key}
            role="tab"
            type="button"
            onClick={() => setActiveChip(chip.key)}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* 알림 목록 */}
      <section className="cm-card cm-strong cm-flat nt-page">
        {filtered.length === 0 ? (
          <p className="cm-muted" style={{ padding: '40px 0', textAlign: 'center' }}>알림이 없어요</p>
        ) : (
          display.map((noti) => {
            const group = CATEGORY_GROUP[noti.category] || 'notice';
            return (
              <button
                key={noti.notiId}
                className={`nt-li${noti.isRead ? ' cm-read' : ''}`}
                type="button"
                onClick={() => handleClick(noti)}
              >
                <span>
                  <span className="cm-line-item">
                    <NotiIcon group={group} />
                  </span>
                </span>
                <span className="nt-body">
                  <span className="nt-top">
                    <b className="nt-title">{noti.title}</b>
                    <span className="nt-time">{formatTime(noti.createdAt)}</span>
                  </span>
                  <span className="nt-sub">{GROUP_LABEL[group]} · {noti.content}</span>
                </span>
                {!noti.isRead && <span className="nt-dot"></span>}
              </button>
            );
          })
        )}
      </section>

      {/* 더보기 버튼 */}
      {filtered.length > 5 && (
          <button
            className="cm-btn cm-sm cm-ghost"
            style={{ width: '100%', marginTop: 8 }}
            type="button"
            onClick={() => setShowAll(prev => !prev)}
          >
            {showAll ? '접기 ▲' : `더보기 (${filtered.length - 5}) ▼`}
          </button>
        )}


    </div>
  );
}