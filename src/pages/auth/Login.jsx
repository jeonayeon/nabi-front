import { useState } from "react"
import { kaxios } from "../../config"
import { tokenAtom, memberAtom } from "../../atoms"
import { useSetAtom } from "jotai/react"
import { useNavigate } from 'react-router-dom'
import { baseUrl } from "../../config"


/**
 * 로그인
 * URL: /login
 */



export default function Login({fcmToken}) {

  const [id, setId] = useState('')
  const [password, setPassword] = useState('')

  const [errorMsg, setErrorMsg] = useState(null)

  const setToken = useSetAtom(tokenAtom)
  const setMember = useSetAtom(memberAtom)
  
  const navigate = useNavigate();



  // 1. 로그인 제출 함수
  const submit = (e) => {
      e.preventDefault()

      let formData = new FormData()
      formData.append("username", id)
      formData.append("password", password)

      kaxios(null, setToken).post("/login", formData)
          .then(res=> {
            // setToken(res.headers.authorization)  // header => accessToken 저장 // config.jsx의 kaxios에서 매번 이 작업을 자동으로 해주니까 불필요!
            setMember(res.data)  // body => 사용자 정보 저장

            // 로그인 성공 시, FCM 토큰 등록
            kaxios(res.headers.authorization, setToken)  // 여기선 아직 tokenAtom의 token이 없는 상태라서
              .post("/member", null, {
                params: {fcmToken}
              })
            
            if (res.data.role === "ADMIN") {
              navigate("/admin/dashboard")
            } else {
              navigate("/today")
            }
          }).catch(err=> {
            setErrorMsg({ text: '아이디 혹은 비밀번호가 틀렸습니다. 다시 입력해주세요.' })
            console.log(err)
          })
  }


  // 2. 로그아웃  => myPageSider에서 구현
  // const logout = () => {
  //     setUser(null)
  //     setToken(null)                    // Jotai의 sessionStorage에 있는 accessToken 제거
  //     kaxios(null, null).get("/logout") // 백엔드에 쿠키(refreshToken) 삭제 요청
  //     navigate("/")
  // }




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



          {/* 버튼 클릭 안하고도, 클릭만으로 로그인이 되게 하려면? form태그 */}
          <form onSubmit={submit}>
            <b style={{ display: "block", marginBottom: "6px" }}>아이디</b>
            <input className="cm-input" placeholder="아이디를 입력하세요" style={{ marginBottom: "16px" }} 
                    type="text" name="id" required onChange={(e)=>setId(e.target.value)} />


            <b style={{ display: "block", marginBottom: "6px" }}>비밀번호</b>
            <input className="cm-input" placeholder="비밀번호를 입력하세요" style={{ marginBottom: "12px" }} 
                    type="password" name="password" required onChange={(e)=>setPassword(e.target.value)} />
            
            
            <div className="cm-flex-between" style={{ marginBottom: "10px", justifyContent: "flex-end" }}>

              {/* 이건 끝나고 시간되면 하자!
              <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "14px", color: "var(--muted)" }}>
                <input type="checkbox" />
                로그인 상태 유지
              </label> */}
              
                <span className="cm-muted" style={{ fontSize: "14px" }}>
                  <span className="cm-small-link" onClick={() => navigate('/findId')}>아이디 찾기</span>
                  &nbsp;&nbsp;|&nbsp;&nbsp;
                  <span className="cm-small-link" onClick={() => navigate('/findPassword')}>비밀번호 찾기</span>
                </span>
            </div>

            {/* 만약 아이디/비번이 틀렸다면? */}
            {errorMsg && (
              <div style={{ fontSize: "13px", marginBottom: "14px", color: "#dc2626" }}>
                {errorMsg.text}
              </div>
            )}

            <button className="cm-btn cm-primary" type="submit" style={{ width: "100%" }} >로그인</button>
          </form>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "20px 0" }}>
            <hr style={{ flex: 1, border: "none", borderTop: "1px solid var(--line)" }} />
            <span className="cm-muted" style={{ fontSize: "13px" }}>또는</span>
            <hr style={{ flex: 1, border: "none", borderTop: "1px solid var(--line)" }} />
          </div>


          {/* 소셜 로그인 */}
          <div style={{ display: "flex", gap: "10px", marginBottom: "18px" }}>
              <a href={`${baseUrl}/api/oauth2/authorization/kakao`}>
                <img src="/kakao_login.png" width="170px" height="40px" />
              </a>
              &nbsp;&nbsp;
              <a href={`${baseUrl}/api/oauth2/authorization/naver`}>
                <img src="/NAVER_login.png" width="170px" height="40px" />
              </a>
          </div> 


          <div style={{ textAlign: "center", fontSize: "15px" }}>
            계정이 없으신가요?&nbsp;&nbsp;
            <span className="cm-small-link" style={{ color: "var(--accent-text)", fontWeight: 650 }} onClick={() => navigate('/join')}>회원가입</span>
          </div>


        </div>
      </div>
    </>
  );
}
