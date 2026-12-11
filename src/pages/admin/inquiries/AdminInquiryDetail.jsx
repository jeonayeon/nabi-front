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
  
  if (!inquiry) return null;   // 데이터 오기 전엔 빈 화면


  const TR_LIST = [
    { width: "140px", text: "접수번호", text2: inquiry.inquiryId },
    { width: null, text: "제목", text2: inquiry.title, hasTitle: true },
    { width: null, text: "작성자", text2: inquiry.memberName },
    { width: null, text: "접수일", text2: fmtDate(inquiry.createdAt) },
    { width: null, text: "처리 상태", text2: '', hasBadgeBad: inquiry.status === 'WAIT' },
    { width: null, text: "첨부 파일", text2: '', hasDesc: !inquiry.fileName },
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
                  {it.hasTitle && (
                    <b>{inquiry.content}</b>
                  )}
                  {it.hasBadgeBad && (
                    <span className="cm-badge cm-badge-bad">접수</span>
                  )}
                  {it.hasDesc && (
                    <span className="cm-muted">없음</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>



        <div className="cm-section-title" style={{ marginTop: "20px" }}>문의 내용</div>
        <div style={{ background: "var(--info-bg)", borderRadius: "12px", padding: "14px 16px", lineHeight: 1.7 }}>플래너에 넣어둔 할 일이 다 사라지고 빈 화면으로 떠요.</div>
        <div className="cm-section-title" style={{ marginTop: "20px" }}>답변</div>
        <textarea className="cm-input" placeholder="답변을 입력하세요" rows="5" />
        <div style={{ textAlign: "right", marginTop: "12px" }}>
          <button className="cm-btn cm-primary">답변 등록</button>
        </div>


      </div>
    </>
  );
}
