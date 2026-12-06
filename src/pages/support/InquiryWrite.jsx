import { useState, useRef} from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { Link } from 'react-router-dom';

/**
 * 1:1 문의 작성
 * URL: /inquiry/write
 * 정의서: 아연_고객센터 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */


/* 팝업: ✓ 문의가 등록되었어요 답변이 오면 알림으로 알려 드릴게요. 닫기 내 문 */
function PopupModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-sm" role="dialog">
        <div className="cm-modal-body">
          <div style={{ textAlign: "center", paddingTop: "10px" }}>
            <div className="cm-done-ico">✓</div>
            <h2 style={{ fontSize: "19px" }}>문의가 등록되었어요</h2>
            <p className="cm-small cm-muted" style={{ marginTop: "4px" }}>답변이 오면 알림으로 알려 드릴게요.</p>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn cm-sm" type="button" onClick={onClose}>닫기</button>
          <Link to="/mypage/inquiry" className="cm-btn cm-dark cm-sm">내 문의 보러가기</Link>
        </div>
      </section>
    </div>
    </>
  );
}

export default function InquiryWrite() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름

  const [token, setToken] = useAtom(tokenAtom);

  const fileRef = useRef();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [downFile, setDownFile] = useState(null);
  const [category, setCategory] = useState('');

  const [cateErr, setCateErr] = useState(false);
  const [titleErr, setTitleErr] = useState(false);

  const submit = () => {
    setCateErr(!category);
    setTitleErr(!title.trim());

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

    kaxios(token, setToken).post("/mypage/inquiry/write", formData)
      .then(res => {
        console.log("등록 성공:", res.data);
        setModal('PopupModal');
      }).catch(err => {
        console.log("등록 실패:", err)
      })
  }

  return (
    <>
      <div className="cm-root cm-area cm-screen">
        <div className="cm-container cm-narrow cm-main">
          <div className="cm-page-head">
            <div className="cm-crumb">고객센터</div>
            <div className="cm-ph-title">
              <span className="cm-ph-icon">
                <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M4 5h16v11H9l-5 4z" />
                  <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
                </svg>
              </span>
              <h1>1:1 문의</h1>
            </div>
            <p className="cm-ph-desc">답변은 보통 하루 안에 알림으로 드려요</p>
          </div>
          <div className="cm-card cm-strong">
            <div className="cm-stack">
              <div className="cm-field">
                <label htmlFor="iq-cat">문의 유형</label>
                <select className={`cm-input ${cateErr ? 'cm-error' : ''}`}
                  value={category}
                  onChange={(e)=>{setCategory(e.target.value);
                  setCateErr(false); }}>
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
                <input value={title} className={`cm-input ${titleErr ? 'cm-error' : ''}`} required placeholder="제목을 입력하세요"
                  onChange={(e) => {setTitle(e.target.value); setTitleErr(false);}}/>
              </div>
              <div className="cm-field">
                <label htmlFor="iq-content">내용</label>
                <textarea value={content} className='cm-input' placeholder="문의 내용을 자세히 적어 주세요" style={{ minHeight: "140px" }}
                  onChange={(e) => setContent(e.target.value)}/>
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
                    onChange={(e) => setDownFile(e.target.files[0])}/>
                </div>
              </div>
              <div className="cm-row" style={{ justifyContent: "flex-end" }}>
                <button className="cm-btn" type="button"
                  onClick={()=>{
                    setModal(null);
                    setCategory('');
                    setTitle('');
                    setContent('');
                    setDownFile(null);
                    setCateErr(false);
                    setTitleErr(false);
                  }}>취소</button>
                <button className="cm-btn cm-primary" type="button"
                  onClick={submit}>문의 보내기</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {modal === 'PopupModal' && (
        <PopupModal onClose={() => {
          setModal(null);
          setCategory('');
          setTitle('');
          setContent('');
          setDownFile(null);
          setCateErr(false);
          setTitleErr(false);
          if(fileRef.current) fileRef.current.value='';}} />
          )}
    </>
  );
}
