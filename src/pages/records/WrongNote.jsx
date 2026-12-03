import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * 오답노트 (REC-02~04)
 * URL: /records/wrong-notes
 * 정의서: 용택_학습 기록 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/records/history", tab: "풀이 내역" },
  { on: true, to: "/records/wrong-notes", tab: "오답노트" },
  { on: false, to: "/records/weakness", tab: "약점 분석" },
  { on: false, to: "/records/grades", tab: "성적 분석" },
];
const CHIP_LIST = [
  { on: true, chip: "전체" },
  { on: false, chip: "내신" },
  { on: false, chip: "수능" },
  { on: false, chip: "일반" },
];
const CARD_LIST = [
  {
    hasBadgeGood: true,
    hasBadgeSoft: false,
    desc: "11월 8일",
    text: "이차방정식 판별식",
    desc2: "수학 › 이차방정식",
    badges: [{ badge: "개념 이해 부족" }, { badge: "미해결" }],
    hasBadgeGood2: false,
    primary: "다시 풀기",
    hasBtnOutline: true,
  },
  {
    hasBadgeGood: false,
    hasBadgeSoft: true,
    desc: "11월 7일",
    text: "빈칸 추론 31번",
    desc2: "영어 › 빈칸 추론",
    badges: [{ badge: "문제 해석 오류" }, { badge: "미해결" }],
    hasBadgeGood2: false,
    primary: "다시 풀기",
    hasBtnOutline: true,
  },
  {
    hasBadgeGood: true,
    hasBadgeSoft: false,
    desc: "11월 6일",
    text: "나머지정리 활용",
    desc2: "수학 › 나머지정리",
    badges: [{ badge: "계산 실수" }, { badge: "미해결" }],
    hasBadgeGood2: false,
    primary: "다시 풀기",
    hasBtnOutline: true,
  },
  {
    hasBadgeGood: false,
    hasBadgeSoft: true,
    desc: "11월 4일",
    text: "비문학 정보 일치",
    desc2: "국어 › 독서",
    badges: [{ badge: "시간 부족" }, { badge: "미해결" }],
    hasBadgeGood2: false,
    primary: "다시 풀기",
    hasBtnOutline: true,
  },
  {
    hasBadgeGood: true,
    hasBadgeSoft: false,
    desc: "11월 3일",
    text: "복소수 거듭제곱",
    desc2: "수학 › 복소수",
    badges: [{ badge: "공식 적용 오류" }, { badge: "미해결" }],
    hasBadgeGood2: false,
    primary: "다시 풀기",
    hasBtnOutline: true,
  },
  {
    hasBadgeGood: false,
    hasBadgeSoft: true,
    desc: "11월 2일",
    text: "판별식 조건 변형",
    desc2: "수학 › 이차방정식",
    badges: [{ badge: "개념 이해 부족" }, { badge: "미해결" }],
    hasBadgeGood2: false,
    primary: "다시 풀기",
    hasBtnOutline: true,
  },
  {
    hasBadgeGood: false,
    hasBadgeSoft: true,
    desc: "10월 30일",
    text: "문학 표현상 특징",
    desc2: "국어 › 문학",
    badges: [{ badge: "문제 해석 오류" }],
    hasBadgeGood2: true,
    primary: "해설 보기",
    hasBtnOutline: false,
  },
  {
    hasBadgeGood: true,
    hasBadgeSoft: false,
    desc: "10월 28일",
    text: "삼각함수 그래프",
    desc2: "수학 › 삼각함수",
    badges: [{ badge: "개념 이해 부족" }, { badge: "미해결" }],
    hasBadgeGood2: false,
    primary: "다시 풀기",
    hasBtnOutline: true,
  },
];
const STEPS_LIST = [
  { no: "1", title: "틀린 문제가 자동으로 모여요", desc: "채점에서 틀린 문제가 오답노트에 쌓여요." },
  { no: "2", title: "오답 원인 고르기", desc: "개념 부족·계산 실수 같은 원인을 골라 두면 약점 분석에 반영돼요." },
  { no: "3", title: "다시 풀고 해결하기", desc: "다시 풀어서 맞히면 해결로 바뀌어요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 오답노트, 이렇게 써요 이 화면에서  */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">오답노트, 이렇게 써요</h2>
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

/* 팝업: ✕ 이차방정식 판별식 오답노트 · 다시 풀기 이차방정식 x²－4x+k=0 */
function PopupModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>이차방정식 판별식</h3>
          <p className="cm-sub">오답노트 · 다시 풀기</p>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none" }}>
            이차방정식 x²－4x+k=0 이 서로 다른 두 실근을 가지도록 하는 자연수 k의 최댓값을 구하시오. (단, k는 10 이하의 자연수)
          </div>
          <b style={{ display: "block", margin: "14px 0 6px" }}>내 답</b>
          <input className="cm-input" placeholder="답을 입력해요" />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }} onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary" onClick={onClose}>제출하고 채점하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function WrongNote() {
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
              오답노트
            </h1>
            <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
              <span className="cm-qicon">?</span>
              이용 방법
            </button>
          </div>
          <p>미해결 19 · 해결 31</p>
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
            {' '}
            <span className="cm-f-k" style={{ marginLeft: "20px" }}>상태</span>
            <select className="cm-input" defaultValue="전체">
              <option>전체</option>
              <option>미해결</option>
              <option>해결</option>
            </select>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          <b style={{ fontSize: "15px" }}>
            오답{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>· 8개</span>
          </b>
        </div>
        <div className="cm-grid3">
          {CARD_LIST.map((it, i) => (
            <div key={i} className="cm-card" style={{ position: "relative" }}>
              <input style={{ position: "absolute", top: "16px", right: "16px" }} type="checkbox" />
              <div className="cm-flex-between" style={{ paddingRight: "22px" }}>
                {it.hasBadgeGood && (
                  <span className="cm-badge cm-badge-good">내신</span>
                )}
                {it.hasBadgeSoft && (
                  <span className="cm-badge cm-badge-soft">수능</span>
                )}
                <span className="cm-muted">{it.desc}</span>
              </div>
              <div style={{ fontWeight: 650, margin: "8px 0 2px" }}>{it.text}</div>
              <div className="cm-muted">{it.desc2}</div>
              <div style={{ margin: "8px 0" }}>
                {it.badges.map((x, xi) => (
                  <span key={xi} className="cm-badge">{x.badge}</span>
                ))}
                {it.hasBadgeGood2 && (
                  <span className="cm-badge cm-badge-good">해결</span>
                )}
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button className="cm-btn cm-sm cm-primary" style={{ flex: 1 }} onClick={() => setModal('PopupModal')}>{it.primary}</button>
                {it.hasBtnOutline && (
                  <button className="cm-btn cm-sm cm-btn-outline" style={{ flex: 1 }} onClick={() => setModal('PopupModal')}>해설 보기</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
    </>
  );
}
