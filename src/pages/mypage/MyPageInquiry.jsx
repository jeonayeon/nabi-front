import { useState, useRef, useEffect } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { useSearchParams } from 'react-router-dom';

/**
 * 내 문의 (목록·답변 보기·추가 문의)
 * URL: /mypage/inquiry
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* 팝업: 문의 상세 (디자인용 더미) */
function DetailModal({ inquiry, onClose, onDownload }) {
  return (
    <div className="cm-modal-back">
      <section aria-label="문의 상세" aria-modal="true" className="cm-modal cm-lg iq-detail" role="dialog">
        {/* 머리: 유형 · 상태 · 제목 · 날짜 */}
        <div className="cm-modal-head">
          <div>
            <div className="cm-row" style={{ gap: 6, marginBottom: 6 }}>
              <span className="cm-badge cm-b-mute">
                {{
                  SOLVE: '문제풀이 · 채점',
                  PLANNER: '플래너', 
                  CONSULT: '입시 상담',
                  PAY: '결제',
                  ACCOUNT: '계정',
                  ETC: '기타'
                }[inquiry.category] || inquiry.category}</span>
              <span className={`cm-badge ${inquiry.status === 'WAIT' ? 'cm-b-mute' : 'cm-b-ok'}`}>
                {inquiry.status === 'WAIT' ? '답변 대기' : '답변 완료'}
              </span>
            </div>
            <h2 style={{ wordBreak: 'keep-all' }}>{inquiry.title}</h2>
            <p className="cm-desc">{inquiry.createdAt.substring(0,10).replaceAll('-', '.')} 문의</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          {/* 내 문의 내용 */}
          <div className="cm-small" style={{ whiteSpace: 'pre-line', lineHeight: 1.75 }}>
            {inquiry.content}
          </div>

          {/* 첨부파일 */}
          {inquiry.fileName && (
            <button type="button" onClick={()=>onDownload(inquiry)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 14,
                padding: '6px 12px', border: '1px solid #E8DED8', borderRadius: 8,
                background: 'none', fontSize: 13, color: 'inherit', cursor: 'pointer',
              }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 11.5 12.5 20a5 5 0 0 1-7-7L14 4.5a3.5 3.5 0 0 1 5 5L10.5 18a2 2 0 0 1-3-3L15 7.5" />
              </svg>
              {inquiry.fileName.replace(/^\d+_\d+_/, '')}
            </button>
          )}
          {/* 답변 (답변 완료일 때) */}
          {inquiry.status === 'COMPLETED' && (
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px dashed #E8DED8' }}>
              <div style={{ background: '#FBF7F4', borderRadius: 12, padding: '14px 16px' }}>
                <div className="cm-between" style={{ marginBottom: 8 }}>
                  <b className="cm-small">나비 답변</b>
                  <span className="cm-tiny cm-muted">{inquiry.answeredAt.substring(0,10).replaceAll('-','.')} 답변</span>
                </div>
                <div className="cm-small" style={{ whiteSpace: 'pre-line', lineHeight: 1.75 }}>
                  {inquiry.answer}
                </div>
              </div>
            </div>
          )}
          {/* 답변 (답변 대기일 때) — 위 답변 블록 대신 이걸 보여 줘 */}
          {inquiry.status === 'WAIT' && (
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px dashed #E8DED8' }}>
              <div className="cm-small cm-muted" style={{ textAlign: 'center', padding: '12px 0' }}>
                아직 답변을 준비하고 있어요 · 답변이 오면 알림으로 알려 드릴게요
              </div>
            </div>
          )}
          </div>
        <div className="cm-modal-foot">
          <button className="cm-btn cm-sm" type="button" onClick={onClose}>닫기</button>
        </div>
      </section>
    </div>
  );
}

/* 문의 등록 완료 팝업 */
function SuccessModal({ onClose }) {
  return (
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-sm" role="dialog">
        <div className="cm-modal-body">
          <div style={{ textAlign: "center", paddingTop: "10px" }}>
            <div className="cm-done-ico">✓</div>
            <h2 style={{ fontSize: "19px" }}>문의가 등록되었어요</h2>
            <p className="cm-small cm-muted" style={{ marginTop: "4px" }}>
              답변이 오면 알림으로 알려 드릴게요.
            </p>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn cm-sm" type="button" onClick={onClose}>
            닫기
          </button>
        </div>
      </section>
    </div>
  );
}

