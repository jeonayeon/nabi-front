import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../config'
import Modal from '../../components/common/Modal';
import { useAtom, useSetAtom } from 'jotai';
import { joinFormAtom } from '../../atoms';


/**
 * 회원가입 1단계 (이메일 인증)
 * URL: /join
 */


/* ---------- 더미 데이터 ---------- */
const CARD_LIST = [
  { hasSpan: true, hasDesc: false, text: "이용약관 동의" },
  { hasSpan: true, hasDesc: false, text: "개인정보 처리방침 동의" },
  { hasSpan: false, hasDesc: true, text: "마케팅 정보 수신 동의" },
];


/* 팝업: ✕ 마케팅 정보 수신 약관 제1조 (목적) 이벤트 · 할인 소식 같은 광 */
function PopupModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>마케팅 정보 수신 약관</h3>
          <div style={{ whiteSpace: "pre-line", lineHeight: 1.8, maxHeight: "50vh", overflow: "auto", marginTop: "12px" }}>
            제1조 (목적) 이벤트 · 할인 소식 같은 광고성 정보를 보내기 위한 동의예요. 제2조 (보내는 방법) 앱 알림 · 이메일로 보내요. 밤 9시 ~ 아침 8시에는 보내지 않아요. 제3조 (철회) 마이페이지 › 알림 설정에서 언제든 끌 수 있어요.
          </div>
          <div style={{ textAlign: "right", marginTop: "14px" }}>
            <button className="cm-btn cm-primary cm-sm" onClick={onClose}>확인</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}






