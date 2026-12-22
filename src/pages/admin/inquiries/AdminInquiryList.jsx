import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../../config';
import { useEffect, useState } from 'react';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import usePagination from '../../../components/common/admin_paging/usePagination';
import Pager from '../../../components/common/admin_paging/Pager';



/**
 * 문의 목록
 * URL: /admin/inquiries/list
 */



export default function AdminInquiryList() {

  const [token, setToken] = useAtom(tokenAtom)

  const [inquiryList, setInquiryList] = useState([])
  const [waitTotal, setWaitTotal] = useState(0)         // 답변 대기 전체 건수
  const [completedTotal, setCompletedTotal] = useState(0) // 답변 완료 전체 건수

  const { page, setPage, allPage, pageBtn, applyPageInfo, totalCount } = usePagination()

  const navigate = useNavigate()


  // 상태별 전체 건수 조회
  const fetchStatusCounts = () => {
    kaxios(token, setToken).post("/admin/inquiryList", null, {
      params: { status: 'WAIT', page: 1 }
    }).then(res => {
      setWaitTotal(res.data.pageInfo?.totalCount ?? res.data.inquiryList?.length ?? 0)
    }).catch(() => {})

    kaxios(token, setToken).post("/admin/inquiryList", null, {
      params: { status: 'COMPLETED', page: 1 }
    }).then(res => {
      setCompletedTotal(res.data.pageInfo?.totalCount ?? res.data.inquiryList?.length ?? 0)
    }).catch(() => {})
  }

  // 1. 처음 화면 렌더링 되고 나서, 문의 목록 조회
  const submit = () => {
    kaxios(token, setToken).post("/admin/inquiryList", null, {
      params: {page}
    })
    .then(res=> {
      return res.data
    }).then(data=> {
      setInquiryList(data.inquiryList)
      applyPageInfo(data.pageInfo)
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    submit()
    fetchStatusCounts()
  }, [page])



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
          <div className="cm-muted">답변 대기</div>
          <div className="cm-number">
            <span className="cm-hilite">{waitTotal}건</span>
          </div>
        </div>

        <div className="cm-stat-box">
          <div className="cm-muted">답변 완료</div>
          <div className="cm-number">
            <span className="cm-hilite">{completedTotal}건</span>
          </div>
        </div>
      </div>



      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>문의 목록</div>
          <span className="cm-badge">전체 {totalCount}건</span>
        </div>



        <table>
          <tbody>
            <tr>
              <th>접수번호·제목</th>
              <th>문의 유형</th>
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
                <td>{categoryLabel(inquiry.category)}</td>
                <td>{inquiry.memberName}</td>
                <td>{fmtDate(inquiry.createdAt)}</td>
                <td>
                  {inquiry.status === 'WAIT' && (
                    <span className="cm-badge cm-badge-wait">답변 대기</span>
                  )}
                  {inquiry.status === 'COMPLETED' && (
                    <span className="cm-badge cm-badge-good">답변 완료</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>


        <Pager page={page} setPage={setPage} allPage={allPage} pageBtn={pageBtn} />


      </div>
    </>
  );
}