import { useNavigate, useSearchParams } from 'react-router-dom';
import { tokenAtom } from '../../../atoms';
import { useAtom } from 'jotai';
import { kaxios } from '../../../config';
import { useState, useEffect } from 'react';




/**
 * 오류 신고 상세 (답변)
 * URL: /admin/reports/detail
 */




export default function AdminReportDetail() {

  // 일단 맨 처음 어떤 오류신고의 detail인지부터 꺼내서 확인
  const [searchParams] = useSearchParams()
  const reportId = searchParams.get('reportId')

  const [report, setReport] = useState(null)
  const [answer, setAnswer] = useState('')

  const [token, setToken] = useAtom(tokenAtom)

  const navigate = useNavigate();



  //
  const submit = () => {
    kaxios(token, setToken).post("/admin/reportDetail", null, {
      params: {reportId}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setReport(data)  // list랑은 다르게 Map으로 감싸오는게 아니므로 data 그 자체가 DTO
      if (data.answer) setAnswer(data.answer)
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


  if (!report) return null;   // 데이터 오기 전엔 빈 화면

  const TR_LIST = [
    { width: "140px", text: "접수번호", text2: report.reportId },
    { width: null, text: "제목", text2: report.title },
    { width: null, text: "작성자", text2: report.memberName },
    { width: null, text: "접수일", text2: fmtDate(report.createdAt) },
    { width: null, text: "오류 유형", text2: ({ QUESTION: '문제', GRADING: '채점', SYSTEM: '시스템', JOKBO: '족보', OTHER: '기타' }[report.targetType] || report.targetType || '-') },
    { width: null, text: "처리 상태", text2: '', hasStatus: true },
    { width: null, text: "관련 문제", text2: '', hasProblemLink: !!report.targetId, targetId: report.targetId }
  ];


  // 처리
  const HandleAnswer = () => {
    kaxios(token, setToken).post("/admin/reportAnswer", null, {
      params: {reportId, answer}
    }).then(res=> {
      return res.data
    }).then(data=> {
      submit();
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
                  <path className="cm-i-fill" d="M6 4h11l-2.5 4L17 12H6z" />
                  <path d="M6 21V4h11l-2.5 4L17 12H6" />
                </svg>
              </span>
              오류 신고 관리
            </h1>
          </div>
          <p>AI 채점·문제 오류 등 오류 신고를 접수하고 처리합니다.</p>
        </div>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "16px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>오류 신고 상세</div>
          <button type="button" className="cm-btn cm-sm cm-btn-outline" onClick={() => navigate('/admin/reports/list')}>목록으로</button>
        </div>


        <table>
          <tbody>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td style={{ width: it.width, color: "var(--muted)" }}>{it.text}</td>
                <td>
                  {it.text2}
                  {it.hasStatus && report.status === 'WAIT' && (
                    <span className="cm-badge cm-badge-soft">접수</span>
                  )}
                  {it.hasStatus && report.status === 'DONE' && (
                    <span className="cm-badge cm-badge-good">처리 완료</span>
                  )}
                  {it.hasProblemLink && (
                     <span className="cm-small-link" onClick={() => navigate(`/admin/problemDb/problem?questionId=${it.targetId}`)}>
                        Q-{it.targetId} 보기 →
                      </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>


        <div className="cm-section-title" style={{ marginTop: "20px" }}>오류 내용</div>
        <div style={{ background: "var(--info-bg)", borderRadius: "12px", padding: "14px 16px", lineHeight: 1.7 }}>{report.detail}</div>


        {report.status === 'WAIT' && (
          <>
            <div className="cm-section-title" style={{ marginTop: "20px" }}>답변 및 처리</div>
            <textarea className="cm-input" placeholder="처리 내용을 입력하세요" rows="3" value={answer} onChange={(e)=>setAnswer(e.target.value)} />

            <div style={{ textAlign: "right", marginTop: "12px" }}>
              <button className="cm-btn cm-primary" onClick={HandleAnswer}>처리 완료</button>
            </div>
          </>
          )
        }

        {report.status === 'DONE' && (
          <>
            <div className="cm-section-title" style={{ marginTop: "20px" }}>답변 및 처리</div>
            <textarea className="cm-input" value={answer} rows="3" readOnly style={{ background: "#f7f7f7", color: "var(--muted)", cursor: "not-allowed" }} />
            <div className="cm-muted" style={{ marginTop: "6px", fontSize: "13px" }}>
              {fmtDate(report.answeredAt)} 처리 완료
            </div>
          </>
          )
        }


      </div>
    </>
  );
}