import { useNavigate } from 'react-router-dom';
import usePagination from '../../../components/common/admin_paging/usePagination';
import { useAtom, useSetAtom } from 'jotai';
import { tokenAtom, adminToastAtom } from '../../../atoms';
import { kaxios } from '../../../config';
import { useState, useEffect } from 'react';
import Pager from '../../../components/common/admin_paging/Pager';



/**
 * 학교 목록
 * URL: /admin/school/list
 */

 

export default function AdminSchoolList() {

  const [token, setToken] = useAtom(tokenAtom)
  const setToast = useSetAtom(adminToastAtom)   // 공공데이터 갱신 성공/실패 토스트

  const [keyword, setKeyword] = useState('')
  const [address, setAddress] = useState('')
  const [schoolLevel, setSchoolLevel]= useState('')
  const [schoolType, setSchoolType] = useState('')
  const [schoolList, setSchoolList] = useState([])
  const { page, setPage, allPage, pageBtn, applyPageInfo, totalCount } = usePagination()

  const navigate = useNavigate();



  // 1.
  const submit = () => {
    kaxios(token, setToken).post("/admin/schoolList", null, {
      params: {keyword, address, schoolLevel, schoolType, page}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setSchoolList(data.schoolList)
      applyPageInfo(data.pageInfo)

      // 버튼을 누른 기록이 없는 브라우저에서도 "마지막 갱신"이 보이도록, 학교 데이터의 최종 갱신일 중 가장 최근 값을 사용
      setLastSync(prev => data.schoolList.reduce(
        (latest, school) => school.updatedAt && (!latest || new Date(school.updatedAt) > new Date(latest)) ? school.updatedAt : latest,
        prev
      ))
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    submit()
  }, [page, keyword, address, schoolLevel, schoolType])


  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(localStorage.getItem('schoolSyncTime'));

  const fmtSyncTime = (iso) => {
    if (!iso) return null;
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

const handleSync = () => {
    if (syncing) return;
    setSyncing(true);
    kaxios(token, setToken).post("/admin/syncSchools")
        .then(res => {
            const now = new Date().toISOString();
            localStorage.setItem('schoolSyncTime', now);
            setLastSync(now);
            setToast({ type: 'success', message: `${res.data.count}개 학교 데이터를 가져왔습니다.` });
            submit();
        })
        .catch(err => {
            setToast({ type: 'error', message: '갱신 실패' });
            console.log(err);
        })
        .finally(() => setSyncing(false));
};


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
                  <path className="cm-i-fill" d="M2 9l10-5 10 5-10 5z" />
                  <path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6" />
                </svg>
              </span>
              학교·족보 관리
            </h1>
          </div>
          <p>서비스에 등록된 학교를 조회하고, 공공데이터와 동기화합니다.</p>
        </div>
      </div>


      <div className="cm-tabbar">
        <div className="cm-tab cm-on" onClick={() => navigate('/admin/school/list')}>학교 목록</div>
        <div className="cm-tab" onClick={() => navigate('/admin/jokbo/list')}>족보 관리</div>
      </div>


      <div className="cm-card">

        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>학교 목록</div>
          <div>
            {lastSync && <span className="cm-muted" style={{ marginRight: "12px" }}>마지막 갱신 {fmtSyncTime(lastSync)}</span>}
            <button className="cm-btn cm-primary cm-sm" onClick={handleSync} disabled={syncing}>
                {syncing ? "갱신 중..." : "공공데이터 갱신"}
            </button>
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
              <input className="cm-input" placeholder="학교명 검색" style={{ paddingLeft: "36px" }} onChange={(e)=>setKeyword(e.target.value)} />
            </div>
          </div>


          <div className="cm-f-row">
              {/* 필터 1. 지역 */}
              <select className="cm-input" value={address} onChange={(e)=>setAddress(e.target.value)}>
                <option value="">시·도 전체</option>
                <option value="서울">서울</option>
                <option value="경기">경기</option>
                <option value="인천">인천</option>
                <option value="대구">대구</option>
                <option value="부산">부산</option>
              </select>

              {/* 필터 2. 학교급 */}
              <select className="cm-input" value={schoolLevel} onChange={(e)=>setSchoolLevel(e.target.value)}>
                <option value="">학교급 전체</option>
                <option value="MIDDLE">중학교</option>
                <option value="HIGH">고등학교</option>
              </select>

              {/* 필터 3. 학교 유형 */}
              <select className="cm-input" value={schoolType} onChange={(e)=>setSchoolType(e.target.value)}>
                <option value="">학교 유형 전체</option>
                <option value="일반고">일반고</option>
                <option value="특목고">특목고</option>
                <option value="자율고">자율고</option>
                <option value="특성화고">특성화고</option>
              </select>
          </div>
        </div>


        <table>
          <tbody>
            <tr>
              <th>학교명</th>
              <th>지역</th>
              <th>학교급·유형</th>
              <th>운영 상태</th>
              <th>최종 갱신일</th>
            </tr>
            {schoolList.map(school => (
              <tr key={school.schoolId}>
                <td>
                  <span className="cm-small-link" onClick={() => navigate(`/admin/school/detail?schoolId=${school.schoolId}`)}><b>{school.name}</b></span>
                </td>
                <td>{school.address}</td>
                <td>{{ HIGH: '고등학교', MIDDLE: '중학교' }[school.schoolLevel] || school.schoolLevel}{school.schoolType?.trim() ? `·${school.schoolType}` : ''}</td>
                <td>
                  {school.status === 'ACTIVE' ? (
                    <span className="cm-badge cm-badge-good">운영중</span>
                  ) : (
                    <span className="cm-badge cm-badge-bad">폐교</span>
                  )}
                </td>
                <td>{fmtDate(school.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>


        <Pager page={page} setPage={setPage} allPage={allPage} pageBtn={pageBtn} />

      </div>
    </>
  );
}
