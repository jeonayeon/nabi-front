// AdminInquiryDetail.jsx
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import { useState, useEffect } from 'react';
import { kaxios } from '../../../config';
import Modal from '../../../components/common/Modal';



/**
 * 문의 상세 (답변)
 * URL: /admin/inquiries/detail
 */



export default function AdminInquiryDetail() {

  const [searchParams] = useSearchParams()
  const inquiryId = searchParams.get('inquiryId')

  const [inquiry, setInquiry] = useState(null)
  const [answer, setAnswer] = useState('')

  const [token, setToken] = useAtom(tokenAtom)

  const navigate = useNavigate();

  // 첨부파일 미리보기
  const [previewUrl, setPreviewUrl] = useState(null)
  const [previewType, setPreviewType] = useState(null) // 'image' | 'pdf' | 'other'
  const [showPreview, setShowPreview] = useState(false)




  //
  const submit = () => {
    kaxios(token, setToken).post("/admin/inquiryDetail", null, {
      params: {inquiryId}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setInquiry(data)
      if (data.answer) setAnswer(data.answer)
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    submit()
  }, [])


  // 날짜 예쁘게
  const fmtDate = (str) => {
  if (!str) return '';
  const d = new Date(str);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const categoryLabel = (v) => ({
    SOLVE: '문제풀이 · 채점',
    PLANNER: '플래너',
    CONSULT: '입시 상담',
    PAY: '결제',
    ACCOUNT: '계정',
    ETC: '기타'
  }[v] || v || '-');

  // 파일명 앞의 "12345_6_" 같은 저장용 접두사 떼고 보여주기
  const displayFileName = (name) => name ? name.replace(/^\d+_\d+_/, '') : ''

  const getFileExt = (name) => {
    const clean = displayFileName(name)
    const idx = clean.lastIndexOf('.')
    return idx === -1 ? '' : clean.substring(idx + 1).toLowerCase()
  }


  // 첨부파일 클릭 -> 미리보기 열기 (관리자 전용 엔드포인트 — 작성자 체크 없음)
  const openPreview = () => {
    kaxios(token, setToken).get(`/admin/inquiry/download/${inquiryId}`,
      { responseType: "blob" }
    ).then(res => {
      const url = URL.createObjectURL(res.data)
      const ext = getFileExt(inquiry.fileName)
      setPreviewUrl(url)
      setPreviewType(
        ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext) ? 'image'
        : ext === 'pdf' ? 'pdf'
        : 'other'
      )
      setShowPreview(true)
    }).catch(err => {
      console.log(err)
    })
  }

  const closePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(null)
    setPreviewType(null)
    setShowPreview(false)
  }

  const downloadFile = () => {
    if (!previewUrl) return
    const a = document.createElement('a')
    a.href = previewUrl
    a.download = displayFileName(inquiry.fileName)
    a.click()
  }


  // 답변 등록
  const handleAnswer = () => {
    kaxios(token, setToken).post("/admin/inquiryAnswer", null, {
      params: {inquiryId, answer}
    }).then(res=> {
      return res.data
    }).then(data=> {
      submit();
    }).catch(err=> {
      console.log(err)
    })
  }


  if (!inquiry) return null;   // 데이터 오기 전엔 빈 화면


  const TR_LIST = [
    { width: "140px", text: "접수번호", text2: inquiry.inquiryId },
    { width: null, text: "제목", text2: inquiry.title },
    { width: null, text: "작성자", text2: inquiry.memberName },
    { width: null, text: "접수일", text2: fmtDate(inquiry.createdAt) },
    { width: null, text: "문의 유형", text2: categoryLabel(inquiry.category) },
    { width: null, text: "처리 상태", text2: '', hasStatus: true },
    { width: null, text: "첨부 파일", text2: '', hasFile: true },
  ];



  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M4 5h16v11H9l-5 4z" />
                  <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
                </svg>
              </span>
              문의 관리
            </h1>
          </div>
          <p>회원이 접수한 1:1 문의를 확인하고 답변합니다.</p>
        </div>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "16px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>문의 상세</div>
          <button type="button" className="cm-btn cm-sm cm-btn-outline" onClick={() => navigate('/admin/inquiries/list')}>목록으로</button>
        </div>


        <table>
          <tbody>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td style={{ width: it.width, color: "var(--muted)" }}>{it.text}</td>
                <td>
                  {it.text2}
                  {it.hasStatus && inquiry.status === 'WAIT' && (
                    <span className="cm-badge cm-badge-wait">답변 대기</span>
                  )}
                  {it.hasStatus && inquiry.status === 'COMPLETED' && (
                    <span className="cm-badge cm-badge-good">답변 완료</span>
                  )}
                  {it.hasFile && inquiry.fileName && (
                    <span className="cm-small-link" onClick={openPreview}>{displayFileName(inquiry.fileName)}</span>
                  )}
                  {it.hasFile && !inquiry.fileName && (
                    <span className="cm-muted">없음</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>



        <div className="cm-section-title" style={{ marginTop: "20px" }}>문의 내용</div>
        <div style={{ background: "var(--info-bg)", borderRadius: "12px", padding: "14px 16px", lineHeight: 1.7 }}>{inquiry.content}</div>


        {inquiry.status === 'WAIT' && (
          <>
            <div className="cm-section-title" style={{ marginTop: "20px" }}>답변</div>
            <textarea className="cm-input" placeholder="답변을 입력하세요" rows="5" value={answer} onChange={(e) => setAnswer(e.target.value)} />
            <div style={{ textAlign: "right", marginTop: "12px" }}>
              <button className="cm-btn cm-primary" onClick={handleAnswer}>답변 등록</button>
            </div>
          </>
        )}

        {inquiry.status === 'COMPLETED' && (
          <>
            <div className="cm-section-title" style={{ marginTop: "20px" }}>답변</div>
            <textarea className="cm-input" value={answer} rows="3" readOnly style={{ background: "#f7f7f7", color: "var(--muted)", cursor: "not-allowed" }} />
            <div className="cm-muted" style={{ marginTop: "6px", fontSize: "13px", textAlign: "right" }}>
              {fmtDate(inquiry.answeredAt)} 답변 완료
            </div>
          </>
        )}


      </div>

      {showPreview && (
        <Modal>
          <div className="cm-dialog-bg cm-show">
            <div className="cm-dialog" style={{ width: "600px", maxWidth: "90vw" }}>
              <span className="cm-modal-close" onClick={closePreview}>✕</span>
              <h3>{displayFileName(inquiry.fileName)}</h3>
              <div style={{ marginTop: "12px", textAlign: "center" }}>
                {previewType === 'image' && (
                  <img
                    src={previewUrl}
                    alt={displayFileName(inquiry.fileName)}
                    style={{ maxWidth: "100%", maxHeight: "60vh", borderRadius: "8px" }}
                  />
                )}
                {previewType === 'pdf' && (
                  <iframe
                    src={previewUrl}
                    title={displayFileName(inquiry.fileName)}
                    style={{ width: "100%", height: "60vh", border: "none" }}
                  />
                )}
                {previewType === 'other' && (
                  <div className="cm-muted" style={{ padding: "30px 0" }}>
                    이 파일 형식은 미리보기를 지원하지 않아요.
                  </div>
                )}
              </div>
              <div style={{ textAlign: "right", marginTop: "16px" }}>
                <button className="cm-btn cm-btn-outline cm-sm" style={{ marginRight: "6px" }} onClick={closePreview}>닫기</button>
                <button className="cm-btn cm-primary cm-sm" onClick={downloadFile}>다운로드</button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}