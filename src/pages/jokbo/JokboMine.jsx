import { useState } from 'react';

/**
 * 내가 올린 자료
 * URL: /jokbo?tab=mine
 * 정의서: 아연_족보 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TR_LIST = [
  { title: "수학 시험지 4장", text: "○○고 · 2025 2학기 중간", desc: "10월 18일", hasBInk: true, hasBMute: false },
  { title: "영어 시험지 3장", text: "○○고 · 2025 2학기 중간", desc: "10월 18일", hasBInk: false, hasBMute: true },
  { title: "수학 시험지 5장", text: "○○고 · 2025 1학기 기말", desc: "7월 6일", hasBInk: true, hasBMute: false },
];
const HINT_BOX_LIST = [
  { hintBox: "1쪽" },
  { hintBox: "2쪽" },
  { hintBox: "3쪽" },
  { hintBox: "4쪽" },
];

/* 팝업: 수학 시험지 4장 ○○고 · 2025 2학기 중간 업로드 원본 이미지예요 */
function ConfirmModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="수학 시험지 4장" aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>수학 시험지 4장</h2>
            <p className="cm-desc">○○고 · 2025 2학기 중간 업로드 원본 이미지예요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-grid4">
            {HINT_BOX_LIST.map((it, i) => (
              <div key={i} className="cm-hint-box" style={{ height: "150px", display: "flex", alignItems: "center", justifyContent: "center" }}>{it.hintBox}</div>
            ))}
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn cm-dark" type="button">확인</button>
        </div>
      </section>
    </div>
    </>
  );
}

export default function JokboMine() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-stack">
        <p className="cm-hint-box">올린 시험지는 이름 없이 통계에만 쓰여요. 업로드 동의에 따라 한 번 올린 자료는 삭제할 수 없어요. 반영이 끝나면 50P가 적립돼요.</p>
        <div className="cm-tablebox">
          <table>
            <thead>
              <tr>
                <th>자료</th>
                <th>학교 · 시험</th>
                <th>올린 날</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {TR_LIST.map((it, i) => (
                <tr key={i}>
                  <td>
                    <b>{it.title}</b>
                    <button className="cm-btn cm-xs" type="button" onClick={() => setModal('ConfirmModal')}>보기</button>
                  </td>
                  <td>{it.text}</td>
                  <td className="cm-small">{it.desc}</td>
                  <td>
                    {it.hasBInk && (
                      <span className="cm-badge cm-b-ink">반영됨 · +50P</span>
                    )}
                    {it.hasBMute && (
                      <span className="cm-badge cm-b-mute">검토 중</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {modal === 'ConfirmModal' && <ConfirmModal onClose={() => setModal(null)} />}
    </>
  );
}
