import { useAtom } from 'jotai';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { tokenAtom } from '../../../atoms';
import { useState, useEffect } from 'react';
import { kaxios } from '../../../config';

/**
 * 공지사항 수정 — 작성 화면과 같은 입력 칸 (지금 값이 채워진 상태로 열면 돼요)
 * URL: /admin/notice/edit

 */



export default function AdminNoticeEdit() {

  const [searchParams] = useSearchParams()
  const boardId = searchParams.get('boardId')

  const [board, setBoard] = useState(null)

  const [token, setToken] = useAtom(tokenAtom)


  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [isPinned, setIsPinned] = useState(false)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [file, setFile] = useState(null) // 첨부 파일

  const navigate = useNavigate();



  const submit = () => {
    kaxios(token, setToken).post("/admin/boardDetail", null, {
      params: {boardId}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setBoard(data)
      setTitle(data.title)
      setContent(data.content)
      setCategory(data.category)
      setIsPublic(data.isPublic)
      setIsPinned(data.isPinned)
      setStartDate(data.startDate || '')
      setEndDate(data.endDate || '')
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    submit()
  }, [])



  // 수정
  const  modify = () => {

    let formData = new FormData()
    formData.append("boardId", boardId)
    formData.append("title", title)
    formData.append("content", content)
    formData.append("category", category)
    formData.append("isPublic", isPublic)
    formData.append("isPinned", isPinned)
    formData.append("startDate", startDate)
    formData.append("endDate", endDate)
    formData.append("type", "NOTICE")
    if (file) formData.append("file", file) // 첨부 파일 추가

    kaxios(token, setToken).post("/admin/boardRegist", formData)
      .then(res=> {
        return res.data
      }).then(data=> {
        navigate(`/admin/notice/detail?boardId=${data}`)
      }).catch(err=> {
        console.log(err)
      })
  }

  // 날짜 예쁘게
  const fmtDate = (str) => {
  if (!str) return '';
  const d = new Date(str);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  if (!board) return null;   // 데이터 오기 전엔 빈 화면






  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M4 10v4h3l8 4V6l-8 4z" />
                  <path d="M4 10v4h3l8 4V6l-8 4zM7 14l1 5h3l-1-4M18 9a3 3 0 0 1 0 6" />
                </svg>
              </span>
              공지사항 관리
            </h1>
          </div>
          <p>공지사항을 작성·게시하고 노출 기간을 관리합니다.</p>
        </div>
      </div>


      <div className="cm-row">
        <div className="cm-col cm-card" style={{ flex: 2 }}>
          <div className="cm-section-title">공지 수정</div>
          <b>
            제목{' '}
            <span style={{ color: "#c0493c" }}>*</span>
          </b>
          <input className="cm-input" placeholder="공지 제목을 입력하세요" value={title} style={{ margin: "6px 0 14px" }} onChange={(e)=>setTitle(e.target.value)} />
          {' '}
          <b>
            본문{' '}
            <span style={{ color: "#c0493c" }}>*</span>
          </b>
          <textarea className="cm-input" placeholder="공지 내용을 입력하세요" value={content} rows="8" style={{ margin: "6px 0 14px" }} onChange={(e)=>setContent(e.target.value)} />
          <b>첨부 이미지</b>
          <input className="cm-input" style={{ marginTop: "6px" }} type="file" onChange={(e) => setFile(e.target.files[0])} />
        </div>



        <div className="cm-col cm-card">
          <div className="cm-section-title">게시 설정</div>
          <b>공지 유형</b>
          <select className="cm-input" value={category} style={{ margin: "6px 0 14px" }} onChange={(e)=>setCategory(e.target.value)} >
              <option value="MAINTENANCE">서비스 점검</option>
              <option value="UPDATE">업데이트</option>
              <option value="GENERAL">일반</option>
          </select>
          {' '}
          <b>공개 설정</b>
          <select className="cm-input" value={isPublic} style={{ margin: "6px 0 14px" }} onChange={(e)=>setIsPublic(e.target.value === "true")} >
            <option value="true">게시</option>
            <option value="false">비게시</option>
          </select>
          {' '}
          <b>상단 고정</b>
          <select className="cm-input" value={isPinned} style={{ margin: "6px 0 14px" }} onChange={(e)=>setIsPinned(e.target.value === "true")} >
            <option value="false">미고정</option>
            <option value="true">고정</option>
          </select>

          {' '}
          <b>게시 시작일</b>
          <input className="cm-input" value={startDate} style={{ margin: "6px 0 14px" }} type="date" onChange={(e)=>setStartDate(e.target.value)}/>
          {' '}
          <b>게시 종료일</b>
          <input className="cm-input" value={endDate} style={{ margin: "6px 0" }} type="date" onChange={(e)=>setEndDate(e.target.value)}/>

        </div>
      </div>



      <div style={{ textAlign: "right", marginTop: "16px" }}>
        <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }} onClick={() => navigate('/admin/notice/list')}>취소</button>
        {/* <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }}>학생 화면 미리보기</button> */}
        <button className="cm-btn cm-primary" onClick={modify}>저장</button>
      </div>


    </>
  );
}
