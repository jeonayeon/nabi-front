import { useAtom } from 'jotai';
import { useNavigate } from 'react-router-dom';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';
import { useState, useEffect } from 'react';
import Pager from '../../../components/common/admin_paging/Pager';
import usePagination from '../../../components/common/admin_paging/usePagination';


/**
 * 족보 관리 목록
 * URL: /admin/jokbo/list
 */



export default function AdminJokboList() {

  const [token, setToken] = useAtom(tokenAtom)

  const [jokboList, setJokboList] = useState([])

  const { page, setPage, allPage, pageBtn, applyPageInfo, totalCount } = usePagination()

  const navigate = useNavigate();


  //
  const submit = () => {
    kaxios(token, setToken).post("/admin/jokboList", null, {
      params: {page}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setJokboList(data.jokboList)
      applyPageInfo(data.pageInfo)
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    submit()
  }, [page])



  const fmtDate = (str) => {
  if (!str) return '';
  const d = new Date(str);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };




  const statusLabel = (v) => ({ PENDING: '승인대기', APPROVED: '승인', REJECT: '반려', REJECTED: '반려' }[v] || v);
  const statusClass = (v) => ({ PENDING: 'cm-badge-wait', APPROVED: 'cm-badge-good', REJECT: 'cm-badge-bad', REJECTED: 'cm-badge-bad' }[v] || '');




  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M2 9l10-5 10 5-10 5z" />
                  <path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6" />
                </svg>
              </span>
              학교·족보 관리
            </h1>
          </div>
          <p>서비스에 등록된 학교를 조회·등록·수정하고, 공공데이터와 동기화합니다.</p>
        </div>
      </div>


      <div className="cm-tabbar">
        <div className="cm-tab" onClick={() => navigate('/admin/school/list')}>학교 목록</div>
        <div className="cm-tab cm-on">족보 관리</div>
      </div>


      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: '14px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>족보 목록</div>
          <span className="cm-badge">전체 {totalCount}건</span>
        </div>
        <table style={{ tableLayout: 'fixed', width: '100%' }}>
          <colgroup>
            <col style={{ width: '13%' }} />
            <col style={{ width: '6%' }} />
            <col style={{ width: '6%' }} />
            <col style={{ width: '28%' }} />
            <col style={{ width: '9%' }} />
            <col style={{ width: '13%' }} />
            <col style={{ width: '8%' }} />
            <col style={{ width: '17%' }} />
          </colgroup>
          <tbody>
            <tr>
              <th style={{ whiteSpace: 'nowrap' }}>학교명</th>
              <th style={{ whiteSpace: 'nowrap' }}>학년</th>
              {/* 유저 페이지(JokboList)와 일치 — 과목 칼럼 추가 */}
              <th style={{ whiteSpace: 'nowrap' }}>과목</th>
              <th>파일명</th>
              <th style={{ whiteSpace: 'nowrap' }}>업로더</th>
              <th style={{ whiteSpace: 'nowrap' }}>업로드 일시</th>
              <th style={{ whiteSpace: 'nowrap' }}>처리 상태</th>
              <th>반려 사유</th>
            </tr>
            {jokboList.map(jokbo => (
              <tr key={jokbo.jokboId}>
                <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {jokbo.schoolName}
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>{jokbo.grade}학년</td>
                <td style={{ whiteSpace: 'nowrap' }}>{jokbo.subject}</td>
                <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  <span
                    className="cm-small-link"
                    title={JSON.parse(jokbo.fileName || '[]').join(', ')}
                    onClick={() => navigate(`/admin/jokbo/detail?jokboId=${jokbo.jokboId}`)}
                  >
                    {JSON.parse(jokbo.fileName || '[]').join(', ')}
                  </span>
                </td>
                <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {jokbo.uploaderName}
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>{fmtDate(jokbo.createdAt)}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <span className={`cm-badge ${statusClass(jokbo.status)}`}>{statusLabel(jokbo.status)}</span>
                </td>

                <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {(jokbo.status === 'REJECTED' || jokbo.status === 'REJECT') ? (jokbo.rejectReason || '-') : '—'}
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