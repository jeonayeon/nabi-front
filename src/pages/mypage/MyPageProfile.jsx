import { useEffect, useRef, useState } from 'react';
import { baseUrl, kaxios } from '../../config';

/**
 * 내 정보 수정 (프로필·학교 정보 변경)
 * URL: /mypage/profile
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */


/* 팝업: 학교 찾기 학교 이름 2글자 이상으로 찾아요 ✕ 검색 ○○고등학교 서울  */
function PopupModal({ onClose, onSelect }) {
    // 학교 검색
    const [keyword, setKeyword] = useState(''); // 검색어
    const [schoolList, setSchoolList] = useState([]); // 검색 결과 목록
    const [searched, setSearched] = useState(false); // 검색 버튼을 눌렀는지
    const [keywordErr, setKeywordErr] = useState('');

    const search = () => { // 검색 함수
      if(keyword.trim().length < 2) {
        setKeywordErr('학교 이름을 2글자 이상 입력해 주세요');
        return; // 2글자 미만 검색 안함
      }
      setKeywordErr('');

      kaxios().get("/mypage/schoolSearch", {
        params:{ name: keyword}
      }).then(res => {
        setSchoolList(res.data) // 받은 학교 목록 list에 넣기
        setSearched(true) // 검색했다고 표시
        console.log(res)
      }).catch(err => {
        console.log(err)
      })
    }


  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="학교 찾기" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>학교 찾기</h2>
            <p className="cm-desc">다니는 학교 이름으로 찾아요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-row cm-nowrap" style={{ marginBottom: "12px" }}>
            <input className="cm-input" placeholder="예: ○○고" value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && search()} />
            <button className="cm-btn cm-dark" type="button" onClick={search}>검색</button>
          </div>
          {keywordErr && (
            <p className='cm-tiny' style={{ color: '#c0493c', marginBottom: '12px' }}>{keywordErr}</p>
          )}
          <div className="cm-list">
            {schoolList.map(s => (
              <div key={s.schoolId} className="cm-li" style={{ padding: "10px 0px" }}>
                <div className="cm-grow">
                  <b>{s.name}</b>
                  <div className="cm-tiny cm-muted">{s.region}</div>
                </div>
                <button className="cm-btn cm-sm" type="button" onClick={() => onSelect(s)}>선택</button>
              </div>
            ))}
          </div>
          {schoolList.length === 20 && (
            <p className="cm-tiny cm-muted" style={{ marginTop: "10px" }}>
              결과가 많아서 20개까지만 보여요 · 학교 이름을 더 자세히 입력해 주세요
              </p>
          )}
          {searched && schoolList.length === 0 && (
            <p className="cm-tiny cm-muted" style={{ marginTop: "10px" }}>
              검색 결과가 없어요 · 찾는 학교가 없나요?{' '}
              <button className="cm-ulink" type="button">직접 등록 요청</button>
              </p>
          )}          
        </div>
      </section>
    </div>
    </>
  );
}

