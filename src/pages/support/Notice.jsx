import { useState } from 'react';

/**
 * 공지사항 목록
 * URL: /notice
 * 정의서: 아연_고객센터 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const LI_LIST = [
  { no: "1", title: "공지 목록", desc: "서비스 점검 · 업데이트 소식을 최신 순으로 봐요." },
  { no: "2", title: "검색", desc: "제목으로 공지를 찾아요." },
  { no: "3", title: "자세히 보기", desc: "공지를 누르면 내용이 열려요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 공지사항, 이렇게 써요 이 화면에서  */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>공지사항, 이렇게 써요</h2>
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

export default function Notice() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-root cm-area cm-screen">
        <div className="cm-container cm-narrow cm-main">
          <div className="cm-page-head">
            <div className="cm-crumb">고객센터</div>
            <div className="cm-ph-title">
              <span className="cm-ph-icon">
                <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M4 10v4h3l8 4V6l-8 4z" />
                  <path d="M4 10v4h3l8 4V6l-8 4zM7 14l1 5h3l-1-4M18 9a3 3 0 0 1 0 6" />
                </svg>
              </span>
              <h1>공지사항</h1>
              <button className="cm-guide-btn" data-page="NOTICE" type="button" onClick={() => setModal('GuideModal')}>
                <b>?</b>
                {' '}이용 방법
              </button>
            </div>
            <p className="cm-ph-desc">서비스 소식과 점검 안내</p>
          </div>
          <div className="cm-card cm-flat cm-strong">
            <div className="cc-acc cm-open">
              <button aria-expanded="true" type="button">
                <span className="cm-grow">
                  <span className="cm-row" style={{ gap: "8px" }}>
                    <span>[점검] 11월 9일 새벽 2시 ~ 4시 서비스 점검</span>
                  </span>
                  <span className="cm-tiny cm-muted" style={{ display: "block", fontWeight: 400 }}>11월 6일</span>
                </span>
                <span className="cc-sign">−</span>
              </button>
              <div className="cc-acc-body cc-terms-body">{"더 안정적인 서비스를 위해 점검을 진행해요.\n점검 중에는 로그인과 문제 채점을 쓸 수 없어요."}</div>
            </div>
            <div className="cc-acc">
              <button aria-expanded="false" type="button">
                <span className="cm-grow">
                  <span className="cm-row" style={{ gap: "8px" }}>
                    <span>수능 문제풀이에 모의고사 한 회 올리기가 생겼어요</span>
                  </span>
                  <span className="cm-tiny cm-muted" style={{ display: "block", fontWeight: 400 }}>11월 1일</span>
                </span>
                <span className="cc-sign">+</span>
              </button>
            </div>
            <div className="cc-acc">
              <button aria-expanded="false" type="button">
                <span className="cm-grow">
                  <span className="cm-row" style={{ gap: "8px" }}>
                    <span>학교별 출제 경향 보기를 열었어요</span>
                  </span>
                  <span className="cm-tiny cm-muted" style={{ display: "block", fontWeight: 400 }}>10월 25일</span>
                </span>
                <span className="cc-sign">+</span>
              </button>
            </div>
          </div>
          <nav aria-label="페이지" className="cm-pager">
            <button aria-label="이전" disabled type="button">‹</button>
            <button aria-current="page" className="cm-on" type="button">1</button>
            <button type="button">2</button>
            <button type="button">3</button>
            <button aria-label="다음" type="button">›</button>
          </nav>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
