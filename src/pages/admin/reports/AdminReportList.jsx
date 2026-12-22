import { useNavigate } from 'react-router-dom';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import { useState, useEffect } from 'react';
import { kaxios } from '../../../config';
import usePagination from '../../../components/common/admin_paging/usePagination';
import Pager from '../../../components/common/admin_paging/Pager';



/**
 * 오류 신고 목록
 * URL: /admin/reports/list
 */



export default function AdminReportList() {

  const [token, setToken] = useAtom(tokenAtom)

  const [reportList, setReportList] = useState([])
  const [waitTotal, setWaitTotal] = useState(0)   // 접수 전체 건수
  const [doneTotal, setDoneTotal] = useState(0)   // 처리완료 전체 건수

  const { page, setPage, allPage, pageBtn, applyPageInfo, totalCount } = usePagination()

  const navigate = useNavigate()


  // 상태별 전체 건수 조회
  const fetchStatusCounts = () => {
    kaxios(token, setToken).post("/admin/reportList", null, {
      params: { status: 'WAIT', page: 1 }
    }).then(res => {
      setWaitTotal(res.data.pageInfo?.totalCount ?? res.data.reportList?.length ?? 0)
    }).catch(() => {})

    kaxios(token, setToken).post("/admin/reportList", null, {
      params: { status: 'DONE', page: 1 }
    }).then(res => {
      setDoneTotal(res.data.pageInfo?.totalCount ?? res.data.reportList?.length ?? 0)
    }).catch(() => {})
  }

  // 1. 처음 화면 렌더링 되고 나서, 오류 신고 목록 조회
  const submit = () => {
    kaxios(token, setToken).post("/admin/reportList", null, {
      params: {page}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setReportList(data.reportList)
      applyPageInfo(data.pageInfo)
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    submit()
    fetchStatusCounts()
  }, [page])


  // 날짜 예쁘게
  const fmtDate = (str) => {
  if (!str) return '';
  const d = new Date(str);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const targetTypeLabel = (v) => ({ QUESTION: '문제', GRADING: '채점', SYSTEM: '시스템', JOKBO: '족보', OTHER: '기타' }[v] || v || '-');




  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M6 4h11l-2.5 4L17 12H6z" />
                  <path d="M6 21V4h11l-2.5 4L17 12H6" />
                </svg>
              </span>
              오류 신고 관리
            </h1>
          </div>
          <p>AI 채점·문제 오류 등 오류 신고를 접수하고 처리합니다.</p>
        </div>
      </div>


      <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(2,1fr)", marginBottom: "16px" }}>

        <div className="cm-stat-box">
          <div className="cm-muted">접수</div>
          <div className="cm-number">
            <span className="cm-hilite">{waitTotal}건</span>
          </div>
        </div>

        <div className="cm-stat-box">
          <div className="cm-muted">처리 완료</div>
          <div className="cm-number">
            <span className="cm-hilite">{doneTotal}건</span>
          </div>
        </div>
      </div>



      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>오류 신고 목록</div>
          <span className="cm-badge">전체 {totalCount}건</span>
        </div>


        <table>
          <tbody>
            <tr>
              <th>접수번호·제목</th>
              <th>오류 유형</th>
              <th>작성자</th>
              <th>접수일</th>
              <th>처리 상태</th>
            </tr>
            {reportList.map(report => (
              <tr key={report.reportId}>
                <td>
                  <span className="cm-muted">{report.reportId}</span>
                  <div style={{ fontWeight: 600 }}>
                    <span className="cm-small-link" onClick={() => navigate(`/admin/reports/detail?reportId=${report.reportId}`)}>{report.title}</span>
                  </div>
                </td>
                <td>{targetTypeLabel(report.targetType)}</td>
                <td>{report.memberName}</td>
                <td>{fmtDate(report.createdAt)}</td>
                <td>
                  {report.status === 'WAIT' && (
                    <span className="cm-badge cm-badge-wait">접수</span>
                  )}
                  {report.status === 'DONE' && (
                    <span className="cm-badge cm-badge-good">처리 완료</span>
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