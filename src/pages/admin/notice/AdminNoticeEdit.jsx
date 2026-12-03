import { useNavigate } from 'react-router-dom';

/**
 * 공지사항 수정 — 작성 화면과 같은 입력 칸 (지금 값이 채워진 상태로 열면 돼요)
 * URL: /admin/notice/edit
 * 정의서: 정회_관리자 탭 · 비고: 수정·삭제가 같은 POST /admin/notices/{id}라 확인 필요
 */

export default function AdminNoticeEdit() {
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
              공지사항 관리
            </h1>
          </div>
          <p>공지사항을 작성·게시하고 노출 기간을 관리합니다.</p>
        </div>
      </div>
      <div className="cm-row">
        <div className="cm-col cm-card" style={{ flex: 2 }}>
          <div className="cm-section-title">공지 등록</div>
          <b>
            제목{' '}
            <span style={{ color: "#c0493c" }}>*</span>
          </b>
          <input className="cm-input" placeholder="공지 제목을 입력하세요" style={{ margin: "6px 0 14px" }} />
          {' '}
          <b>
            본문{' '}
            <span style={{ color: "#c0493c" }}>*</span>
          </b>
          <textarea className="cm-input" placeholder="공지 내용을 입력하세요" rows="8" style={{ margin: "6px 0 14px" }} />
          <b>첨부 이미지</b>
          <input className="cm-input" style={{ marginTop: "6px" }} type="file" />
        </div>
        <div className="cm-col cm-card">
          <div className="cm-section-title">게시 설정</div>
          <b>공지 유형</b>
          <select className="cm-input" style={{ margin: "6px 0 14px" }}>
            <option>서비스 점검</option>
            <option>업데이트</option>
            <option>일반</option>
          </select>
          {' '}
          <b>공개 설정</b>
          <select className="cm-input" style={{ margin: "6px 0 14px" }}>
            <option>게시</option>
            <option>비게시</option>
          </select>
          {' '}
          <b>상단 고정</b>
          <select className="cm-input" style={{ margin: "6px 0 14px" }}>
            <option>미고정</option>
            <option>고정</option>
          </select>
          {' '}
          <b>게시 시작일</b>
          <input className="cm-input" style={{ margin: "6px 0 14px" }} type="date" />
          {' '}
          <b>게시 종료일</b>
          <input className="cm-input" style={{ margin: "6px 0" }} type="date" />
        </div>
      </div>
      <div style={{ textAlign: "right", marginTop: "16px" }}>
        <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }} onClick={() => navigate('/admin/notice/list')}>취소</button>
        <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }}>학생 화면 미리보기</button>
        <button className="cm-btn cm-primary" onClick={() => navigate('/admin/notice/list')}>저장</button>
      </div>
    </>
  );
}
