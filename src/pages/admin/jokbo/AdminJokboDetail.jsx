import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { kaxios } from '../../../config';
import { useAtom, useSetAtom } from 'jotai';
import { tokenAtom, adminToastAtom } from '../../../atoms';



/**
 * 족보 상세 + 승인/반려 처리
 * URL: /admin/jokbo/detail
 */




export default function AdminJokboDetail() {

  const [searchParams] = useSearchParams();
  const jokboId = searchParams.get('jokboId');

  const [token, setToken] = useAtom(tokenAtom)
  const setToast = useSetAtom(adminToastAtom)   // 반려/승인 처리 토스트

  const [jokbo, setJokbo] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [point, setPoint] = useState(50)

  const [imgUrls, setImgUrls] = useState([])

  const navigate = useNavigate()




  //
  const submit = () => {
    kaxios(token, setToken).post("/admin/jokboDetail", null, {
      params: {jokboId}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setJokbo(data)
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    submit()
  }, [])


  //
  const reject = () => {
    if (!rejectReason.trim()) return setToast({ type: 'error', message: '반려 사유를 입력하세요.' });
    kaxios(token, setToken).post("/admin/jokboReject", null, {
      params: {jokboId, rejectReason}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setToast({ type: 'success', message: '반려 처리 완료' });
      submit()   // 상세 화면에 머물면서 바뀐 상태를 다시 불러옴
    }).catch(err=> {
      console.log(err)
    })
  }

  const approve = () => {
    kaxios(token, setToken).post("/admin/jokboApprove", null, {
      params: {jokboId, point}
    }).then(res=> {
      return res.data
    }).then(data=> {
      submit()   // 상세 화면에 머물면서 바뀐 상태를 다시 불러옴
    }).catch(err=> {
      console.log(err)
    })
  }



  // 날짜 예쁘게
  const fmtDate = (str) => {
  if (!str) return '';
  const d = new Date(str);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  // 이미지 미리보기
  useEffect(() => {
    if (!jokbo?.fileName) return

    const pages = JSON.parse(jokbo.fileName)

    Promise.all(
      pages.map((_, i) =>
        kaxios(token, setToken)
          .get(`/jokbo/view/${jokboId}/${i + 1}`, { responseType: 'blob' })
          .then(res => URL.createObjectURL(res.data))
      )
    ).then(urls => setImgUrls(urls))
      .catch(err => console.log(err))
  }, [jokbo])



  if (!jokbo) return null;   // 데이터 오기 전엔 빈 화면


const statusLabel = (v) => ({ PENDING: '대기', APPROVED: '승인', REJECTED: '반려' }[v] || v);
const statusClass = (v) => ({ PENDING: 'cm-badge-soft', APPROVED: 'cm-badge-good', REJECTED: 'cm-badge-bad' }[v] || '');

// 시험 유형 한글 매핑 — 유저 페이지(JokboOwned, JokboMine)와 동일
const EXAM_LABEL = { MIDTERM: '중간고사', FINAL: '기말고사' };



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
        <div className="cm-tab cm-on" onClick={() => navigate('/admin/jokbo/list')}>족보 관리</div>
      </div>


      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: '16px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>족보 상세</div>
          <button type="button" className="cm-btn cm-sm cm-btn-outline" onClick={() => navigate('/admin/jokbo/list')}>목록으로</button>
        </div>

        <table style={{ width: '100%', borderSpacing: '0 2px' }}>
          <tbody>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>상태</td>
              <td style={{ padding: '12px 28px' }}>
                <span className={`cm-badge ${statusClass(jokbo.status)}`}>{statusLabel(jokbo.status)}</span>
              </td>
            </tr>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>학교</td>
              <td style={{ padding: '12px 28px' }}>{jokbo.schoolName}</td>
            </tr>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>시험 정보</td>
              <td style={{ padding: '12px 28px' }}>{jokbo.year}년 {jokbo.semester}학기 {EXAM_LABEL[jokbo.examType] || jokbo.examType} · {jokbo.subject} · {jokbo.grade}학년</td>
            </tr>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>파일명</td>
              <td style={{ padding: '12px 28px' }}>{JSON.parse(jokbo.fileName).join(', ')}</td>
            </tr>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>페이지 수</td>
              <td style={{ padding: '12px 28px' }}>{JSON.parse(jokbo.fileName).length}장</td>
            </tr>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>포함 여부</td>
              <td style={{ padding: '12px 28px' }}>
                {jokbo.hasAnswer ? <span className="cm-badge cm-badge-good" style={{ marginRight: '6px' }}>정답 포함</span> : <span className="cm-badge" style={{ marginRight: '6px', background: '#F1EEE8', color: '#6B675F', border: 'none' }}>정답 없음</span>}
                {jokbo.hasGrading ? <span className="cm-badge cm-badge-good">채점 기준 포함</span> : <span className="cm-badge" style={{ background: '#F1EEE8', color: '#6B675F', border: 'none' }}>채점 기준 없음</span>}
              </td>
            </tr>
            {/* <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>가격</td>
              <td style={{ padding: '12px 28px' }}>{jokbo.price}</td>
            </tr> */}
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>올린 회원</td>
              <td style={{ padding: '12px 28px' }}>{jokbo.uploaderName}</td>
            </tr>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>업로드 일시</td>
              <td style={{ padding: '12px 28px' }}>{fmtDate(jokbo.createdAt)}</td>
            </tr>
            {jokbo.reviewedAt && (
              <tr>
                <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>검수 일시</td>
                <td style={{ padding: '12px 28px' }}>{fmtDate(jokbo.reviewedAt)}</td>
              </tr>
            )}
            {jokbo.status === 'APPROVED' && (
              <>
                <tr>
                  <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>적립 포인트</td>
                  <td style={{ padding: '12px 28px' }}>{jokbo.rewardPoint}P</td>
                </tr>
                <tr>
                  <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>판매 가격</td>
                  <td style={{ padding: '12px 28px' }}>{jokbo.price}P</td>
                </tr>
              </>
            )}
          </tbody>
        </table>


        {/* 반려 사유 */}
        {jokbo.status === 'REJECTED' && jokbo.rejectReason && (
          <div className="cm-card" style={{ background: '#fff0f0', border: '1px solid #ffcdd2', marginTop: '14px' }}>
            <div className="cm-section-title" style={{ fontSize: '13px', margin: '0 0 6px 0', color: '#c62828' }}>반려 사유</div>
            <div style={{ color: '#c62828' }}>{jokbo.rejectReason}</div>
          </div>
        )}

        {/* 미리보기 */}
        <div className="cm-section-title" style={{ marginTop: '20px', fontSize: '13px' }}>시험지 미리보기</div>
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto' }}>
          {JSON.parse(jokbo.fileName).map((name, i) => (
            <div key={i} className="cm-card" style={{ width: '160px', height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', border: '1px solid #eee', flexShrink: 0, overflow: 'hidden', padding: 0 }}>
              <img src={imgUrls[i]} alt={`${i+1}쪽`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} onClick={() => window.open(imgUrls[i], '_blank')} />
            </div>
          ))}
        </div>

        {/* 승인/반려 처리 (PENDING일 때만) */}
        {jokbo.status === 'PENDING' && (
          <>
            <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', color: 'var(--muted)', whiteSpace: 'nowrap' }}>적립 포인트</span>
              <input className="cm-input" defaultValue="50" style={{ maxWidth: '80px' }} onChange={(e)=>setPoint(e.target.value)}/>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>P (승인 시 업로더에게 적립)</span>
            </div>

            <textarea className="cm-input" placeholder="반려 시 사유를 입력하세요" rows="3" style={{ marginTop: '12px' }} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />

            <div className="cm-flex-between" style={{ marginTop: '12px' }}>
              <button className="cm-btn cm-sm" onClick={reject}>반려</button>
              <button className="cm-btn cm-primary" onClick={approve}>승인</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}