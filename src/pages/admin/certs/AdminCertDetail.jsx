import { useAtom } from 'jotai';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';



/**
 * 합격 인증 상세
 * URL: /admin/certs/detail
 */




export default function AdminCertDetail() {

  const [searchParams] = useSearchParams()
  const proofId = searchParams.get('proofId')

  const [cert, setCert] = useState(null)

  const [token, setToken] = useAtom(tokenAtom)

  const navigate = useNavigate();
  
  

  // 
  const submit = () => {
    kaxios(token, setToken).post("/admin/certDetail", null, {
      params: {proofId}
    }).then(res=> {
        return res.data
      }).then(data=> {
        setCert(data)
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
  
  if (!cert) return null;   // 데이터 오기 전엔 빈 화면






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


      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "16px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>합격 인증 상세</div>
          <span className="cm-small-link" onClick={() => navigate('/admin/certs/list')}>목록으로</span>
        </div>



      <table>
        <tbody>
          <tr>
            <td style={{ width: "140px", color: "var(--muted)" }}>제출번호</td>
            <td>{cert.proofId}</td>
          </tr>
          <tr>
            <td style={{ color: "var(--muted)" }}>학생</td>
            <td>{cert.memberName}</td>
          </tr>
          <tr>
            <td style={{ color: "var(--muted)" }}>지원 전형</td>
            <td>{cert.admType}</td>
          </tr>
          <tr>
            <td style={{ color: "var(--muted)" }}>결과</td>
            <td>{cert.result}</td>
          </tr>
          <tr>
            <td style={{ color: "var(--muted)" }}>지원 학교·학과</td>
            <td>{cert.univName} · {cert.majorName}</td>
          </tr>
          <tr>
            <td style={{ color: "var(--muted)" }}>입시 연도</td>
            <td>{cert.year}</td>
          </tr>
          <tr>
            <td style={{ color: "var(--muted)" }}>제출 당시 내신 등급</td>
            <td>{cert.susiGrade}</td>
          </tr>
          <tr>
            <td style={{ color: "var(--muted)" }}>제출 당시 수능 등급</td>
            <td>{cert.jeongsiGrade}</td>
          </tr>
          <tr>
            <td style={{ color: "var(--muted)" }}>증빙 파일</td>
            <td>
              <span className="cm-small-link">{cert.captureFile} 보기 →</span>
            </td>
          </tr>
          <tr>
            <td style={{ color: "var(--muted)" }}>검증 상태</td>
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
          </tr>
          <tr>
            <td style={{ color: "var(--muted)" }}>쿠폰 지급 상태</td>
            <td>
              {cert.couponStatus === 'WAIT' && (
                <span className="cm-badge">미지급</span>
              )}
              {cert.couponStatus === 'DONE' && (
                <span className="cm-badge cm-badge-good">지급완료</span>
              )}
            </td>
          </tr>
        </tbody>
      </table>
      </div>
    </>
  );
}