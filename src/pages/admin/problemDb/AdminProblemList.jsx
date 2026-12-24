import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../../config';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import usePagination from '../../../components/common/admin_paging/usePagination';
import Pager from '../../../components/common/admin_paging/Pager';
import SubjectBadge from '../../../components/common/SubjectBadge';

/**
 * 문제 DB 목록 (문제 검수)
 * URL: /admin/problemDb/list
 */


const statusLabel = (v) => ({ PENDING: '검수 대기', APPROVED: '승인', APPROVE: '승인', REJECT: '반려' }[v] || v);
const statusClass = (v) => ({ PENDING: 'cm-badge-wait', APPROVED: 'cm-badge-good', APPROVE: 'cm-badge-good', REJECT: 'cm-badge-bad' }[v] || '');

// 과목 enum → 한글 매핑 (백엔드가 이미 한글이면 그대로 통과)
const subjectLabel = (v) => ({ KOREAN: '국어', MATH: '수학', ENGLISH: '영어' }[v] || v);

// 학년 표시: 레벨테스트 문제는 7~9(중1~중3), 10~12(고1~고3)로 저장돼 있음
const gradeLabel = (g) => {
  if (g == null) return '';
  if (g >= 10) return `고${g - 9}`;
  if (g >= 7) return `중${g - 6}`;
  return `${g}학년`;
};


export default function AdminProblemList() {

  const [token, setToken] = useAtom(tokenAtom)
  const [keyword, setKeyword] = useState('')
  const [schoolLevel, setSchoolLevel] = useState('')
  const [gradeLevel, setGradeLevel] = useState('')
  const [subjectName, setSubjectName] = useState('')
  const [reviewStatus, setReviewStatus] = useState('')

  const [questionList, setQuestionList] = useState([])
  const [pendingTotal, setPendingTotal] = useState(0) // 검수 대기 전체 건수

  const { page, setPage, allPage, pageBtn, applyPageInfo, totalCount } = usePagination()

  const navigate = useNavigate();


  // 검수 대기 전체 건수 조회
  const fetchPendingCount = () => {
    kaxios(token, setToken).post("/admin/questionList", null, {
      params: { reviewStatus: 'PENDING', page: 1 }
    }).then(res => {
      setPendingTotal(res.data.pageInfo?.totalCount ?? res.data.questionList?.length ?? 0)
    }).catch(() => {})
  }

  // 1.
  const submit = () => {
    kaxios(token, setToken).post("/admin/questionList", null, {
      params: {keyword, schoolLevel, gradeLevel, subjectName, reviewStatus, page}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setQuestionList(data.questionList)
      applyPageInfo(data.pageInfo)
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    submit()
    fetchPendingCount()
  }, [keyword, schoolLevel, gradeLevel, subjectName, reviewStatus, page])




  // 날짜 배열([년,월,일,...]) -> "2026.03.02" 문자열로    조금 다름...
  const fmtDate = (str) => {
    if (!str) return '-'
    const d = new Date(str)
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())}`
  }







  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5z" />
                  <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 0 1.5-1.5zM11 19h2" />
                </svg>
              </span>
              문제 DB 관리
            </h1>
          </div>
          <p>학교별 업로드 문제를 검수하고, 레벨테스트용 문제를 직접 작성해 등록합니다.</p>
        </div>
      </div>


      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>문제 목록</div>
          <div>
            <span className="cm-badge cm-badge-soft" style={{ marginRight: "8px" }}>검수 대기 {pendingTotal}건</span>
            <span className="cm-badge">전체 {totalCount}건</span>
          </div>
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
              <input className="cm-input" placeholder="문제 ID·제목 검색" style={{ paddingLeft: "36px" }} onChange={(e)=>setKeyword(e.target.value)} />
            </div>
          </div>


          <div className="cm-f-row">
              {/* 필터 1. 학교급 */}
              <select className="cm-input" value={schoolLevel} onChange={(e)=>setSchoolLevel(e.target.value)}>
                <option value="">학교급 전체</option>
                <option value="MIDDLE">중학교</option>
                <option value="HIGH">고등학교</option>
              </select>

              {/* 필터 2. 학년 */}
              <select className="cm-input" value={gradeLevel} onChange={(e)=>setGradeLevel(e.target.value)}>
                <option value="">학년 전체</option>
                <option value="1">1학년</option>
                <option value="2">2학년</option>
                <option value="3">3학년</option>
              </select>

              {/* 필터 3. 과목 */}
              <select className="cm-input" value={subjectName} onChange={(e)=>setSubjectName(e.target.value)}>
                <option value="">과목 전체</option>
                <option value="KOREAN">국어</option>
                <option value="MATH">수학</option>
                <option value="ENGLISH">영어</option>
              </select>

              {/* 필터 4. 상태 */}
              <select className="cm-input" value={reviewStatus} onChange={(e)=>setReviewStatus(e.target.value)}>
                <option value="">상태 전체</option>
                <option value="PENDING">검수 대기</option>
                <option value="APPROVED">승인</option>
                <option value="REJECT">반려</option>
              </select>
          </div>
        </div>


        <table>
          <tbody>
            <tr>
              <th>문제 ID·제목</th>
              <th>학교·학년</th>
              <th>과목·단원</th>
              <th>등록일</th>
              <th>상태</th>
              <th>검수</th>
            </tr>
            {questionList.map(question => (
              <tr key={question.questionId}>
                <td>
                  <span className="cm-muted">Q-{question.questionId}</span>
                  <div style={{ fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}
                      onClick={()=>navigate(`/admin/problemDb/problem?questionId=${question.questionId}`)}>
                    {question.title}
                  </div>
                </td>
                <td>{[question.schoolName, gradeLabel(question.gradeLevel)].filter(Boolean).join('·') || '-'}</td>
                <td>
                  <SubjectBadge subject={question.subjectName} />
                  {' · '}
                  {question.unitName}
                </td>
                <td>{fmtDate(question.createdAt)}</td>
                <td>
                  {/* 레벨테스트용 문제는 검수 대상이 아니라 상태 값이 없음 */}
                  {question.reviewStatus
                    ? <span className={`cm-badge ${statusClass(question.reviewStatus)}`}>
                        {statusLabel(question.reviewStatus)}
                      </span>
                    : "-"
                  }
                </td>
                <td>
                  {question.reviewStatus === 'PENDING'
                    ? <button className="cm-btn cm-sm cm-primary" onClick={()=>navigate(`/admin/problemDb/problem?questionId=${question.questionId}`)}>검수하기</button>
                    : "-"
                  }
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