export default function MyPageProfile() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름

  const [isEdit, setIsEdit] = useState(false); // false: 보기, true: 수정

  // 내 정보 불러오는 함수
  const [info, setInfo] = useState(null);
  const getMyProfile = () => {
    kaxios().get("/mypage/myprofile")
      .then(res => {
        setInfo(res.data)
        console.log(res)
      }).catch(err => {
        console.log(err)
      })
  }
  useEffect(() => {
    getMyProfile()
  },[])

  // 프로필 이미지 변경
  const [pfile, setPfile] = useState(null); // 새로 바꾼 프로필 사진
  const imgRef = useRef(); // <img> 태그 가리킴
  const changeImgFile = (e) => {
    setPfile(e.target.files[0]); // // 고른 파일 저장 (나중에 백으로 보냄)
    imgRef.current.src = URL.createObjectURL(e.target.files[0]) // // 미리보기
    e.target.value = ''; // 같은 파일 다시 골라도 동작
    setDelImg(false);
  }

  const [nickErr, setNickErr] = useState('') // 닉네임 에러 문구

  // 저장/수정 모드 끝내기
  const endEdit = () => {
    setIsEdit(false) // ① 수정 모드 끝 → 칸 잠그고 버튼을 [수정]으로 되돌림
    setNickErr('')
    setDelImg(false);
    setPfile(null); // ② 골라 뒀던 사진 파일을 비움 (이미 보냈으니까)
    getMyProfile(); // ③ 백에서 저장된 값을 다시 불러와서 화면에 보여 줌
  }

  // 프로필 정보 변경
  const submit = (e) => {
    if(!info.nickname || info.nickname.trim() === '') {
      setNickErr('닉네임을 입력해 주세요');
      return; // 저장 안하고 멈춤
    }
    let formData = new FormData();
    formData.append("nickname", info.nickname)
    formData.append("schoolLevel", info.schoolLevel)
    formData.append("grade", info.grade)
    info.schoolId != null && formData.append("schoolId", info.schoolId)
    info.statsAgree != null && formData.append("statsAgree", info.statsAgree)
    pfile && formData.append("pfile", pfile)
    delImg && formData.append("delImg", true)

    kaxios().post("/mypage/profileModify", formData)
      .then(res => {
        if(res.data === true) { // 백이 "저장 성공(true)"이라고 답하면
          endEdit();
        }
      }).catch(err => {
        console.log(err)
      })
  }

  // 수정 취소
  const cancelEdit = () => {
    imgRef.current.src = info.profileImg
      ? `${baseUrl}/image/pupload?filename=${info.profileImg}`
      : "/person.svg"; // 미리보기를 원래 사진으로 되돌림
      endEdit();
  }

  // 이미지 삭제
  const [delImg, setDelImg] = useState(false); // 사진 삭제 눌렀는지ㄴ
  const removeImg = () => {
    setPfile(null); // 새로 고른 사진도 취소
    setDelImg(true); // 저장할 때 백에 지워 달라고 보냄
    imgRef.current.src = "/person.svg"; // 미리보기를 기본 사진으로
  }


  if(!info) return null;
  
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <circle className="cm-i-fill" cx="12" cy="8" r="4" />
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </svg>
            </span>
            <h1>내 정보 수정</h1>
          </div>
          <p className="cm-ph-desc">프로필과 학교 정보를 바꿀 수 있어요</p>
        </div>
        <section className="cm-card cm-strong">
          <h2 className="cm-sec-title">프로필</h2>
          <div className="cm-row" style={{ gap: "16px", marginBottom: "16px" }}>
            <div style={{ position: "relative", width: "72px", height: "72px" }}>
              <img ref={imgRef} src={info.profileImg ? `${baseUrl}/image/pupload?filename=${info.profileImg}`: "/person.svg"}
                alt="프로필 사진" style={{ width: "72px", height: "72px", borderRadius: "36px", objectFit: "cover" }}></img>
                {isEdit && (
                <button type="button" aria-label="사진 삭제" onClick={removeImg}
                  style={{ position: "absolute", top: "-2px", right: "-2px", width: "22px", height: "22px", borderRadius: "50%",
                    background: "#fff", border: "1px solid #E3DCD3", display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "11px", color: "#666", cursor: "pointer", padding: 0, outline: "none" }}>
                  ✕
                </button>
              )}
            </div>
            {isEdit && (
              <label className="cm-btn cm-sm" style={{ cursor: "pointer" }}>
                사진 바꾸기
                <input accept="image/*" style={{ display: "none" }} type="file" onChange={changeImgFile} />
              </label>
            )}
          </div>
          <div className="cm-form-grid">
            <div className="cm-field">
              <label htmlFor="pf-nick">닉네임</label>
              <input className="cm-input" value={info.nickname || ''} readOnly={!isEdit}
                style={nickErr ? {borderColor:'#c0493c'}: undefined}
                onChange={(e)=>{
                  setInfo({...info, nickname: e.target.value});
                  setNickErr(''); // 다시 입력하면 에러 삭제
                }}/>
              {nickErr
                ? <span className="cm-help" style={{ color: '#c0493c' }}>{nickErr}</span>
                : <span className="cm-help">언제든 바꿀 수 있어요</span>}  
            </div>
            <div className="cm-field">
              <label htmlFor="pf-mail">이메일</label>
              <input className="cm-input" readOnly defaultValue={info.email || '이메일 정보 없음'}/>
              <span className="cm-help">
                {info.provider ? `${info.provider === 'KAKAO' ? '카카오' : '네이버'}로 가입한 계정이에요.` : '가입할 때 인증한 이메일이에요'}</span>
            </div>
          </div>
        </section>
        <section className="cm-card cm-strong">
          <h2 className="cm-sec-title">학교 정보</h2>
          <div className="cm-form-grid">
            <div className="cm-field">
              <label htmlFor="pf-level">학교 구분</label>
              <select className="cm-input" value={info.schoolLevel} disabled={!isEdit}
                onChange={(e) => setInfo({...info, schoolLevel: e.target.value})}>
                <option value="MIDDLE">중학교</option>
                <option value="HIGH">고등학교</option>
              </select>
            </div>
            <div className="cm-field">
              <label htmlFor="pf-school">학교</label>
              <div className="cm-row cm-nowrap">
                <input className="cm-input" readOnly value={info.schoolName || ''} disabled={!isEdit} />
                {isEdit && <button className="cm-btn" type="button" onClick={() => setModal('PopupModal')}>학교 찾기</button>}
              </div>
              <span className="cm-help">전학했을 때만 바꿔 주세요 · 족보가 새 학교 기준으로 바뀌어요</span>
            </div>
            <div className="cm-field">
              <label htmlFor="pf-grade">학년</label>
              <select className="cm-input" value={info.grade} disabled={!isEdit}
                onChange={(e) => setInfo({...info, grade: e.target.value})}>
                <option value="1">1학년</option>
                <option value="2">2학년</option>
                <option value="3">3학년</option>
              </select>
            </div>
          </div>
        </section>
        <section className="cm-card cm-strong cm-between">
          <div className="cm-grow">
            <h2 className="cm-sec-title" style={{ marginBottom: "4px" }}>입시 통계 활용 동의</h2>
            <p className="cm-small cm-muted">성적 · 학생부 분석 · 상담 기록을 비슷한 성적대 통계에 써요 · 끄면 앞으로 쓰지 않아요</p>
          </div>
          <label aria-label="입시 통계 활용 동의" className="cm-toggle">
            <input type="checkbox" checked={!!info.statsAgree} disabled={!isEdit}
              onChange={(e) => setInfo({...info, statsAgree: e.target.checked})}/>
            <span></span>
          </label>
        </section>
        <div className="cm-row" style={{ justifyContent: "flex-end", gap: "8px" }}>
          {isEdit ? (
            <>
              <button className='cm-btn' type='button' onClick={cancelEdit}>취소</button>
              <button className="cm-btn cm-primary" type="button" onClick={submit}>저장</button>
            </>
          ):(
            <button className="cm-btn cm-primary" type="button" onClick={() => setIsEdit(true)}>수정</button>
          )}
        </div>
      </div>
      {modal === 'PopupModal' &&
        <PopupModal
          onClose={() => setModal(null)}
          onSelect={(s) => {
            setInfo({...info, schoolId: s.schoolId, schoolName: s.name, schoolLevel: s.schoolLevel});
            setModal(null);
          }} />}
    </>
  );
}