/* 팝업: 새 문의 남기기 답변은 보통 하루 안에 알림으로 드려요 ✕ 문의 유형 문 */
function PopupModal({ onClose, fileRef, category, setCategory, title, setTitle, content, setContent, cateErr, setCateErr, titleErr, setTitleErr, downFile, setDownFile, submit, sending}) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="새 문의 남기기" aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>새 문의 남기기</h2>
            <p className="cm-desc">답변은 보통 하루 안에 알림으로 드려요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack">
            <div className="cm-field">
              <label htmlFor="iq-cat">문의 유형</label>
              <select className={`cm-input ${cateErr ? 'cm-error' : ''}`}
                value={category} 
                onChange={(e)=>{setCategory(e.target.value); setCateErr(false);}}>
                <option value="" disabled>유형을 선택해주세요</option>
                <option value="SOLVE">문제풀이 · 채점</option>
                <option value="PLANNER">플래너</option>
                <option value="CONSULT">입시 상담</option>
                <option value="PAY">결제</option>
                <option value="ACCOUNT">계정</option>
                <option value="ETC">기타</option>
              </select>
            </div>
            <div className="cm-field">
              <label htmlFor="iq-title">제목</label>
              <input value={title} className={`cm-input ${titleErr ? 'cm-error' : ''}`} placeholder="제목을 입력하세요"
                onChange={(e)=>{setTitle(e.target.value); setTitleErr(false);}}/>
            </div>
            <div className="cm-field">
              <label htmlFor="iq-content">내용</label>
              <textarea value={content} className="cm-input" placeholder="문의 내용을 자세히 적어 주세요" style={{ minHeight: "140px" }}
                onChange={(e)=>setContent(e.target.value)}/>
            </div>
            <div className="cm-field">
              <span className="cm-label">
                파일 첨부{' '}
              </span>
              <div>
                <div className="cm-dropzone cm-inline" role="button" tabIndex="0"
                  onClick={()=>fileRef.current?.click()}>
                      {downFile ? (
                          <div className="cm-row" style={{ width: "100%" }}>
                            <span className="cm-small">{downFile.name}</span>
                            <button type='button'
                              onClick={(e)=>{e.stopPropagation(); setDownFile(null);
                              fileRef.current.value = '';}}
                              style={{
                                  marginLeft: "auto",
                                  border: "none",
                                  background: "none",
                                  padding: 0,
                                  color: "#999",
                                  fontSize: "13px",
                                  cursor: "pointer"
                              }}
                              >삭제</button>
                          </div>
                      ) : (
                        <>
                          <div>
                            <b>관련된 파일을 첨부해 주세요</b>
                            <div className="cm-small cm-muted">이미지 · PDF 등의 파일 첨부 가능</div>
                          </div>
                          <span className="cm-btn cm-sm cm-dark">파일 첨부</span>
                        </>
                      )}
                  </div>
                  <input ref={fileRef} accept="image/*,.pdf" hidden type="file"
                    onChange={(e)=>setDownFile(e.target.files[0])}/>
                </div>
              </div>
              <div className="cm-row" style={{ justifyContent: "flex-end" }}>
                {/* 보내는 중에는 취소도 잠금 - 닫혀도 요청은 이미 나가서 등록되니까 */}
                <button className="cm-btn" type="button" onClick={onClose}
                  disabled={sending}>취소</button>
                <button className="cm-btn cm-primary" type="button"
                  onClick={submit} disabled={sending}>
                    {sending ? '보내는 중...' : '문의 보내기'}</button>
              </div>
            </div>
          </div>
        </section>
      </div>
      </>
    );
  }

