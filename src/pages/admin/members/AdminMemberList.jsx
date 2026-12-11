import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../../config';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import Pager from '../../../components/common/admin_paging/Pager';
import usePagination from '../../../components/common/admin_paging/usePagination';
 


/**
 * 회원 목록
 * URL: /admin/members/list
 */



export default function AdminMemberList() {

  const [token, setToken] = useAtom(tokenAtom)

  const [keyword, setKeyword] = useState('')
  const [schoolLevel, setSchoolLevel] = useState('')
  const [membership, setMembership] = useState('')
  const [status, setStatus] = useState('')
  const { page, setPage, allPage, pageBtn, applyPageInfo, totalCount } = usePagination()
  

  const [memberList, setMemberList] = useState(null)

  const navigate = useNavigate();

  


  
  // 1. 처음 화면 렌더링 되고 나서, 회원 전체 목록 조회
  const submit = () => {
    kaxios(token, setToken).post("/admin/memberList", null, 
      {
        params: {keyword, schoolLevel, membership, status, page}
      }
    ).then(res=> {
      console.log(res)
      return res.data
    }).then(data=> {
      setMemberList(data.memberList)
      applyPageInfo(data.pageInfo)
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    submit()
  }, [page, keyword, schoolLevel, membership, status])  // [] 안이 page니까 page가 바뀔 때마다 화면이 다시 렌더링됨 


  // 2. 
  // 날짜 배열([년,월,일,...]) -> "2026.03.02" 문자열로
  const fmtDate = (arr) => {
    if (!arr) return '-'
    const [y, m, d] = arr
    return `${y}.${String(m).padStart(2,'0')}.${String(d).padStart(2,'0')}`
  }

  // 상태값 -> 뱃지 클래스/라벨
  const statusInfo = (status) => {
    if (status === 'ACTIVE') return { label: '활성', cls: 'cm-badge-active' }
    return { label: '정지', cls: 'cm-badge-suspended' }
  }




  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <circle className="cm-i-fill" cx="12" cy="8" r="4" />
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21a8 8 0 0 1 16 0" />
                </svg>
              </span>
              회원 관리
            </h1>
          </div>
          <p>가입 회원 정보를 조회하고 플랜·상태를 관리합니다.</p>
        </div>
      </div>


      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>회원 목록</div>
          <span className="cm-badge">전체 {totalCount}명</span>
        </div>


        <div className="cm-f-panel ad-fp">
          <div className="cm-f-top">
            <div className="cm-search-box">
              <span className="cm-ic">
                <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>        
              <input className="cm-input" placeholder="이름·이메일 검색" style={{ paddingLeft: "36px" }} 
                      onChange={(e)=>setKeyword(e.target.value)} />
            </div>
          </div>


          <div className="cm-f-row">
              {/* 필터 1. 전체 학교급 */}
              <select className="cm-input" value={schoolLevel} onChange={(e)=>setSchoolLevel(e.target.value)}>
                <option value="">전체 학교급</option>
                <option value="Middle">중학교</option>
                <option value="High">고등학교</option>
              </select>

              {/* 필터 2. 전체 멤버쉽 */}
              <select className="cm-input" value={membership} onChange={(e)=>setMembership(e.target.value)}>
                <option value="">전체 멤버쉽</option>
                <option value="Free">무료</option>
                <option value="Premium">프리미엄</option>
              </select>

              {/* 필터 3. 전체 상태 */}
              <select className="cm-input" value={status} onChange={(e)=>setStatus(e.target.value)}>
                <option value="">전체 상태</option>
                <option value="ACTIVE">활성</option>
                <option value="Unactive">정지</option>
              </select>
          </div>
        </div>



        <table>
          <tbody>
            <tr>
              <th>회원명</th>
              <th>이메일</th>
              <th>학교</th>
              <th>플랜</th>
              <th>가입일</th>
              <th>상태</th>
              <th>관리</th> 
            </tr>
            {
              memberList && memberList.map(member => {
                const st = statusInfo(member.status)
                const isPremium = member.membership === 'Premium' || member.membership === 'PREMIUM'
                return (
                  <tr key={member.memberId}>
                    <td className="cm-strong">{member.name}</td>
                    <td>{member.email}</td>
                    <td>{member.schoolName || '-'}</td>
                    <td>
                      <span className={isPremium ? 'cm-badge-premium' : 'cm-plain-free'}>
                        {isPremium ? '프리미엄' : '무료'}
                      </span>
                    </td>
                    <td>{fmtDate(member.createdAt)}</td>
                    <td><span className={st.cls}>{st.label}</span></td>
                    <td>
                      <span className="cm-small-link" onClick={() => navigate(`/admin/members/member?memberId=${member.memberId}`)}>상세</span>
                    </td>
                  </tr>
                ) 
              })
            }
          </tbody>
        </table>


        {/* 페이징 처리 */}
        {/* <nav aria-label="페이지" className="cm-pager ad-pager">
          <a href="#" onClick={()=> { if(page>1) setPage(page-1) }}>&lt;</a>
          {
            pageBtn.map(p=> 
              <a href="#" key={p} className={page==p? 'select':'btn'} onClick={()=>setPage(p)}>{p}</a>
            )
          }
          <a href="#" onClick={()=> { if(page<allPage) setPage(page+1) }}>&gt;</a>
        </nav> */}
        <Pager page={page} setPage={setPage} allPage={allPage} pageBtn={pageBtn} />
        

      </div>
    </>
  );
}
