import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../../config';
import { useEffect, useState } from 'react';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';



/**
 * 문의 목록
 * URL: /admin/inquiries/list
 */



export default function AdminInquiryList() {

  const [token, setToken] = useAtom(tokenAtom)

  const [inquiryList, setInquiryList] = useState([])

  const navigate = useNavigate();


  // 1. 처음 화면 렌더링 되고 나서, 문의 목록 조회
  const submit = () => {
    kaxios(token, setToken).post("/admin/inquiryList", null

    ).then(res=> {
      console.log(res)
      return res.data
    }).then(data=> {
      setInquiryList(data.inquiryList)
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    submit()
  }, [])



  const fmtDate = (str) => {
  if (!str) return '';
  const d = new Date(str);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };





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


      <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(2,1fr)", marginBottom: "16px" }}>

        <div className="cm-stat-box">
          <div className="cm-muted">접수</div>
          <div className="cm-number">
            <span className="cm-hilite">{inquiryList.filter(i => i.status==='WAIT').length}건</span>
          </div>
        </div>

        <div className="cm-stat-box">
          <div className="cm-muted">처리 완료</div>
          <div className="cm-number">
            <span className="cm-hilite">{inquiryList.filter(i => i.status==='DONE').length}건</span>
          </div>
        </div>
      </div>



      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>문의 목록</div>
          <span className="cm-badge">전체 {inquiryList.length}건</span>
        </div>



        <table>
          <tbody>
            <tr>
              <th>접수번호·제목</th>
              <th>작성자</th>
              <th>접수일</th>
              <th>처리 상태</th>
            </tr>
            {inquiryList.map(inquiry => (
              <tr key={inquiry.inquiryId}>
                <td>
                  <span className="cm-muted">{inquiry.inquiryId}</span>
                  <div style={{ fontWeight: 600 }}>
                    <span className="cm-small-link" onClick={() => navigate(`/admin/inquiries/detail?inquiryId=${inquiry.inquiryId}`)}>{inquiry.title}</span>
                  </div>
                </td>
                <td>{inquiry.memberName}</td>
                <td>{fmtDate(inquiry.createdAt)}</td>
                <td>
                  {inquiry.status == 'WAIT' && (
                    <span className="cm-badge">접수</span>
                  )}
                  {inquiry.status == 'DONE' && (
                    <span className="cm-badge cm-badge-good">처리 완료</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>



        <nav aria-label="페이지" className="cm-pager ad-pager">
          <button aria-label="이전" disabled type="button">‹</button>
          <button className="cm-on" type="button">1</button>
          <button type="button">2</button>
          <button type="button">3</button>
          <button type="button">4</button>
          <button aria-label="다음" type="button">›</button>
        </nav>


      </div>
    </>
  );
}
