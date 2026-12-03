import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * 레벨테스트 문제 풀기 (LVT-02)
 * URL: /level-test/test/:sessionId
 * 정의서: 용택_레벨테스트 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CARD_LIST = [
  { card: "1" },
  { card: "5" },
  { card: "13" },
  { card: "19" },
  { card: "25" },
];
const STEPS_LIST = [
  { no: "1", title: "답 고르기", desc: "보기를 골라 답해요. 번호를 눌러 다른 문항으로 옮겨 갈 수 있어요." },
  { no: "2", title: "모르겠어요", desc: "모르는 문제는 [모르겠어요]를 눌러요. 틀린 것으로 보고 약점 분석에 반영돼요." },
  { no: "3", title: "제출하기", desc: "다 풀면 제출해요. 안 푼 문항이 있으면 한 번 더 알려 드려요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 레벨테스트 풀기, 이렇게 써요 이 화 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">레벨테스트 풀기, 이렇게 써요</h2>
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

/* 팝업: ✕ 제출할까요? 아직 답하지 않은 문항이 15개 있어요 (1번, 2번,  */
function PopupModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>제출할까요?</h3>
          <p className="cm-sub">아직 답하지 않은 문항이 15개 있어요 (1번, 2번, 3번, 4번, 5번, 6번, 7번, 8번, 9번, 10번, 11번, 12번, 13번, 14번, 15번).</p>
          <div style={{ display: "flex", gap: "10px", marginTop: "18px" }}>
            <button className="cm-btn cm-btn-outline" style={{ flex: 1 }} onClick={onClose}>계속 풀기</button>
            <button className="cm-btn cm-primary" style={{ flex: 1 }} onClick={onClose}>제출하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function LevelTestSolve() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-flex-between" style={{ marginBottom: "4px" }}>
        <div>
          <span className="cm-muted">레벨테스트 · 수학</span>
          {' '}
          <span className="cm-badge" style={{ marginLeft: "8px" }}>고1·내신</span>
        </div>
        <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
          <span className="cm-qicon">?</span>
          이용 방법
        </button>
      </div>
      <div className="cm-flex-between" style={{ margin: "10px 0 4px" }}>
        <b>1 / 15</b>
        <span className="cm-muted">제한 15:00 · 지금 6:12</span>
      </div>
      <div className="cm-bar-bg" style={{ marginBottom: "6px" }}>
        <div className="cm-bar-fill" style={{ width: "6.666666666666667%" }}></div>
      </div>
      <div style={{ textAlign: "right", marginBottom: "14px" }}>
        <span className="cm-small-link" onClick={() => navigate('/today')}>중간 저장하고 나가기</span>
      </div>
      <div className="cm-row" style={{ alignItems: "flex-start" }}>
        <div className="cm-col" style={{ flex: 2 }}>
          <div className="cm-card">
            <div className="cm-flex-between" style={{ marginBottom: "10px" }}>
              <span className="cm-badge cm-badge-dark">1번</span>
              <span className="cm-badge cm-badge-soft">다항식</span>
            </div>
            <div style={{ fontWeight: 600, marginBottom: "18px", lineHeight: 1.6 }}>x²-5x+6=0의 두 근을 α, β라고 할 때, α²+β²의 값은?</div>
            {CARD_LIST.map((it, i) => (
              <div key={i} className="cm-card" style={{ padding: "12px 16px", marginBottom: "8px", cursor: "pointer", border: "1.5px solid var(--line)", background: "#fff" }}>
                {it.card}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "14px" }}>
            <span className="cm-small-link">모르겠어요</span>
            <div style={{ display: "flex", gap: "10px" }}>
              <button className="cm-btn cm-btn-outline" disabled>이전</button>
              <button className="cm-btn cm-primary">다음</button>
            </div>
          </div>
        </div>
        <div className="cm-col">
          <div className="cm-card">
            <b>문항목록</b>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: "6px", margin: "12px 0" }}>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", background: "var(--ink)", color: "#fff" }}>
                1
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                2
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                3
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                4
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                5
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                6
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                7
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                8
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                9
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                10
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                11
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                12
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                13
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                14
              </div>
              <div style={{ textAlign: "center", padding: "8px 0", borderRadius: "8px", cursor: "pointer", fontSize: "15px", border: "1px solid var(--line)", color: "var(--muted)" }}>
                15
              </div>
            </div>
            <div className="cm-muted" style={{ fontSize: "13px", lineHeight: 1.7 }}>■ 푼 문항 &nbsp; □ 남은 문항 &nbsp; 점선 = 모르겠어요</div>
            <button className="cm-btn cm-primary" style={{ width: "100%", marginTop: "14px" }} onClick={() => setModal('PopupModal')}>제출하기</button>
          </div>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
    </>
  );
}
