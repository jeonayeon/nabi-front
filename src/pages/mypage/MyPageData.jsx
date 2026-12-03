/**
 * 내 데이터 관리
 * URL: /mypage/data
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const RITEM_LIST = [
  { text: "성적·학생부 기록" },
  { text: "문제풀이·오답 기록" },
  { text: "족보 구매 내역" },
  { text: "결제·포인트 내역" },
];

export default function MyPageData() {
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
              <path className="cm-i-fill" d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
              <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4" />
              </svg>
            </span>
            <h1>내 데이터 관리</h1>
          </div>
          <p className="cm-ph-desc">내 기록을 내보내거나 지울 수 있어요</p>
        </div>
        <div className="cm-card">
          <div className="cm-flex-between">
            <div>
              <b>학습 데이터 활용 동의</b>
              <div className="cm-muted" style={{ marginTop: "4px" }}>AI 약점 분석·맞춤 추천에 내 학습 데이터를 활용해요</div>
            </div>
            <label>
              <input defaultChecked type="checkbox" />
            </label>
          </div>
        </div>
        <div className="cm-card">
          <div className="cm-section-title">내 데이터 내보내기·삭제</div>
          <div className="cm-rowlist">
            {RITEM_LIST.map((it, i) => (
              <div key={i} className="cm-ritem">
                <span>{it.text}</span>
                <span>
                  <span className="cm-small-link" style={{ marginRight: "14px" }}>내보내기</span>
                  <span className="cm-small-link" style={{ color: "var(--bad)" }}>삭제</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
