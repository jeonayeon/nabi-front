import { useNavigate } from 'react-router-dom';

/**
 * 비밀번호 재설정 완료
 * URL: /findPassword/done
 * 정의서: 정회_로그인·회원가입 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

export default function FindPasswordDone() {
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
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "12px" }}>
              <span className="cm-line-item cm-xl">
                <svg aria-hidden="true" fill="none" height="28" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="28">
                  <rect className="cm-i-fill" height="9" rx="2" width="14" x="5" y="11" />
                  <rect height="9" rx="2" width="14" x="5" y="11" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2" />
                </svg>
              </span>
            </div>
            <h1 style={{ fontSize: "22px", marginBottom: "6px" }}>비밀번호 변경 완료</h1>
            <p className="cm-muted" style={{ marginBottom: "22px" }}>새 비밀번호로 로그인해주세요.</p>
            <button className="cm-btn cm-primary" style={{ width: "100%" }} onClick={() => navigate('/login')}>로그인하러 가기</button>
          </div>
        </div>
      </div>
    </>
  );
}
