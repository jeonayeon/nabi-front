import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * 레벨테스트 결과 비교 · 정의서에 없는 화면(12/2 추가)
 * URL: /level-test/compare
 * 정의서: 용택_레벨테스트 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const OPT_LIST = [
  { on: true, opt: "수학" },
  { on: false, opt: "국어" },
  { on: false, opt: "영어" },
];
const TR_LIST = [
  { text: "다항식", text2: "70%", text3: "80%", text4: "90%", text5: "▲20%p" },
  { text: "이차방정식", text2: "40%", text3: "40%", text4: "45%", text5: "▲5%p" },
  { text: "복소수", text2: "50%", text3: "60%", text4: "60%", text5: "▲10%p" },
  { text: "이차함수", text2: "45%", text3: "55%", text4: "60%", text5: "▲15%p" },
];
const STEPS_LIST = [
  { no: "1", title: "과목 고르기", desc: "비교할 과목을 골라요." },
  { no: "2", title: "정답률 추이", desc: "응시할 때마다 정답률이 어떻게 바뀌었는지 그래프로 봐요." },
  { no: "3", title: "영역별 변화", desc: "영역마다 오르고 내린 정도를 표로 확인해요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 결과 비교, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">결과 비교, 이렇게 써요</h2>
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

export default function LevelTestCompare() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-muted" style={{ marginBottom: "6px" }}>레벨테스트 › 결과비교</div>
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
              결과 비교
            </h1>
            <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
              <span className="cm-qicon">?</span>
              이용 방법
            </button>
          </div>
          <p>응시할 때마다 영역별 변화를 모아봐요</p>
        </div>
      </div>
      <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
        <div className="cm-pill-toggle">
          {OPT_LIST.map((it, i) => (
            <div key={i} className={`cm-opt${it.on ? ' cm-on' : ''}`}>{it.opt}</div>
          ))}
        </div>
        <span className="cm-muted">응시 3회 · 마지막 11월</span>
      </div>
      <div className="cm-card">
        <b>정답률 추이</b>
        <svg className="cm-chart" viewBox="0 0 900 180">
          <polyline fill="none" points="36,157.23076923076925 458,83.38461538461539 880,18.769230769230745" stroke="#1c1b19" strokeWidth="2.5" />
          <circle cx="36" cy="157.23076923076925" fill="#1c1b19" r="4" />
          <text fontSize="11" fontWeight="700" textAnchor="start" x="16" y="147.23076923076925">7월 (52)</text>
          <circle cx="458" cy="83.38461538461539" fill="#1c1b19" r="4" />
          <text fontSize="11" fontWeight="700" textAnchor="start" x="438" y="73.38461538461539">9월 (60)</text>
          <circle cx="880" cy="18.769230769230745" fill="#1c1b19" r="4" />
          <text fontSize="11" fontWeight="700" textAnchor="end" x="900" y="8.769230769230745">11월 (67)</text>
        </svg>
      </div>
      <div className="cm-card">
        <b>영역별 추이</b>
        <table style={{ marginTop: "8px" }}>
          <tbody>
            <tr>
              <th>영역</th>
              <th>7월</th>
              <th>9월</th>
              <th>11월</th>
              <th>변화</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>{it.text3}</td>
                <td>{it.text4}</td>
                <td>{it.text5}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="cm-card" style={{ background: "var(--info-bg)", border: "none" }}>
        <div className="cm-flex-between">
          <div>
            <b>이차방정식</b>
            은 3번 모두 50% 아래예요. 약점 보완 학습으로 집중 보강을 추천해요.
          </div>
          <button className="cm-btn cm-sm cm-primary" onClick={() => navigate('/records/weakness')}>약점 보완 학습 보기</button>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
