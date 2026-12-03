import { useNavigate } from 'react-router-dom';

/**
 * 알림 관리 목록
 * URL: /admin/notifications/list
 * 정의서: 정회_관리자 탭 (알림은 정회_알림 탭)
 * 프로토타입에 따로 그려진 화면이 없어서 다른 관리자 화면과 같은 모양으로 만든 기본 틀이에요.
 */

/* ---------- 더미 데이터 ---------- */
const NOTI_LIST = [
  { title: '12월 정기 점검 안내', cat: '공지', target: '전체 회원', date: '2026.12.01 09:00', sent: false },
  { title: '기말고사 D-14 응원 이벤트', cat: '혜택 · 이벤트', target: '고1 · 고2', date: '2026.11.19 18:00', sent: true },
  { title: '프리미엄 첫 달 할인', cat: '이용권 · 결제', target: '무료 회원', date: '2026.11.10 12:00', sent: true },
];

export default function AdminNotificationList() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M4 10v4h3l8 4V6l-8 4z" />
                  <path d="M4 10v4h3l8 4V6l-8 4zM7 14l1 5h3l-1-4M18 9a3 3 0 0 1 0 6" />
                </svg>
              </span>
              알림 관리
            </h1>
          </div>
          <p>학생에게 보내는 알림을 작성하고 발송 내역을 관리합니다.</p>
        </div>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: '14px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>알림 목록</div>
          <button className="cm-btn cm-sm cm-primary" onClick={() => navigate('/admin/notifications/write')}>+ 알림 작성</button>
        </div>
        <table>
          <tbody>
            <tr><th>제목</th><th>분류</th><th>대상</th><th>발송일</th><th>상태</th></tr>
            {NOTI_LIST.map((it, i) => (
              <tr key={i} className="cm-click" onClick={() => navigate('/admin/notifications/detail')}>
                <td><b>{it.title}</b></td>
                <td><span className="cm-badge">{it.cat}</span></td>
                <td>{it.target}</td>
                <td>{it.date}</td>
                <td><span className={`cm-badge${it.sent ? ' cm-badge-good' : ' cm-badge-soft'}`}>{it.sent ? '발송 완료' : '예약'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
