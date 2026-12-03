import { useState } from 'react';

/**
 * 내 문의 (목록·답변 보기·추가 문의)
 * URL: /mypage/inquiry
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CHIP_LIST = [
  { on: true, ariaSelected: "true", chip: "전체" },
  { on: false, ariaSelected: "false", chip: "답변 대기" },
  { on: false, ariaSelected: "false", chip: "답변 완료" },
];
const TR_LIST = [
  { desc: "11월 12일", desc2: "입시 상담", text: "상담 요약이 예전 내용으로 나와요", hasBMute: true, hasBOk: false },
  { desc: "11월 9일", desc2: "족보", text: "구매한 족보가 안 열려요", hasBMute: false, hasBOk: true },
  { desc: "11월 7일", desc2: "문제풀이", text: "사진이 계속 인식 실패로 나와요", hasBMute: false, hasBOk: true },
  { desc: "11월 2일", desc2: "결제", text: "12개월로 바꾸는 날짜가 궁금해요", hasBMute: false, hasBOk: true },
];
const LI_LIST = [
  { no: "1", title: "문의 목록", desc: "답변 대기 · 답변 완료로 걸러 봐요." },
  { no: "2", title: "새 문의 남기기", desc: "유형을 고르고 내용과 파일을 올려 보내요." },
  { no: "3", title: "답변 확인", desc: "문의를 누르면 받은 답변을 볼 수 있어요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 1:1 문의, 이렇게 써요 이 화면에 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>1:1 문의, 이렇게 써요</h2>
          <p className="cm-muted cm-small">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="cm-stack cm-s12" style={{ listStyle: "none", padding: "0px", margin: "14px 0px 0px" }}>
            {LI_LIST.map((it, i) => (
              <li key={i} className="cm-row cm-nowrap" style={{ alignItems: "flex-start" }}>
                <span className="cs-step-title" style={{ margin: "0px" }}>
                  <span className="cs-no">{it.no}</span>
                </span>
                <div>
                  <b>{it.title}</b>
                  <div className="cm-small cm-muted">{it.desc}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="cm-tiny cm-muted" style={{ marginTop: "12px" }}>안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.</p>
        </div>
        <div className="cm-modal-foot">
          <label className="cm-check cm-grow">
            <input type="checkbox" />
            다시 보지 않기
          </label>
          <button className="cm-btn cm-dark" type="button" onClick={onClose}>시작하기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 새 문의 남기기 답변은 보통 하루 안에 알림으로 드려요 ✕ 문의 유형 문 */
function PopupModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="새 문의 남기기" aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>새 문의 남기기</h2>
            <p className="cm-desc">답변은 보통 하루 안에 알림으로 드려요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack">
            <div className="cm-field">
              <label htmlFor="iq-cat">문의 유형</label>
              <select className="cm-input">
                <option value="SOLVE">문제풀이 · 채점</option>
                <option value="PLANNER">플래너</option>
                <option value="CONSULT">입시 상담</option>
                <option value="PAY">결제</option>
                <option value="ACCOUNT">계정</option>
                <option value="ETC">기타</option>
              </select>
            </div>
            <div className="cm-field">
              <label htmlFor="iq-title">제목</label>
              <input className="cm-input" placeholder="제목을 입력하세요" />
            </div>
            <div className="cm-field">
              <label htmlFor="iq-content">내용</label>
              <textarea className="cm-input" placeholder="문의 내용을 자세히 적어 주세요" style={{ minHeight: "140px" }} />
            </div>
            <div className="cm-field">
              <span className="cm-label">
                파일 첨부{' '}
                <span className="cm-tiny cm-muted">이미지 · PDF 3개까지</span>
              </span>
              <div>
                <div className="cm-dropzone cm-inline" role="button" tabIndex="0">
                  <div>
                    <b>화면 캡처나 성적표를 붙여 주세요</b>
                    <div className="cm-small cm-muted">이미지 · PDF 3개까지</div>
                  </div>
                  <span className="cm-btn cm-sm cm-dark">파일 첨부</span>
                </div>
                <input accept="image/*,.pdf" hidden multiple type="file" />
              </div>
            </div>
            <div className="cm-row" style={{ justifyContent: "flex-end" }}>
              <button className="cm-btn" type="button" onClick={onClose}>취소</button>
              <button className="cm-btn cm-primary" type="button">문의 보내기</button>
            </div>
          </div>
        </div>
      </section>
    </div>
    </>
  );
}

export default function MyPageInquiry() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-row">
            <div>
              <div className="cm-ph-title">
                <span className="cm-ph-icon">
                  <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <path className="cm-i-fill" d="M4 5h16v11H9l-5 4z" />
                    <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
                  </svg>
                </span>
                <h1>1:1 문의</h1>
                <button className="cm-guide-btn" data-page="INQUIRY" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">궁금한 점을 남기면 답변을 알림으로 드려요</p>
            </div>
            <button className="cm-btn cm-primary" type="button" onClick={() => setModal('PopupModal')}>+ 새 문의 남기기</button>
          </div>
        </div>
        <div className="cm-panel cm-stack">
          <div className="cm-chips" role="tablist">
            {CHIP_LIST.map((it, i) => (
              <button key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`} aria-selected={it.ariaSelected} role="tab" type="button">{it.chip}</button>
            ))}
          </div>
          <div className="cm-tablebox">
            <table>
              <thead>
                <tr>
                  <th>날짜</th>
                  <th>유형</th>
                  <th>제목</th>
                  <th>상태</th>
                </tr>
              </thead>
              <tbody>
                {TR_LIST.map((it, i) => (
                  <tr key={i} className="cm-click">
                    <td className="cm-small">{it.desc}</td>
                    <td className="cm-small">{it.desc2}</td>
                    <td>{it.text}</td>
                    <td>
                      {it.hasBMute && (
                        <span className="cm-badge cm-b-mute">답변 대기</span>
                      )}
                      {it.hasBOk && (
                        <span className="cm-badge cm-b-ok">답변 완료</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
    </>
  );
}
