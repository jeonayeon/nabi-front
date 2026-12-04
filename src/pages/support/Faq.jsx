import { useState } from 'react';

/**
 * 자주 묻는 질문
 * URL: /faq
 * 정의서: 아연_고객센터 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* 팝업: 새 문의 남기기 답변은 보통 하루 안에 알림으로 드려요 ✕ 문의 유형 문 */
function PopupModal({ onClose }) {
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
              <select className="cm-input">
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
              <input className="cm-input" placeholder="제목을 입력하세요" />
            </div>
            <div className="cm-field">
              <label htmlFor="iq-content">내용</label>
              <textarea className="cm-input" placeholder="문의 내용을 자세히 적어 주세요" style={{ minHeight: "140px" }} />
            </div>
            <div className="cm-field">
              <span className="cm-label">
                파일 첨부{' '}
                <span className="cm-tiny cm-muted">이미지 · PDF 3개까지</span>
              </span>
              <div>
                <div className="cm-dropzone cm-inline" role="button" tabIndex="0">
                  <div>
                    <b>화면 캡처나 성적표를 붙여 주세요</b>
                    <div className="cm-small cm-muted">이미지 · PDF 3개까지</div>
                  </div>
                  <span className="cm-btn cm-sm cm-dark">파일 첨부</span>
                </div>
                <input accept="image/*,.pdf" hidden multiple type="file" />
              </div>
            </div>
            <div className="cm-row" style={{ justifyContent: "flex-end" }}>
              <button className="cm-btn" type="button" onClick={onClose}>취소</button>
              <button className="cm-btn cm-primary" type="button">문의 보내기</button>
            </div>
          </div>
        </div>
      </section>
    </div>
    </>
  );
}

/* ---------- 더미 데이터 ---------- */
const CATEGORIES = ['전체', '문제풀이', '플래너', '입시 상담', '결제', '계정', '기타'];

const FAQ_LIST = [
  { cat: '문제풀이', q: '채점이 틀린 것 같아요', a: '채점 결과 아래 [AI 오류 신고]를 눌러 주세요. 확인 후 알림으로 알려 드려요.' },
  { cat: '문제풀이', q: '무료 횟수는 언제 다시 채워지나요?', a: '무료 횟수는 매일 0시에 다시 채워져요.' },
  { cat: '문제풀이', q: '학교를 바꾸면 족보도 바뀌나요?', a: '네. 마이페이지에서 학교를 바꾸면 족보가 새 학교 기준으로 바뀌어요.' },
  { cat: '플래너', q: '플랜은 어떻게 만들어지나요?', a: '목표와 시험 일정을 입력하면 AI가 주간 플랜을 만들어 줘요. 언제든 직접 고칠 수 있어요.' },
  { cat: '입시 상담', q: '입시 상담은 누가 답해 주나요?', a: 'AI가 입력한 성적과 목표를 바탕으로 답해 드려요. 참고용으로 활용해 주세요.' },
  { cat: '결제', q: '12개월 결제를 중간에 해지하면 환불되나요?', a: '해지해도 결제한 기간까지는 계속 쓸 수 있어요. 환불은 고객센터 기준에 따라 처리돼요.' },
  { cat: '계정', q: '비밀번호를 잊어버렸어요', a: '로그인 화면의 [비밀번호 찾기]에서 가입한 이메일로 재설정할 수 있어요.' },
  { cat: '계정', q: '탈퇴하면 기록은 어떻게 되나요?', a: '탈퇴하면 학습 기록과 포인트가 모두 삭제되고 복구할 수 없어요.' },
  { cat: '기타', q: '앱으로도 쓸 수 있나요?', a: '휴대폰 브라우저에서도 그대로 쓸 수 있어요.' },
];

export default function Faq() {
  const [modal, setModal] = useState(false);

  const [cat, setCat] = useState('전체'); // 카테고리
  const [openIdx, setOpenIdx] = useState(null); // 현재 펼쳐진 질문

  const list = cat === '전체' ? FAQ_LIST : FAQ_LIST.filter(f => f.cat === cat);

  const changeCat = (c) => {
    setCat(c);
    setOpenIdx(null); // 분류 바꾸면 펼친 거 닫기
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
                  <circle className="cm-i-fill" cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="9" />
                  <path d="M9.5 9a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2.2-2.4 3.7M12 17h.01" />
                </svg>
              </span>
              <h1>자주 묻는 질문</h1>
            </div>
            <p className="cm-ph-desc">찾는 답이 없으면 1:1 문의를 남겨 주세요</p>
          </div>
          
          {/* 분류칩 */}
          <div style={{ marginBottom: "16px" }}>
            <div className="cm-chips" role="tablist">
              {CATEGORIES.map(c=>(
                <button key={c} role="tab" type="button"
                className={`cm-chip${cat === c ? ' cm-on' : ''}`}
                aria-selected={cat === c}
                onClick={()=>changeCat(c)}>{c}</button>
              ))}
            </div>
          </div>

            {/* 질문 목록 */}
          <div className="cm-card cm-flat cm-strong">
            {list.map((f, i) => (
              <div key={f.q} className="cc-acc">
                <button aria-expanded={openIdx === i} type="button"
                  onClick={() => setOpenIdx(openIdx === i ? null : i)}>
                    <span>
                      <span className="cc-q-mark">Q.</span>
                      {f.q}
                    </span>
                    <span className="cc-sign">{openIdx === i ? '−' : '+'}</span>
                </button>
                  {openIdx === i && <div className="cc-acc-body" style={{ whiteSpace: 'pre-line' }}>{f.a}</div>}
                </div>
            ))}
          </div>  

          <div className="cm-card cm-note cm-between" style={{ marginTop: "16px" }}>
            <span>원하는 답을 못 찾았나요?</span>
            <button className="cm-btn cm-dark cm-sm" type='button'
              onClick={() => setModal('PopupModal')}>1:1 문의하기</button>
          </div>
        </div>
      </div>
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)}/>}
    </>
  );
}