export default function Join() {

  const [profile, setProfile] = useState(null)
  const [name, setName] = useState('')
  const [id, setId] = useState('')
  const [email, setEmail] = useState('')
  const [emailCode, setEmailCode] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [password, setPassword] = useState('')
  const [passwordCofirm, setPasswordConfirm] = useState('')

  // 검증 통과 여부 state — 다음 단계 버튼 클릭 시 체크용
  const [isIdChecked, setIsIdChecked] = useState(false)       // 아이디 중복확인 통과 여부
  const [isEmailVerified, setIsEmailVerified] = useState(false) // 이메일 인증 완료 여부
  
  const fileRef = useRef(null)   // 숨겨진 못생긴 버튼을 대신 눌러주는 용도
  const imgRef = useRef(null)    // 미리보기 이미지 태그를 직접 바꿔주는 용도

  
  const [idMsg, setIdMsg] = useState(null)
  const [emailMsg, setEmailMsg] = useState(null)
  const [emailCheckMsg, setEmailCheckMsg] = useState(null)
  const [pwRuleMsg, setPwRuleMsg] = useState(null)   // 비밀번호 규칙 검증 메시지
  const [passwordMsg, setPasswordMsg] = useState(null)

  // 인증번호 발송 쿨다운 (60초) — 중복 발송 방지
  const [emailCooldown, setEmailCooldown] = useState(0)

  // 쿨다운 카운트다운 타이머
  useEffect(() => {
    if (emailCooldown <= 0) return;
    const timer = setTimeout(() => setEmailCooldown(emailCooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [emailCooldown]);

  const navigate = useNavigate()

  const [modal, setModal] = useState(null)

  const setJoinForm = useSetAtom(joinFormAtom)

 // 약관동의
  const [agreements, setAgreements] = useState(
      CARD_LIST.map(() => false)
  )

  // 전체 약관 동의 여부
  const agreeAll = agreements.every(Boolean)

  // 전체 동의 및 해제
  const toggleAll = (checked) => {
      setAgreements(CARD_LIST.map(() => checked))
  }

  // 개별 약관 동의 및 해제
  const toggleOne = (index, checked) => {
      setAgreements(prev =>
          prev.map((value, i) =>
              i === index ? checked : value
          )
      )
  }


  // 1. 회원가입 제출 함수
  // const submit = (e) => {
  //     e.preventDefault()

  //     let formData = new FormData()
  //     formData.append("profile", profile)
  //     formData.append("name", name)
  //     formData.append("loginId", id)
  //     formData.append("email", email)
  //     formData.append("passwordHash", password)

  //     kaxios(null, null).post("/join", formData)
  //         .then(res=> {
  //             if(res.data === true) {
  //                 navigate("/login")
  //             }
  //         }).catch(err=> {
  //           console.log(err)
  //         })
  // }


  // 2. 아이디 중복 확인
  const checkId = (e) => {
    e.preventDefault()

    kaxios(null, null).post("/join/doubleId", null,
        {
          params: {id}
        }
    ).then(res=> {
        if(res.data === true) {
          setIdMsg({ type: 'error', text: '이미 사용 중인 아이디입니다.' })
          setIsIdChecked(false)
        } else {
          setIdMsg({ type: 'success', text: '사용 가능한 아이디입니다.' })
          setIsIdChecked(true)  // 중복확인 통과
        }
    }).catch(err=> {
      console.log(err)
    })
  }


  // 3. 이메일 인증
  //   1) 인증번호 발송하기 — 발송 성공 시 60초 쿨다운으로 중복 발송 방지
  const verifyEmail = (e) => {
    e.preventDefault()
    if (emailCooldown > 0) return;  // 쿨다운 중이면 무시

    kaxios(null, null).post("/join/verifyEmail", null,
      {
        params: {email}
      }
    ).then(res=> {
      if(res.data === true) {
        setEmailMsg({ type: 'success', text: '메일로 인증번호가 발송되었습니다.' })
        setEmailSent(true)
        setEmailCooldown(60)  // 60초 쿨다운 시작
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

    kaxios(null, null).post("/join/checkEmailCode", null,
      {
        params: {email, emailCode}
      }
    ).then(res=> {
      if(res.data === true) {
        setEmailCheckMsg({ type: 'success', text: '메일 인증에 성공하였습니다.' })
        setIsEmailVerified(true)  // 이메일 인증 통과
      } else {
        setEmailCheckMsg({ type: 'error', text: '이메일 인증에 실패하였습니다.' })
        setIsEmailVerified(false)
      }
    }).catch(err=> {
      console.log(err)
      setEmailCheckMsg({ type: 'error', text: '이메일 인증에 실패하였습니다.' })
    })
  }


  // 4. 비밀번호 규칙 검증 — 8~20자, 영문+숫자+특수문자 각각 1개 이상 포함
  const PW_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,20}$/
  const validatePassword = (pw) => {
    setPassword(pw)
    if (pw === '') {
      setPwRuleMsg(null)
    } else if (!PW_REGEX.test(pw)) {
      setPwRuleMsg({ type: 'error', text: '8~20자, 영문·숫자·특수문자를 모두 포함해야 합니다.' })
    } else {
      setPwRuleMsg({ type: 'success', text: '사용 가능한 비밀번호입니다.' })
    }
    // 비밀번호가 바뀌면 비밀번호 확인도 다시 체크
    if (passwordCofirm !== '') {
      if (pw === passwordCofirm) {
        setPasswordMsg({ type: 'success', text: '비밀번호가 일치합니다.' })
      } else {
        setPasswordMsg({ type: 'error', text: '비밀번호가 일치하지 않습니다.' })
      }
    }
  }

  // 5. 비밀번호 일치 확인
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


  // 5. 프로필 사진 통째로 넘기기 & 미리보기
  const changeImgFile = (e) => {
      setProfile(e.target.files[0])
      imgRef.current.src = URL.createObjectURL(e.target.files[0])
  }


  // 7. 다음 단계로 이동 — 모든 검증을 통과해야 넘어감
  const goNext = (e) => {
      e.preventDefault()

      const requiredOk = CARD_LIST.every(
          (it, i) => !it.hasSpan || agreements[i]
      )

      if (!requiredOk) {
          alert('필수 약관에 동의해주세요.')
          return
      }

      if (!name.trim() || !id.trim() || !email.trim()
          || !password || !emailCode.trim()) {
          alert('필수 정보를 모두 입력해주세요.')
          return
      }

      if (idMsg?.type !== 'success') {
          alert('아이디 중복 확인을 진행해주세요.')
          return
      }

      if (emailCheckMsg?.type !== 'success') {
          alert('이메일 인증을 완료해주세요.')
          return
      }

      if (password !== passwordCofirm) {
          alert('비밀번호가 일치하지 않습니다.')
          return
      }

      setJoinForm({
          name,
          loginId: id,
          email: email.trim().toLowerCase(),
          emailCode: emailCode.trim(),
          passwordHash: password,
          profile
      })

      navigate('/join/school')
  }


  return (
    <>
      <div className="cm-authwrap" style={{ maxWidth: "480px" }}>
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
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", marginBottom: "4px" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
              <div className="cm-stepcircle cm-on">1</div>
              <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 650 }}>기본 정보</div>
            </div>
            <div style={{ width: "46px", height: "1.5px", background: "var(--line)", margin: "13px 2px 0" }}></div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
              <div className="cm-stepcircle">2</div>
              <div style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 500 }}>학교 정보</div>
            </div>
          </div>
          <div style={{ marginTop: "18px" }}>
            <h1 style={{ fontSize: "22px", marginBottom: "18px" }}>기본 정보 입력</h1>
           

            {/* 1. 프로필 사진 */}
            <div style={{ textAlign: "center", marginBottom: "18px" }}>
              <div style={{ width: "68px", height: "68px", borderRadius: "50%", background: "var(--info-bg)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px", margin: "0 auto 8px", color: "var(--muted)" }}>
                <img src="/person.svg" style={{width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%"}} ref={imgRef}
                            onClick={()=>fileRef.current?.click()}/>   {/* 예쁜 기본 이미지를 누르면 */}
                <input type="file" accept="image/*" hidden ref={fileRef} onChange={changeImgFile}/>  {/* 숨겨둔 진짜 input을 대신 클릭시킴 */}
              </div>
              <span className="cm-muted">프로필 사진 (선택)</span>
            </div>
           
           
            {/* 2. 이름 */}
            <b style={{ display: "block", marginBottom: "6px" }}>이름</b>
            <input className="cm-input" placeholder="홍길동" style={{ marginBottom: "16px" }} 
                    type="text" name="name" required onChange={(e)=>setName(e.target.value)} />


            {/* 3. 아이디 */}
            <b style={{ display: "block", marginBottom: "6px" }}>아이디</b>
            <div style={{ display: "flex", gap: "8px" }}>
              <input className="cm-input" placeholder="영문, 숫자 포함 4~16자" style={{ flex: 1 }} 
                      type="text" name="id" required onChange={(e)=>{setId(e.target.value); setIdMsg(null); setIsIdChecked(false);}} />
              <button className="cm-btn cm-btn-outline" style={{ whiteSpace: "nowrap" }} onClick={checkId}>중복확인</button>
            </div>
            {idMsg?.text && (
              <div style={{ fontSize: "13px", marginTop: "6px", color: idMsg?.type === 'success' ? "#2563eb" : "#dc2626" }}>
                {idMsg.text}
              </div>
            )}
            <div style={{ marginBottom: "16px" }} />


            {/* 4. 이메일 */}
            <b style={{ display: "block", marginBottom: "6px" }}>이메일</b>
            <div style={{ display: "flex", gap: "8px" }}>
              <input className="cm-input" placeholder="example@email.com" style={{ flex: 1 }} defaultValue="" 
                      type="text" name="email" required onChange={(e)=>setEmail(e.target.value)} />
              <button className="cm-btn cm-btn-outline" style={{ whiteSpace: "nowrap" }} onClick={verifyEmail}
                      disabled={emailCooldown > 0}>
                {emailCooldown > 0 ? `재전송 (${emailCooldown}초)` : '인증번호 전송'}
              </button>
            </div>

            {emailMsg?.text && (
              <div style={{ fontSize: "13px", marginTop: "6px", color: emailMsg?.type === 'success' ? "#2563eb" : "#dc2626" }}>
                {emailMsg.text}
              </div>
            )}
            <div style={{ marginBottom: "16px" }} />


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


            {/* 6. 비밀번호 */}
            <b style={{ display: "block", marginBottom: "6px" }}>비밀번호</b>
            <input className="cm-input" placeholder="8~20자, 영문·숫자·특수문자 포함"
                  type="password" name="password" onChange={(e)=>validatePassword(e.target.value)} />
            {pwRuleMsg?.text && (
              <div style={{ fontSize: "13px", marginTop: "6px", color: pwRuleMsg?.type === 'success' ? "#2563eb" : "#dc2626" }}>
                {pwRuleMsg.text}
              </div>
            )}
            <div style={{ marginBottom: "16px" }} />

            <b style={{ display: "block", marginBottom: "6px" }}>비밀번호 확인</b>
            <input className="cm-input" placeholder="비밀번호를 다시 입력하세요"
                  type="password" name="passwordConfirm" onChange={(e)=>CheckPasswordConfirm(e.target.value)} />
            {passwordMsg?.text && (
              <div style={{ fontSize: "13px", marginTop: "6px", color: passwordMsg?.type === 'success' ? "#2563eb" : "#dc2626" }}>
                {passwordMsg.text}
              </div>
            )}
            <div style={{ marginBottom: "18px" }} />  



            {/* 6. 약관동의 */}
            <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", padding: "14px", marginBottom: "18px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 650, marginBottom: "8px" }}>
                <input type="checkbox" checked={agreeAll} onChange={(e)=>toggleAll(e.target.checked)} />
                전체 동의
              </label>
              <hr className="cm-sep" style={{ margin: "6px 0" }} />
              {CARD_LIST.map((it, i) => (
                <div key={i} className="cm-flex-between" style={{ padding: "4px 0" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <input type="checkbox" checked={agreements[i]} onChange={(e)=>toggleOne(i, e.target.checked)} />
                    {it.hasSpan && <span style={{ color: "var(--bad)" }}>[필수]</span>}
                    {it.hasDesc && <span className="cm-muted">[선택]</span>}
                    {' '}{it.text}
                  </label>
                  <span className="cm-small-link" onClick={() => setModal('PopupModal')}>보기</span>
                </div>
              ))}
            </div>


            <button className="cm-btn cm-primary" style={{ width: "100%", marginBottom: "14px" }} 
                    onClick={goNext}>
            다음 단계
            </button>
            
            
            <div style={{ textAlign: "center", fontSize: "15px" }}>
              이미 계정이 있으신가요?&nbsp;
              <span className="cm-small-link" style={{ color: "var(--accent-text)" }} onClick={() => navigate('/login')}>로그인</span>
            </div>


          </div>
        </div>
      </div>


      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
    </>
  );
}
