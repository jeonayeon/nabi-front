import { useState } from 'react';
import Modal from '../../../components/common/Modal';

/**
 * 내신 플랜 만들기 3단계 · 과목별 플랜 확인 (11번)
 * URL: /naesinPlaner/make/subjects
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CARD_LIST = [
  {
    background: "#d98fa8",
    title: "국어",
    badge: "주 8.8h · 35%",
    badgeDarks: [
      { badgeDark: "약점분석 · 문학 표현상 특징 1위" },
      { badgeDark: "성적 반영" },
      { badgeDark: "로드맵 목표 · 2.6등급 → 2.2등급" },
      { badgeDark: "내 학습 · 교재 2개" },
    ],
    primary: "국어 플랜 보기",
  },
  {
    background: "#a99bd6",
    title: "영어",
    badge: "주 5h · 20%",
    badgeDarks: [{ badgeDark: "성적 반영" }, { badgeDark: "로드맵 목표 · 3.0등급 → 2.5등급" }, { badgeDark: "내 학습 · 교재 2개" }],
    primary: "영어 플랜 보기",
  },
  {
    background: "#8aa3d9",
    title: "수학",
    badge: "주 11.3h · 45%",
    badgeDarks: [
      { badgeDark: "약점분석 · 이차방정식 판별식 1위" },
      { badgeDark: "성적 반영" },
      { badgeDark: "로드맵 목표 · 2.6등급 → 2.0등급" },
      { badgeDark: "족보 경향 · 4단원 56%" },
      { badgeDark: "내 학습 · 교재 3개" },
    ],
    primary: "수학 플랜 보기",
  },
];
const STEPS_LIST = [
  { no: "1", title: "기간 · 범위 넣기", desc: "시험 날짜와 범위, 공부할 교재를 넣어요." },
  { no: "2", title: "AI 정리 확인", desc: "AI가 나눈 할 일을 확인하고 고쳐요." },
  { no: "3", title: "저장", desc: "저장하면 주간 플랜으로 바로 시작해요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 플랜 만들기, 이렇게 써요 이 화면에 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">플랜 만들기, 이렇게 써요</h2>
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

export default function NaesinPlanerMakeSubjects() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-theme-naesin">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">내신플랜</span>
            </div>
            <div className="ph-row">
              <h1 style={{ marginTop: "8px" }}>
                <span className="cm-icon">
                  <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                    <rect height="16" rx="2" width="18" x="3" y="5" />
                    <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                  </svg>
                </span>
                과목별 플랜을 확인해요
              </h1>
              <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
                <span className="cm-qicon">?</span>
                이용 방법
              </button>
            </div>
            <p>과목마다 교재별 범위와 구간별 흐름을 확인해요 · 과목별 플랜은 만들 때만 보여요</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", marginBottom: "4px" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-done">✓</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 500 }}>기간·목표시험</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--accent)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-done">✓</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 500 }}>내가 하는 학습</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--accent)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-on">3</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 650 }}>일정·시간배분</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--line)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle">4</div>
            <div style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 500 }}>초안 확인</div>
          </div>
        </div>
        {CARD_LIST.map((it, i) => (
          <div key={i} className="cm-card">
            <div className="cm-flex-between">
              <div>
                <span className="cm-dot" style={{ background: it.background }}></span>
                <b style={{ fontSize: "16px" }}>{it.title}</b>
                <span className="cm-badge" style={{ marginLeft: "6px" }}>{it.badge}</span>
              </div>
              <span>
                <span className="cm-muted" style={{ fontSize: "12.5px" }}>아직 안 봤어요</span>
              </span>
            </div>
            <div style={{ margin: "10px 0", display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {it.badgeDarks.map((x, xi) => (
                <span key={xi} className="cm-badge cm-badge-dark">{x.badgeDark}</span>
              ))}
            </div>
            <button className="cm-btn cm-sm cm-primary">{it.primary}</button>
          </div>
        ))}
        <div style={{ background: "var(--info-bg)", borderRadius: "12px", padding: "12px 14px", fontSize: "12.5px", color: "var(--muted)", margin: "14px 0" }}>
          전체 플랜 기간 11.16 (월) ~ 12.04 (금) · 주 25시간 · 아직 안 본 과목 3개 · 확인하면 이 내용으로 초안을 만들어요
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button className="cm-btn cm-btn-outline">이전</button>
          <button className="cm-btn cm-primary">다음 · 초안 확인</button>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
