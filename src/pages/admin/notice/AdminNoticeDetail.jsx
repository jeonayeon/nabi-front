import { useAtom, useSetAtom } from 'jotai';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { tokenAtom, adminToastAtom } from '../../../atoms';
import { kaxios } from '../../../config';
import { useState, useEffect } from 'react';



/**
 * 공지사항 상세
 * URL: /admin/notice/detail
 */


const categoryLabel = (val) => {
  switch (val) {
    case 'MAINTENANCE': return '서비스 점검';
    case 'UPDATE': return '업데이트';
    case 'GENERAL': return '일반';
    default: return val || '-';
  }
};


export default function AdminNoticeDetail() {

  const [searchParams] = useSearchParams()
  const boardId = searchParams.get('boardId')

  const [board, setBoard] = useState(null)

  const [token, setToken] = useAtom(tokenAtom)
  const setToast = useSetAtom(adminToastAtom)   // 삭제 성공/실패 토스트

  const navigate = useNavigate();


  const submit = () => {
    kaxios(token, setToken).post("/admin/boardDetail", null, {
      params: {boardId}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setBoard(data)
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    submit()
  }, [])


  const handleDelete = () => {
    if (!window.confirm("이 공지를 삭제할까요?")) return;
    kaxios(token, setToken).post("/admin/boardDelete", null, {
      params: {boardId}
    }).then(() => {
      setToast({ type: 'success', message: '삭제되었습니다.' });
      navigate('/admin/notice/list');
    }).catch(err => {
      setToast({ type: 'error', message: '삭제에 실패했습니다.' });
      console.log(err);
    });
  };


  // 날짜 예쁘게
  const fmtDate = (str) => {
  if (!str) return '';
  const d = new Date(str);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  if (!board) return null;   // 데이터 오기 전엔 빈 화면




  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M4 10v4h3l8 4V6l-8 4z" />
                  <path d="M4 10v4h3l8 4V6l-8 4zM7 14l1 5h3l-1-4M18 9a3 3 0 0 1 0 6" />
                </svg>
              </span>
              공지사항 관리
            </h1>
          </div>
          <p>서비스 공지를 등록하고 수정합니다.</p>
        </div>
      </div>


      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: '16px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>공지 상세</div>
          <button type="button" className="cm-btn cm-sm cm-btn-outline" onClick={() => navigate('/admin/notice/list')}>목록으로</button>
        </div>
        <table>
          <tbody>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>제목</td>
              <td><b>{board.title}</b></td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>분류</td>
              <td><span className="cm-badge" style={{ background: '#F1EEE8', color: '#6B675F', border: 'none' }}>{categoryLabel(board.category)}</span></td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>공개 상태</td>
              <td>
                {board.isPublic === true
                  ? <span className="cm-badge cm-badge-good">게시</span>
                  : <span className="cm-badge" style={{ background: '#F1EEE8', color: '#6B675F', border: 'none' }}>비게시</span>
                }
              </td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>상단 고정</td>
              <td>
                {board.isPinned === true
                  ? <span className="cm-badge cm-badge-soft">고정</span>
                  : <span className="cm-badge" style={{ background: '#F1EEE8', color: '#6B675F', border: 'none' }}>미고정</span>
                }
              </td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>등록일</td>
              <td>{fmtDate(board.createdAt)}</td>
            </tr>
            {board.startDate && (
              <tr>
                <td style={{ width: '140px', color: 'var(--muted)' }}>게시 기간</td>
                <td>{board.startDate}{board.endDate ? ` ~ ${board.endDate}` : ' ~'}</td>
              </tr>
            )}
          </tbody>
        </table>
        <div className="cm-card" style={{ background: 'var(--info-bg)', border: 'none', marginTop: '14px', whiteSpace: 'pre-line' }}>
          {board.content}
        </div>

        {/* 첨부파일 표시/다운로드 */}
        {board.fileName && (
          <div style={{ marginTop: '14px', padding: '12px 16px', background: '#f8f8f8', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: 'var(--muted)', fontSize: '13px' }}>첨부파일</span>
            <a href={`/api/admin/boardFile?boardId=${boardId}`} download={board.fileName} className="cm-small-link" style={{ fontWeight: 600 }}>
              {board.fileName}
            </a>
          </div>
        )}

        <div className="cm-flex-between" style={{ marginTop: '16px' }}>
          <button className="cm-btn cm-sm" onClick={handleDelete}>삭제</button>
          <button className="cm-btn cm-primary cm-sm" onClick={() => navigate(`/admin/notice/edit?boardId=${boardId}`)}>수정</button>
        </div>
      </div>
    </>
  );
}
