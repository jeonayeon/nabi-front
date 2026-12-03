import { useNavigate } from 'react-router-dom';

/**
 * 회원가입 완료
 * URL: /join/success
 * 정의서: 정회_로그인·회원가입 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

export default function JoinSuccess() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-authwrap" style={{ maxWidth: "440px" }}>
        <div className="cm-card" style={{ padding: "36px 34px" }}>
          <div className="cm-hd-logo" style={{ marginBottom: "22px", cursor: "pointer" }} onClick={() => navigate('/')}>
            <svg aria-hidden="true" className="cm-hd-logo-mark" height="30" viewBox="0 0 48 48" width="30">
              <path d="M24 14c-4.5-4-11-5.5-18.5-4.8v26c7.5-.7 14 .8 18.5 4.8z" fill="#C66450" />
              <path d="M24 14c4.5-4 11-5.5 18.5-4.8v26c-7.5-.7-14 .8-18.5 4.8z" fill="#E5806C" />
              <path d="M10 15.5c3.6-.2 6.8.4 9.6 1.8M10 21c3.6-.2 6.8.4 9.6 1.8M10 26.5c3.6-.2 6.8.4 9.6 1.8" opacity=".6" stroke="#fff" strokeLinecap="round" strokeWidth="1.8" />
              <path d="M38 15.5c-3.6-.2-6.8.4-9.6 1.8M38 21c-3.6-.2-6.8.4-9.6 1.8" opacity=".7" stroke="#fff" strokeLinecap="round" strokeWidth="1.8" />
              <path d="M24 14l-2.6-6M24 14l2.6-6" stroke="#C66450" strokeLinecap="round" strokeWidth="2.2" />
              <circle cx="21" cy="6.8" fill="#C66450" r="2" />
              <circle cx="27" cy="6.8" fill="#E5806C" r="2" />
            </svg>
            나비
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ width: "54px", height: "54px", borderRadius: "50%", border: "2px solid var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", color: "var(--accent-text)", margin: "0 auto 16px" }}>
              ✓
            </div>
            <h1 style={{ fontSize: "22px", marginBottom: "6px" }}>가입 완료!</h1>
            <p className="cm-muted" style={{ marginBottom: "14px" }}>환영합니다!</p>
            <span className="cm-badge cm-badge-soft" style={{ marginBottom: "14px" }}>무료로 시작</span>
            <p className="cm-muted" style={{ marginTop: "10px", fontSize: "13px" }}>프리미엄은 가입 후 요금제에서 언제든 바꿀 수 있어요.</p>
            <p className="cm-muted" style={{ margin: "14px 0 20px" }}>지금 바로 학습을 시작해보세요.</p>
            <button className="cm-btn cm-primary" style={{ width: "100%" }} onClick={() => navigate('/login')}>로그인하러 가기</button>
          </div>
        </div>
      </div>
    </>
  );
}
