import { useNavigate } from 'react-router-dom';

/**
 * 학교 상세
 * URL: /admin/school/detail
 * 정의서: 정회_관리자 탭 (알림은 정회_알림 탭)
 * 프로토타입에 따로 그려진 화면이 없어서 다른 관리자 화면과 같은 모양으로 만든 기본 틀이에요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: true, tab: "학교 목록", to: "/admin/school/list" },
  { on: false, tab: "족보 관리", to: "/admin/jokbo/list" },
];

export default function AdminSchoolDetail() {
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
          <div className="cm-section-title" style={{ margin: 0 }}>학교 상세</div>
          <span className="cm-small-link" onClick={() => navigate('/admin/school/list')}>목록으로</span>
        </div>
        <table>
          <tbody>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>학교명</td>
              <td>○○고등학교</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>학교급</td>
              <td>고등학교</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>지역</td>
              <td>서울 · 강남구</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>가입 학생</td>
              <td>128명</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>등록 족보</td>
              <td>24개 (승인 21 · 대기 3)</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>등록일</td>
              <td>2026.02.14</td>
            </tr>
          </tbody>
        </table>
        <div className="cm-flex-between" style={{ marginTop: '16px' }}>
          <button className="cm-btn cm-sm">삭제</button>
          <button className="cm-btn cm-primary" onClick={() => navigate('/admin/school/detail/modify')}>수정</button>
        </div>
      </div>
    </>
  );
}
