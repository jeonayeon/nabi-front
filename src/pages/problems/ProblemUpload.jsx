import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

import ProblemHead, { KIND_INFO, problemUrl } from './ProblemHead';

/**
 * 사진·PDF 업로드 / 직접 입력 (PRB-02 · SCH-02 · GEN-02)
 * URL: /problems/jeongsi/upload/:studyDayId, /problems/naesin/upload/:studyDayId, /problems/general/upload
 * 정의서: 용택_문제풀이 탭
 * kind('naesin' | 'jeongsi' | 'general')는 App.jsx 라우트에서 넘겨줘요. 머리는 ProblemHead.jsx 공통.
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: true, tab: "① 업로드" },
  { on: false, tab: "② 인식 확인" },
  { on: false, tab: "③ 결과" },
];
const CHIP_LIST = [
  { on: false, chip: "국어" },
  { on: true, chip: "수학" },
  { on: false, chip: "영어" },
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

export default function ProblemUpload({ kind = 'naesin' }) {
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
        <b>과목</b>
        <div style={{ display: "flex", gap: "8px", margin: "10px 0 18px" }}>
          {CHIP_LIST.map((it, i) => (
            <div key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</div>
          ))}
        </div>
        <b>문제 올리기</b>
        <div style={{ border: "1.5px dashed var(--line)", borderRadius: "14px", padding: "28px", textAlign: "center", margin: "10px 0 14px" }}>
          <b>문제 사진이나 파일을 끌어다 놓으세요</b>
          <div className="cm-muted" style={{ margin: "6px 0 12px" }}>jpg · png · pdf, 한 번에 5장까지 · 현재 0장</div>
          <input accept="image/*,.pdf" multiple style={{ display: "none" }} type="file" />
          <button className="cm-btn cm-btn-outline">파일 선택</button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "20px 0 12px" }}>
          <div style={{ flex: 1, height: "1px", background: "var(--line)" }}></div>
          <span className="cm-muted" style={{ fontSize: "13px" }}>또는 직접 입력</span>
          <div style={{ flex: 1, height: "1px", background: "var(--line)" }}></div>
        </div>
        <textarea className="cm-input" placeholder="문제 지문을 그대로 붙여넣거나 입력하세요" rows="4" style={{ resize: "vertical" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "14px" }}>
        <span className="cm-muted" style={{ alignSelf: "center", marginRight: "auto" }}>{KIND_INFO[kind].limitNote}</span>
        <button className="cm-btn cm-primary" onClick={() => navigate(problemUrl(kind, '/recognition/1'))}>인식하기</button>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
