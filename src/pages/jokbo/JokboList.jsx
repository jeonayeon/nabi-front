import { useState } from 'react';

/**
 * 족보 목록 (필터·검색·구매)
 * URL: /jokbo?tab=list
 * 정의서: 아연_족보 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CHIP_LIST = [
  { on: false, chip: "전체" },
  { on: false, chip: "국어" },
  { on: true, chip: "수학" },
  { on: false, chip: "영어" },
];
const CHIP_LIST_2 = [
  { on: false, chip: "전체" },
  { on: true, chip: "고1" },
  { on: false, chip: "고2" },
  { on: false, chip: "고3" },
];
const CHIP_LIST_3 = [
  { on: false, chip: "전체" },
  { on: false, chip: "1학기 중간" },
  { on: false, chip: "1학기 기말" },
  { on: true, chip: "2학기 중간" },
  { on: true, chip: "2학기 기말" },
];
const CARD_LIST = [
  {
    bInk: "기말",
    tag: "2024 · 2학기",
    tag2: "고1 국어",
    hasBMute: true,
    hasBWarn: false,
    title: "2024 2학기 기말고사 · 국어",
    desc: "객관식 27 + 서술 2 · 시험지 8장",
  },
  {
    bInk: "중간",
    tag: "2025 · 2학기",
    tag2: "고1 수학",
    hasBMute: false,
    hasBWarn: true,
    title: "2025 2학기 중간고사 · 수학 (□□여고)",
    desc: "객관식 23 + 서술 1 · 시험지 8장",
  },
];

/* 팝업: 🔒 2024 2학기 기말고사 · 수학 ○○고등학교 족보를 포인트로 구매해 */
function BuyModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-sm" role="dialog">
        <div className="cm-modal-body">
          <div className="cm-stack cm-s12" style={{ textAlign: "center", paddingTop: "8px" }}>
            <div className="cm-done-ico" style={{ fontSize: "22px" }}>🔒</div>
            <div>
              <h2 style={{ fontSize: "18px" }}>2024 2학기 기말고사 · 수학</h2>
              <p className="cm-small cm-muted">○○고등학교 족보를 포인트로 구매해서 다운로드해요.</p>
            </div>
            <div className="cm-kv-box">
              <span className="cm-muted">필요 포인트</span>
              <b>40P</b>
            </div>
            <div className="cm-kv-box">
              <span className="cm-muted">내 포인트</span>
              <b>80P</b>
            </div>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-dark" type="button">40P로 구매</button>
        </div>
      </section>
    </div>
    </>
  );
}

export default function JokboList() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-stack">
        <div className="cm-card cm-strong cm-tight jb-filter">
          <div className="jb-f-top">
            <span className="jb-f-k">연도</span>
            <div className="jb-year">
              <button aria-label="이전 연도" type="button">‹</button>
              <button aria-expanded="false" className="jb-year-now" type="button">전체 연도</button>
              <button aria-label="다음 연도" disabled type="button">›</button>
            </div>
            <div aria-label="학교" className="jb-school-seg" role="group">
              <button type="button">전체 학교</button>
              <button className="cm-on" type="button">내 학교</button>
            </div>
            <div className="cm-searchbox cm-grow">
              <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input className="cm-input cm-sm" placeholder="다른 학교 이름으로 검색 (예: △△고)" />
            </div>
          </div>
          <div className="jb-f-two">
            <div className="jb-f-g">
              <span className="jb-f-k">과목</span>
              <div className="cm-chips">
                {CHIP_LIST.map((it, i) => (
                  <button key={i} className={`cm-chip cm-sm${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
                ))}
              </div>
            </div>
            <div className="jb-f-g">
              <span className="jb-f-k">학년</span>
              <div className="cm-chips">
                {CHIP_LIST_2.map((it, i) => (
                  <button key={i} className={`cm-chip cm-sm${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="jb-f-two">
            <div className="jb-f-g">
              <span className="jb-f-k">시험</span>
              <div className="cm-chips">
                {CHIP_LIST_3.map((it, i) => (
                  <button key={i} className={`cm-chip cm-sm${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="cm-row">
          <b>전체 족보</b>
          <span className="cm-muted cm-small">· 12개</span>
        </div>
        <article className="jb-card">
          <div className="cm-grow">
            <div className="cm-row" style={{ gap: "6px" }}>
              <span className="cm-badge cm-b-ink">기말</span>
              <span className="cm-tag">2024 · 2학기</span>
              <span className="cm-tag">고1 수학</span>
              <span className="cm-badge cm-b-mute">내 학교</span>
            </div>
            <h3>2024 2학기 기말고사 · 수학</h3>
            <p className="cm-tiny cm-muted">객관식 20 + 서술 3 · 시험지 9장</p>
          </div>
          <button className="cm-btn jb-act" type="button" onClick={() => setModal('BuyModal')}>🔒 40P로 구매</button>
        </article>
        <article className="jb-card">
          <div className="cm-grow">
            <div className="cm-row" style={{ gap: "6px" }}>
              <span className="cm-badge cm-b-ink">기말</span>
              <span className="cm-tag">2023 · 2학기</span>
              <span className="cm-tag">고1 수학</span>
              <span className="cm-badge cm-b-mute">내 학교</span>
            </div>
            <h3>2023 2학기 기말고사 · 수학</h3>
            <p className="cm-tiny cm-muted">객관식 21 + 서술 2 · 시험지 7장</p>
          </div>
          <span className="cm-btn jb-act jb-act-own">✓ 보유 중</span>
        </article>
        {CARD_LIST.map((it, i) => (
          <article key={i} className="jb-card">
            <div className="cm-grow">
              <div className="cm-row" style={{ gap: "6px" }}>
                <span className="cm-badge cm-b-ink">{it.bInk}</span>
                <span className="cm-tag">{it.tag}</span>
                <span className="cm-tag">{it.tag2}</span>
                {it.hasBMute && (
                  <span className="cm-badge cm-b-mute">내 학교</span>
                )}
                {it.hasBWarn && (
                  <span className="cm-badge cm-b-warn">+ □□여자고등학교</span>
                )}
              </div>
              <h3>{it.title}</h3>
              <p className="cm-tiny cm-muted">{it.desc}</p>
            </div>
            <button className="cm-btn jb-act" type="button" onClick={() => setModal('BuyModal')}>🔒 40P로 구매</button>
          </article>
        ))}
        <nav aria-label="페이지" className="cm-pager">
          <button aria-label="이전" disabled type="button">‹</button>
          <button aria-current="page" className="cm-on" type="button">1</button>
          <button type="button">2</button>
          <button aria-label="다음" type="button">›</button>
        </nav>
      </div>
      {modal === 'BuyModal' && <BuyModal onClose={() => setModal(null)} />}
    </>
  );
}
