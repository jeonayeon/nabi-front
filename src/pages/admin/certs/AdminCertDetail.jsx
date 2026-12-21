import { useAtom } from 'jotai';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';



/**
 * 합격 인증 상세
 * URL: /admin/certs/detail
 */

// 학생 실명 마스킹: "홍길동" → "홍*동", 2글자는 "홍*"
// 개인정보 노출 방지용 — 토글로 전체 이름 볼 수 있음
const maskName = (name) => {
  if (!name) return "-";
  const n = String(name).trim();
  if (n.length <= 1) return n;
  if (n.length === 2) return n[0] + "*";
  return n[0] + "*".repeat(n.length - 2) + n[n.length - 1];
};


export default function AdminCertDetail() {

  const [searchParams] = useSearchParams()
  const proofId = searchParams.get('proofId')

  const [cert, setCert] = useState(null)
  const [rejectReason, setRejectReason] = useState("")
  const [modal, setModal] = useState(null)   // { type: 'approve' | 'reject' }

  const [imgUrl, setImgUrl] = useState(null)

  // 학생 이름 마스킹 토글 — 기본은 마스킹 ON, 필요 시 관리자가 전체 이름 확인 가능
  const [showFullName, setShowFullName] = useState(false)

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


  const approve = () => {
    kaxios(token, setToken).post("/admin/certApprove", null, {
      params: {proofId}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setModal({ type: 'approve' })
    }).catch(err=> {
      console.log(err)
    })
  }

  const reject = () => {
    kaxios(token, setToken).post("/admin/certReject", null, {
      params: {proofId, rejectReason}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setModal({ type: 'reject' })
    }).catch(err=> {
      console.log(err)
    })
  }

  const closeModal = () => {
    setModal(null)
    submit()
  }

  // 이미지 미리보기
  useEffect(() => {
    if (!cert?.captureFile) return
    
    kaxios(token, setToken)
      .get(`/consult/result/capture/${proofId}`, { responseType: 'blob' })
      .then(res => setImgUrl(URL.createObjectURL(res.data)))
      .catch(err => console.log(err))
  }, [cert])

  if (!cert) return null;   // 데이터 오기 전엔 빈 화면


  /* ── 테이블 행 스타일 (구분선) ── */
  const tdLabel = { width: "160px", color: "var(--muted)", padding: "10px 0", borderBottom: "1px solid #eee" };
  const tdValue = { padding: "10px 0", borderBottom: "1px solid #eee", fontWeight: 500 };
  const tdLabelLast = { ...tdLabel, borderBottom: "none" };
  const tdValueLast = { ...tdValue, borderBottom: "none" };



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
          <div className="cm-section-title" style={{ margin: "0" }}>
            합격 인증 상세 · <span style={{ color: "#2b2727" }}>C-{cert.proofId}</span>
          </div>
          <span className="cm-small-link" onClick={() => navigate('/admin/certs/list')}>목록으로</span>
        </div>


        {/* 처리 현황 — 3열: 검증상태 / 쿠폰지급 / 제출일 */}
        <div className="cm-grid3" style={{ marginBottom: "20px" }}>
          <div className="cm-stat-box">
            <div className="cm-muted">검증 상태</div>
            <div className="cm-number" style={{ fontSize: "16px" }}>
              {cert.verificationStatus === 'PENDING' && (
                <span className="cm-badge cm-badge-soft">대기</span>
              )}
              {cert.verificationStatus === 'APPROVED' && (
                <span className="cm-badge cm-badge-good">승인</span>
              )}
              {cert.verificationStatus === 'REJECT' && (
                <span className="cm-badge cm-badge-bad">반려</span>
              )}
            </div>
          </div>
          <div className="cm-stat-box">
            <div className="cm-muted">쿠폰 지급</div>
            <div className="cm-number" style={{ fontSize: "16px" }}>
              {cert.couponStatus === 'WAIT' && (
                <span className="cm-badge">미지급</span>
              )}
              {cert.couponStatus === 'DONE' && (
                <span className="cm-badge cm-badge-good">지급완료</span>
              )}
            </div>
          </div>
          <div className="cm-stat-box">
            <div className="cm-muted">제출일</div>
            <div className="cm-number" style={{ fontSize: "15px", fontWeight: 600 }}>
              {fmtDate(cert.createdAt) || '-'}
            </div>
          </div>
        </div>


        {/* ── 좌우 분할: 정보 테이블 | 증빙 이미지 ── */}
        <div style={{ display: "flex", gap: "24px", alignItems: "flex-start" }}>

          {/* 왼쪽: 기본 정보 + 지원 결과 */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="cm-section-title" style={{ marginTop: "0" }}>기본 정보</div>
            <table style={{ width: "100%" }}>
              <tbody>
                <tr>
                  <td style={tdLabel}>학생</td>
                  <td style={tdValue}>
                    {showFullName ? cert.memberName : maskName(cert.memberName)}
                    <button
                      type="button"
                      onClick={() => setShowFullName(v => !v)}
                      style={{
                        marginLeft: 8, padding: "2px 8px", fontSize: 12,
                        border: "1px solid #d0d0d0", borderRadius: 4,
                        background: "#fff", cursor: "pointer", color: "#666",
                      }}
                    >
                      {showFullName ? "가리기" : "전체 보기"}
                    </button>
                  </td>
                </tr>
                <tr>
                  <td style={tdLabel}>지원 전형</td>
                  <td style={tdValue}>{cert.admType}</td>
                </tr>
                <tr>
                  <td style={tdLabelLast}>입시 연도</td>
                  <td style={tdValueLast}>{cert.year}년</td>
                </tr>
              </tbody>
            </table>

            <div className="cm-section-title" style={{ marginTop: "20px" }}>지원 결과</div>
            <table style={{ width: "100%" }}>
              <tbody>
                <tr>
                  <td style={tdLabel}>결과</td>
                  {cert.result === 'PASS' && <td style={tdValue}>합격</td>}
                  {cert.result === 'FAIL' && <td style={tdValue}>불합격</td>}
                </tr>
                <tr>
                  <td style={tdLabel}>지원 학교·학과</td>
                  <td style={tdValue}>{cert.univName} · {cert.majorName}</td>
                </tr>
                <tr>
                  <td style={tdLabel}>제출 당시 내신 등급</td>
                  <td style={tdValue}>{cert.susiGrade || '-'}</td>
                </tr>
                <tr>
                  <td style={tdLabelLast}>제출 당시 수능 등급</td>
                  <td style={tdValueLast}>{cert.jeongsiGrade || '-'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 오른쪽: 증빙 이미지 미리보기 */}
          <div style={{ width: "280px", flexShrink: 0 }}>
            <div className="cm-section-title" style={{ marginTop: "0" }}>증빙 자료</div>
            {cert.captureFile ? (
              <div style={{
                border: "1px solid #eee", borderRadius: "10px",
                overflow: "hidden", background: "#fafafa"
              }}>
                <img
                    src={imgUrl}
                    alt="증빙 이미지"
                    style={{ width: "100%", display: "block", cursor: "pointer" }}
                    onClick={() => window.open(imgUrl, '_blank')}
                  />
                <div style={{
                  padding: "8px 12px", fontSize: "12px", color: "#888",
                  borderTop: "1px solid #eee", textAlign: "center"
                }}>
                  {cert.captureFile}
                </div>
              </div>
            ) : (
              <div style={{
                border: "1px solid #eee", borderRadius: "10px",
                padding: "40px 20px", textAlign: "center",
                color: "#bbb", background: "#fafafa"
              }}>
                첨부 파일 없음
              </div>
            )}
          </div>

        </div>


        {/* 검증 처리 (PENDING일 때만) */}
        {cert.verificationStatus === 'PENDING' && (
          <>
            <div className="cm-section-title" style={{ marginTop: "24px" }}>검증 처리</div>
            <textarea
              className="cm-input"
              rows={3}
              placeholder="반려 시 사유를 입력하세요"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              style={{ width: "100%", marginBottom: "12px", resize: "vertical" }}
            />
            <div style={{ display: "flex", gap: "8px" }}>
              <button className="cm-btn" onClick={reject}>반려</button>
              <button className="cm-btn cm-primary" onClick={approve}>승인</button>
            </div>
          </>
        )}


        {/* 반려 사유 (REJECT일 때) */}
        {cert.verificationStatus === 'REJECT' && (
          <>
            <div className="cm-section-title" style={{ marginTop: "24px" }}>반려 사유</div>
            <div style={{
              background: "#f7f7f7", border: "1px solid #f7f7f7",
              borderRadius: "8px", padding: "14px 16px",
              fontSize: "14px", lineHeight: 1.6
            }}>
              {cert.rejectReason || '-'}
            </div>
          </>
        )}


        {/* 처리 이력 (PENDING 아닐 때) */}
        {cert.verificationStatus !== 'PENDING' && (
          <>
            <div className="cm-section-title" style={{ marginTop: "24px" }}>처리 이력</div>
            <table style={{ width: "100%" }}>
              <tbody>
                <tr>
                  <td style={tdLabel}>처리 관리자 번호</td>
                  <td style={tdValue}>{cert.reviewedBy || '-'}</td>
                </tr>
                <tr>
                  <td style={tdLabelLast}>처리일</td>
                  <td style={tdValueLast}>{fmtDate(cert.reviewedAt) || '-'}</td>
                </tr>
              </tbody>
            </table>
          </>
        )}


      </div>


      {/* ── 결과 모달 ── */}
      {modal && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(0,0,0,0.35)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 9999
        }} onClick={closeModal}>
          <div style={{
            background: "#fff", borderRadius: "14px", padding: "36px 32px 28px",
            minWidth: "320px", textAlign: "center", boxShadow: "0 8px 32px rgba(0,0,0,0.18)"
          }} onClick={(e) => e.stopPropagation()}>

            {modal.type === 'approve' && (
              <>
                <div style={{ fontSize: "40px", marginBottom: "12px" }}>✅</div>
                <div style={{ fontSize: "17px", fontWeight: 700, marginBottom: "6px" }}>승인 완료</div>
                <div style={{ fontSize: "14px", color: "#666", marginBottom: "24px" }}>
                  쿠폰 지급이 완료되었습니다.
                </div>
              </>
            )}

            {modal.type === 'reject' && (
              <>
                <div style={{ fontSize: "40px", marginBottom: "12px" }}>🚫</div>
                <div style={{ fontSize: "17px", fontWeight: 700, marginBottom: "6px" }}>반려 완료</div>
                <div style={{ fontSize: "14px", color: "#666", marginBottom: "24px" }}>
                  반려 처리되었습니다.
                </div>
              </>
            )}

            <button className="cm-btn cm-primary" onClick={closeModal}
              style={{ minWidth: "100px" }}>
              확인
            </button>
          </div>
        </div>
      )}
    </>
  );
}
