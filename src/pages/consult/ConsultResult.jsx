import { useRef, useState } from 'react';

import PremiumLock from '../../components/common/PremiumLock';
/**
 * 합격 결과 입력
 * URL: /consult/result
 * 정의서: 아연_입시컨설팅 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CHIP_LIST = [
  { on: true, chip: "합격" },
  { on: false, chip: "불합격" },
  { on: false, chip: "추가 합격" },
];
const CHIP_LIST_2 = [
  { on: false, chip: "합격" },
  { on: true, chip: "불합격" },
  { on: false, chip: "추가 합격" },
];
const LI_LIST = [
  { no: "1", title: "지원한 곳 모두 입력", desc: "합격 · 불합격 모두 후배들에게 도움이 돼요." },
  { no: "2", title: "결과 캡처 올리기", desc: "확인이 끝나면 바로 지워요." },
  { no: "3", title: "커피 쿠폰 받기", desc: "확인되면 휴대폰 번호로 보내 드려요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 합격 결과 입력, 이렇게 써요 이 화 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>합격 결과 입력, 이렇게 써요</h2>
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

/* 팝업: ✓ 고마워요! 확인 중이에요 캡처를 확인하면 커피 쿠폰을 보내 드려요.  */
function ConfirmModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-sm" role="dialog">
        <div className="cm-modal-body">
          <div style={{ textAlign: "center", paddingTop: "8px" }}>
            <div className="cm-done-ico">✓</div>
            <h2 style={{ fontSize: "19px" }}>고마워요! 확인 중이에요</h2>
            <p className="cm-small cm-muted">캡처를 확인하면 커피 쿠폰을 보내 드려요.</p>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>닫기</button>
          <button className="cm-btn cm-dark" type="button">통계 보러 가기</button>
        </div>
      </section>
    </div>
    </>
  );
}
/* 학교별 결과 캡처 업로드 */
function ResultCapture() {
  const inputRef = useRef(null);
  const [fileName, setFileName] = useState('');
  return (
    <div className="cm-field">
      <span className="cm-label">
        결과 캡처{' '}
        <span className="cm-tiny cm-muted">이 학교 조회 화면 · 확인 후 바로 지워요</span>
      </span>
      <div className="cm-dropzone cm-inline" role="button" tabIndex="0"
           onClick={() => inputRef.current?.click()}>
        <div>
          <b>{fileName || '조회 화면 캡처 올리기'}</b>
          <div className="cm-small cm-muted">{fileName ? '다시 누르면 바꿀 수 있어요' : '이미지 1장'}</div>
        </div>
        <span className="cm-btn cm-sm cm-dark">{fileName ? '바꾸기' : '캡처 올리기'}</span>
      </div>
      <input ref={inputRef} accept="image/*" hidden type="file"
             onChange={(e) => setFileName(e.target.files?.[0]?.name || '')} />
    </div>
  );
}
const IS_PREMIUM = true; // 더미 — 헤더 정보 API의 membership으로 바꾸세요

