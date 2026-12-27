import { useAtom } from 'jotai';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';
import { useState, useEffect } from 'react';
import SubjectBadge from '../../../components/common/SubjectBadge';



/**
 * 문제 상세 (승인·거절)
 * URL: /admin/problemDb/problem
 */


export default function AdminProblemDetail() {

  const [searchParams] = useSearchParams()
  const questionId = searchParams.get('questionId')

  const [question, setQuestion] = useState(null)

  const [rejectReason, setRejectReason] = useState('')

  const [token, setToken] = useAtom(tokenAtom)

  const navigate = useNavigate();


  //
  const submit = () => {
    kaxios(token, setToken).post("/admin/questionDetail", null, {
      params: {questionId}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setQuestion(data)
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

  // 영문 -> 한글 변환
  const typeLabel = (v) => ({ MULTIPLE_CHOICE: '객관식', SHORT_ANSWER: '단답형', ESSAY: '서술형' }[v] || v);
  const sourceLabel = (v) => ({ TEACHER: '교사 출제', AI: 'AI 생성', STUDENT: '학생 업로드', LEVEL_TEST_PRESET: '레벨테스트', LEVEL_TEST_AI: '레벨테스트' }[v] || v);
  // 과목 enum → 한글 (백엔드가 이미 한글이면 그대로 통과)
  const subjectLabel = (v) => ({ KOREAN: '국어', MATH: '수학', ENGLISH: '영어' }[v] || v);
  const statusLabel = (v) => ({ PENDING: '검수 대기', APPROVED: '승인', APPROVE: '승인', REJECT: '반려' }[v] || v);
  const statusClass = (v) => ({ PENDING: 'cm-badge-soft', APPROVED: 'cm-badge-good', APPROVE: 'cm-badge-good', REJECT: 'cm-badge-bad' }[v] || '');

  if (!question) return null;  // 데이터 오기 전엔 빈 화면


  //
  const reject = () => {
    kaxios(token, setToken).post("/admin/questionReject", null, {
      params: {questionId, rejectReason}
    }).then(res=> {
      return res.data
    }).then(data=> {
      submit()
    }).catch(err=> {
      console.log(err)
    })
  }

  const approve = () => {
    kaxios(token, setToken).post("/admin/questionApprove", null, {
      params: {questionId}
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
                  <path className="cm-i-fill" d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5z" />
                  <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 0 1.5-1.5zM11 19h2" />
                </svg>
              </span>
              문제 DB 관리
            </h1>
          </div>
          <p>AI가 만든 문제와 학생이 올린 문제를 검수하고 레벨테스트 문제를 등록합니다.</p>
        </div>
      </div>


      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: '16px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>문제 상세</div>
          <button type="button" className="cm-btn cm-sm cm-btn-outline" onClick={() => navigate('/admin/problemDb/list')}>목록으로</button>
        </div>


        <table style={{ width: '100%', borderSpacing: '0 2px' }}>
          <tbody>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>문제 ID</td>
              <td style={{ padding: '12px 28px' }}>Q-{question.questionId}</td>
            </tr>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>과목 · 단원</td>
              <td style={{ padding: '12px 28px' }}><SubjectBadge subject={question.subjectName} /> · {question.unitName}</td>
            </tr>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>상태</td>
              <td style={{ padding: '12px 28px' }}>
                {question.reviewStatus ? <span className={`cm-badge ${statusClass(question.reviewStatus)}`}>{statusLabel(question.reviewStatus)}</span> : '-'}
              </td>
            </tr>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>유형</td>
              <td style={{ padding: '12px 28px' }}>{typeLabel(question.questionType)}</td>
            </tr>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>출처</td>
              <td style={{ padding: '12px 28px' }}>{sourceLabel(question.sourceType)}</td>
            </tr>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>난이도</td>
              <td style={{ padding: '12px 28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  {[1,2,3,4,5].map(n => (
                    <span key={n} style={{
                      width: '28px', height: '5px', borderRadius: '3px',
                      background: n <= question.difficulty ? '#222' : '#e0e0e0'
                    }} />
                  ))}
                  <span style={{ marginLeft: '8px', fontSize: '13px', color: 'var(--muted)' }}>
                    {question.difficulty}/5
                  </span>
                </div>
              </td>
            </tr>
            <tr>
              <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>등록일</td>
              <td style={{ padding: '12px 28px' }}>{fmtDate(question.createdAt)}</td>
            </tr>
            {question.reviewedAt && (
              <tr>
                <td style={{ width: '200px', color: 'var(--muted)', padding: '12px 28px' }}>검수일</td>
                <td style={{ padding: '12px 28px' }}>{fmtDate(question.reviewedAt)}</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* 지문 */}
        {question.passage && (
          <div className="cm-card" style={{ background: 'var(--info-bg)', border: 'none', marginTop: '14px' }}>
            <div className="cm-section-title" style={{ fontSize: '13px', margin: '0 0 6px 0' }}>지문</div>
            <div className="cm-muted" style={{ whiteSpace: 'pre-wrap' }}>{question.passage}</div>
          </div>
        )}


        {/* 문제 */}
        <div className="cm-card" style={{ background: 'var(--info-bg)', border: 'none', marginTop: '14px' }}>
          <b>{question.title}</b>
          <div className="cm-muted" style={{ marginTop: '6px', whiteSpace: 'pre-wrap' }}>
            {question?.questionText}
          </div>
        </div>


        {/* 선택지 */}
        {question.choices && (
          <div style={{ marginTop: '14px' }}>
            <div className="cm-section-title" style={{ fontSize: '13px', marginBottom: '8px' }}>선택지</div>
            {JSON.parse(question.choices).map((choice, i) => {
              // choices는 두 가지 포맷으로 저장돼 있음 — 둘 다 호환시키기 위해 꺼내는 로직
              //   (a) 문자열 배열      : ["①답","②답", ...]
              //   (b) 객체 배열        : [{value:"1", text:"①답"}, ...]
              const text = typeof choice === 'object' && choice !== null ? choice.text : choice;
              const value = typeof choice === 'object' && choice !== null ? choice.value : choice;
              const isAnswer = value === question.correctAnswer || text === question.correctAnswer;
              return (
                <div key={i} style={{
                  padding: '10px 14px',
                  marginBottom: '6px',
                  borderRadius: '6px',
                  border: isAnswer ? '1.5px solid #222' : '1px solid #e0e0e0',
                  fontWeight: isAnswer ? 600 : 400,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span>{'①②③④⑤'[i]} {text}</span>
                  {isAnswer && (
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>정답</span>
                  )}
                </div>
              );
            })}
          </div>
        )}


        {/* 해설 */}
        {question.explanation && (
          <div className="cm-card" style={{ background: 'var(--info-bg)', border: 'none', marginTop: '14px' }}>
            <div className="cm-section-title" style={{ fontSize: '13px', margin: '0 0 6px 0' }}>해설</div>
            <div className="cm-muted" style={{ whiteSpace: 'pre-wrap' }}>{question.explanation}</div>
          </div>
        )}


        {/* 힌트 */}
        {(question.hint1 || question.hint2 || question.hint3) && (
          <div className="cm-card" style={{ background: 'var(--info-bg)', border: 'none', marginTop: '14px' }}>
            <div className="cm-section-title" style={{ fontSize: '13px', margin: '0 0 6px 0' }}>힌트</div>
            <div className="cm-muted">
              {question.hint1 && <div>1. {question.hint1}</div>}
              {question.hint2 && <div>2. {question.hint2}</div>}
              {question.hint3 && <div>3. {question.hint3}</div>}
            </div>
          </div>
        )}


        {/* 반려 사유 — 맨 아래 표시 */}
        {question.reviewStatus === 'REJECT' && question.rejectReason && (
          <div className="cm-card" style={{ background: '#fff0f0', border: '1px solid #ffcdd2', marginTop: '14px' }}>
            <div className="cm-section-title" style={{ fontSize: '13px', margin: '0 0 6px 0', color: '#c62828' }}>반려 사유</div>
            <div style={{ color: '#c62828' }}>{question.rejectReason}</div>
          </div>
        )}

        {/* 승인/반려 */}
        {question.reviewStatus === 'PENDING' && (
          <>
            <textarea className="cm-input" placeholder="반려 사유를 입력하세요" rows="3" style={{ marginTop: '14px' }} onChange={(e)=>setRejectReason(e.target.value)} />

            <div className="cm-flex-between" style={{ marginTop: '12px' }}>
              <button className="cm-btn cm-sm" onClick={reject}>반려</button>
              <button className="cm-btn cm-primary" onClick={approve}>승인</button>
            </div>
          </>
          )
        }


      </div>
    </>
  );
}
