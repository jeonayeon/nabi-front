import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * 레벨테스트 이전 내역 · 정의서에 없는 화면(12/2 추가)
 * URL: /level-test/history
 * 정의서: 용택_레벨테스트 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TR_LIST = [
  {
    text: "11월",
    hasBadgeSoft: true,
    text2: "67%",
    btnOutlines: [
      { to: "/level-test/results/1", btnOutline: "결과 보기" },
      { to: "/level-test/compare", btnOutline: "결과 비교" },
    ],
  },
  { text: "9월", hasBadgeSoft: false, text2: "60%", btnOutlines: [{ to: "/level-test/compare", btnOutline: "결과 비교" }] },
  { text: "7월", hasBadgeSoft: false, text2: "52%", btnOutlines: [{ to: "/level-test/compare", btnOutline: "결과 비교" }] },
];
const STEPS_LIST = [
  { no: "1", title: "응시 목록", desc: "과목별로 응시한 날과 정답률을 봐요." },
  { no: "2", title: "결과 보기", desc: "가장 최근 결과를 다시 열어요." },
  { no: "3", title: "결과 비교", desc: "이전 결과와 영역별 변화를 비교해요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 이전 내역, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">이전 내역, 이렇게 써요</h2>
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

export default function LevelTestHistory() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-back-link" onClick={() => navigate('/level-test')}>← 레벨테스트</div>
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
              이전 내역
            </h1>
            <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
              <span className="cm-qicon">?</span>
              이용 방법
            </button>
          </div>
          <p>응시한 레벨테스트 결과를 다시 보거나 이전 결과와 비교해요</p>
        </div>
        <button className="cm-btn cm-primary" onClick={() => navigate('/level-test/setup')}>새 테스트 시작</button>
      </div>
      <div className="cm-card">
        <table>
          <tbody>
            <tr>
              <th>응시</th>
              <th>과목</th>
              <th>정답률</th>
              <th></th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>
                  {it.text}
                  {it.hasBadgeSoft && (
                    <span className="cm-badge cm-badge-soft">최근</span>
                  )}
                </td>
                <td>수학</td>
                <td>{it.text2}</td>
                <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                  {it.btnOutlines.map((x, xi) => (
                    <button key={xi} className="cm-btn cm-sm cm-btn-outline" onClick={() => x.to && navigate(x.to)}>{x.btnOutline}</button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