export default function ConsultResult() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <PremiumLock locked={!IS_PREMIUM} title="입시 컨설팅">
        <div className="cm-root cs-area cm-screen">
          <div className="cm-container cm-mid cm-main">
            <div className="cm-page-head">
              <div className="cm-crumb">입시 컨설팅</div>
              <div className="cm-ph-title">
                <span className="cm-ph-icon">
                  <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <path className="cm-i-fill" d="M7 4h10v5a5 5 0 0 1-10 0z" />
                    <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8M9 18h6" />
                  </svg>
                </span>
                <h1>합격 결과 입력</h1>
                <button className="cm-guide-btn" data-page="RESULT" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">결과만 입력하면 성적은 기록된 걸로 자동으로 채워져요</p>
            </div>
            <div className="cm-stack">
              <section className="cm-card cm-notice-card" style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <span className="cm-done-ico" style={{ margin: "0px", flex: "0 0 auto" }}>☕</span>
                <div className="cm-grow">
                  <b style={{ fontSize: "17px" }}>결과를 올려 주면 커피 쿠폰을 드려요</b>
                  <p className="cm-small cm-muted">후배들이 볼 통계에 쓰여요 · 합격 · 불합격 모두 해당 · 지원한 곳을 모두 입력하고 결과가 확정되면 보내 드려요</p>
                </div>
                <span className="cm-badge cm-b-hl">[선물 종류 · 기간]</span>
              </section>
              <section className="cm-card cm-stack cm-s12">
                <h2 className="cm-sec-title">기본 정보</h2>
                <div className="cm-form-grid">
                  <div className="cm-field">
                    <label>입시 연도</label>
                    <select className="cm-input">
                      <option>2028학년도</option>
                      <option>2027학년도</option>
                    </select>
                  </div>
                  <div className="cm-field">
                    <label>지원 시기</label>
                    <select className="cm-input">
                      <option value="SUSI">수시</option>
                      <option value="JEONGSI">정시</option>
                    </select>
                  </div>
                </div>
              </section>
              <div className="cm-between cr-list-head">
                <h2 className="cm-sec-title">
                  지원한 학교{' '}
                  <span className="cm-muted cm-small">· 2곳</span>
                </h2>
                <button className="cm-btn cm-sm" type="button">+ 학교 추가</button>
              </div>
              <section className="cm-card cm-stack cm-s12 cr-item">
                <div className="cm-between">
                  <div className="cm-row" style={{ gap: "8px" }}>
                    <span className="cm-badge cr-no">지원 1</span>
                    <b>□□대학교 ◇◇학과</b>
                  </div>
                  <button className="cm-btn cm-xs cm-ghost" type="button">삭제</button>
                </div>
                <div className="cm-form-grid cm-g4">
                  <div className="cm-field">
                    <label>계열</label>
                    <select className="cm-input" defaultValue="자연 계열">
                      <option value="">계열 선택</option>
                      <option>인문 계열</option>
                      <option>사회 계열</option>
                      <option>자연 계열</option>
                      <option>공학 계열</option>
                      <option>의약 계열</option>
                      <option>교육 계열</option>
                      <option>예체능 계열</option>
                    </select>
                  </div>
                  <div className="cm-field">
                    <label>대학</label>
                    <input className="cm-input" placeholder="예: △△대학교" defaultValue="□□대학교" />
                  </div>
                  <div className="cm-field">
                    <label>학과</label>
                    <input className="cm-input" placeholder="예: 컴퓨터공학과" defaultValue="◇◇학과" />
                  </div>
                  <div className="cm-field">
                    <label>전형</label>
                    <select className="cm-input" defaultValue="학생부교과">
                      <option>학생부교과</option>
                      <option>학생부종합</option>
                      <option>논술</option>
                    </select>
                  </div>
                </div>
                <div className="cr-res-row">
                  <div className="cm-field">
                    <span className="cm-label">결과</span>
                    <div className="cm-chips">
                      {CHIP_LIST.map((it, i) => (
                        <button key={i} className={`cm-chip cm-sm${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
                      ))}
                    </div>
                  </div>
                  <div className="cm-field cm-grow">
                    <span className="cm-label">
                      최종 반영 성적{' '}
                      <span className="cm-tiny cm-muted">자동으로 채웠어요 · 다르면 고쳐 주세요</span>
                    </span>
                    <div className="cm-input cr-score">
                      <span>내신 1.8등급 (5등급제) · 고3 1학기까지</span>
                      <button className="cm-ulink" type="button">수정</button>
                    </div>
                  </div>
                </div>
                <ResultCapture />
                <label className="cm-check">
                  <input defaultChecked type="checkbox" />
                  이 학교에 등록할 거예요
                </label>
              </section>
              <section className="cm-card cm-stack cm-s12 cr-item">
                <div className="cm-between">
                  <div className="cm-row" style={{ gap: "8px" }}>
                    <span className="cm-badge cr-no">지원 2</span>
                    <b>○○대학교 △△학과</b>
                  </div>
                  <button className="cm-btn cm-xs cm-ghost" type="button">삭제</button>
                </div>
                <div className="cm-form-grid cm-g4">
                  <div className="cm-field">
                    <label>계열</label>
                    <select className="cm-input" defaultValue="사회 계열">
                      <option value="">계열 선택</option>
                      <option>인문 계열</option>
                      <option>사회 계열</option>
                      <option>자연 계열</option>
                      <option>공학 계열</option>
                      <option>의약 계열</option>
                      <option>교육 계열</option>
                      <option>예체능 계열</option>
                    </select>
                  </div>
                  <div className="cm-field">
                    <label>대학</label>
                    <input className="cm-input" placeholder="예: △△대학교" defaultValue="○○대학교" />
                  </div>
                  <div className="cm-field">
                    <label>학과</label>
                    <input className="cm-input" placeholder="예: 컴퓨터공학과" defaultValue="△△학과" />
                  </div>
                  <div className="cm-field">
                    <label>전형</label>
                    <select className="cm-input" defaultValue="학생부교과">
                      <option>학생부교과</option>
                      <option>학생부종합</option>
                      <option>논술</option>
                    </select>
                  </div>
                </div>
                <div className="cr-res-row">
                  <div className="cm-field">
                    <span className="cm-label">결과</span>
                    <div className="cm-chips">
                      {CHIP_LIST_2.map((it, i) => (
                        <button key={i} className={`cm-chip cm-sm${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
                      ))}
                    </div>
                  </div>
                  <div className="cm-field cm-grow">
                    <span className="cm-label">
                      최종 반영 성적{' '}
                      <span className="cm-tiny cm-muted">자동으로 채웠어요 · 다르면 고쳐 주세요</span>
                    </span>
                    <div className="cm-input cr-score">
                      <span>내신 1.8등급 (5등급제) · 고3 1학기까지</span>
                      <button className="cm-ulink" type="button">수정</button>
                    </div>
                  </div>
                </div>
                <ResultCapture />
                <label className="cm-check">
                  <input type="checkbox" />
                  이 학교에 등록할 거예요
                </label>
              </section>
              <section className="cm-card cm-stack cm-s12">
                <div className="cm-between">
                  <div>
                    <h2 className="cm-sec-title">제출 동의</h2>
                    <p className="cm-tiny cm-muted">캡처는 학교마다 위에서 올려 주세요 · 확인 후 바로 지워요</p>
                  </div>
                </div>
                <label className="cm-check">
                  <input defaultChecked type="checkbox" />
                  합격 결과와 서비스에 기록된 내 정보를 이름 없이 통계와 판정 개선에 쓰는 데 동의해요 (선물 지급 조건)
                </label>
                <div className="cm-hint-box cm-small">
                  쓰는 정보: 학기별 내신 · 모의고사 · 수능 성적, 학생부 분석 결과 (키워드 · 세특 연결도), 상담 판정 기록
                  <br />
                  쓰지 않는 정보: 이름 · 연락처 · 학교명 · 학생부 원문
                  <br />
                  쓰는 곳: 비슷한 성적대 통계 · AI 판정 정확도 개선 · 동의는 마이페이지 › 내 정보 수정에서 언제든 철회할 수 있어요
                </div>
                <p className="cm-tiny cm-muted">선물은 회원 정보의 휴대폰 번호로 보내요 · 1인 1회</p>
              </section>
              <div className="cm-between" style={{ borderTop: "1px solid var(--cm-line)", paddingTop: "16px" }}>
                <button className="cm-btn" type="button">취소</button>
                <button className="cm-btn cm-primary" type="button" onClick={() => setModal('ConfirmModal')}>저장하고 선물 받기</button>
              </div>
            </div>
          </div>
        </div>
        {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
        {modal === 'ConfirmModal' && <ConfirmModal onClose={() => setModal(null)} />}
    </PremiumLock>
  );
}
