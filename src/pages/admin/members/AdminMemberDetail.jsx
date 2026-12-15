import { useAtom } from 'jotai';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';
import { useState, useEffect } from 'react';



/**
 * 회원 상세 (정지·해제)
 * URL: /admin/members/member
 */



/* ---------- 더미 데이터 ---------- */
const USAGE_LIST = [
  { name: '문제풀이 채점', month: '38회', total: '412회' },
  { name: 'AI 입시 상담', month: '4회', total: '27회' },
  { name: '족보 구매', month: '1개', total: '6개' },
];

export default function AdminMemberDetail() {

  const [searchParams] = useSearchParams()
  const memberId = searchParams.get('memberId')

  const [member, setMember] = useState(null)
  const [reason, setReason] = useState('')

  const [token, setToken] = useAtom(tokenAtom)

  const navigate = useNavigate();


  //
  const submit = () => {
    kaxios(token, setToken).post("/admin/memberDetail", null, {
      params: {memberId}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setMember(data)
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

  // 플랜 라벨
  const planLabel = (membership) => {
    if (membership === 'PREMIUM' || membership === 'Premium') return { label: '프리미엄', cls: 'cm-badge cm-badge-dark' }
    return { label: '무료', cls: 'cm-badge' }
  }

  // 상태 라벨
  const statusLabel = (status) => {
    if (status === 'ACTIVE') return { label: '활성', cls: 'cm-badge cm-badge-good' }
    return { label: '정지', cls: 'cm-badge cm-badge-bad' }
  }

  if (!member) return null;   // 데이터 오기 전엔 빈 화면

  const plan = planLabel(member.membership)
  const st = statusLabel(member.status)

  // 이용 정지
  const suspend = () => {
    kaxios(token, setToken).post("/admin/memberSuspend", null, {
      params: {memberId, reason}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setReason('')
      submit()
    }).catch(err=> {
      console.log(err)
    })
  }

  // 정지 해제
  const unSuspend = () => {
    kaxios(token, setToken).post("/admin/memberUnSuspend", null, {
      params: {memberId}
    }).then(res=> {
      return res.data
    }).then(data=> {
      submit()
    }).catch(err=> {
      console.log(err)
    })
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
        <div className="cm-flex-between" style={{ marginBottom: '16px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>회원 상세</div>
          <span className="cm-small-link" onClick={() => navigate('/admin/members/list')}>목록으로</span>
        </div>


        <table>
          <tbody>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>회원명</td>
              <td>{member.name}</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>이메일</td>
              <td>{member.email}</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>학교</td>
              <td>{member.schoolName} · {member.schoolLevel}{member.grade}</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>플랜</td>
              <td><span className={plan.cls}>{plan.label}</span></td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>가입일</td>
              <td>{fmtDate(member.createdAt)}</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>보유 포인트</td>
              <td>{member.point}P</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>상태</td>
              <td><span className={st.cls}>{st.label}</span></td>
            </tr>
          </tbody>
        </table>


        <div className="cm-section-title" style={{ marginTop: '20px' }}>이용 현황</div>

        <table>
          <tbody>
            <tr><th>항목</th><th>이번 달</th><th>누적</th></tr>
            {USAGE_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.name}</td>
                <td>{it.month}</td>
                <td>{it.total}</td>
              </tr>
            ))}
          </tbody>
        </table>


        <div className="cm-section-title" style={{ marginTop: '20px' }}>상태 변경</div>
        {member.status === 'ACTIVE' && (
          <textarea className="cm-input" placeholder="정지 사유를 입력하세요" rows="3"
                    value={reason} onChange={(e) => setReason(e.target.value)} />
        )}

        <div className="cm-flex-between" style={{ marginTop: '12px' }}>
          {member.status === 'ACTIVE' ? (
            <button className="cm-btn cm-primary" onClick={suspend}>이용 정지</button>
          ) : (
            <button className="cm-btn cm-primary" onClick={unSuspend}>정지 해제</button>
          )}
        </div>


      </div>
    </>
  );
}