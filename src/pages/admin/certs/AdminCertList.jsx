import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../../config';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import { useState, useEffect } from 'react';
import usePagination from '../../../components/common/admin_paging/usePagination';
import Pager from '../../../components/common/admin_paging/Pager';



/**
 * 합격 인증 관리 · 정의서에 없는 URL(프로토타입에 있음)
 * URL: /admin/certs/list
 */



export default function AdminCertList() {

  const [certList, setCertList] = useState([])

  const [token, setToken] = useAtom(tokenAtom)

  const { page, setPage, allPage, pageBtn, applyPageInfo } = usePagination()
  
  const navigate = useNavigate();


  // 1.
  const submit = () => {
    kaxios(token, setToken).post("/admin/certList", null, {
      params: {page}
    }).then(res=> {
        return res.data
      }).then(data=> {
        setCertList(data.certList)
        applyPageInfo(data.pageInfo)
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
                  <path className="cm-i-fill" d="M7 4h10v5a5 5 0 0 1-10 0z" />
                  <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8M9 18h6" />
                </svg>
              </span>
              합격 인증 관리
            </h1>
          </div>
          <p>학생이 제출한 합격 증빙을 검증하고 쿠폰 지급 여부를 처리합니다.</p>
        </div>
      </div>


      <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: "16px" }}>
        <div className="cm-stat-box">
          <div className="cm-muted">전체 제출</div>
          <div className="cm-number">
            <span className="cm-hilite">{certList.length}건</span>
          </div>
        </div>
        <div className="cm-stat-box">
          <div className="cm-muted">검증 대기</div>
          <div className="cm-number">
            <span className="cm-hilite">{certList.filter(c => c.verificationStatus === 'PENDING').length}건</span>
          </div>
        </div>
        <div className="cm-stat-box">
          <div className="cm-muted">쿠폰 미지급</div>
          <div className="cm-number">
            <span className="cm-hilite">{certList.filter(c => c.couponStatus === 'WAIT').length}건</span>
          </div>
        </div>
      </div>


      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>합격 인증 제출 목록</div>
          <span className="cm-badge">전체 {certList.length}건</span>
        </div>

     
        {/* 검색과 필터 그냥 지울까..
        <div className="cm-f-panel ad-fp">
          <div className="cm-f-top">
            <div className="cm-search-box">
              <span className="cm-ic">
                <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <input className="cm-input" placeholder="제출번호·학생명 검색" style={{ paddingLeft: "36px" }} />
            </div>
          </div>
          <div className="cm-f-row">
            {INPUT_LIST.map((it, i) => (
              <select key={i} className="cm-input">
                {it.options.map((x, xi) => (
                  <option key={xi}>{x.text}</option>
                ))}
              </select>
            ))}
          </div>
        </div> */}



        <table>
          <tbody>
            <tr>
              <th>제출번호·학생</th>
              <th>지원 전형</th>
              <th>결과</th>
              <th>지원 학교·학과</th>
              <th>제출일</th>
              <th>검증 상태</th>
              <th>쿠폰</th>
            </tr>
            {certList.map(cert => (
              <tr key={cert.proofId}>
                <td>
                  <span className="cm-muted">{cert.proofId}</span>
                  <div style={{ fontWeight: 600 }}>
                    <span className="cm-small-link" onClick={() => navigate(`/admin/certs/detail?proofId=${cert.proofId}`)}>{cert.memberName}</span>
                  </div>
                </td>
                <td>{cert.admType}</td>
                <td>{cert.result}</td>
                <td>{cert.univName} · {cert.majorName}</td>
                <td>{fmtDate(cert.createdAt)}</td>
                <td>
                  {cert.verificationStatus === 'PENDING' && (
                    <span className="cm-badge cm-badge-soft">대기</span>
                  )}
                  {cert.verificationStatus === 'APPROVE' && (
                    <span className="cm-badge cm-badge-good">승인</span>
                  )}
                  {cert.verificationStatus === 'REJECT' && (
                    <span className="cm-badge cm-badge-bad">반려</span>
                  )}
                </td>
                <td>
                  {cert.couponStatus === 'WAIT' && (
                    <span className="cm-badge">미지급</span>
                  )}
                  {cert.couponStatus === 'DONE' && (
                    <span className="cm-badge cm-badge-good">지급완료</span>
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
