import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

import ProblemHead, { problemUrl } from './ProblemHead';

/**
 * 채점 통계·문항별 결과 (PRB-04 · SCH-04 · GEN-04)
 * URL: /problems/jeongsi/results/:attemptId, /problems/naesin/results/:attemptId, /problems/general/results/:attemptId
 * 정의서: 용택_문제풀이 탭
 * kind('naesin' | 'jeongsi' | 'general')는 App.jsx 라우트에서 넘겨줘요. 머리는 ProblemHead.jsx 공통.
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, tab: "① 업로드" },
  { on: false, tab: "② 인식 확인" },
  { on: true, tab: "③ 결과" },
];
const CARD_LIST = [
  { borderColor: "var(--line)", title: "1", color: "var(--good)", text: "✓ 정답" },
  { borderColor: "var(--line)", title: "2", color: "var(--good)", text: "✓ 정답" },
  { borderColor: "var(--bad)", title: "3", color: "var(--bad)", text: "✗ 오답" },
  { borderColor: "var(--line)", title: "4", color: "var(--good)", text: "✓ 정답" },
  { borderColor: "var(--line)", title: "5", color: "var(--good)", text: "✓ 정답" },
  { borderColor: "var(--bad)", title: "6", color: "var(--bad)", text: "✗ 오답" },
  { borderColor: "var(--line)", title: "7", color: "var(--good)", text: "✓ 정답" },
  { borderColor: "var(--line)", title: "8", color: "var(--good)", text: "✓ 정답" },
  { borderColor: "var(--bad)", title: "9", color: "var(--bad)", text: "✗ 오답" },
  { borderColor: "var(--line)", title: "10", color: "var(--good)", text: "✓ 정답" },
];
const DIV_LIST = [
  { text: "3번 문제", badge: "이차함수 · 최댓값과 최솟값" },
  { text: "6번 문제", badge: "이차부등식 · 이차부등식의 해" },
  { text: "9번 문제", badge: "도형의 방정식 · 원의 방정식" },
];
const STEPS_LIST = [
  { no: "1", title: "과목 고르고 문제 올리기", desc: "과목을 고른 뒤 문제 사진·PDF를 올리거나 문제를 직접 붙여 넣어요." },
  { no: "2", title: "인식 결과 확인", desc: "AI가 읽은 문제와 내 답을 확인하고, 틀리게 읽힌 부분은 고쳐요." },
  { no: "3", title: "채점 결과 보기", desc: "채점 결과와 풀이를 보고, 틀린 문제는 오답노트에 저장돼요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 문제풀이, 이렇게 써요 이 화면에서  */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">문제풀이, 이렇게 써요</h2>
          <p className="gd-sub">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="gd-steps">
            {STEPS_LIST.map((it, i) => (
              <li key={i}>
                <span className="gd-no">{it.no}</span>
                <div>
                  <b>{it.title}</b>
                  <div className="gd-desc">{it.desc}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="gd-note">안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.</p>
          <div className="gd-foot">
            <label className="gd-check">
              <input type="checkbox" />
              {' '}다시 보지 않기
            </label>
            <button className="cm-btn cm-primary" onClick={onClose}>시작하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 안내 오답 3문제는 오답노트에 자동으로 저장됐어요. 준비되면 다시 풀 */
function ConfirmModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "420px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3 style={{ marginBottom: "8px" }}>안내</h3>
          <p style={{ lineHeight: 1.7, whiteSpace: "pre-line" }}>오답 3문제는 오답노트에 자동으로 저장됐어요. 준비되면 다시 풀어봐요.</p>
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-primary" onClick={onClose}>확인</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function GradingResult({ kind = 'naesin' }) {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <ProblemHead kind={kind} onGuide={() => setModal('GuideModal')} />
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card" style={{ background: "var(--accent-soft)", border: "none" }}>
        <b>채점이 완료되었어요!</b>
        <div className="cm-muted">수학 · 2학기 기말고사 대비</div>
      </div>
      <div className="cm-row" style={{ margin: "16px 0" }}>
        <div className="cm-col cm-stat-hl" style={{ flex: 1.3 }}>
          <div className="cm-muted">정답률</div>
          <div className="cm-number">70%</div>
          <div className="cm-muted">10문제 중 7문제 정답</div>
        </div>
        <div className="cm-col cm-stat-box">
          <div className="cm-muted">오답 · 재풀이 대상</div>
          <div className="cm-number" style={{ color: "var(--bad)" }}>3문제</div>
          <div className="cm-muted">해설은 언제든 볼 수 있어요</div>
        </div>
      </div>
      <div className="cm-card">
        <div className="cm-section-title">문제별 결과</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(10,1fr)", gap: "8px", marginBottom: "14px" }}>
          {CARD_LIST.map((it, i) => (
            <div key={i} className="cm-card" style={{ textAlign: "center", padding: "12px 4px", cursor: "pointer", borderColor: it.borderColor }} onClick={() => navigate(problemUrl(kind, '/results/1/questions/1'))}>
              <b>{it.title}</b>
              <div style={{ color: it.color, fontSize: "12px" }}>{it.text}</div>
            </div>
          ))}
        </div>
        <div className="cm-muted">틀린 단원</div>
        <div style={{ marginTop: "6px" }}>
          {DIV_LIST.map((it, i) => (
            <div key={i} className="cm-flex-between" style={{ padding: "5px 0" }}>
              <span>{it.text}</span>
              <span className="cm-badge">{it.badge}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "14px" }}>
        <button className="cm-btn cm-btn-outline" onClick={() => setModal('ConfirmModal')}>오답노트에 저장하고 마치기</button>
        <button className="cm-btn cm-primary" onClick={() => navigate(problemUrl(kind, '/results/1/questions/1'))}>틀린 문제 다시 풀기 →</button>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'ConfirmModal' && <ConfirmModal onClose={() => setModal(null)} />}
    </>
  );
}
