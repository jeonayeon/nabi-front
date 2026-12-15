import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import { useState, useEffect } from 'react';
import { kaxios } from '../../../config';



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

  const categoryLabel = (v) => ({ ACCOUNT: '계정', PAYMENT: '결제', SERVICE: '서비스', BUG: '오류', OTHER: '기타' }[v] || v || '-');


  // 답변 등록
  const handleAnswer = () => {
    if (!answer.trim()) { alert("답변을 입력하세요"); return; }
    if (!window.confirm("답변을 등록할까요?")) return;
    kaxios(token, setToken).post("/admin/inquiryAnswer", null, {
      params: {inquiryId, answer}
    }).then(res=> {
      return res.data
    }).then(data=> {
      alert("답변 완료");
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
          <span className="cm-small-link" onClick={() => navigate('/admin/inquiries/list')}>목록으로</span>
        </div>


        <table>
          <tbody>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td style={{ width: it.width, color: "var(--muted)" }}>{it.text}</td>
                <td>
                  {it.text2}
                  {it.hasStatus && inquiry.status === 'PENDING' && (
                    <span className="cm-badge cm-badge-soft">접수</span>
                  )}
                  {it.hasStatus && inquiry.status === 'ANSWERED' && (
                    <span className="cm-badge cm-badge-good">답변 완료</span>
                  )}
                  {it.hasFile && inquiry.fileName && (
                    <span>{inquiry.fileName}</span>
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


        {inquiry.status === 'PENDING' && (
          <>
            <div className="cm-section-title" style={{ marginTop: "20px" }}>답변</div>
            <textarea className="cm-input" placeholder="답변을 입력하세요" rows="5" value={answer} onChange={(e) => setAnswer(e.target.value)} />
            <div style={{ textAlign: "right", marginTop: "12px" }}>
              <button className="cm-btn cm-primary" onClick={handleAnswer}>답변 등록</button>
            </div>
          </>
        )}

        {inquiry.status === 'ANSWERED' && (
          <>
            <div className="cm-section-title" style={{ marginTop: "20px" }}>답변</div>
            <textarea className="cm-input" value={answer} rows="5" readOnly />
            <div className="cm-muted" style={{ marginTop: "6px", fontSize: "13px" }}>
              {fmtDate(inquiry.answeredAt)} 답변 완료
            </div>
          </>
        )}


      </div>
    </>
  );
}
