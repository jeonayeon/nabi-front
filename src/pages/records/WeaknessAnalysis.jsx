import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * 과목별 약점 분석 (REC-05)
 * URL: /records/weakness
 * 정의서: 용택_학습 기록 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/records/history", tab: "풀이 내역" },
  { on: false, to: "/records/wrong-notes", tab: "오답노트" },
  { on: true, to: "/records/weakness", tab: "약점 분석" },
  { on: false, to: "/records/grades", tab: "성적 분석" },
];
const STAT_BOX_LIST = [
  { desc: "분석한 문제", fontSize: null, number: "126문제" },
  { desc: "평균 정답률", fontSize: null, number: "64%" },
  { desc: "보강 완료율", fontSize: null, number: "42%" },
  { desc: "가장 많은 오답 원인", fontSize: "17px", number: "개념 이해 부족" },
];
const LOCKBOX_LIST = [
  { margin: "10px 0 6px", title: "1. 이차방정식 · 판별식", width: "42%", desc: "오답 7회 · 주된 원인 개념 이해 부족", title2: "42%" },
  { margin: "14px 0 6px", title: "2. 삼각함수 · 그래프", width: "51%", desc: "오답 5회 · 주된 원인 문제 해석 오류", title2: "51%" },
  { margin: "14px 0 6px", title: "3. 이차함수 · 최댓값·최솟값", width: "48%", desc: "오답 6회 · 주된 원인 계산 실수", title2: "48%" },
  { margin: "14px 0 6px", title: "4. 도형의 방정식 · 원의 방정식", width: "44%", desc: "오답 5회 · 주된 원인 공식 적용 오류", title2: "44%" },
  { margin: "14px 0 6px", title: "5. 수열 · 점화식", width: "40%", desc: "오답 4회 · 주된 원인 개념 이해 부족", title2: "40%" },
];
const STEPS_LIST = [
  { no: "1", title: "약점 단원 순위", desc: "정답률이 낮은 단원부터 순서대로 보여줘요." },
  { no: "2", title: "오답 원인 비율", desc: "자주 틀리는 원인을 비율로 확인해요." },
  { no: "3", title: "보강 현황", desc: "틀린 문제 중 몇 개를 해결했는지 보고 미해결 오답으로 바로 가요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 약점 분석, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">약점 분석, 이렇게 써요</h2>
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

export default function WeaknessAnalysis() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-top">
            <span className="cm-badge ph-chip">학습 기록</span>
          </div>
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <rect className="cm-i-fill" height="5" rx="1" width="14" x="5" y="4" />
                  <rect height="17" rx="2" width="14" x="5" y="4" />
                  <path d="M9 2.5h6v3H9zM8.5 12.5h7M8.5 16h4.5" />
                </svg>
              </span>
              약점 분석
            </h1>
            <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
              <span className="cm-qicon">?</span>
              이용 방법
            </button>
          </div>
          <p>내 풀이 기록을 바탕으로 과목별 약점을 순위로 보여줘요</p>
        </div>
      </div>
      <div className="cm-card rec-wrap">
        <div className="cm-tabbar">
          {TAB_LIST.map((it, i) => (
            <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
          ))}
        </div>
        <div className="cm-subtab">
          <div className="cm-st cm-on">수학</div>
          <div className="cm-st">국어</div>
          <div className="cm-st">영어</div>
        </div>
        <div className="cm-muted" style={{ margin: "-4px 0 14px" }}>업로드한 문제를 채점·분석한 결과가 쌓여서 만들어져요 · 매주 월요일에 새로 업데이트돼요</div>
        <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(4,1fr)", gap: "16px", marginBottom: "16px" }}>
          {STAT_BOX_LIST.map((it, i) => (
            <div key={i} className="cm-stat-box">
              <div className="cm-muted">{it.desc}</div>
              <div className="cm-number" style={{ fontSize: it.fontSize }}>{it.number}</div>
            </div>
          ))}
        </div>
        <div className="cm-row" style={{ alignItems: "stretch", gap: "16px" }}>
          <div className="cm-col" style={{ flex: 1.3, display: "flex", flexDirection: "column" }}>
            <div className="cm-card cm-lockbox" style={{ flex: 1, margin: "0" }}>
              <div className="cm-flex-between">
                <b>약점 단원 · 수학</b>
                <span className="cm-muted">정답률 낮은 순</span>
              </div>
              {LOCKBOX_LIST.map((it, i) => (
                <div key={i} style={{ margin: it.margin }}>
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
          <div className="cm-col" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="cm-card" style={{ margin: "0" }}>
              <b>오답 원인 · 수학</b>
              <div className="cm-flex-between" style={{ margin: "10px 0 4px" }}>
                <span>개념 이해 부족</span>
                <span>38%</span>
              </div>
              <div className="cm-bar-bg">
                <div className="cm-bar-fill" style={{ width: "38%" }}></div>
              </div>
              <div className="cm-flex-between" style={{ margin: "10px 0 4px" }}>
                <span>계산 실수</span>
                <span>24%</span>
              </div>
              <div className="cm-bar-bg">
                <div className="cm-bar-fill" style={{ width: "24%" }}></div>
              </div>
              <div className="cm-flex-between" style={{ margin: "10px 0 4px" }}>
                <span>문제 해석 오류</span>
                <span>18%</span>
              </div>
              <div className="cm-bar-bg">
                <div className="cm-bar-fill" style={{ width: "18%" }}></div>
              </div>
              <div className="cm-flex-between" style={{ margin: "10px 0 4px" }}>
                <span>공식 적용 오류</span>
                <span>12%</span>
              </div>
              <div className="cm-bar-bg">
                <div className="cm-bar-fill" style={{ width: "12%" }}></div>
              </div>
              <div className="cm-flex-between" style={{ margin: "10px 0 4px" }}>
                <span>시간 부족</span>
                <span>8%</span>
              </div>
              <div className="cm-bar-bg">
                <div className="cm-bar-fill" style={{ width: "8%" }}></div>
              </div>
            </div>
            <div className="cm-card" style={{ margin: "0", flex: 1 }}>
              <b>보강 현황</b>
              <div className="cm-muted" style={{ margin: "6px 0" }}>틀린 문제 24개 중 10개 해결</div>
              <button className="cm-btn cm-sm cm-btn-outline" onClick={() => navigate('/records/wrong-notes')}>미해결 오답 14개 보기</button>
            </div>
          </div>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
