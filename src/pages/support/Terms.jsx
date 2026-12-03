import { useSearchParams, useNavigate } from 'react-router-dom';

/**
 * 이용약관 / 개인정보처리방침 (?type=TERMS/PRIVACY)
 * URL: /terms
 * 정의서: 아연_고객센터 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* 화면 상태: privacy */
function TermsPrivacy() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-root cm-area cm-screen">
        <div className="cm-container cm-narrow cm-main">
          <div className="cm-page-head">
            <div className="cm-crumb">고객센터</div>
            <div className="cm-ph-title">
              <span className="cm-ph-icon">
                <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M14 3v5h5" />
                  <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8 13h8M8 17h5" />
                </svg>
              </span>
              <h1>약관 · 정책</h1>
            </div>
            <p className="cm-ph-desc">이용약관 · 개인정보처리방침</p>
          </div>
          <div className="cm-between" style={{ alignItems: "flex-end" }}>
            <div className="cm-ptabs" role="tablist">
              <button aria-selected="false" className="cm-ptab" role="tab" type="button" onClick={() => navigate('/terms?type=TERMS')}>이용약관</button>
              <button aria-selected="true" className="cm-ptab cm-on" role="tab" type="button" onClick={() => navigate('/terms?type=PRIVACY')}>개인정보처리방침</button>
            </div>
          </div>
          <div className="cm-row" style={{ justifyContent: "flex-end", marginTop: "-10px", marginBottom: "12px" }}>
            <label className="cm-small cm-muted" htmlFor="tm-date">시행일</label>
            <select className="cm-input cm-sm" style={{ width: "170px" }}>
              <option>2026.11.01</option>
              <option>2026.03.01</option>
              <option>2025.09.01</option>
            </select>
          </div>
          <article className="cm-card cm-strong">
            <h2 style={{ fontSize: "20px", marginBottom: "12px" }}>개인정보처리방침</h2>
            <div className="cc-terms-body">
              {"제1조 (수집하는 개인정보)\n회원가입, 성적 입력, 상담 이용 시 아래 정보를 수집해요. …\n\n제2조 (성적 정보의 이용)\n성적 정보는 약점 분석과 입시 상담에만 쓰고, 익명 통계는 개인을 알아볼 수 없게 처리해요. …\n\n제3조 (만 14세 미만 아동)\n법정대리인의 동의를 받아 처리해요. …"}
            </div>
          </article>
        </div>
      </div>
    </>
  );
}

export default function Terms() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const view = params.get('type') === 'PRIVACY' ? 'privacy' : 'main'; // ?type=TERMS | PRIVACY
  if (view === 'privacy') return <TermsPrivacy />;
  return (
    <>
      <div className="cm-root cm-area cm-screen">
        <div className="cm-container cm-narrow cm-main">
          <div className="cm-page-head">
            <div className="cm-crumb">고객센터</div>
            <div className="cm-ph-title">
              <span className="cm-ph-icon">
                <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M14 3v5h5" />
                  <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8 13h8M8 17h5" />
                </svg>
              </span>
              <h1>약관 · 정책</h1>
            </div>
            <p className="cm-ph-desc">이용약관 · 개인정보처리방침</p>
          </div>
          <div className="cm-between" style={{ alignItems: "flex-end" }}>
            <div className="cm-ptabs" role="tablist">
              <button aria-selected="true" className="cm-ptab cm-on" role="tab" type="button" onClick={() => navigate('/terms?type=TERMS')}>이용약관</button>
              <button aria-selected="false" className="cm-ptab" role="tab" type="button" onClick={() => navigate('/terms?type=PRIVACY')}>개인정보처리방침</button>
            </div>
          </div>
          <div className="cm-row" style={{ justifyContent: "flex-end", marginTop: "-10px", marginBottom: "12px" }}>
            <label className="cm-small cm-muted" htmlFor="tm-date">시행일</label>
            <select className="cm-input cm-sm" style={{ width: "170px" }}>
              <option>2026.11.01</option>
              <option>2026.03.01</option>
              <option>2025.09.01</option>
            </select>
          </div>
          <article className="cm-card cm-strong">
            <h2 style={{ fontSize: "20px", marginBottom: "12px" }}>이용약관</h2>
            <div className="cc-terms-body">
              {"제1조 (목적)\n이 약관은 회사가 제공하는 학습 서비스의 이용 조건과 절차를 정해요.\n\n제2조 (회원 가입)\n만 14세 미만은 법정대리인의 동의를 받아 가입할 수 있어요.\n\n제3조 (서비스 이용)\n…"}
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
