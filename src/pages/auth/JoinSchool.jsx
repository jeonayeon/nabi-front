import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { joinFormAtom } from '../../atoms';
import { kaxios } from '../../config';
import { useAtomValue } from 'jotai';


/**
 * 회원가입 학교 정보 입력
 * URL: /join/school
 */




export default function JoinSchool() {

  // 일단 먼저 joinFormAtom으로 가지고 넘어온 값들 빼내기
  const { name, loginId, email, emailCode, passwordHash, profile }
    = useAtomValue(joinFormAtom) || {}


  const [schoolKeyword, setSchoolKeyword] = useState('')
  const [schoolId, setSchoolId] = useState('')
  const [schoolList, setSchoolList] = useState(null)
  const [grade, setGrade] = useState('')

  const navigate = useNavigate();

  // 디바운스 타이머 ref — 입력이 멈춘 뒤 300ms 후에 검색 요청
  const debounceRef = useRef(null);

  // 학교명 입력 시 자동검색 (2글자 이상이면 300ms 디바운스 후 API 호출)
  useEffect(() => {
    // 학교를 선택해서 schoolId가 세팅된 상태면 재검색 안 함
    if (schoolId) return;

    if (schoolKeyword.trim().length < 2) {
      setSchoolList(null);
      return;
    }

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      kaxios(null, null).post("/join/searchSchool", null, {
        params: { schoolKeyword }
      }).then(res => {
        setSchoolList(res.data);
      }).catch(err => {
        console.log(err);
      });
    }, 300);

    return () => clearTimeout(debounceRef.current);
  }, [schoolKeyword]);

  // 1. 회원가입 제출 함수
  const submit = (e, skip = false) => {
      e.preventDefault()

      if (!name || !loginId || !email
          || !emailCode || !passwordHash) {
          alert('회원가입 정보를 다시 입력해주세요.')
          navigate('/join')
          return
      }

      let formData = new FormData()

      if (profile) formData.append("profile", profile)

      formData.append("name", name)
      formData.append("loginId", loginId)
      formData.append("email", email)
      formData.append("emailCode", emailCode)
      formData.append("passwordHash", passwordHash)

      if (!skip && schoolId) {
          formData.append("schoolId", schoolId)
      }

      if (!skip && grade) {
          formData.append("grade", grade)
      }

      kaxios(null, null).post("/join", formData)
          .then(res => {
              if (res.data === true) {
                  navigate("/join/success")
              }
          }).catch(err => {
              alert('회원가입에 실패했습니다. 입력 정보와 이메일 인증 상태를 확인해주세요.')
          })
  }


  // 2. 학교 검색 (버튼 클릭 or 엔터 시 즉시 검색)
  const search = (e) => {
      e.preventDefault()
      if (schoolKeyword.trim().length < 2) return;

      // 즉시 검색 — 디바운스 타이머 취소
      clearTimeout(debounceRef.current);

      kaxios(null, null).post("/join/searchSchool", null,
        {
          params: {schoolKeyword}
        }
      ).then(res=> {
        setSchoolList(res.data)
      }).catch(err=> {
        console.log(err)
      })
  }

  // 3. schoolList 중에 해당하는 학교 선택
  const schoolSelect = (school) => {
    setSchoolId(school.schoolId)
    setSchoolKeyword(school.name)  // 입력창에 선택한 학교명 표시
    setSchoolList(null)  // 선택했으면 목록 닫기
  }

  // 4. 학년 선택
  const gradeSelect = (grade) => {
    setGrade(grade)
  }


  // 5. 학교 정보 나중에 입력하기
  const skipSchool = (e) => {
      submit(e, true)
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
              <div className="cm-stepcircle cm-done">✓</div>
              <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 500 }}>기본 정보</div>
            </div>

            <div style={{ width: "46px", height: "1.5px", background: "var(--accent)", margin: "13px 2px 0" }}></div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
              <div className="cm-stepcircle cm-on">2</div>
              <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 650 }}>학교 정보</div>
            </div>
          </div>


          <div style={{ marginTop: "18px" }}>
            <h1 style={{ fontSize: "22px", marginBottom: "6px" }}>학교 정보 입력</h1>
            <p className="cm-muted" style={{ marginBottom: "18px" }}>다니고 있는 학교와 학년을 알려주세요.</p>


            {/* 학교 입력 */}
            <b style={{ display: "block", marginBottom: "6px" }}>학교</b>
            <div style={{ display: "flex", gap: "8px", marginBottom: "4px" }}>
              <input className="cm-input" placeholder="학교 이름 2글자 이상 입력 (예: 서울고)" value={schoolKeyword}
                      type="text"
                      onChange={(e) => {
                        setSchoolKeyword(e.target.value);
                        setSchoolId('');  // 다시 입력하면 선택 해제 → 자동검색 재활성화
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') search(e);  // 엔터 시 즉시 검색
                      }} />
              <button className="cm-btn cm-btn-outline" style={{ whiteSpace: "nowrap" }} onClick={search}>검색</button>
            </div>

              {schoolList && schoolList.length > 0 && (
                <ul style={{ marginBottom: "18px", border: "1px solid var(--line)", borderRadius: "8px", overflow: "hidden" }}>
                  {schoolList.map((school) => (
                    <li key={school.schoolId} 
                        style={{ padding: "10px 12px", cursor: "pointer" }}
                        onClick={() => schoolSelect(school)}>
                      {school.name} ({school.schoolId})
                    </li>
                  ))}
                </ul>
              )}

              {schoolList && schoolList.length === 0 && (
                <div className="cm-muted" style={{ marginBottom: "18px" }}>해당하는 학교가 없습니다.</div>
              )}



            {/* 학년 입력 */}
            <b style={{ display: "block", marginBottom: "8px" }}>학년</b>
            <div className="cm-grid3" style={{ gap: "8px", marginBottom: "22px" }}>
                <div key={1} className={`cm-chip${grade === 1 ? ' cm-on' : ''}`} style={{ justifyContent: "center" }} onClick={()=> gradeSelect(1)}>1학년</div>
                <div key={2} className={`cm-chip${grade === 2 ? ' cm-on' : ''}`} style={{ justifyContent: "center" }} onClick={()=> gradeSelect(2)}>2학년</div>
                <div key={3} className={`cm-chip${grade === 3 ? ' cm-on' : ''}`} style={{ justifyContent: "center" }} onClick={()=> gradeSelect(3)}>3학년</div>
            </div>


            <div style={{ display: "flex", gap: "10px", marginBottom: "14px" }}>
              <button className="cm-btn cm-btn-outline" style={{ flex: 1 }} onClick={() => navigate('/join')}>이전</button>
              <button className="cm-btn cm-primary" style={{ flex: 1 }} onClick={submit}>가입하기</button>
            </div>


            <div style={{ textAlign: "center" }}>
              <span className="cm-small-link" onClick={skipSchool}>학교 정보 나중에 입력하기</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
