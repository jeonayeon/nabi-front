import { useNavigate } from 'react-router-dom';

/**
 * 학습 운영 설정 · 레벨테스트
 * URL: /admin/settings/levelTest
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: false, to: "/admin/settings/policies", tab: "이용 한도 설정" },
  { on: false, to: "/admin/settings/wrongNote", tab: "오답노트 설정" },
  { on: false, to: "/admin/settings/jokbo", tab: "족보 운영 설정" },
  { on: false, to: "/admin/settings/consulting", tab: "입시 컨설팅 설정" },
  { on: true, to: "/admin/settings/levelTest", tab: "레벨테스트 설정" },
  { on: false, to: "/admin/settings/aiFunctions", tab: "AI 기능 설정" },
];
const TR_LIST = [
  { text: "국어", value: "25" },
  { text: "수학", value: "30" },
  { text: "영어", value: "25" },
];

export default function AdminSettingLevelTest() {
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
        <div className="cm-section-title">레벨테스트 설정</div>
        <table>
          <tbody>
            <tr>
              <th>과목</th>
              <th>문항 수</th>
              <th>제한 시간(분)</th>
              <th>활성화</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>{it.text}</td>
                <td>
                  <input className="cm-input" style={{ width: "80px" }} type="number" defaultValue="15" />
                </td>
                <td>
                  <input className="cm-input" style={{ width: "80px" }} type="number" defaultValue={it.value} />
                </td>
                <td>
                  <label>
                    <input defaultChecked type="checkbox" />
                    {' '}사용
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="cm-row" style={{ marginTop: "16px" }}>
          <div className="cm-col">
            <b>레벨 재응시 허용 간격</b>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" }}>
              <input className="cm-input" style={{ width: "100px" }} type="number" defaultValue="30" />
              <span>일</span>
            </div>
          </div>
          <div className="cm-col">
            <b>레벨 단계</b>
            <select className="cm-input" style={{ marginTop: "6px" }} defaultValue="3단계 (하/중/상)">
              <option>3단계 (하/중/상)</option>
              <option>5단계</option>
            </select>
          </div>
        </div>
        <div style={{ marginTop: "14px" }}>
          <label>
            <input defaultChecked type="checkbox" />
            {' '}신규 가입 시 레벨테스트 필수 안내
          </label>
        </div>
        <div style={{ textAlign: "right", marginTop: "16px" }}>
          <button className="cm-btn cm-primary">저장</button>
        </div>
      </div>
    </>
  );
}
