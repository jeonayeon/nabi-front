import { Link } from 'react-router-dom';

/**
 * 공통 푸터 — 모든 화면 맨 아래 (로그인·회원가입 화면에는 안 보임)
 * 공지사항 · 자주 묻는 질문 · 1:1 문의 · 내 문의 내역 · 이용약관 · 개인정보처리방침
 */
export default function Footer() {
  return (
    <div id="cm-pd-foot">
      <div className="cm-root cm-area cm-pd-foot">
        <footer className="cm-site-footer">
          <div className="cm-container">
            <div className="cm-foot-links">
              <Link to="/notice/list">공지사항</Link>
              <Link to="/faq">자주 묻는 질문</Link>
              <Link to="/inquiry/write">1:1 문의</Link>
              <Link to="/mypage/inquiry">내 문의 내역</Link>
            </div>
            <div className="cm-foot-links cm-sub" style={{ marginTop: '8px' }}>
              <Link to="/terms?type=TERMS">이용약관</Link>
              <Link to="/terms?type=PRIVACY">
                <b>개인정보처리방침</b>
              </Link>
            </div>
            <p className="cm-foot-copy">© 2026 나비 · 중고등학생 AI 학습 서비스</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
