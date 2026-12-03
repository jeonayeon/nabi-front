import { useNavigate } from 'react-router-dom';

/**
 * 레벨테스트 문제 등록 · 정의서에 없는 URL(프로토타입에 있음)
 * URL: /admin/problemDb/levelTest
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const STAT_BOX_LIST = [
  { desc: "전체", hilite: "5문항" },
  { desc: "사용 중", hilite: "4문항" },
  { desc: "미사용", hilite: "1문항" },
];
const INPUT_LIST = [
  { options: [{ text: "과목 전체" }, { text: "국어" }, { text: "수학" }, { text: "영어" }] },
  {
    options: [
      { text: "학년 전체" },
      { text: "중1" },
      { text: "중2" },
      { text: "중3" },
      { text: "고1" },
      { text: "고2" },
      { text: "고3" },
    ],
  },
  { options: [{ text: "유형 전체" }, { text: "객관식" }, { text: "서술형" }] },
  { options: [{ text: "출제 여부 전체" }, { text: "출제됨" }, { text: "미출제" }] },
];
const TR_LIST = [
  {
    desc: "LQ-118",
    text: "이차방정식의 판별식 활용",
    text2: "수학 · 중3",
    text3: "객관식",
    text4: "3",
    text5: "2026.11.28",
    hasBadgeGood: true,
    hasBadgeSoft: false,
  },
  {
    desc: "LQ-117",
    text: "부정관사와 정관사 구분",
    text2: "영어 · 중2",
    text3: "객관식",
    text4: "2",
    text5: "2026.11.27",
    hasBadgeGood: true,
    hasBadgeSoft: false,
  },
  {
    desc: "LQ-116",
    text: "광합성과 세포호흡 비교 서술",
    text2: "과학 · 고1",
    text3: "서술형",
    text4: "4",
    text5: "2026.11.25",
    hasBadgeGood: false,
    hasBadgeSoft: true,
  },
  {
    desc: "LQ-115",
    text: "조선 후기 실학 사상가",
    text2: "사회 · 중3",
    text3: "단답형",
    text4: "3",
    text5: "2026.11.24",
    hasBadgeGood: true,
    hasBadgeSoft: false,
  },
  {
    desc: "LQ-114",
    text: "일차부등식의 해 구하기",
    text2: "수학 · 중2",
    text3: "객관식",
    text4: "2",
    text5: "2026.11.20",
    hasBadgeGood: true,
    hasBadgeSoft: false,
  },
];

export default function AdminLevelTestProblem() {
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
          <p>학교별 업로드 문제를 검수하고, 레벨테스트용 문제를 직접 작성해 등록합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        <div className="cm-tab" onClick={() => navigate('/admin/problemDb/list')}>문제 검수</div>
        <div className="cm-tab cm-on" onClick={() => navigate('/admin/problemDb/levelTest')}>레벨테스트 문제 등록</div>
      </div>
      <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(3,1fr)", margin: "16px 0" }}>
        {STAT_BOX_LIST.map((it, i) => (
          <div key={i} className="cm-stat-box">
            <div className="cm-muted">{it.desc}</div>
            <div className="cm-number">
              <span className="cm-hilite">{it.hilite}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>레벨테스트 문제 목록</div>
          <button className="cm-btn cm-primary">+ 문제 등록</button>
        </div>
        <div className="cm-f-panel ad-fp">
          <div className="cm-f-top">
            <div className="cm-search-box">
              <span className="cm-ic">
                <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <input className="cm-input" placeholder="문제ID·제목 검색" style={{ paddingLeft: "36px" }} />
            </div>
          </div>
          <div className="cm-f-row">
            {INPUT_LIST.map((it, i) => (
              <select key={i} className="cm-input">
                {it.options.map((x, xi) => (
                  <option key={xi}>{x.text}</option>
                ))}
              </select>
            ))}
          </div>
        </div>
        <table>
          <tbody>
            <tr>
              <th>문제ID·제목</th>
              <th>과목·학년</th>
              <th>유형</th>
              <th>난이도</th>
              <th>등록일</th>
              <th>출제 여부</th>
              <th>관리</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>
                  <span className="cm-muted">{it.desc}</span>
                  <div style={{ fontWeight: 600 }}>{it.text}</div>
                </td>
                <td>{it.text2}</td>
                <td>{it.text3}</td>
                <td>{it.text4}</td>
                <td>{it.text5}</td>
                <td>
                  {it.hasBadgeGood && (
                    <span className="cm-badge cm-badge-good">사용</span>
                  )}
                  {it.hasBadgeSoft && (
                    <span className="cm-badge cm-badge-soft">미사용</span>
                  )}
                </td>
                <td>
                  <button className="cm-btn cm-sm cm-btn-outline" style={{ marginRight: "6px" }}>수정</button>
                  <button className="cm-btn cm-sm cm-btn-outline" style={{ color: "var(--bad)" }}>삭제</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
