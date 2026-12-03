import { useNavigate } from 'react-router-dom';

/**
 * 정시 수정 내용 확인 (15번)
 * URL: /jeongsiPlaner/modify/confirm
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const STAT_BOX_LIST = [
  { number: "127일", desc: "다시 배분되는 날" },
  { number: "+0", desc: "새로 들어가는 할 일" },
  { number: "−0", desc: "빠지는 할 일" },
  { number: "0", desc: "날짜가 옮겨지는 할 일" },
];

export default function JeongsiPlanerEditConfirm() {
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
                바뀌는 내용을 확인해요
              </h1>
            </div>
            <p>정시 플랜 수정 · 맞으면 [확정하기]를 눌러 주세요. 확정하기 전에는 지금 플랜 그대로예요.</p>
          </div>
        </div>
        <div className="pl-imp">
          <div className="cm-card">
            <div className="pl-imp-h">
              <span className="cm-n">1</span>
              <b>할 일은 이렇게 바뀌어요</b>
              <span className="cm-muted" style={{ fontSize: "12.5px" }}>확정 전에는 아무것도 바뀌지 않아요</span>
            </div>
            <div className="pl-lbl" style={{ marginTop: "6px" }}>언제부터 적용할까요?</div>
            <div className="cm-pill-toggle" style={{ marginBottom: "12px" }}>
              <div className="cm-opt cm-on">오늘부터</div>
              <div className="cm-opt">다음 주 월요일부터</div>
            </div>
            <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(4,1fr)", gap: "10px" }}>
              {STAT_BOX_LIST.map((it, i) => (
                <div key={i} className="cm-stat-box">
                  <div className="cm-number">{it.number}</div>
                  <div className="cm-muted">{it.desc}</div>
                </div>
              ))}
            </div>
            <div className="cm-muted" style={{ fontSize: "12px", marginTop: "10px" }}>이미 체크한 할 일과 지난 날짜는 바뀌지 않아요. 직접 넣은 할 일은 AI가 다시 짜도 그대로 둬요.</div>
          </div>
        </div>
        <div className="pl-imp-foot">
          <button className="cm-btn cm-btn-outline" onClick={() => navigate('/jeongsiPlaner/modify')}>← 이전</button>
          <button className="cm-btn cm-primary">확정하기</button>
        </div>
      </div>
    </>
  );
}
