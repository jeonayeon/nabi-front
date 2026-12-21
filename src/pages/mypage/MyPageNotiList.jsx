import { useState, useEffect } from 'react';
import { useAtom } from 'jotai';
import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../config';
import { tokenAtom } from '../../atoms';
import NotiIcon from '../../components/common/NotiIcon';   // 알림 아이콘 공통 컴포넌트 (Header와 공유)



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

// NotiIcon은 ../../components/common/NotiIcon.jsx 로 분리됨 (Header와 공유)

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
  // deps 빈 배열 = 페이지 최초 진입 시에만 조회 (칩 필터는 프론트에서 filter만 함)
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

  /* 모두 읽음 처리 — 안 읽은 알림이 있을 때만 호출됨 */
  const handleAllConfirm = async () => {
    try {
      const res = await kaxios(token, setToken).post('/member/fcmNoticeAllConfirm');
      if (res.data === true) {
        // 로컬 상태의 모든 알림을 읽음 처리로 바꿔줌
        setNotiList(prev => prev.map(n => ({ ...n, isRead: true })));
      }
    } catch (e) {
      console.log('모두 읽음 처리 실패', e);
    }
  };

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
            {/* 모두 읽음 버튼 — 안 읽은 알림이 있을 때만 */}
            {unreadCount > 0 && (
              <a className="cm-btn cm-sm cm-ghost" onClick={handleAllConfirm}>모두 읽음</a>
            )}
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