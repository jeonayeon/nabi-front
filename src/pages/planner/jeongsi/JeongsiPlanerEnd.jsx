import { useNavigate } from 'react-router-dom';

/**
 * 정시 플랜 종료 요약 (6번)
 * URL: /jeongsiPlaner/end/:planId
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CARD_LIST = [
  { background: "#d98fa8", title: "국어", width: "81%", desc: "81%" },
  { background: "#a99bd6", title: "영어", width: "68%", desc: "68%" },
  { background: "#8aa3d9", title: "수학", width: "77%", desc: "77%" },
];

export default function JeongsiPlanerEnd() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-theme-jeongsi">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">정시플랜</span>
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
                3월 학평까지
              </h1>
            </div>
            <p>종료 · 11월 9일(월) ~ 3월 24일(수) · 플랜이 끝났어요</p>
          </div>
        </div>
        <div className="cm-card">
          <div className="cm-section-title">수고했어요. 한 번 돌아볼까요?</div>
          <div className="cm-muted" style={{ marginBottom: "14px" }}>결과는 지난 플랜에서 언제든 다시 볼 수 있어요.</div>
          <div className="cm-grid3" style={{ marginBottom: "16px" }}>
            <div className="cm-stat-box">
              <div className="cm-muted">전체 체크한 비율</div>
              <div className="cm-number">76%</div>
              <div className="cm-muted">528 / 696개</div>
            </div>
            <div className="cm-stat-box">
              <div className="cm-muted">약점 학습 제안</div>
              <div className="cm-number">18 / 24</div>
              <div className="cm-muted">완료</div>
            </div>
            <div className="cm-stat-hl">
              <div className="cm-muted">플랜 일수</div>
              <div className="cm-number">63 / 63일</div>
              <div className="cm-muted">진행 일수 / 플랜 일수</div>
            </div>
          </div>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none" }}>
            <div className="cm-section-title" style={{ marginBottom: "10px" }}>과목별로 체크한 비율</div>
            {CARD_LIST.map((it, i) => (
              <div key={i} className="cm-flex-between" style={{ margin: "8px 0" }}>
                <span className="cm-dot" style={{ background: it.background }}></span>
                <b style={{ flex: 1 }}>{it.title}</b>
                <div className="cm-bar-bg" style={{ flex: 3, margin: "0 10px" }}>
                  <div className="cm-bar-fill" style={{ width: it.width }}></div>
                </div>
                <span className="cm-muted">{it.desc}</span>
              </div>
            ))}
          </div>
          <div className="cm-card" style={{ background: "var(--accent-soft)", border: "none", marginTop: "14px" }}>
            새 플랜은 원할 때 만들어요. 쉬었다가 다음 시험에 맞춰 시작해도 돼요. 지금까지의 약점 분석은 그대로 이어져요.
          </div>
          <div style={{ textAlign: "right", marginTop: "14px" }}>
            <button className="cm-btn cm-primary" onClick={() => navigate('/jeongsiPlaner/week')}>확인</button>
          </div>
        </div>
      </div>
    </>
  );
}
