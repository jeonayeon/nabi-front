import { useNavigate } from 'react-router-dom';

/**
 * 학습 운영 설정 · AI 기능
 * URL: /admin/settings/aiFunctions
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/admin/settings/policies", tab: "이용 한도 설정" },
  { on: false, to: "/admin/settings/wrongNote", tab: "오답노트 설정" },
  { on: false, to: "/admin/settings/jokbo", tab: "족보 운영 설정" },
  { on: false, to: "/admin/settings/consulting", tab: "입시 컨설팅 설정" },
  { on: false, to: "/admin/settings/levelTest", tab: "레벨테스트 설정" },
  { on: true, to: "/admin/settings/aiFunctions", tab: "AI 기능 설정" },
];
const TR_LIST = [
  { text: "AI 채점", checked: true, text2: "제공" },
  { text: "AI 힌트", checked: true, text2: "제공" },
  { text: "AI 플래너 생성", checked: false, text2: "미제공" },
  { text: "맞춤 문제 추천", checked: false, text2: "미제공" },
  { text: "학습 리포트 분석", checked: false, text2: "미제공" },
  { text: "학습 챗봇", checked: false, text2: "미제공" },
];

export default function AdminSettingAiFunctions() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <circle className="cm-i-fill" cx="12" cy="12" r="3" />
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
                </svg>
              </span>
              학습 운영 설정
            </h1>
          </div>
          <p>무료·프리미엄 회원별 학습 한도와 AI 기능 제공 범위를 설정합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
        ))}
      </div>
      <div className="cm-card">
        <div className="cm-flex-between">
          <div className="cm-section-title" style={{ margin: "0" }}>AI 기능 플랜별 제공 설정</div>
          <span className="cm-badge">전체 6건</span>
        </div>
        <table>
          <tbody>
            <tr>
              <th>기능명</th>
              <th>무료 회원</th>
              <th>프리미엄 회원</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>
                  <label>
                    <input defaultChecked={it.checked} type="checkbox" />
                    {' '}{it.text2}
                  </label>
                </td>
                <td>
                  <label>
                    <input defaultChecked type="checkbox" />
                    {' '}제공
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
