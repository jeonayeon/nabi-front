import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';
import { tokenAtom } from '../../../atoms';
import usePagination from '../../../components/common/admin_paging/usePagination';
import { kaxios } from '../../../config';
import Pager from '../../../components/common/admin_paging/Pager';
import { useAtom } from 'jotai';


/**
 * 공지사항 목록
 * URL: /admin/notice/list
 */





/* 팝업: ✕ 확인해 주세요 이 공지를 삭제할까요? 취소 삭제 */
function DeleteModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "400px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3 style={{ marginBottom: "8px" }}>확인해 주세요</h3>
          <p style={{ lineHeight: 1.7 }}>이 공지를 삭제할까요?</p>
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary" onClick={onClose}>삭제</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}



export default function AdminNoticeList() {

  const [token, setToken] = useAtom(tokenAtom)

  const [boardList, setBoardList] = useState([])

  const { page, setPage, allPage, pageBtn, applyPageInfo, totalCount } = usePagination()

  const navigate = useNavigate();

  const [modal, setModal] = useState(null); // 열린 팝업 이름
  

  //
  const submit = () => {
    kaxios(token, setToken).post("/admin/boardList", null, {
      params: {page}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setBoardList(data.boardList)
      applyPageInfo(data.pageInfo)
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    submit()
  }, [page])
  

  const fmtDate = (str) => {
  if (!str) return '';
  const d = new Date(str);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };


  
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
          <p>공지사항을 작성·게시하고 노출 기간을 관리합니다.</p>
        </div>
      </div>



      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>공지사항 목록</div>
          <div>
            <span className="cm-badge" style={{ marginRight: "8px" }}>전체 {totalCount}건</span>
            <button className="cm-btn cm-primary" onClick={() => navigate('/admin/notice/write')}>+ 공지 등록</button>
          </div>
        </div>


        {/* <div className="cm-f-panel ad-fp">
          <div className="cm-f-top">
            <div className="cm-search-box">
              <span className="cm-ic">
                <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <input className="cm-input" placeholder="제목·내용 검색" style={{ paddingLeft: "36px" }} />
            </div>
          </div>
          <div className="cm-f-row">
            {INPUT_LIST.map((it, i) => (
              <select key={i} className="cm-input">
                {it.options.map((x, xi) => (
                  <option key={xi}>{x.text}</option>
                ))}
              </select>
            ))}
          </div>
        </div> */}




        <table>
          <tbody>
            <tr>
              <th>공지 제목</th>
              <th>공지 유형</th>
              <th>등록일</th>
              <th>공개 상태</th>
              <th>상단 고정</th>
            </tr>
            {boardList.map(board => (
              <tr key={board.boardId} className="cm-click">
                <td onClick={() => navigate(`/admin/notice/detail?boardId=${board.boardId}`)}>
                  <span className="cm-small-link"><b>{board.title}</b></span>
                </td>
                <td>{board.category}</td>
                <td>{fmtDate(board.createdAt)}</td>
                <td>
                  {board.isPublic === true && ( 
                    <span className="cm-badge cm-badge-good">게시</span>
                  )}
                  {board.isPublic === false && (
                    <span className="cm-badge">비게시</span>
                  )}
                </td>
                <td>
                  {board.isPinned === true && (
                    <span className="cm-badge cm-badge-soft">고정</span>
                  )}
                  {board.isPinned === false && (
                    <span className="cm-badge">미고정</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>


        <Pager page={page} setPage={setPage} allPage={allPage} pageBtn={pageBtn} />
      
      </div>



      {modal === 'DeleteModal' && <DeleteModal onClose={() => setModal(null)} />}
    </>
  );
}