export default function MyPageInquiry() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름

  const [token, setToken] = useAtom(tokenAtom);

  const fileRef = useRef();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [downFile, setDownFile] = useState(null);
  const [category, setCategory] = useState(''); // 문의 작성 카테고리

  const [cateErr, setCateErr] = useState(false);
  const [titleErr, setTitleErr] = useState(false);

  // 문의 보내는 중인지 확인 - 여러번 들어가는 거 방지
  // - sendingRef: 바로 바뀌는 값이라 아주 빠르게 두 번 눌러도 두 번째는 막힘 (state는 다음 화면 그릴 때 바뀌어서 그 사이에 또 들어올 수 있음)
  // - sending: 버튼 잠그고 글자 바꾸는 화면용
  const sendingRef = useRef(false);
  const [sending, setSending] = useState(false);


  const [list, setList] = useState([]);
  const [page, setPage] = useState(1);
  const [allPage, setAllPage] = useState(1);
  const [pageBtn, setPageBtn] = useState([]);

  const [cat, setCat] = useState('전체');

  const [selectModal, setSelectModal] = useState(null);

  const download = (inquiry) => {
    kaxios(token, setToken).get(`/mypage/inquiry/download/${inquiry.inquiryId}`,
      {responseType: "blob"})
      .then(res => {
        const url = URL.createObjectURL(res.data);
        const a = document.createElement('a'); // 임시 링크 생성
        a.href = url; // 다운로드할 파일 주소 연결
        a.download = inquiry.fileName.replace(/^\d+_\d+_/, ''); // 원래 이름으로 저장
        a.click(); // 링크 자동 클릭 → 다운로드 시작
        URL.revokeObjectURL(url);
      }).catch(err => {
        console.log("다운 오류", err)
      })
  }

  const submit = () => {
    if(sendingRef.current) return; // 이미 보내는 중이면 아무것도 안함

    setCateErr(!category); // cateErr의 현재 값을 반대로 바꿈
    setTitleErr(!title.trim()); // 제목 앞뒤의 공백을 제거한 뒤 비어 있는지 확인

    if(!category || !title.trim()) {
      return;
    }

    let formData = new FormData();

    formData.append("title", title);
    formData.append("content", content);
    formData.append("category", category);

    if(downFile) {
      formData.append("dfile", downFile);
    }

    // 여기서부터 보내는 중
    sendingRef.current = true;
    setSending(true);

    kaxios(token, setToken).post("/mypage/inquiry/write", formData)
      .then(res => {
        setModal('SuccessModal');
        // 새 문의는 등록시 1페이지 다시 불러옴
        if(page === 1) {
          getInquiryList(1, cat);
        } else {
          setPage(1); // page 바뀌면 useEffect가 알아서 불러옴
        }
      }).catch(err => {
        console.log("등록 실패", err);
      }).finally(() => {
        // 성공이든 실패든 다시 보낼 수 있도록 풀어주기
        sendingRef.current = false;
        setSending(false);
      })
  }

  const getInquiryList = (page, cat) => {
    const status =
      cat === '답변 대기' ? 'WAIT' : 
      cat === '답변 완료' ? 'COMPLETED' : '전체';

    kaxios(token, setToken).get("/mypage/inquiry/list",{
      params:{page:page, status:cat}
    }).then(res => {
      setList(res.data.list)
      
      const pageInfo = res.data.pageInfo;
      setAllPage(pageInfo.allPage);
      let pageBtns = [];
      for(let i = pageInfo.startPage; i<=pageInfo.endPage; i++) {
        pageBtns.push(i)
      }
      setPageBtn(pageBtns)
    }).catch(err => {
      console.log("오류 발생", err)
    })
  }

  // 알림에서 넘어온 문의 번호 - /mypage/inquiry?inquiryId=2
  // 주소의 ?뒤 값을 읽고 바꿀 수 있게 해 주는 훅
  const [params, setParams] = useSearchParams();
  const openId = params.get('inquiryId'); // 없으면 null

  // 목록을 받은 뒤, 그 번호의 문의가 이번 페이지에 있으면 상세 팝업 열기
  useEffect(() => {
    if(!openId || list.length === 0) return; // 번호가 없거나 아직 목록을 못 받았으면 기다림
    const found = list.find((it) => String(it.inquiryId) === openId); // 주소 값은 글자라 String으로 맞춰 비교
    if(found) setSelectModal(found);

    // 한 번 열었으면 주소에서 번호를 지움
    // 안 지우면 팝업을 닫아도 다시 열리고, 새로고침할 때마다 또 열림
    // replace: 뒤로 가기 기록을 새로 안 남김
    const next = new URLSearchParams(params);
    next.delete('inquiryId');
    setParams(next, { replace: true });
  }, [openId, list]);

  useEffect(()=> {
    if(!token) return;

    getInquiryList(page, cat);
  },[page, cat, token])

  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-row">
            <div>
              <div className="cm-ph-title">
                <span className="cm-ph-icon">
                  <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <path className="cm-i-fill" d="M4 5h16v11H9l-5 4z" />
                    <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
                  </svg>
                </span>
                <h1>1:1 문의</h1>
              </div>
              <p className="cm-ph-desc">궁금한 점을 남기면 답변을 알림으로 드려요</p>
            </div>
            <button className="cm-btn cm-primary" type="button" onClick={() => setModal('PopupModal')}>+ 새 문의 남기기</button>
          </div>
        </div>
        <div className="cm-panel cm-stack">
          <div className="cm-chips" role="tablist">
            {[
              {label: '전체', value: '전체'},
              {label: '답변 대기', value: 'WAIT'},
              {label: '답변 완료', value: 'COMPLETED'}].map((item) => (
              <button key={item.value}
                className={`cm-chip${cat === item.value ? ' cm-on' : ''}`}
                aria-selected={cat === item.value} role="tab" type="button"
                onClick={()=>{setCat(item.value); setPage(1);}}>{item.label}</button>
            ))}
          </div>
          {list.length === 0 ? (
            <div className="cm-empty-box">
              {cat === '전체'
                ? '아직 남긴 문의가 없어요'
                : cat === 'WAIT'
                  ? '답변을 기다리는 문의가 없어요'
                  : '답변 완료된 문의가 없어요'}
            </div>
          ) : (
            <>
            <div className="cm-tablebox">
              <table>
                <thead>
                  <tr>
                    <th>문의 번호</th>
                    <th>제목</th>
                    <th>등록일</th>
                    <th>상태</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map(inquiry => (
                    <tr key={inquiry.inquiryId} className="cm-click"
                      onClick={()=>setSelectModal(inquiry)}>
                      <td className="cm-small">#I{inquiry.createdAt.replaceAll('-','').substring(4,8)}-{String(inquiry.inquiryId).padStart(3,'0')}</td>
                      <td className="cm-small">{inquiry.title}</td>
                      <td className="cm-small">{inquiry.createdAt?.substring(0,10).replaceAll('-','.')}</td>
                      <td>
                        {inquiry.status === 'WAIT' && (
                          <span className="cm-badge cm-b-mute">답변 대기</span>
                        )}
                        {inquiry.status === 'COMPLETED' && (
                          <span className="cm-badge cm-b-ok">답변 완료</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <nav aria-label='페이지' className='cm-pager'>
              <button disabled={page <= 1} onClick={()=>setPage(page-1)}>‹</button>
              {pageBtn.map(p=>(
                <button key={p} className={page === p ? 'cm-on':''}
                onClick={()=>setPage(p)}>{p}</button>
              ))}
              <button disabled={page >= allPage} onClick={()=>setPage(page+1)}>›</button>
            </nav>
          </>
        )}
        </div>
      </div>
      {selectModal && (
        <DetailModal inquiry={selectModal}
          onClose={()=>setSelectModal(null)}
          onDownload={download}/>
      )}
      {modal === 'SuccessModal' && (
        <SuccessModal onClose={()=>{
          setModal(null);
          setCategory('');
          setTitle('');
          setContent('');
          setDownFile(null);
          setCateErr(false);
          setTitleErr(false);
          if(fileRef.current) fileRef.current.value='';
        }}/>)}

      {modal === 'PopupModal' && (
        <PopupModal onClose={() => {
          setModal(null);
          setCategory('');
          setTitle('');
          setContent('');
          setDownFile(null);
          setCateErr(false);
          setTitleErr(false);
          if(fileRef.current) fileRef.current.value='';
        }}
        fileRef={fileRef}
        category={category}
        setCategory={setCategory}
        cateErr={cateErr}
        setCateErr={setCateErr}
        title={title}
        setTitle={setTitle}
        titleErr={titleErr}
        setTitleErr={setTitleErr}
        content={content}
        setContent={setContent}
        downFile={downFile}
        setDownFile={setDownFile}
        submit={submit}
        sending={sending}
          />
          )}
    </>
  );
}
