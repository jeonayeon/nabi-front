import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { kaxios } from '../../config';


/**
 * 새 비밀번호 설정
 * URL: /findPassword/reset
 */



export default function FindPasswordReset() {

  const navigate = useNavigate();

  const location = useLocation()
  const { loginId } = location.state || {}

  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [passwordMsg, setPasswordMsg] = useState('')
  
  

  // 1. 비밀번호 일치 확인
  const CheckPasswordConfirm = (e) => {
    setPasswordConfirm(e)

    if (e === '') {
      setPasswordMsg(null)
    } else if (e === password) {
      setPasswordMsg({ type: 'success', text: '비밀번호가 일치합니다.'})
    } else {
      setPasswordMsg({ type: 'error', text: '비밀번호가 일치하지 않습니다.'})
    }
  }


  // 2. 비밀번호 재설정
  const changePassword = (e) => {
    
    kaxios(null, null).post("/login/changePassword", null, 
      {
        params: {loginId, password}
      }
    ).then(res=> {
      navigate("/findPassword/done")
    }).catch(err=> {
      console.log(err)
    })
  }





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


          <h1 style={{ fontSize: "22px", textAlign: "center", marginBottom: "14px" }}>비밀번호 찾기</h1>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", marginBottom: "4px" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
              <div className="cm-stepcircle cm-done">✓</div>
              <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 500 }}>이메일 인증</div>
            </div>
            <div style={{ width: "46px", height: "1.5px", background: "var(--accent)", margin: "13px 2px 0" }}></div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
              <div className="cm-stepcircle cm-on">2</div>
              <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 650 }}>비밀번호 재설정</div>
            </div>
          </div>



          <p className="cm-muted" style={{ textAlign: "center", margin: "18px 0 22px" }}>새 비밀번호를 입력해주세요.</p>
          <b style={{ display: "block", marginBottom: "6px" }}>새 비밀번호</b>
          {' '}
          <input className="cm-input" placeholder="영문·숫자·특수문자 포함 8자 이상" style={{ marginBottom: "16px" }} type="password" 
                          name="password" onChange={(e)=>setPassword(e.target.value)} />
          {' '}
          <b style={{ display: "block", marginBottom: "6px" }}>새 비밀번호 확인</b>
          {' '}
          <input className="cm-input" placeholder="비밀번호를 다시 입력" style={{ marginBottom: "22px" }} type="password" 
                          name="passwordConfirm" onChange={(e)=>CheckPasswordConfirm(e.target.value)}/>

          <div style={{ fontSize: "13px", marginTop: "6px", marginBottom: "18px", color: passwordMsg?.type === 'success' ? "#2563eb" : "#dc2626" }}>
            {passwordMsg?.text}
          </div>  
          
          <button className="cm-btn cm-primary" style={{ width: "100%" }} onClick={changePassword}>변경하기</button>
        </div>
      </div>
    </>
  );
}
