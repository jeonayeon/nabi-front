import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * 레벨테스트 결과 (LVT-03)
 * URL: /level-test/results/:sessionId
 * 정의서: 용택_레벨테스트 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const STAT_BOX_LIST = [
  { desc: "지금 수준", fontSize: "17px", number: "고1 중상", desc2: "학년 기준 5단계 중 4" },
  { desc: "정답률", fontSize: null, number: "67%", desc2: "15문항 중 10개" },
  { desc: "걸린 시간", fontSize: "17px", number: "9분 40초", desc2: "제한 15분" },
  { desc: "모르겠어요", fontSize: null, number: "3문항", desc2: "약점에 반영" },
];
const LOCKBOX_LIST = [
  { title: "다항식", width: "90%", desc: "9/10", title2: "90%" },
  { title: "이차방정식", width: "45%", desc: "5/11", title2: "45%" },
  { title: "방정식과 부등식", width: "55%", desc: "—", title2: "55%" },
  { title: "도형의 방정식", width: "40%", desc: "—", title2: "40%" },
  { title: "이차함수", width: "60%", desc: "—", title2: "60%" },
];
const TR_LIST = [
  { text: "1번", text2: "다항식", hasSpan: true, color: "var(--good)", text3: "○", hasDesc: false },
  { text: "2번", text2: "다항식", hasSpan: true, color: "var(--good)", text3: "○", hasDesc: false },
  { text: "3번", text2: "이차방정식", hasSpan: true, color: "var(--good)", text3: "○", hasDesc: false },
  { text: "4번", text2: "이차방정식", hasSpan: false, hasDesc: true },
  { text: "5번", text2: "이차방정식", hasSpan: true, color: "var(--bad)", text3: "✕", hasDesc: false },
];
const BTN_OUTLINE_LIST = [
  { to: "/records/wrong-notes", btnOutline: "오답노트 보기" },
  { to: null, btnOutline: "학습 제안 보기" },
  { to: "/naesinPlaner/week", btnOutline: "내신 플랜 만들기" },
];
const STEPS_LIST = [
  { no: "1", title: "지금 수준", desc: "학년 기준 몇 단계인지와 정답률·걸린 시간을 봐요." },
  { no: "2", title: "영역별 결과", desc: "영역마다 정답률을 보고 약한 영역을 찾아요." },
  { no: "3", title: "다음 할 일", desc: "오답노트로 가거나 약점에 맞춘 문제를 받아 풀어요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 레벨테스트 결과, 이렇게 써요 이 화 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">레벨테스트 결과, 이렇게 써요</h2>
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

export default function LevelTestResult() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-muted" style={{ marginBottom: "6px" }}>레벨테스트 › 결과</div>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M6 4h11l-2.5 4L17 12H6z" />
                  <path d="M6 21V4h11l-2.5 4L17 12H6" />
                </svg>
              </span>
              레벨테스트 결과 · 수학
            </h1>
            <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
              <span className="cm-qicon">?</span>
              이용 방법
            </button>
          </div>
          <p>11월 8일 응시 · 15문항 · 고1 내신 기준</p>
        </div>
      </div>
      <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: "16px" }}>
        {STAT_BOX_LIST.map((it, i) => (
          <div key={i} className="cm-stat-box">
            <div className="cm-muted">{it.desc}</div>
            <div className="cm-number" style={{ fontSize: it.fontSize }}>{it.number}</div>
            <div className="cm-muted">{it.desc2}</div>
          </div>
        ))}
      </div>
      <div className="cm-card" style={{ marginBottom: "16px" }}>
        <b>총평</b>
        <p className="cm-muted" style={{ marginTop: "8px", lineHeight: 1.6 }}>
          계산 문제는 안정적이에요. 판별식처럼 조건을 식으로 바꾸는 문제에서 실수가 많아요. 이차방정식 단원부터 보강하면 다음 시험에 가장 효과가 커요.
        </p>
      </div>
      <div className="cm-row" style={{ alignItems: "flex-start" }}>
        <div className="cm-col" style={{ flex: 1.1 }}>
          <div className="cm-card cm-lockbox">
            <b>영역별 결과</b>
            {LOCKBOX_LIST.map((it, i) => (
              <div key={i} style={{ margin: "14px 0 6px" }}>
                <b>{it.title}</b>
                <div className="cm-bar-bg" style={{ margin: "6px 0" }}>
                  <div className="cm-bar-fill" style={{ width: it.width }}></div>
                </div>
                <div className="cm-flex-between">
                  <span className="cm-muted">{it.desc}</span>
                  <b>{it.title2}</b>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="cm-col" style={{ flex: 1.4 }}>
          <div className="cm-card">
            <b>문항별 결과</b>
            <table style={{ marginTop: "8px" }}>
              <tbody>
                <tr>
                  <th>번호</th>
                  <th>단원</th>
                  <th>결과</th>
                </tr>
                {TR_LIST.map((it, i) => (
                  <tr key={i}>
                    <td>{it.text}</td>
                    <td>{it.text2}</td>
                    <td>
                      {it.hasSpan && (
                        <span style={{ color: it.color }}>{it.text3}</span>
                      )}
                      {it.hasDesc && (
                        <span className="cm-muted">모르겠어요</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ textAlign: "center", marginTop: "10px" }}>
              <span className="cm-small-link">15문항 전체보기</span>
            </div>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "14px", flexWrap: "wrap", gap: "10px" }}>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {BTN_OUTLINE_LIST.map((it, i) => (
            <button key={i} className="cm-btn cm-btn-outline" onClick={() => it.to && navigate(it.to)}>{it.btnOutline}</button>
          ))}
        </div>
        <span className="cm-small-link" onClick={() => navigate('/level-test/compare')}>이전 결과와 비교 →</span>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
