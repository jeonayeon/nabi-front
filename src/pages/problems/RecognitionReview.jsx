import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Modal from '../../components/common/Modal';

import ProblemHead, { problemUrl } from './ProblemHead';

/**
 * OCR 인식 결과 확인·수정 (PRB-03 · SCH-03 · GEN-03)
 * URL: /problems/jeongsi/recognition/:submissionId, /problems/naesin/recognition/:submissionId, /problems/general/recognition/:submissionId
 * 정의서: 용택_문제풀이 탭
 * kind('naesin' | 'jeongsi' | 'general')는 App.jsx 라우트에서 넘겨줘요. 머리는 ProblemHead.jsx 공통.
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, tab: "① 업로드" },
  { on: true, tab: "② 인식 확인" },
  { on: false, tab: "③ 결과" },
];
const CHIP_LIST = [
  { on: false, chip: "①1" },
  { on: false, chip: "②2" },
  { on: false, chip: "③3" },
  { on: true, chip: "④4" },
  { on: false, chip: "⑤5" },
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

/* 팝업: 문제를 채점하고 있어요 1 문제 읽기 2 채점하는 중… 3 해설 쓰기 0 */
function PopupModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "420px" }}>
          <h3 style={{ marginBottom: "18px" }}>문제를 채점하고 있어요</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginBottom: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "26px", height: "26px", borderRadius: "50%", background: "var(--ink)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: 700, flexShrink: 0 }}>
                1
              </div>
              <span style={{ fontWeight: 650 }}>문제 읽기</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "26px", height: "26px", borderRadius: "50%", border: "1.5px solid var(--line)", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", flexShrink: 0 }}>
                2
              </div>
              <span className="cm-muted">채점하는 중…</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "26px", height: "26px", borderRadius: "50%", border: "1.5px solid var(--line)", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", flexShrink: 0 }}>
                3
              </div>
              <span className="cm-muted">해설 쓰기</span>
            </div>
          </div>
          <div className="cm-bar-bg" style={{ marginBottom: "10px" }}>
            <div className="cm-bar-fill" style={{ width: "8%", transition: "width 0.4s" }}></div>
          </div>
          <div className="cm-flex-between">
            <span className="cm-muted">0초째 처리 중</span>
            <button className="cm-btn cm-sm cm-btn-outline" onClick={onClose}>취소</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function RecognitionReview({ kind = 'naesin' }) {
  const navigate = useNavigate();

  // URL에서 제출 ID 가져오기
  const { submissionId } = useParams();

  const [modal, setModal] = useState(null); // 열린 팝업 이름

  console.log("학습 유형:", kind);
  console.log("제출 ID:", submissionId);

  return (
    <>
      <ProblemHead kind={kind} onGuide={() => setModal('GuideModal')} />
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card" style={{ background: "var(--accent-soft)", border: "none", marginBottom: "16px" }}>
        <span className="cm-badge cm-badge-dark">확인 필요 1개</span>
        {' '}문제 1 · 보기 ④와 내 답이 흐릿하게 찍혔어요. 사진과 맞는지 확인해 주세요.
      </div>
      <div className="cm-card">
        <div className="cm-tabbar">
          <div className="cm-tab cm-on">문제 1 · 확인 필요</div>
          <div className="cm-tab">문제 2 · 잘 읽었어요</div>
        </div>
        <div className="cm-row">
          <div className="cm-col" style={{ background: "var(--info-bg)", borderRadius: "12px", minHeight: "200px", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)" }}>
            원본 사진
          </div>
          <div className="cm-col" style={{ flex: 2 }}>
            <b>문제</b>
            <div className="cm-card" style={{ margin: "6px 0 14px", background: "var(--info-bg)", border: "none" }}>
              이차방정식 x²－4x+k=0 이 서로 다른 두 실근을 갖도록 하는 자연수 k의 개수는?
            </div>
            <b>보기</b>
            <div style={{ display: "flex", gap: "8px", margin: "8px 0 14px" }}>
              {CHIP_LIST.map((it, i) => (
                <div key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</div>
              ))}
            </div>
            <div className="cm-row">
              <div className="cm-col">
                <b>내 답</b>
                <input className="cm-input" style={{ marginTop: "6px" }} defaultValue="④" />
              </div>
              <div className="cm-col">
                <b>단원 (자동 분류)</b>
                <input className="cm-input" disabled style={{ marginTop: "6px" }} defaultValue="수학 > 이차방정식 > 판별식" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "14px" }}>
        <button className="cm-btn cm-btn-outline" onClick={() => navigate(problemUrl(kind, 'upload'))}>이전</button>
        <button className="cm-btn cm-primary" onClick={() => setModal('PopupModal')}>확인했어요 · 채점하기 (2문제)</button>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
    </>
  );
}
