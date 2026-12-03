import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * TOD-05 · 취약 단원 및 오답노트 이동
 * URL: /today
 * 정의서: 용택_오늘의 학습 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* 팝업: ✕ 이차방정식 판별식 오답노트 · 다시 풀기 · 1/2문제 이차방정식 x */
function PopupModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>이차방정식 판별식</h3>
          <p className="cm-sub">오답노트 · 다시 풀기 · 1/2문제</p>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none" }}>
            이차방정식 x²－4x+k=0 이 서로 다른 두 실근을 가지도록 하는 자연수 k의 최댓값을 구하시오. (단, k는 10 이하의 자연수)
          </div>
          <b style={{ display: "block", margin: "14px 0 6px" }}>내 답</b>
          <input className="cm-input" placeholder="답을 입력해요" />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }} onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary">제출하고 채점하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 빈칸 추론 31번 오답노트 · 다시 풀기 · 1/1문제 영어 › 빈칸 */
function PopupModal2({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>빈칸 추론 31번</h3>
          <p className="cm-sub">오답노트 · 다시 풀기 · 1/1문제</p>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none" }}>영어 › 빈칸 추론 관련 문제예요.</div>
          <b style={{ display: "block", margin: "14px 0 6px" }}>내 답</b>
          <input className="cm-input" placeholder="답을 입력해요" />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }} onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary">제출하고 채점하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function WeaknessReview() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-card">
        <div className="cm-flex-between">
          <b>약점 보완</b>
          <span className="cm-small-link" onClick={() => navigate('/records/weakness')}>약점 분석 →</span>
        </div>
        <div className="cm-muted" style={{ margin: "8px 0 10px" }}>정답률이 낮은 단원의 오답부터 골랐어요 · 매주 월요일에 업데이트돼요</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", padding: "12px" }}>
            <b style={{ fontSize: "14px" }}>이차방정식 · 판별식</b>
            <div className="cm-muted" style={{ margin: "4px 0 10px" }}>정답률 42% · 오답 2개</div>
            <button className="cm-btn cm-sm cm-btn-outline" style={{ width: "100%" }} onClick={() => setModal('PopupModal')}>오답 2문제 풀기</button>
          </div>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", padding: "12px" }}>
            <b style={{ fontSize: "14px" }}>빈칸 추론 · 장문</b>
            <div className="cm-muted" style={{ margin: "4px 0 10px" }}>정답률 55% · 오답 1개</div>
            <button className="cm-btn cm-sm cm-btn-outline" style={{ width: "100%" }} onClick={() => setModal('PopupModal2')}>오답 1문제 풀기</button>
          </div>
        </div>
      </div>
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal2' && <PopupModal2 onClose={() => setModal(null)} />}
    </>
  );
}
