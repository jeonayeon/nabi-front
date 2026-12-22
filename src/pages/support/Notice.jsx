import { useState, useEffect } from 'react';
import { useAtom } from 'jotai/react';
import { baseUrl, kaxios } from '../../config';
import { tokenAtom } from '../../atoms';

/**
 * 공지사항 목록
 * URL: /notice
 * 정의서: 아연_고객센터 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

export default function Notice() {

  const [list, setList] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [page, setPage] = useState(1);
  const [allPage, setAllPage] = useState(1);
  const [pageBtn, setPageBtn] = useState([]);
  const [token, setToken] = useAtom(tokenAtom);

  const getNoticeList = (page) => {
    kaxios(token, setToken).get("/service/notice/list", {
        params:{page}
      }).then(res => {
        setList(res.data.list)
        setOpenId(null); // 페이지 바뀔때 열린 거 닫기

        const pageInfo = res.data.pageInfo;
        setAllPage(pageInfo.allPage);
        let pageBtns = [];
        for(let i = pageInfo.startPage; i<=pageInfo.endPage; i++) {
          pageBtns.push(i)
        }
        setPageBtn(pageBtns)
      }).catch(err => {
        console.log(err)
      })
  }
  useEffect(() => {
    getNoticeList(page);
  },[page])

   return (
    <>
      <div className="cm-root cm-area cm-screen">
        <div className="cm-container cm-narrow cm-main">
          <div className="cm-page-head">
            <div className="cm-crumb">고객센터</div>
            <div className="cm-ph-title">
              <span className="cm-ph-icon">
                <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M4 10v4h3l8 4V6l-8 4z" />
                  <path d="M4 10v4h3l8 4V6l-8 4zM7 14l1 5h3l-1-4M18 9a3 3 0 0 1 0 6" />
                </svg>
              </span>
              <h1>공지사항</h1>
            </div>
            <p className="cm-ph-desc">서비스 소식과 점검 안내</p>
          </div>
          <div className="cm-card cm-flat cm-strong">
            {list.map(notice=>(
              <div className="cc-acc" key={notice.boardId}>
                <button aria-expanded={openId === notice.boardId} type="button"
                  onClick={()=>setOpenId(
                    openId === notice.boardId ? null : notice.boardId
                  )}
                >
                  <span className="cm-grow">
                  <span className="cm-row" style={{ gap: "8px" }}>
                    {notice.isPinned && (
                      <span className='notice-pinned'>고정</span>
                    )}
                    <span style={{fontWeight: 700 }}>{notice.title}</span>
                  </span>
                  <span className="cm-tiny cm-muted" style={{ display: "block", fontWeight: 400 }}>
                    {new Date(notice.createdAt).toLocaleDateString('ko-KR')}</span>
                  </span>
                  <span className="cc-sign">
                    {openId === notice.boardId ? '−' : '+'}
                  </span>
                </button>

                {openId === notice.boardId && (
                  <div className="cc-acc-body">
                    {/* 본문 */}
                    <div style={{ whiteSpace: 'pre-line', lineHeight: 1.7 }}>{notice.content}</div>

                    {/* 첨부파일 */}
                    {notice.fileName && (
                      <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px dashed #E8DED8' }}>
                        <a
                          href={`${baseUrl}/service/notice/list/download/${notice.boardId}`}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 6,
                            padding: '6px 12px', border: '1px solid #E8DED8', borderRadius: 8,
                            fontSize: 13.5, color: 'inherit', textDecoration: 'none',
                          }}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                               strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M21 11.5 12.5 20a5 5 0 0 1-7-7L14 4.5a3.5 3.5 0 0 1 5 5L10.5 18a2 2 0 0 1-3-3L15 7.5" />
                          </svg>
                          {notice.fileName}
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
            
          <nav aria-label="페이지" className="cm-pager">
            <button disabled={page <= 1} onClick={()=>setPage(page-1)}>‹</button>
            {pageBtn.map(p=>(
              <button key={p} className={page === p ? 'cm-on':''}
                onClick={()=>setPage(p)}>{p}</button>
            ))}
            <button disabled={page >= allPage} onClick={()=>setPage(page+1)}>›</button>
          </nav>
        </div>
      </div>
    </>
  );
}
