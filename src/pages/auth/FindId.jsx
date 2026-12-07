import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { kaxios } from '../../config';

/**
 * 아이디 찾기 (이메일 인증)
 * URL: /findId
 */



export default function FindId() {

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [emailCode, setEmailCode] = useState('')
  const [emailSent, setEmailSent] = useState(false)

  const [emailMsg, setEmailMsg] = useState(null)
  const [emailCheckMsg, setEmailCheckMsg] = useState(null)
  const [idMsg, setIdMsg] = useState(null)


  const navigate = useNavigate();
  


  // 1. 이메일 인증 
  //   1) 인증번호 발송하기
  const verifyEmail = (e) => {
    e.preventDefault()

    kaxios(null, null).post("/login/find/verifyEmail", null, 
      {
        params: {name, email}
      }
    ).then(res=> {
      if(res.data === true) {
        setEmailMsg({ type: 'success', text: '메일로 인증번호가 발송되었습니다.' })
        setEmailSent(true)  // 정상적으로 발송됐으면 인증 블록 띄우기
      } else {
        setEmailMsg({ type: 'error', text: '인증번호 발송에 실패했습니다.' })
      }
    }).catch(err=> {
      console.log(err)
      setEmailMsg({ type: 'error', text: '인증번호 발송에 실패했습니다.' })
    })
  }


  //   2) 인증번호 인증받기
  const checkEmailCode = (e) => {
    e.preventDefault()

    kaxios(null, null).post("/login/find/checkEmailCode", null,
      {
        params: {email, emailCode}
      }
    ).then(res=> {
      if(res.data === true) {
        setEmailCheckMsg({ type: 'success', text: '메일 인증에 성공하였습니다.' })
      } else {
        setEmailCheckMsg({ type: 'error', text: '이메일 인증에 실패하였습니다.' })
      }
    }).catch(err=> {
      console.log(err)
      setEmailCheckMsg({ type: 'error', text: '이메일 인증에 실패하였습니다.' })
    })
  }  
  

  // 2. 아이디 찾기
  const findId = (e) => {
    e.preventDefault()

    kaxios(null, null).post("/login/findId", null, 
      {
        params: {name, email}
      }
    ).then(res=> {
      if (res.data) {
        navigate('/findId/done', {state: {loginId:res.data.loginId, createdAt:res.data.createdAt}})
      } else {
        setIdMsg({ type: 'error', text: '일치하는 회원 정보가 없습니다.' })
      }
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


          <h1 style={{ fontSize: "24px", textAlign: "center", marginBottom: "6px" }}>아이디 찾기</h1>
          <p className="cm-muted" style={{ textAlign: "center", marginBottom: "22px" }}>이름과 가입 시 등록한 이메일을 인증하면 아이디를 바로 확인할 수 있어요.</p>
          
          
          {/* 1. 이름 */}
          <b style={{ display: "block", marginBottom: "6px" }}>이름</b>
          {' '}
          <input className="cm-input" placeholder="홍길동" style={{ marginBottom: "16px" }} defaultValue="" onChange={(e)=>setName(e.target.value)}/>
          {' '}
          
          
          {/* 2. 이메일 */}
          <b style={{ display: "block", marginBottom: "6px" }}>이메일</b>
          <div style={{ display: "flex", gap: "8px" }}>
            <input className="cm-input" placeholder="example@email.com" style={{ flex: 1 }} defaultValue="" 
                    type="text" name="email" required onChange={(e)=>setEmail(e.target.value)} />
            <button className="cm-btn cm-btn-outline" style={{ whiteSpace: "nowrap" }} onClick={verifyEmail}>인증번호 전송</button>
           </div>

          <div style={{ fontSize: "13px", marginTop: "6px", marginBottom: "16px", color: emailMsg?.type === 'success' ? "#2563eb" : "#dc2626" }}>
            {emailMsg?.text}
          </div>

          {emailSent && (
            <div style={{ marginBottom: "16px" }}>
              <div style={{ display: "flex", gap: "8px" }}>
                <input className="cm-input" placeholder="123456" style={{ flex: 1 }} defaultValue="" 
                        type="text" name="emailCode" required onChange={(e)=>setEmailCode(e.target.value)} />
                                         <button className="cm-btn cm-btn-outline" style={{ whiteSpace: "nowrap" }} onClick={checkEmailCode}>확인</button>
              </div>
              
               <div style={{ fontSize: "13px", marginTop: "6px", color: emailCheckMsg?.type === 'success' ? "#2563eb" : "#dc2626" }}>
                {emailCheckMsg?.text}
              </div>
            </div>
          )}


          
          <div></div>
          <button className="cm-btn cm-primary" style={{ width: "100%", margin: "22px 0 14px" }} onClick={findId} >아이디 찾기</button>
          
          <div style={{ fontSize: "13px", marginTop: "6px", color: idMsg?.type === 'success' ? "#2563eb" : "#dc2626" }}>
             {idMsg?.text}
          </div>
          
          <div style={{ textAlign: "center" }}>
            <span className="cm-small-link" style={{ color: "var(--accent-text)" }} onClick={() => navigate('/login')}>로그인으로 돌아가기</span>
          </div>
        </div>
      </div>
    </>
  );
}
