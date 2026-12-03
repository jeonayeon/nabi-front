import { useNavigate } from 'react-router-dom';

/**
 * 문제 상세 (승인·거절)
 * URL: /admin/problemDb/problem
 * 정의서: 정회_관리자 탭 (알림은 정회_알림 탭)
 * 프로토타입에 따로 그려진 화면이 없어서 다른 관리자 화면과 같은 모양으로 만든 기본 틀이에요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: true, tab: "문제 검수", to: "/admin/problemDb/list" },
  { on: false, tab: "레벨테스트 문제 등록", to: "/admin/problemDb/levelTest" },
];
const CHOICE_LIST = [
  { text: 'live', answer: false },
  { text: 'lived', answer: false },
  { text: 'have lived', answer: true },
  { text: 'am living', answer: false },
  { text: 'will live', answer: false },
];

export default function AdminProblemDetail() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5z" />
                  <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 0 1.5-1.5zM11 19h2" />
                </svg>
              </span>
              문제 DB 관리
            </h1>
          </div>
          <p>AI가 만든 문제와 학생이 올린 문제를 검수하고 레벨테스트 문제를 등록합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: '16px' }}>
          <div className="cm-section-title" style={{ margin: 0 }}>문제 상세</div>
          <span className="cm-small-link" onClick={() => navigate('/admin/problemDb/list')}>목록으로</span>
        </div>
        <table>
          <tbody>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>문제 ID</td>
              <td>Q-1032</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>과목 · 단원</td>
              <td>영어 · 현재완료 시제</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>유형</td>
              <td>빈칸 추론 · 객관식</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>출처</td>
              <td>AI 생성 (유사 문제)</td>
            </tr>
            <tr>
              <td style={{ width: '140px', color: 'var(--muted)' }}>난이도</td>
              <td>중</td>
            </tr>
          </tbody>
        </table>
        <div className="cm-card" style={{ background: 'var(--info-bg)', border: 'none', marginTop: '14px' }}>
          <b>다음 빈칸에 들어갈 말로 가장 알맞은 것은?</b>
          <div className="cm-muted" style={{ marginTop: '6px' }}>I ____ in Seoul since 2020.</div>
          <ol style={{ margin: '10px 0 0 18px' }}>
            {CHOICE_LIST.map((it, i) => (
              <li key={i} style={{ fontWeight: it.answer ? 700 : 400 }}>{it.text}{it.answer ? ' (정답)' : ''}</li>
            ))}
          </ol>
        </div>
        <textarea className="cm-input" placeholder="거절할 때 사유를 입력하세요" rows="3" style={{ marginTop: '14px' }} />
        <div className="cm-flex-between" style={{ marginTop: '12px' }}>
          <button className="cm-btn cm-sm">거절</button>
          <button className="cm-btn cm-primary">승인</button>
        </div>
      </div>
    </>
  );
}
