import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';

/**
 * 공지사항 목록
 * URL: /admin/notice/list
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const INPUT_LIST = [
  { options: [{ text: "공지 유형 전체" }, { text: "서비스 점검" }, { text: "업데이트" }, { text: "일반" }] },
  { options: [{ text: "공개 상태 전체" }, { text: "게시" }, { text: "비게시" }] },
  { options: [{ text: "등록 기간 전체" }, { text: "최근 7일" }, { text: "최근 30일" }, { text: "최근 3개월" }] },
];
const TR_LIST = [
  { title: "11월 서비스 점검 안내", text: "서비스 점검", text2: "2026.11.10", hasBadgeGood: true, hasBadge: false, hasBadgeSoft: true, hasBadge2: false },
  { title: "AI 채점 결과 화면 개선", text: "업데이트", text2: "2026.11.09", hasBadgeGood: true, hasBadge: false, hasBadgeSoft: false, hasBadge2: true },
  { title: "포인트 적립 정책 변경 안내", text: "일반", text2: "2026.11.05", hasBadgeGood: false, hasBadge: true, hasBadgeSoft: false, hasBadge2: true },
];

/* 팝업: ✕ 확인해 주세요 이 공지를 삭제할까요? 취소 삭제 */
function DeleteModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "400px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3 style={{ marginBottom: "8px" }}>확인해 주세요</h3>
          <p style={{ lineHeight: 1.7 }}>이 공지를 삭제할까요?</p>
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary" onClick={onClose}>삭제</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function AdminNoticeList() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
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
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>공지사항 목록</div>
          <div>
            <span className="cm-badge" style={{ marginRight: "8px" }}>전체 3건</span>
            <button className="cm-btn cm-primary" onClick={() => navigate('/admin/notice/write')}>+ 공지 등록</button>
          </div>
        </div>
        <div className="cm-f-panel ad-fp">
          <div className="cm-f-top">
            <div className="cm-search-box">
              <span className="cm-ic">
                <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <input className="cm-input" placeholder="제목·내용 검색" style={{ paddingLeft: "36px" }} />
            </div>
          </div>
          <div className="cm-f-row">
            {INPUT_LIST.map((it, i) => (
              <select key={i} className="cm-input">
                {it.options.map((x, xi) => (
                  <option key={xi}>{x.text}</option>
                ))}
              </select>
            ))}
          </div>
        </div>
        <table>
          <tbody>
            <tr>
              <th>공지 제목</th>
              <th>공지 유형</th>
              <th>등록일</th>
              <th>공개 상태</th>
              <th>상단 고정</th>
              <th>관리</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i} className="cm-click" onClick={() => navigate('/admin/notice/detail')}>
                <td>
                  <b>{it.title}</b>
                </td>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>
                  {it.hasBadgeGood && (
                    <span className="cm-badge cm-badge-good">게시</span>
                  )}
                  {it.hasBadge && (
                    <span className="cm-badge">비게시</span>
                  )}
                </td>
                <td>
                  {it.hasBadgeSoft && (
                    <span className="cm-badge cm-badge-soft">고정</span>
                  )}
                  {it.hasBadge2 && (
                    <span className="cm-badge">미고정</span>
                  )}
                </td>
                <td>
                  <button className="cm-btn cm-sm cm-btn-outline" style={{ marginRight: "6px" }} onClick={() => navigate('/admin/notice/write')}>수정</button>
                  <button className="cm-btn cm-sm cm-btn-outline" style={{ color: "var(--bad)" }} onClick={() => setModal('DeleteModal')}>삭제</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <nav aria-label="페이지" className="cm-pager ad-pager">
          <button aria-label="이전" disabled type="button">‹</button>
          <button className="cm-on" type="button">1</button>
          <button type="button">2</button>
          <button type="button">3</button>
          <button type="button">4</button>
          <button aria-label="다음" type="button">›</button>
        </nav>
      </div>
      {modal === 'DeleteModal' && <DeleteModal onClose={() => setModal(null)} />}
    </>
  );
}
