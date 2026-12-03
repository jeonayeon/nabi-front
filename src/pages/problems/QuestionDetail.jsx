import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

import ProblemHead, { problemUrl } from './ProblemHead';

/**
 * 채점 문항 상세 · 틀린 문제 다시 풀기 (PRB-05 · SCH-05 · GEN-05)
 * URL: /problems/jeongsi/results/:attemptId/questions/:questionId, /problems/naesin/results/:attemptId/questions/:questionId, /problems/general/results/:attemptId/questions/:questionId, /problems/jeongsi/retry/:attemptId, /problems/naesin/retry/:attemptId, /problems/general/retry/:attemptId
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
const CHIP_LIST = [
  { chip: "①10" },
  { chip: "②11" },
  { chip: "③12" },
  { chip: "④13" },
  { chip: "⑤14" },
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

export default function QuestionDetail({ kind = 'naesin' }) {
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
      <div className="cm-card">
        <div className="cm-flex-between">
          <b>1번 · 이차방정식 · 근과 계수의 관계</b>
          <span className="cm-small-link" onClick={() => navigate(problemUrl(kind, '/results/1'))}>← 채점 결과</span>
        </div>
        <div className="cm-muted">✓ 맞혔어요 · 정답은 비공개</div>
        <hr className="cm-sep" />
        <div className="cm-row">
          <div className="cm-col" style={{ flex: 2 }}>
            <div className="cm-card" style={{ background: "var(--info-bg)", border: "none" }}>이차방정식 x²－5x+6=0의 두 근을 α, β라 할 때, α²+β²의 값은?</div>
            <div style={{ display: "flex", gap: "8px", margin: "12px 0", flexWrap: "wrap" }}>
              {CHIP_LIST.map((it, i) => (
                <div key={i} className="cm-chip">{it.chip}</div>
              ))}
            </div>
            <div className="cm-row">
              <div className="cm-col">
                <b>내 답</b>
                <div className="cm-card" style={{ marginTop: "6px" }}>④13</div>
              </div>
              <div className="cm-col">
                <b>정답</b>
                <div className="cm-card" style={{ marginTop: "6px", color: "var(--muted)" }}>비공개 · 다시 풀거나 해설을 보면 공개돼요</div>
              </div>
            </div>
            <div className="cm-card" style={{ marginTop: "14px" }}>
              <b>필요하면 힌트를 펼쳐보세요</b>
              <div className="cm-ritem">
                <span>힌트 1 · 접근 방향</span>
                <button className="cm-btn cm-sm cm-btn-outline">힌트 보기</button>
              </div>
              <div className="cm-ritem">
                <span>힌트 2 · 핵심 개념</span>
                <button className="cm-btn cm-sm cm-btn-outline" disabled>힌트 보기</button>
              </div>
            </div>
            <div style={{ textAlign: "right", marginTop: "14px" }}>
              <button className="cm-btn cm-btn-outline">해설·정답 보기</button>
            </div>
          </div>
          <div className="cm-col">
            <div className="cm-card">
              <b>AI에게 묻기</b>
              <div className="cm-muted" style={{ marginBottom: "10px" }}>정답 비공개 · 이 문제를 보고 답해요</div>
              <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", fontSize: "13px" }}>
                이 문제를 보고 답해요. 정답은 열기 전까지 알려주지 않아요. 막힌 부분을 말해 주면 힌트부터 같이 찾아요.
              </div>
              <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
                <span className="cm-badge" style={{ width: "fit-content", cursor: "pointer" }}>어디서부터 시작하면 돼요?</span>
                {' '}
                <span className="cm-badge" style={{ width: "fit-content", cursor: "pointer" }}>이 문제 핵심 개념이 뭐예요?</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
