import { useState } from 'react';

/**
 * 포인트
 * URL: /mypage/point
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CHIP_LIST = [
  { on: true, ariaSelected: "true", chip: "전체" },
  { on: false, ariaSelected: "false", chip: "적립" },
  { on: false, ariaSelected: "false", chip: "사용" },
];
const TR_LIST = [
  { desc: "11월 8일", text: "족보 자료 올리기 · ○○고 고1 1학기 기말 수학 (검수 통과)", hasPtPlus: true, hasNum: false, num2: "3,200P" },
  { desc: "11월 3일", text: "족보 열람 · △△고 고1 1학기 중간 국어", hasPtPlus: false, hasNum: true, num: "−300P", num2: "2,700P" },
  { desc: "11월 1일", text: "족보 자료 올리기 · ○○고 고1 1학기 중간 영어 (검수 통과)", hasPtPlus: true, hasNum: false, num2: "3,000P" },
  { desc: "10월 8일", text: "이용권 결제 할인 · 프리미엄 1개월", hasPtPlus: false, hasNum: true, num: "−1000P", num2: "2,500P" },
];
const LI_LIST = [
  { no: "1", title: "포인트 내역", desc: "전체 · 적립 · 사용으로 걸러 보고 페이지를 넘겨 봐요." },
  { no: "2", title: "포인트 쓰기", desc: "이용권 결제나 족보 열람에 1P = 1원으로 써요." },
  { no: "3", title: "포인트 모으기", desc: "족보 자료를 올리거나 합격 결과를 입력하면 모여요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 포인트, 이렇게 써요 이 화면에서 할 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>포인트, 이렇게 써요</h2>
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

export default function MyPagePoint() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <circle className="cm-i-fill" cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="9" />
                <path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3" />
              </svg>
            </span>
            <h1>포인트</h1>
            <button className="cm-guide-btn" data-page="POINT" type="button" onClick={() => setModal('GuideModal')}>
              <b>?</b>
              {' '}이용 방법
            </button>
          </div>
          <p className="cm-ph-desc">모은 포인트와 사용 내역을 확인해요</p>
        </div>
        <div className="cm-pt-two">
          <section>
            <div className="cm-between" style={{ marginBottom: "12px" }}>
              <h2 className="cm-sec-title" style={{ margin: "0px" }}>포인트 내역</h2>
              <div className="cm-chips" role="tablist">
                {CHIP_LIST.map((it, i) => (
                  <button key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`} aria-selected={it.ariaSelected} role="tab" type="button">{it.chip}</button>
                ))}
              </div>
            </div>
            <div className="cm-tablebox cm-pt-hist">
              <table>
                <thead>
                  <tr>
                    <th>날짜</th>
                    <th>내용</th>
                    <th className="cm-num">포인트</th>
                    <th className="cm-num">잔액</th>
                  </tr>
                </thead>
                <tbody>
                  {TR_LIST.map((it, i) => (
                    <tr key={i}>
                      <td className="cm-small">{it.desc}</td>
                      <td>{it.text}</td>
                      {it.hasPtPlus && (
                        <td className="cm-num cm-bold cm-pt-plus">+500P</td>
                      )}
                      {it.hasNum && (
                        <td className="cm-num cm-bold">{it.num}</td>
                      )}
                      <td className="cm-num cm-muted">{it.num2}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <nav aria-label="페이지" className="cm-pager">
              <button aria-label="이전" disabled type="button">‹</button>
              <button aria-current="page" className="cm-on" type="button">1</button>
              <button type="button">2</button>
              <button type="button">3</button>
              <button aria-label="다음" type="button">›</button>
            </nav>
          </section>
          <aside className="cm-stack cm-s12">
            <div className="cm-card cm-shadow cm-pt-sum">
              <div className="cm-pt-sum-v">
                <div>
                  <span className="cm-small cm-muted">보유 포인트</span>
                  <div className="cm-num cm-pt-big">3,200P</div>
                  <span className="cm-tiny cm-muted">1P = 1원</span>
                </div>
                <div className="cm-pt-month">
                  <span className="cm-tiny cm-muted">이번 달</span>
                  <div className="cm-between">
                    <span className="cm-small">적립</span>
                    <b className="cm-num cm-pt-plus">+800P</b>
                  </div>
                  <div className="cm-between">
                    <span className="cm-small">사용</span>
                    <b className="cm-num">−300P</b>
                  </div>
                </div>
              </div>
              <div className="cm-pt-use">
                <a className="cm-btn cm-sm cm-primary">이용권 결제에 쓰기</a>
                <a className="cm-btn cm-sm">족보 열람에 쓰기</a>
              </div>
            </div>
            <div className="cm-card cm-strong cm-pt-earn-card">
              <b className="cm-small">포인트 모으는 방법</b>
              <div className="cm-between cm-pt-earn-li">
                <span className="cm-small">
                  족보 자료 올리기
                  <span className="cm-tiny cm-muted" style={{ display: "block" }}>검수 통과 후</span>
                </span>
                <b className="cm-small cm-pt-plus">+[N]P</b>
              </div>
              <div className="cm-between cm-pt-earn-li">
                <span className="cm-small">
                  합격 결과 입력
                  <span className="cm-tiny cm-muted" style={{ display: "block" }}>졸업 후 · 입시 컨설팅</span>
                </span>
                <b className="cm-small cm-pt-plus">커피 쿠폰</b>
              </div>
            </div>
          </aside>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
