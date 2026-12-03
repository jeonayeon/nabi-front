import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * 풀이 내역 (REC-01)
 * URL: /records/history
 * 정의서: 용택_학습 기록 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: true, to: "/records/history", tab: "풀이 내역" },
  { on: false, to: "/records/wrong-notes", tab: "오답노트" },
  { on: false, to: "/records/weakness", tab: "약점 분석" },
  { on: false, to: "/records/grades", tab: "성적 분석" },
];
const CHIP_LIST = [
  { on: true, chip: "전체" },
  { on: false, chip: "내신" },
  { on: false, chip: "수능" },
  { on: false, chip: "일반" },
];
const TR_LIST = [
  { hasBadgeGood: true, hasBadgeSoft: false, text: "이차함수 그래프의 꼭짓점", desc: "수학 › 이차함수", color: "var(--good)", text2: "○", text3: "20:55" },
  { hasBadgeGood: true, hasBadgeSoft: false, text: "이차방정식 근과 계수의 관계", desc: "수학 › 이차방정식", color: "var(--good)", text2: "○", text3: "20:43" },
  { hasBadgeGood: true, hasBadgeSoft: false, text: "판별식과 실근의 개수", desc: "수학 › 이차방정식", color: "var(--good)", text2: "○", text3: "20:31" },
  { hasBadgeGood: true, hasBadgeSoft: false, text: "이차함수의 최댓값과 최솟값", desc: "수학 › 이차함수", color: "var(--good)", text2: "○", text3: "20:19" },
  { hasBadgeGood: true, hasBadgeSoft: false, text: "이차방정식의 중근 조건", desc: "수학 › 이차방정식", color: "var(--good)", text2: "○", text3: "19:55" },
  {
    hasBadgeGood: false,
    hasBadgeSoft: true,
    badgeSoft: "수능",
    text: "빈칸 추론 31번",
    desc: "영어 › 빈칸 추론",
    color: "var(--bad)",
    text2: "✕",
    text3: "19:31",
  },
  {
    hasBadgeGood: false,
    hasBadgeSoft: true,
    badgeSoft: "일반",
    text: "부등식의 영역 활용",
    desc: "수학 › 부등식",
    color: "var(--good)",
    text2: "○",
    text3: "18:02",
  },
];
const STEPS_LIST = [
  { no: "1", title: "날짜·검색으로 찾기", desc: "날짜를 넘기거나 문제 제목·단원으로 검색해요." },
  { no: "2", title: "출처·과목·플랜으로 거르기", desc: "내신·수능·일반 출처와 과목, 플랜으로 목록을 좁혀요." },
  { no: "3", title: "문제 다시 보기", desc: "문제를 누르면 풀이와 해설을 다시 볼 수 있어요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 풀이 내역, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">풀이 내역, 이렇게 써요</h2>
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

/* 팝업: ✕ 내신 수학 › 이차함수 · 11월 18일 20:55 제출 이차함수 그 */
function PopupModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          {' '}
          <span className="cm-badge cm-badge-good">내신</span>
          {' '}
          <span className="cm-muted">수학 › 이차함수 · 11월 18일 20:55 제출</span>
          <h3 style={{ marginTop: "8px" }}>이차함수 그래프의 꼭짓점</h3>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", margin: "10px 0" }}>이차함수 y=－x²+4x+1의 최댓값은?</div>
          <div className="cm-row">
            <div className="cm-col cm-card">
              <div className="cm-muted">채점 결과</div>
              <b style={{ fontSize: "17px", color: "var(--good)" }}>정답</b>
            </div>
            <div className="cm-col cm-card">
              <div className="cm-muted">풀이 시각</div>
              <b style={{ fontSize: "17px" }}>20:55</b>
            </div>
          </div>
          <div className="cm-card" style={{ marginTop: "12px" }}>
            <b>해설</b>
            <div className="cm-muted" style={{ marginTop: "6px" }}>y=－x²+4x+1=－(x－2)²+5 이므로 x=2일 때 최댓값 5를 가져요. 정답은 ③.</div>
          </div>
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-primary" onClick={onClose}>닫기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 내신 수학 › 이차방정식 · 11월 18일 20:43 제출 이차방정식 */
function PopupModal2({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          {' '}
          <span className="cm-badge cm-badge-good">내신</span>
          {' '}
          <span className="cm-muted">수학 › 이차방정식 · 11월 18일 20:43 제출</span>
          <h3 style={{ marginTop: "8px" }}>이차방정식 근과 계수의 관계</h3>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", margin: "10px 0" }}>
            이차방정식 x²－5x+6=0의 두 근을 α, β라 할 때, α²+β²의 값은?
          </div>
          <div className="cm-row">
            <div className="cm-col cm-card">
              <div className="cm-muted">채점 결과</div>
              <b style={{ fontSize: "17px", color: "var(--good)" }}>정답</b>
            </div>
            <div className="cm-col cm-card">
              <div className="cm-muted">풀이 시각</div>
              <b style={{ fontSize: "17px" }}>20:43</b>
            </div>
          </div>
          <div className="cm-card" style={{ marginTop: "12px" }}>
            <b>해설</b>
            <div className="cm-muted" style={{ marginTop: "6px" }}>근과 계수의 관계에서 α+β=5, αβ=6. α²+β²=(α+β)²－2αβ=25－12=13.</div>
          </div>
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-primary" onClick={onClose}>닫기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 내신 수학 › 이차방정식 · 11월 18일 20:31 제출 판별식과  */
function PopupModal3({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          {' '}
          <span className="cm-badge cm-badge-good">내신</span>
          {' '}
          <span className="cm-muted">수학 › 이차방정식 · 11월 18일 20:31 제출</span>
          <h3 style={{ marginTop: "8px" }}>판별식과 실근의 개수</h3>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", margin: "10px 0" }}>
            이차방정식 x²－5x+6=0의 두 근을 α, β라 할 때, α²+β²의 값은?
          </div>
          <div className="cm-row">
            <div className="cm-col cm-card">
              <div className="cm-muted">채점 결과</div>
              <b style={{ fontSize: "17px", color: "var(--good)" }}>정답</b>
            </div>
            <div className="cm-col cm-card">
              <div className="cm-muted">풀이 시각</div>
              <b style={{ fontSize: "17px" }}>20:31</b>
            </div>
          </div>
          <div className="cm-card" style={{ marginTop: "12px" }}>
            <b>해설</b>
            <div className="cm-muted" style={{ marginTop: "6px" }}>근과 계수의 관계에서 α+β=5, αβ=6. α²+β²=(α+β)²－2αβ=25－12=13.</div>
          </div>
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-primary" onClick={onClose}>닫기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 내신 수학 › 이차함수 · 11월 18일 20:19 제출 이차함수의  */
function PopupModal4({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          {' '}
          <span className="cm-badge cm-badge-good">내신</span>
          {' '}
          <span className="cm-muted">수학 › 이차함수 · 11월 18일 20:19 제출</span>
          <h3 style={{ marginTop: "8px" }}>이차함수의 최댓값과 최솟값</h3>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", margin: "10px 0" }}>이차함수 y=－x²+4x+1의 최댓값은?</div>
          <div className="cm-row">
            <div className="cm-col cm-card">
              <div className="cm-muted">채점 결과</div>
              <b style={{ fontSize: "17px", color: "var(--good)" }}>정답</b>
            </div>
            <div className="cm-col cm-card">
              <div className="cm-muted">풀이 시각</div>
              <b style={{ fontSize: "17px" }}>20:19</b>
            </div>
          </div>
          <div className="cm-card" style={{ marginTop: "12px" }}>
            <b>해설</b>
            <div className="cm-muted" style={{ marginTop: "6px" }}>y=－x²+4x+1=－(x－2)²+5 이므로 x=2일 때 최댓값 5를 가져요. 정답은 ③.</div>
          </div>
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-primary" onClick={onClose}>닫기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 내신 수학 › 이차방정식 · 11월 18일 19:55 제출 이차방정식 */
function PopupModal5({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          {' '}
          <span className="cm-badge cm-badge-good">내신</span>
          {' '}
          <span className="cm-muted">수학 › 이차방정식 · 11월 18일 19:55 제출</span>
          <h3 style={{ marginTop: "8px" }}>이차방정식의 중근 조건</h3>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", margin: "10px 0" }}>
            이차방정식 x²－5x+6=0의 두 근을 α, β라 할 때, α²+β²의 값은?
          </div>
          <div className="cm-row">
            <div className="cm-col cm-card">
              <div className="cm-muted">채점 결과</div>
              <b style={{ fontSize: "17px", color: "var(--good)" }}>정답</b>
            </div>
            <div className="cm-col cm-card">
              <div className="cm-muted">풀이 시각</div>
              <b style={{ fontSize: "17px" }}>19:55</b>
            </div>
          </div>
          <div className="cm-card" style={{ marginTop: "12px" }}>
            <b>해설</b>
            <div className="cm-muted" style={{ marginTop: "6px" }}>근과 계수의 관계에서 α+β=5, αβ=6. α²+β²=(α+β)²－2αβ=25－12=13.</div>
          </div>
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-primary" onClick={onClose}>닫기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 수능 영어 › 빈칸 추론 · 11월 18일 19:31 제출 빈칸 추론 */
function PopupModal6({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          {' '}
          <span className="cm-badge cm-badge-soft">수능</span>
          {' '}
          <span className="cm-muted">영어 › 빈칸 추론 · 11월 18일 19:31 제출</span>
          <h3 style={{ marginTop: "8px" }}>빈칸 추론 31번</h3>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", margin: "10px 0" }}>
            Choose the best word for the blank: Plants that grow in deserts have adapted to survive with very ___ water.
          </div>
          <div className="cm-row">
            <div className="cm-col cm-card">
              <div className="cm-muted">채점 결과</div>
              <b style={{ fontSize: "17px", color: "var(--bad)" }}>오답</b>
            </div>
            <div className="cm-col cm-card">
              <div className="cm-muted">풀이 시각</div>
              <b style={{ fontSize: "17px" }}>19:31</b>
            </div>
          </div>
          <div className="cm-card" style={{ marginTop: "12px" }}>
            <b>해설</b>
            <div className="cm-muted" style={{ marginTop: "6px" }}>사막 식물은 물이 거의 없는 환경에 적응했다는 내용이 자연스러우므로 "little"이 알맞아요. 정답은 ②.</div>
          </div>
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }} onClick={onClose}>오답노트에서 보기</button>
            <button className="cm-btn cm-primary" onClick={onClose}>닫기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 일반 수학 › 부등식 · 11월 18일 18:02 제출 부등식의 영역 */
function PopupModal7({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          {' '}
          <span className="cm-badge cm-badge-soft">일반</span>
          {' '}
          <span className="cm-muted">수학 › 부등식 · 11월 18일 18:02 제출</span>
          <h3 style={{ marginTop: "8px" }}>부등식의 영역 활용</h3>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", margin: "10px 0" }}>이차부등식 x²－3x－4＜0의 해는?</div>
          <div className="cm-row">
            <div className="cm-col cm-card">
              <div className="cm-muted">채점 결과</div>
              <b style={{ fontSize: "17px", color: "var(--good)" }}>정답</b>
            </div>
            <div className="cm-col cm-card">
              <div className="cm-muted">풀이 시각</div>
              <b style={{ fontSize: "17px" }}>18:02</b>
            </div>
          </div>
          <div className="cm-card" style={{ marginTop: "12px" }}>
            <b>해설</b>
            <div className="cm-muted" style={{ marginTop: "6px" }}>x²－3x－4=(x+1)(x－4)=0의 근은 x=－1, 4. 아래로 볼록이므로 두 근 사이에서 음수가 돼요. 정답은 ② －1＜x＜4.</div>
          </div>
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-primary" onClick={onClose}>닫기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function SolutionHistory() {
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
              풀이 내역
            </h1>
            <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
              <span className="cm-qicon">?</span>
              이용 방법
            </button>
          </div>
          <p>이번 달 126문제 · 정답률 64%</p>
        </div>
      </div>
      <div className="cm-card rec-wrap">
        <div className="cm-tabbar">
          {TAB_LIST.map((it, i) => (
            <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
          ))}
        </div>
        <div className="cm-f-panel">
          <div className="cm-f-top">
            <span className="cm-f-k">날짜</span>
            <div className="cm-date-nav" style={{ margin: "0" }}>
              <span className="cm-nv">‹</span>
              <span>11월 18일 (수)</span>
              <span className="cm-nv">›</span>
            </div>
            <div className="cm-search-box">
              <span className="cm-ic">
                <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <input className="cm-input" placeholder="문제 제목, 단원으로 검색" style={{ paddingLeft: "36px" }} defaultValue="" />
            </div>
          </div>
          <div className="cm-f-row">
            <span className="cm-f-k">출처</span>
            <div className="cm-f-chips">
              {CHIP_LIST.map((it, i) => (
                <div key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</div>
              ))}
            </div>
            <span className="cm-f-k" style={{ marginLeft: "20px" }}>과목</span>
            <select className="cm-input" defaultValue="전체">
              <option>전체</option>
              <option>수학</option>
              <option>국어</option>
              <option>영어</option>
            </select>
            {' '}
            <span className="cm-f-k" style={{ marginLeft: "20px" }}>플랜</span>
            <select className="cm-input" defaultValue="전체">
              <option>전체</option>
              <option>내신플랜</option>
              <option>정시플랜</option>
            </select>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          <b style={{ fontSize: "15px" }}>
            풀이 기록{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>· 7개</span>
          </b>
        </div>
        <div className="cm-card">
          <table>
            <tbody>
              <tr>
                <th>출처</th>
                <th>문제</th>
                <th>단원</th>
                <th>결과</th>
                <th>시간</th>
              </tr>
              {TR_LIST.map((it, i) => (
                <tr key={i} style={{ cursor: "pointer" }}>
                  <td>
                    {it.hasBadgeGood && (
                      <span className="cm-badge cm-badge-good">내신</span>
                    )}
                    {it.hasBadgeSoft && (
                      <span className="cm-badge cm-badge-soft">{it.badgeSoft}</span>
                    )}
                  </td>
                  <td>{it.text}</td>
                  <td className="cm-muted">{it.desc}</td>
                  <td style={{ color: it.color }}>{it.text2}</td>
                  <td>{it.text3}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal2' && <PopupModal2 onClose={() => setModal(null)} />}
      {modal === 'PopupModal3' && <PopupModal3 onClose={() => setModal(null)} />}
      {modal === 'PopupModal4' && <PopupModal4 onClose={() => setModal(null)} />}
      {modal === 'PopupModal5' && <PopupModal5 onClose={() => setModal(null)} />}
      {modal === 'PopupModal6' && <PopupModal6 onClose={() => setModal(null)} />}
      {modal === 'PopupModal7' && <PopupModal7 onClose={() => setModal(null)} />}
    </>
  );
}
