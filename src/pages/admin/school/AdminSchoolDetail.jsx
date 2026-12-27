import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { kaxios } from '../../../config';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';



/**
 * 학교 상세
 * URL: /admin/school/detail
 */


export default function AdminSchoolDetail() {

  const [searchParams] = useSearchParams();
  const schoolId = searchParams.get('schoolId');

  const [token, setToken] = useAtom(tokenAtom)

  const [school, setSchool] = useState(null)
  const [jokboList, setJokboList] = useState([])

  const navigate = useNavigate();



  
  const submit = () => {
    kaxios(token, setToken).post("/admin/schoolDetail", null, {
      params: { schoolId }
    }).then(res => {
      return res.data
    }).then(data => {
      setSchool(data.school)
      setJokboList(data.jokboList || [])
    }).catch(err => {
      console.log(err)
    })
  }


  useEffect(() => {
    submit()
  }, [])


  const fmtDate = (str) => {
    if (!str) return '-';
    const d = new Date(str);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())}`;
  };

  const fmtDateTime = (str) => {
    if (!str) return '-';
    const d = new Date(str);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  if (!school) return null;


  const levelLabel = (v) => ({ MIDDLE: '중학교', HIGH: '고등학교' }[v] || v || '-');

  const statusLabel = (v) => ({ PENDING: '대기', APPROVED: '승인', REJECT: '반려' }[v] || v);
  const statusClass = (v) => ({ PENDING: 'cm-badge-soft', APPROVED: 'cm-badge-good', REJECT: 'cm-badge-bad' }[v] || '');

  // 시험 유형 한글 매핑 — 유저 페이지와 동일
  const EXAM_LABEL = { MIDTERM: '중간고사', FINAL: '기말고사' };

  const approveCount = jokboList.filter(j => j.status === 'APPROVED').length;
  const pendingCount = jokboList.filter(j => j.status === 'PENDING').length;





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
        <div className="cm-tab cm-on" onClick={() => navigate('/admin/school/list')}>학교 목록</div>
        <div className="cm-tab" onClick={() => navigate('/admin/jokbo/list')}>족보 관리</div>
      </div>


      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: '16px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>학교 상세</div>
          <button type="button" className="cm-btn cm-sm cm-btn-outline" onClick={() => navigate('/admin/school/list')}>목록으로</button>
        </div>

        <table style={{ width: '100%' }}>
          <tbody>
            <tr>
              <td style={{ width: '160px', color: 'var(--muted)', padding: '10px 0', borderBottom: '1px solid #eee' }}>학교명</td>
              <td style={{ padding: '10px 0', borderBottom: '1px solid #eee', fontWeight: 500 }}>{school.name}</td>
            </tr>
            <tr>
              <td style={{ width: '160px', color: 'var(--muted)', padding: '10px 0', borderBottom: '1px solid #eee' }}>학교급</td>
              <td style={{ padding: '10px 0', borderBottom: '1px solid #eee' }}>{levelLabel(school.schoolLevel)}</td>
            </tr>
            <tr>
              <td style={{ width: '160px', color: 'var(--muted)', padding: '10px 0', borderBottom: '1px solid #eee' }}>학교 유형</td>
              <td style={{ padding: '10px 0', borderBottom: '1px solid #eee' }}>{school.schoolType || '-'}</td>
            </tr>
            <tr>
              <td style={{ width: '160px', color: 'var(--muted)', padding: '10px 0', borderBottom: '1px solid #eee' }}>지역</td>
              <td style={{ padding: '10px 0', borderBottom: '1px solid #eee' }}>{school.region} · {school.district}</td>
            </tr>
            <tr>
              <td style={{ width: '160px', color: 'var(--muted)', padding: '10px 0', borderBottom: '1px solid #eee' }}>주소</td>
              <td style={{ padding: '10px 0', borderBottom: '1px solid #eee' }}>{school.address || '-'}</td>
            </tr>
            <tr>
              <td style={{ width: '160px', color: 'var(--muted)', padding: '10px 0', borderBottom: '1px solid #eee' }}>학교 코드</td>
              <td style={{ padding: '10px 0', borderBottom: '1px solid #eee' }}>{school.schoolCode}</td>
            </tr>
            <tr>
              <td style={{ width: '160px', color: 'var(--muted)', padding: '10px 0', borderBottom: '1px solid #eee' }}>교육청 코드</td>
              <td style={{ padding: '10px 0', borderBottom: '1px solid #eee' }}>{school.officeCode}</td>
            </tr>
            <tr>
              <td style={{ width: '160px', color: 'var(--muted)', padding: '10px 0', borderBottom: '1px solid #eee' }}>운영 상태</td>
              <td style={{ padding: '10px 0', borderBottom: '1px solid #eee' }}>
                {school.status === 'ACTIVE' ? (
                  <span className="cm-badge cm-badge-good">운영중</span>
                ) : (
                  <span className="cm-badge cm-badge-bad">폐교</span>
                )}
              </td>
            </tr>
            <tr>
              <td style={{ width: '160px', color: 'var(--muted)', padding: '10px 0' }}>최종 갱신일</td>
              <td style={{ padding: '10px 0' }}>{fmtDate(school.updatedAt)}</td>
            </tr>
          </tbody>
        </table>
      </div>


      {/* 소속 족보 목록 */}
      <div className="cm-card" style={{ marginTop: '16px' }}>
        <div className="cm-flex-between" style={{ marginBottom: '14px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>등록된 족보</div>
          <span className="cm-badge">
            전체 {jokboList.length}건 (승인 {approveCount} · 대기 {pendingCount})
          </span>
        </div>

        {jokboList.length > 0 ? (
          <table>
            <tbody>
              <tr>
                <th>시험 정보</th>
                <th>과목</th>
                <th>학년</th>
                <th>업로더</th>
                <th>업로드일</th>
                <th>상태</th>
              </tr>
              {jokboList.map(jokbo => (
                <tr key={jokbo.jokboId}>
                  <td>
                    <span className="cm-small-link" onClick={() => navigate(`/admin/jokbo/detail?jokboId=${jokbo.jokboId}`)}>
                      {jokbo.year}년 {jokbo.semester}학기 {EXAM_LABEL[jokbo.examType] || jokbo.examType}
                    </span>
                  </td>
                  <td>{jokbo.subject}</td>
                  <td>{jokbo.grade}학년</td>
                  <td>{jokbo.uploaderName}</td>
                  <td>{fmtDateTime(jokbo.createdAt)}</td>
                  <td>
                    <span className={`cm-badge ${statusClass(jokbo.status)}`}>{statusLabel(jokbo.status)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="cm-muted" style={{ textAlign: 'center', padding: '32px 0' }}>
            등록된 족보가 없습니다.
          </div>
        )}
      </div>
    </>
  );
}