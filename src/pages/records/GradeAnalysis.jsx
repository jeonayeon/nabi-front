import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * 내신·모의고사 성적 분석 (REC-06)
 * URL: /records/grades
 * 정의서: 용택_학습 기록 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/records/history", tab: "풀이 내역" },
  { on: false, to: "/records/wrong-notes", tab: "오답노트" },
  { on: false, to: "/records/weakness", tab: "약점 분석" },
  { on: true, to: "/records/grades", tab: "성적 분석" },
];
const STAT_BOX_LIST = [
  { desc: "최근 시험", color: null, number: "2학기 중간", desc2: "1.9등급" },
  { desc: "지난 시험 대비", color: "var(--good)", number: "▲ 0.7등급", desc2: "1학기 기말 2.6" },
  { desc: "목표", color: null, number: "1.8등급", desc2: "0.1 차이" },
];
const TR_LIST = [
  { text: "2학기 중간", text2: "2", text3: "2", text4: "2", text5: "2", title: "1.9" },
  { text: "1학기 기말", text2: "2", text3: "3", text4: "3", text5: "3", title: "2.6" },
  { text: "1학기 중간", text2: "3", text3: "3", text4: "2", text5: "3", title: "2.7" },
];
const STEPS_LIST = [
  { no: "1", title: "내신·모의고사 전환", desc: "위에서 내신과 모의고사를 바꿔 봐요." },
  { no: "2", title: "변화 그래프", desc: "시험마다 평균이 어떻게 바뀌었는지 그래프로 봐요." },
  { no: "3", title: "목표까지 남은 차이", desc: "목표 성적과 지금 성적의 차이를 확인해요. 성적은 마이페이지 › 성적 관리에서 넣어요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 성적 분석, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">성적 분석, 이렇게 써요</h2>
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

export default function GradeAnalysis() {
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
              성적 분석
            </h1>
            <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
              <span className="cm-qicon">?</span>
              이용 방법
            </button>
          </div>
          <p>내신 · 모의고사 성적과 목표를 함께 봐요</p>
        </div>
      </div>
      <div className="cm-card rec-wrap">
        <div className="cm-tabbar">
          {TAB_LIST.map((it, i) => (
            <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
          ))}
        </div>
        <div className="cm-pill-toggle" style={{ marginBottom: "16px" }}>
          <div className="cm-opt cm-on">내신</div>
          <div className="cm-opt">모의고사</div>
        </div>
        <div className="cm-grid3" style={{ marginBottom: "16px" }}>
          {STAT_BOX_LIST.map((it, i) => (
            <div key={i} className="cm-stat-box">
              <div className="cm-muted">{it.desc}</div>
              <div className="cm-number" style={{ color: it.color }}>{it.number}</div>
              <div className="cm-muted">{it.desc2}</div>
            </div>
          ))}
        </div>
        <div className="cm-card">
          <b>성적 추이</b>
          <svg className="cm-chart" viewBox="0 0 900 180">
            <polyline fill="none" points="36,46.85714285714283 458,57.14285714285713 880,129.14285714285714" stroke="#1c1b19" strokeWidth="2.5" />
            <circle cx="36" cy="46.85714285714283" fill="#1c1b19" r="4" />
            <text fontSize="11" fontWeight="700" textAnchor="start" x="16" y="36.85714285714283">1학기 중간 (2.7)</text>
            <circle cx="458" cy="57.14285714285713" fill="#1c1b19" r="4" />
            <text fontSize="11" fontWeight="700" textAnchor="start" x="438" y="47.14285714285713">1학기 기말 (2.6)</text>
            <circle cx="880" cy="129.14285714285714" fill="#1c1b19" r="4" />
            <text fontSize="11" fontWeight="700" textAnchor="end" x="900" y="119.14285714285714">2학기 중간 (1.9)</text>
          </svg>
        </div>
        <div className="cm-card">
          <table>
            <tbody>
              <tr>
                <th>학기</th>
                <th>국어</th>
                <th>수학</th>
                <th>영어</th>
                <th>과학</th>
                <th>평균</th>
              </tr>
              {TR_LIST.map((it, i) => (
                <tr key={i}>
                  <td>{it.text}</td>
                  <td>{it.text2}</td>
                  <td>{it.text3}</td>
                  <td>{it.text4}</td>
                  <td>{it.text5}</td>
                  <td>
                    <b>{it.title}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
