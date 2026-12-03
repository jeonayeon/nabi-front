import { useNavigate } from 'react-router-dom';

/**
 * 아이디 찾기 (이메일 인증)
 * URL: /findId
 * 정의서: 정회_로그인·회원가입 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* 화면 상태: found */
function FindIdFound() {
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
            <h1 style={{ fontSize: "22px", marginBottom: "6px" }}>아이디를 찾았어요</h1>
            <p className="cm-muted" style={{ marginBottom: "18px" }}>가입할 때 쓴 아이디(이메일)예요.</p>
            <div className="cm-auth-found">
              st*****@email.com
              <span className="cm-muted">2026.03.02 가입</span>
            </div>
            <button className="cm-btn cm-primary" style={{ width: "100%", margin: "20px 0 10px" }} onClick={() => navigate('/login')}>로그인하러 가기</button>
            <button className="cm-btn cm-btn-outline" style={{ width: "100%" }} onClick={() => navigate('/findPassword')}>비밀번호 찾기</button>
          </div>
        </div>
      </div>
    </>
  );
}

export default function FindId() {
  const navigate = useNavigate();
  const view = 'main'; // 더미 — 인증을 마치면 'found'(찾은 아이디) 화면
  if (view === 'found') return <FindIdFound />;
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
          <h1 style={{ fontSize: "24px", textAlign: "center", marginBottom: "6px" }}>아이디 찾기</h1>
          <p className="cm-muted" style={{ textAlign: "center", marginBottom: "22px" }}>이름과 가입 시 등록한 이메일을 인증하면 아이디를 바로 확인할 수 있어요.</p>
          <b style={{ display: "block", marginBottom: "6px" }}>이름</b>
          {' '}
          <input className="cm-input" placeholder="홍길동" style={{ marginBottom: "16px" }} defaultValue="" />
          {' '}
          <b style={{ display: "block", marginBottom: "6px" }}>이메일</b>
          <div style={{ display: "flex", gap: "8px" }}>
            <input className="cm-input" placeholder="example@email.com" style={{ flex: 1 }} defaultValue="" />
            <button className="cm-btn cm-btn-outline" style={{ whiteSpace: "nowrap" }}>인증</button>
          </div>
          <div></div>
          <button className="cm-btn cm-primary" style={{ width: "100%", margin: "22px 0 14px" }}>아이디 찾기</button>
          <div style={{ textAlign: "center" }}>
            <span className="cm-small-link" style={{ color: "var(--accent-text)" }} onClick={() => navigate('/login')}>로그인으로 돌아가기</span>
          </div>
        </div>
      </div>
    </>
  );
}
