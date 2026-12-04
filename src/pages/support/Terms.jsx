import { useSearchParams, useNavigate } from 'react-router-dom';

/**
 * 이용약관 / 개인정보처리방침 (?type=TERMS/PRIVACY)
 * URL: /terms
 * 정의서: 아연_고객센터 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* 화면 상태: privacy */
function TermsPrivacy() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-root cm-area cm-screen">
        <div className="cm-container cm-narrow cm-main">
          <div className="cm-page-head">
            <div className="cm-crumb">고객센터</div>
            <div className="cm-ph-title">
              <span className="cm-ph-icon">
                <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M14 3v5h5" />
                  <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8 13h8M8 17h5" />
                </svg>
              </span>
              <h1>약관 · 정책</h1>
            </div>
            <p className="cm-ph-desc">이용약관 · 개인정보처리방침</p>
          </div>
          <div className="cm-row" style={{ justifyContent: "flex-end", marginTop: "-10px", marginBottom: "12px" }}>
            <label className="cm-small cm-muted" htmlFor="tm-date">시행일</label>
            <select className="cm-input cm-sm" style={{ width: "170px" }}>
              <option>2026.12.01</option>
              <option>2026.03.01</option>
              <option>2025.09.01</option>
            </select>
          </div>
          <article className="cm-card cm-strong">
            <h2 style={{ fontSize: "20px", marginBottom: "12px" }}>개인정보처리방침</h2>
            <div className="cc-terms-body">
              {"제1조 (수집하는 개인정보)\n· 가입할 때: 이메일, 이름, 닉네임, 비밀번호(소셜 가입은 제외)\n· 서비스를 이용할 때: 학교, 학년, 프로필 사진, 성적 정보, 풀이 사진, 상담 내용\n\n제2조 (수집 목적)\n회원 관리, AI 채점·첨삭 제공, 약점 분석과 학습 플랜 추천, 입시 상담에 써요.\n\n제3조 (성적 정보의 이용)\n성적 정보는 약점 분석과 입시 상담에만 써요. 통계에 동의한 경우에만, 개인을 알아볼 수 없게 처리해서 익명 통계에 반영해요.\n\n제4조 (보유 기간)\n회원 탈퇴 시 바로 삭제해요. 법령에서 보관하도록 정한 정보(결제 기록 등)는 그 기간 동안만 보관해요.\n\n제5조 (제3자 제공)\n회원의 동의 없이 개인정보를 외부에 제공하지 않아요.\n\n제6조 (만 14세 미만 아동)\n법정대리인의 동의를 받아 처리하고, 법정대리인은 아동의 정보를 열람·수정·삭제할 수 있어요.\n\n제7조 (문의)\n개인정보 관련 문의는 고객센터 1:1 문의로 받아요."}
            </div>
          </article>
        </div>
      </div>
    </>
  );
}

export default function Terms() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const view = params.get('type') === 'PRIVACY' ? 'privacy' : 'main'; // ?type=TERMS | PRIVACY
  if (view === 'privacy') return <TermsPrivacy />;
  return (
    <>
      <div className="cm-root cm-area cm-screen">
        <div className="cm-container cm-narrow cm-main">
          <div className="cm-page-head">
            <div className="cm-crumb">고객센터</div>
            <div className="cm-ph-title">
              <span className="cm-ph-icon">
                <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M14 3v5h5" />
                  <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8 13h8M8 17h5" />
                </svg>
              </span>
              <h1>약관 · 정책</h1>
            </div>
            <p className="cm-ph-desc">이용약관 · 개인정보처리방침</p>
          </div>
          <div className="cm-row" style={{ justifyContent: "flex-end", marginTop: "0", marginBottom: "12px" }}>
            <label className="cm-small cm-muted" htmlFor="tm-date">시행일</label>
            <select className="cm-input cm-sm" style={{ width: "170px" }}>
              <option>2026.12.01</option>
              <option>2026.03.01</option>
              <option>2025.09.01</option>
            </select>
          </div>
          <article className="cm-card cm-strong">
            <h2 style={{ fontSize: "20px", marginBottom: "12px" }}>이용약관</h2>
            <div className="cc-terms-body">
              {"제1조 (목적)\n이 약관은 나비(이하 \"서비스\")가 제공하는 학습 서비스의 이용 조건과 절차, 회원과 서비스의 권리와 의무를 정해요.\n\n제2조 (회원 가입)\n회원은 서비스가 정한 절차에 따라 가입을 신청하고, 서비스가 승인하면 가입이 완료돼요. 만 14세 미만은 법정대리인의 동의를 받아 가입할 수 있어요.\n\n제3조 (서비스 내용)\n서비스는 AI 사진 채점·첨삭, 오답노트, 학습 플랜, 성적 분석, 입시 상담 등을 제공해요. 일부 기능은 프리미엄 회원만 쓸 수 있어요.\n\n제4조 (AI 결과 안내)\nAI 채점과 해설은 참고용이에요. 결과가 틀렸다고 생각되면 [AI 오류 신고]로 알려 주세요.\n\n제5조 (회원의 의무)\n회원은 다른 사람의 정보를 도용하거나, 서비스 운영을 방해하는 행동을 하면 안 돼요. 다른 사람의 저작물(시험지 등)을 무단으로 공유해서도 안 돼요.\n\n제6조 (결제와 환불)\n프리미엄 요금은 결제한 기간 동안 쓸 수 있어요. 해지해도 결제한 기간까지는 계속 쓸 수 있고, 환불은 고객센터 기준에 따라 처리해요.\n\n제7조 (회원 탈퇴)\n회원은 언제든지 마이페이지에서 탈퇴할 수 있어요. 탈퇴하면 학습 기록과 포인트는 복구할 수 없어요."}
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
