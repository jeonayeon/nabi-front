import { useNavigate } from 'react-router-dom';

/**
 * 로그인 (이메일·카카오·네이버)
 * URL: /login
 * 정의서: 정회_로그인·회원가입 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

export default function Login() {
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
          <h1 style={{ fontSize: "24px", marginBottom: "6px" }}>로그인</h1>
          <p className="cm-muted" style={{ marginBottom: "22px" }}>학습 플랫폼에 오신 것을 환영합니다</p>
          <b style={{ display: "block", marginBottom: "6px" }}>아이디</b>
          {' '}
          <input className="cm-input" placeholder="아이디를 입력하세요" style={{ marginBottom: "16px" }} />
          {' '}
          <b style={{ display: "block", marginBottom: "6px" }}>비밀번호</b>
          {' '}
          <input className="cm-input" placeholder="비밀번호를 입력하세요" style={{ marginBottom: "12px" }} type="password" />
          <div className="cm-flex-between" style={{ marginBottom: "18px" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "14px", color: "var(--muted)" }}>
              <input type="checkbox" />
              로그인 상태 유지
            </label>
            {' '}
            <span className="cm-muted" style={{ fontSize: "14px" }}>
              <span className="cm-small-link" onClick={() => navigate('/findId')}>아이디 찾기</span>
              {' '}|{' '}
              <span className="cm-small-link" onClick={() => navigate('/findPassword')}>비밀번호 찾기</span>
            </span>
          </div>
          <button className="cm-btn cm-primary" style={{ width: "100%" }} onClick={() => navigate('/today')}>로그인</button>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "20px 0" }}>
            <hr style={{ flex: 1, border: "none", borderTop: "1px solid var(--line)" }} />
            <span className="cm-muted" style={{ fontSize: "13px" }}>또는</span>
            <hr style={{ flex: 1, border: "none", borderTop: "1px solid var(--line)" }} />
          </div>
          <div style={{ display: "flex", gap: "10px", marginBottom: "18px" }}>
            <button className="cm-social-btn cm-social-kakao" onClick={() => navigate('/today')}>💬 카카오로 시작</button>
            <button className="cm-social-btn cm-social-naver" onClick={() => navigate('/today')}>Ⓝ 네이버로 시작</button>
          </div>
          <div style={{ textAlign: "center", fontSize: "15px" }}>
            계정이 없으신가요?{' '}
            <span className="cm-small-link" style={{ color: "var(--accent-text)", fontWeight: 650 }} onClick={() => navigate('/join')}>회원가입</span>
          </div>
          <div style={{ textAlign: "center", marginTop: "14px" }}>
            <span className="cm-small-link" style={{ color: "var(--muted)" }} onClick={() => navigate('/admin/dashboard')}>관리자 패널로 →</span>
          </div>
        </div>
      </div>
    </>
  );
}
