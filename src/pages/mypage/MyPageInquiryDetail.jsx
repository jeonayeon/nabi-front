/**
 * 내 문의 상세 · 정의서에 없는 URL(아연 화면에 있음)
 * URL: /mypage/inquiry/:inquiryNum
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

export default function MyPageInquiryDetail() {
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb-row">
            <span className="cm-crumb">마이페이지</span>
            <a className="cm-back">← 1:1 문의</a>
          </div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M4 5h16v11H9l-5 4z" />
                <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
              </svg>
            </span>
            <h1>사진이 계속 인식 실패로 나와요</h1>
          </div>
          <div className="cm-row" style={{ marginTop: "6px" }}>
            <span className="cm-tag">문제풀이</span>
            <span className="cm-badge cm-b-ok">답변 완료</span>
            <span className="cm-tiny cm-muted">11월 7일</span>
          </div>
        </div>
        <section className="cm-card cm-strong cm-stack">
          <div className="cc-thread">
            <div className="cm-stack cm-s8">
              <b className="cm-small">내 문의</b>
              <p>수학 문제 사진을 올리면 계속 "인식 실패"가 떠요.</p>
              <div className="cm-filelist">
                <span className="cm-filechip">문제사진.jpg</span>
              </div>
            </div>
            <div className="cc-answer">
              <span className="cc-who">답변</span>
              {' '}
              <span className="cm-tiny cm-muted">· 11월 7일</span>
              <p>사진이 기울어져 있으면 인식이 어려워요. 문제 하나만 보이게 가까이 찍어 주세요.</p>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
