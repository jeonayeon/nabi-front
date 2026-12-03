import { useNavigate } from 'react-router-dom';

/**
 * 족보 승인 (정의서 비고: 보류 항목 · 정회님 확인)
 * URL: /admin/jokbo/approve
 * 정의서: 정회_관리자 탭 (알림은 정회_알림 탭)
 * 프로토타입에 따로 그려진 화면이 없어서 다른 관리자 화면과 같은 모양으로 만든 기본 틀이에요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, tab: "학교 목록", to: "/admin/school/list" },
  { on: true, tab: "족보 관리", to: "/admin/jokbo/list" },
];

export default function AdminJokboApprove() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M2 9l10-5 10 5-10 5z" />
                  <path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6" />
                </svg>
              </span>
              학교·족보 관리
            </h1>
          </div>
          <p>학교 정보와 학생들이 올린 족보를 관리합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: '16px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>족보 승인</div>
          <span className="cm-small-link" onClick={() => navigate('/admin/jokbo/list')}>목록으로</span>
        </div>
        <table>
          <tbody>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>파일</td>
              <td>2026_1학기_국어_중간.pdf</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>학교</td>
              <td>○○고등학교</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>시험</td>
              <td>2026 1학기 중간고사 · 국어 · 고1</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>올린 회원</td>
              <td>김지우</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>장수</td>
              <td>6장</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>올린 날</td>
              <td>2026.11.18</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>상태</td>
              <td><span className="cm-badge cm-badge-soft">검토 중</span></td>
            </tr>
          </tbody>
        </table>
        <div className="cm-section-title" style={{ marginTop: '20px' }}>미리보기</div>
        <div className="cm-row" style={{ gap: '8px' }}>
          {[1, 2, 3].map((n) => (
            <div key={n} className="cm-card" style={{ width: '120px', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--info-bg)', border: 'none' }}>
              <span className="cm-muted">{n}쪽</span>
            </div>
          ))}
        </div>
        <div className="cm-section-title" style={{ marginTop: '20px' }}>승인 처리</div>
        <div className="cm-row" style={{ gap: '8px', marginBottom: '10px' }}>
          <input className="cm-input" defaultValue="50" style={{ maxWidth: '120px' }} />
          <span className="cm-muted" style={{ alignSelf: 'center' }}>P 적립 (올린 회원에게 알림)</span>
        </div>
        <textarea className="cm-input" placeholder="반려할 때 사유를 입력하세요" rows="3" />
        <div className="cm-flex-between" style={{ marginTop: '12px' }}>
          <button className="cm-btn cm-sm">반려</button>
          <button className="cm-btn cm-primary">승인</button>
        </div>
      </div>
    </>
  );
}
