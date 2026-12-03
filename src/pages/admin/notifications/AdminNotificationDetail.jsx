import { useNavigate } from 'react-router-dom';

/**
 * 알림 상세 (수정·삭제·발송)
 * URL: /admin/notifications/detail
 * 정의서: 정회_관리자 탭 (알림은 정회_알림 탭)
 * 프로토타입에 따로 그려진 화면이 없어서 다른 관리자 화면과 같은 모양으로 만든 기본 틀이에요.
 */

export default function AdminNotificationDetail() {
  const navigate = useNavigate();
  const V = { title: '12월 정기 점검 안내', body: '12월 3일(목) 새벽 2시부터 4시까지 서버 점검이 있어요.', at: '2026-12-01T09:00' };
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
      <div className="cm-card" style={{ maxWidth: '720px' }}>
        <div className="cm-flex-between" style={{ marginBottom: '16px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>알림 상세 <span className="cm-badge cm-badge-soft">예약</span></div>
          <span className="cm-small-link" onClick={() => navigate('/admin/notifications/list')}>목록으로</span>
        </div>
        <b>분류</b>
        <select className="cm-input" defaultValue="공지" style={{ margin: '6px 0 14px' }}>
          <option>공지</option>
          <option>학습</option>
          <option>이용권 · 결제</option>
          <option>혜택 · 이벤트</option>
        </select>
        <b>받는 대상</b>
        <select className="cm-input" defaultValue="전체 회원" style={{ margin: '6px 0 14px' }}>
          <option>전체 회원</option>
          <option>무료 회원</option>
          <option>프리미엄 회원</option>
          <option>학년 선택</option>
        </select>
        <b>제목</b>
        <input className="cm-input" placeholder="알림 제목" style={{ margin: '6px 0 14px' }} defaultValue={V.title} />
        <b>내용</b>
        <textarea className="cm-input" rows="5" placeholder="알림 내용" style={{ margin: '6px 0 14px' }} defaultValue={V.body} />
        <b>발송 시각</b>
        <input className="cm-input" type="datetime-local" style={{ margin: '6px 0 14px', maxWidth: '260px' }} defaultValue={V.at} />
        <div className="cm-flex-between">
          <button className="cm-btn cm-sm">삭제</button>
          <span style={{ display: 'flex', gap: '8px' }}>
            <button className="cm-btn">수정 저장</button>
            <button className="cm-btn cm-primary">지금 발송</button>
          </span>
        </div>
      </div>
    </>
  );
}
