import { useNavigate } from 'react-router-dom';

/**
 * 내신 플랜 만들기 1단계 · 기간·목표 시험 (8번)
 * URL: /naesinPlaner/make
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const Subject_List = [
  { background: "#d98fa8", chip: "국어" },
  { background: "#a99bd6", chip: "영어" },
  { background: "#8aa3d9", chip: "수학" },
];
const CARD_LIST = [
  { background: "#d98fa8", title: "국어", desc: "2학기 기말고사 · 12/3 (목)", badge: "D-15" },
  { background: "#a99bd6", title: "영어", desc: "2학기 기말고사 · 12/4 (금)", badge: "D-16" },
  { background: "#8aa3d9", title: "수학", desc: "2학기 기말고사 · 12/3 (목)", badge: "D-15" },
];
const BADGE_LIST = [
  { badge: "국어 2.6등급 → 2.2등급" },
  { badge: "영어 3.0등급 → 2.5등급" },
  { badge: "수학 2.6등급 → 2.0등급" },
];


export default function NaesinPlanerMake() {
  const navigate = useNavigate();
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
                내신 플랜 만들기
              </h1>
            </div>
            <p>단계별로 알려 주시면 AI가 플랜 초안을 만들어요</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", marginBottom: "4px" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-on">1</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 650 }}>기간·목표시험</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--line)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle">2</div>
            <div style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 500 }}>내가 하는 학습</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--line)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle">3</div>
            <div style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 500 }}>일정·시간배분</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--line)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle">4</div>
            <div style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 500 }}>초안 확인</div>
          </div>
        </div>
        <div className="cm-card">
          <div className="cm-section-title">이번 플랜에 넣을 과목</div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {Subject_List.map((it, i) => (
              <div key={i} className="cm-chip cm-on" value={it.chip}>
                <span className="cm-dot" style={{ background: it.background }}></span>
                {it.chip}
              </div>
            ))}
          </div>
        </div>
        <div className="cm-card">
          <div className="cm-section-title">플랜 기간</div>
          <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
            <div className="cm-chip cm-on">목표 시험 골라서 정하기</div>
            <div className="cm-chip">직접 입력</div>
          </div>
          <div className="cm-muted" style={{ marginBottom: "6px" }}>시작일 (기본은 오늘이에요)</div>
          <input className="cm-input" max="2026-12-04" min="2026-11-18" style={{ marginBottom: "12px" }} type="date" defaultValue="2026-11-18" />
          {' '}
          <select className="cm-input" defaultValue="2학기 기말고사 · 12/3~12/4">
            <option>2학기 기말고사 · 12/3~12/4</option>
            <option>1학기 기말고사 (완료)</option>
          </select>
        </div>
        <div className="cm-card">
          <div className="cm-section-title">과목별 목표 시험</div>
          {CARD_LIST.map((it, i) => (
            <div key={i} className="cm-flex-between" style={{ padding: "8px 0" }}>
              <span className="cm-dot" style={{ background: it.background }}></span>
              <b style={{ flex: 1 }}>{it.title}</b>
              <span className="cm-muted" style={{ flex: 2 }}>{it.desc}</span>
              <span className="cm-badge">{it.badge}</span>
            </div>
          ))}
        </div>
        <div className="cm-card">
          <div className="cm-section-title">이 플랜에 반영할 내 데이터</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" }}>
            <span className="cm-badge cm-badge-dark">국어 · 문학 표현상 특징 1위</span>
            <span className="cm-badge cm-badge-dark">수학 · 이차방정식 판별식 1위</span>
          </div>
          <div className="cm-muted" style={{ marginBottom: "12px" }}>국어·영어·수학 모두 1학기 기말 성적이 입력돼 있어요 (영어는 약점 분석이 아직 없어요)</div>
          <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
            <input defaultChecked type="checkbox" />
            {' '}
            <b>입시 로드맵 목표 반영</b>
          </label>
          <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginTop: "10px" }}>
            {BADGE_LIST.map((it, i) => (
              <span key={i} className="cm-badge">{it.badge}</span>
            ))}
          </div>
          <div style={{ marginTop: "14px", paddingTop: "14px", borderTop: "1px solid var(--line)" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
              <input defaultChecked type="checkbox" />
              {' '}
              <b>족보 경향 반영</b>
              {' '}
              <span className="cm-badge cm-badge-dark">프리미엄</span>
            </label>
            <div className="cm-muted" style={{ fontSize: "12.5px", margin: "6px 0 4px" }}>시험 범위와 겹치는 단원만 반영해요. 족보에서 자주 나온 단원의 변형 연습을 학습 제안으로 넣어 줘요.</div>
            <div className="cm-flex-between" style={{ padding: "6px 0" }}>
              <span className="cm-dot" style={{ background: "#8aa3d9" }}></span>
              <b style={{ flex: 1 }}>수학</b>
              <span className="cm-muted" style={{ flex: 3 }}>수학(상) 교과서 p.80~131 · 겹치는 단원 2개 (3단원 일부, 4단원)</span>
            </div>
            <div className="cm-muted" style={{ fontSize: "12px" }}>지금은 수학만 반영해요. 교과서 목차가 있어야 하고, 겹치는 단원이 없으면 반영하지 않아요.</div>
          </div>
        </div>
        <div style={{ background: "var(--info-bg)", borderRadius: "12px", padding: "12px 14px", fontSize: "12.5px", color: "var(--muted)", marginBottom: "14px" }}>
          전체 플랜 기간 11.18 (수) ~ 12.04 (금) (17일) · 한 번에 플랜은 하나만 만들 수 있어요
          <br />
          시험 일정은 마이페이지 시험 일정에서 불러와요. 목록에 없으면 바로 추가할 수 있어요.
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
          <button className="cm-btn cm-btn-outline" onClick={() => navigate('/naesinPlaner/week')}>취소</button>
          <button className="cm-btn cm-primary">다음</button>
        </div>
      </div>
    </>
  );
}
