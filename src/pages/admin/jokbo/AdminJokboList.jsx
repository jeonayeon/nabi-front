import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';

/**
 * 족보 관리 목록
 * URL: /admin/jokbo/list
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TR_LIST = [
  { text: "서울고등학교", text2: "고1", smallLink: "2026_1학기_국어_중간.pdf", text3: "이지은", text4: "2026.11.17 09:12" },
  { text: "한양중학교", text2: "중2", smallLink: "2026_수학_기말_기출.pdf", text3: "박서준", text4: "2026.11.16 22:45" },
  { text: "대전중학교", text2: "중3", smallLink: "2026_과학_중간고사.pdf", text3: "윤지수", text4: "2026.11.13 18:05" },
];

/* 팝업: ✕ 2026_1학기_국어_중간.pdf 서울고등학교 · 고1 · 이지은 · */
function PopupModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>2026_1학기_국어_중간.pdf</h3>
          <div className="cm-sub">서울고등학교 · 고1 · 이지은 · 2026.11.17 09:12</div>
          <div className="cm-card cm-placeholder-box" style={{ background: "var(--info-bg)", border: "none" }}>
            📄
            <div style={{ marginTop: "10px", fontWeight: 650 }}>2026_1학기_국어_중간.pdf</div>
            <div className="cm-muted" style={{ marginTop: "4px" }}>PDF 미리보기 (실제 파일 연동 시 렌더링)</div>
            <div className="cm-badge" style={{ marginTop: "10px" }}>1 / 8 페이지</div>
          </div>
          <input className="cm-input" placeholder="반려 사유 (반려 시 필수)" style={{ marginTop: "14px" }} />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }} onClick={onClose}>닫기</button>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px", color: "var(--bad)" }} onClick={onClose}>반려</button>
            <button className="cm-btn cm-primary" onClick={onClose}>승인</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 2026_수학_기말_기출.pdf 한양중학교 · 중2 · 박서준 · 2 */
function PopupModal2({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>2026_수학_기말_기출.pdf</h3>
          <div className="cm-sub">한양중학교 · 중2 · 박서준 · 2026.11.16 22:45</div>
          <div className="cm-card cm-placeholder-box" style={{ background: "var(--info-bg)", border: "none" }}>
            📄
            <div style={{ marginTop: "10px", fontWeight: 650 }}>2026_수학_기말_기출.pdf</div>
            <div className="cm-muted" style={{ marginTop: "4px" }}>PDF 미리보기 (실제 파일 연동 시 렌더링)</div>
            <div className="cm-badge" style={{ marginTop: "10px" }}>1 / 8 페이지</div>
          </div>
          <input className="cm-input" placeholder="반려 사유 (반려 시 필수)" style={{ marginTop: "14px" }} />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }} onClick={onClose}>닫기</button>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px", color: "var(--bad)" }} onClick={onClose}>반려</button>
            <button className="cm-btn cm-primary" onClick={onClose}>승인</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 2026_과학_중간고사.pdf 대전중학교 · 중3 · 윤지수 · 20 */
