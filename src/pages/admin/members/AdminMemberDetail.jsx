import { useNavigate } from 'react-router-dom';

/**
 * 회원 상세 (정지·해제)
 * URL: /admin/members/member
 * 정의서: 정회_관리자 탭 (알림은 정회_알림 탭)
 * 프로토타입에 따로 그려진 화면이 없어서 다른 관리자 화면과 같은 모양으로 만든 기본 틀이에요.
 */

/* ---------- 더미 데이터 ---------- */
const USAGE_LIST = [
  { name: '문제풀이 채점', month: '38회', total: '412회' },
  { name: 'AI 입시 상담', month: '4회', total: '27회' },
  { name: '족보 구매', month: '1개', total: '6개' },
];

export default function AdminMemberDetail() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <circle className="cm-i-fill" cx="12" cy="8" r="4" />
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21a8 8 0 0 1 16 0" />
                </svg>
              </span>
              회원 관리
            </h1>
          </div>
          <p>가입 회원 정보를 조회하고 플랜·상태를 관리합니다.</p>
        </div>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: '16px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>회원 상세</div>
          <span className="cm-small-link" onClick={() => navigate('/admin/members/list')}>목록으로</span>
        </div>
        <table>
          <tbody>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>회원명</td>
              <td>김지우</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>이메일</td>
              <td>jiwoo@email.com</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>학교</td>
              <td>○○고등학교 · 고1</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>플랜</td>
              <td><span className="cm-badge cm-badge-dark">프리미엄</span></td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>가입일</td>
              <td>2026.03.02</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>보유 포인트</td>
              <td>3,200P</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>상태</td>
              <td><span className="cm-badge cm-badge-good">정상</span></td>
            </tr>
          </tbody>
        </table>
        <div className="cm-section-title" style={{ marginTop: '20px' }}>이용 현황</div>
        <table>
          <tbody>
            <tr><th>항목</th><th>이번 달</th><th>누적</th></tr>
            {USAGE_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.name}</td>
                <td>{it.month}</td>
                <td>{it.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="cm-section-title" style={{ marginTop: '20px' }}>상태 변경</div>
        <textarea className="cm-input" placeholder="정지 사유를 입력하세요 (회원에게 알림으로 가요)" rows="3" />
        <div className="cm-flex-between" style={{ marginTop: '12px' }}>
          <button className="cm-btn cm-sm">정지 해제</button>
          <button className="cm-btn cm-primary">이용 정지</button>
        </div>
      </div>
    </>
  );
}