function PopupModal3({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>2026_과학_중간고사.pdf</h3>
          <div className="cm-sub">대전중학교 · 중3 · 윤지수 · 2026.11.13 18:05</div>
          <div className="cm-card cm-placeholder-box" style={{ background: "var(--info-bg)", border: "none" }}>
            📄
            <div style={{ marginTop: "10px", fontWeight: 650 }}>2026_과학_중간고사.pdf</div>
            <div className="cm-muted" style={{ marginTop: "4px" }}>PDF 미리보기 (실제 파일 연동 시 렌더링)</div>
            <div className="cm-badge" style={{ marginTop: "10px" }}>1 / 8 페이지</div>
          </div>
          <input className="cm-input" placeholder="반려 사유 (반려 시 필수)" style={{ marginTop: "14px" }} />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }} onClick={onClose}>닫기</button>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px", color: "var(--bad)" }} onClick={onClose}>반려</button>
            <button className="cm-btn cm-primary" onClick={onClose}>승인</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function AdminJokboList() {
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
                  <path className="cm-i-fill" d="M2 9l10-5 10 5-10 5z" />
                  <path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6" />
                </svg>
              </span>
              학교·족보 관리
            </h1>
          </div>
          <p>서비스에 등록된 학교를 조회·등록·수정하고, 공공데이터와 동기화합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        <div className="cm-tab" onClick={() => navigate('/admin/school/list')}>학교 목록</div>
        <div className="cm-tab cm-on" onClick={() => navigate('/admin/jokbo/list')}>족보 관리</div>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>승인 대기</div>
          <span className="cm-badge">대기 3건</span>
        </div>
        <table>
          <tbody>
            <tr>
              <th>학교명</th>
              <th>학년</th>
              <th>파일명</th>
              <th>업로더</th>
              <th>업로드 일시</th>
              <th>처리</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>
                  <span className="cm-small-link">{it.smallLink}</span>
                </td>
                <td>{it.text3}</td>
                <td>{it.text4}</td>
                <td>
                  <button className="cm-btn cm-sm cm-primary" style={{ marginRight: "6px" }}>승인</button>
                  <button className="cm-btn cm-sm cm-btn-outline">파일 확인 후 처리</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>처리 내역</div>
          <span className="cm-badge">전체 1건</span>
        </div>
        <table>
          <tbody>
            <tr>
              <th>학교명</th>
              <th>학년</th>
              <th>파일명</th>
              <th>업로더</th>
              <th>업로드 일시</th>
              <th>처리 상태</th>
              <th>반려 사유</th>
            </tr>
            <tr>
              <td>강남고등학교</td>
              <td>고2</td>
              <td>영어_1차고사_2026.pdf</td>
              <td>김민아</td>
              <td>2026.11.15 14:30</td>
              <td>
                <span className="cm-badge cm-badge-good">승인</span>
              </td>
              <td>—</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="cm-dialog-bg">
        <div className="cm-dialog">
          <span className="cm-modal-close">✕</span>
          <h3>2026_1학기_국어_중간.pdf</h3>
          <div className="cm-sub">서울고등학교 · 고1 · 이지은 · 2026.11.17 09:12</div>
          <div className="cm-card cm-placeholder-box" style={{ background: "var(--info-bg)", border: "none" }}>
            📄
            <div style={{ marginTop: "10px", fontWeight: 650 }}>2026_1학기_국어_중간.pdf</div>
            <div className="cm-muted" style={{ marginTop: "4px" }}>PDF 미리보기 (실제 파일 연동 시 렌더링)</div>
            <div className="cm-badge" style={{ marginTop: "10px" }}>1 / 8 페이지</div>
          </div>
          <input className="cm-input" placeholder="반려 사유 (반려 시 필수)" style={{ marginTop: "14px" }} />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }}>닫기</button>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px", color: "var(--bad)" }}>반려</button>
            <button className="cm-btn cm-primary">승인</button>
          </div>
        </div>
      </div>
      <div className="cm-dialog-bg">
        <div className="cm-dialog">
          <span className="cm-modal-close">✕</span>
          <h3>2026_수학_기말_기출.pdf</h3>
          <div className="cm-sub">한양중학교 · 중2 · 박서준 · 2026.11.16 22:45</div>
          <div className="cm-card cm-placeholder-box" style={{ background: "var(--info-bg)", border: "none" }}>
            📄
            <div style={{ marginTop: "10px", fontWeight: 650 }}>2026_수학_기말_기출.pdf</div>
            <div className="cm-muted" style={{ marginTop: "4px" }}>PDF 미리보기 (실제 파일 연동 시 렌더링)</div>
            <div className="cm-badge" style={{ marginTop: "10px" }}>1 / 8 페이지</div>
          </div>
          <input className="cm-input" placeholder="반려 사유 (반려 시 필수)" style={{ marginTop: "14px" }} />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }}>닫기</button>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px", color: "var(--bad)" }}>반려</button>
            <button className="cm-btn cm-primary">승인</button>
          </div>
        </div>
      </div>
      <div className="cm-dialog-bg">
        <div className="cm-dialog">
          <span className="cm-modal-close">✕</span>
          <h3>2026_과학_중간고사.pdf</h3>
          <div className="cm-sub">대전중학교 · 중3 · 윤지수 · 2026.11.13 18:05</div>
          <div className="cm-card cm-placeholder-box" style={{ background: "var(--info-bg)", border: "none" }}>
            📄
            <div style={{ marginTop: "10px", fontWeight: 650 }}>2026_과학_중간고사.pdf</div>
            <div className="cm-muted" style={{ marginTop: "4px" }}>PDF 미리보기 (실제 파일 연동 시 렌더링)</div>
            <div className="cm-badge" style={{ marginTop: "10px" }}>1 / 8 페이지</div>
          </div>
          <input className="cm-input" placeholder="반려 사유 (반려 시 필수)" style={{ marginTop: "14px" }} />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }}>닫기</button>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px", color: "var(--bad)" }}>반려</button>
            <button className="cm-btn cm-primary">승인</button>
          </div>
        </div>
      </div>
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal2' && <PopupModal2 onClose={() => setModal(null)} />}
      {modal === 'PopupModal3' && <PopupModal3 onClose={() => setModal(null)} />}
    </>
  );
}
