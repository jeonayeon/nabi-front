import { useNavigate } from 'react-router-dom';

/**
 * 학교 목록
 * URL: /admin/school/list
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const INPUT_LIST = [
  { options: [{ text: "시·도 전체" }, { text: "서울" }, { text: "경기" }, { text: "인천" }, { text: "부산" }] },
  { options: [{ text: "시·군·구 전체" }, { text: "종로구" }, { text: "성동구" }, { text: "강남구" }, { text: "금천구" }] },
  { options: [{ text: "학교급 전체" }, { text: "중학교" }, { text: "고등학교" }] },
  { options: [{ text: "학교 유형 전체" }, { text: "일반고" }, { text: "특목고" }, { text: "자율고" }, { text: "특성화고" }] },
];
const TR_LIST = [
  { title: "가산중학교", text: "서울특별시 금천구", text2: "중학교 공립", text3: "2026.11.10" },
  { title: "한국디지털미디어고등학교", text: "경기도 안산시", text2: "고등학교 특성화고", text3: "2026.11.09" },
  { title: "서울고등학교", text: "서울특별시 서초구", text2: "고등학교 공립", text3: "2026.11.09" },
  { title: "대치중학교", text: "서울특별시 강남구", text2: "중학교 공립", text3: "2026.11.07" },
  { title: "경기과학고등학교", text: "경기도 성남시", text2: "고등학교 특수목적고", text3: "2026.11.06" },
  { title: "안산중학교", text: "경기도 안산시", text2: "중학교 공립", text3: "2026.11.05" },
];

export default function AdminSchoolList() {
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
          <p>서비스에 등록된 학교를 조회·등록·수정하고, 공공데이터와 동기화합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        <div className="cm-tab cm-on" onClick={() => navigate('/admin/school/list')}>학교 목록</div>
        <div className="cm-tab" onClick={() => navigate('/admin/jokbo/list')}>족보 관리</div>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>학교 목록</div>
          <div>
            <span className="cm-muted" style={{ marginRight: "12px" }}>마지막 갱신 2026.11.10 06:00</span>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }}>공공데이터 갱신</button>
            <button className="cm-btn cm-primary" onClick={() => navigate('/admin/school/list/regist')}>학교 등록</button>
          </div>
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
              <input className="cm-input" placeholder="학교명 검색" style={{ paddingLeft: "36px" }} />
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
              <th>학교명</th>
              <th>지역</th>
              <th>학교급·유형</th>
              <th>운영 상태</th>
              <th>최종 갱신일</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i} className="cm-click" onClick={() => navigate('/admin/school/detail')}>
                <td>
                  <b>{it.title}</b>
                </td>
                <td>{it.text}</td>
                <td>{it.text2}</td>
                <td>
                  <span className="cm-badge cm-badge-good">운영</span>
                </td>
                <td>{it.text3}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <nav aria-label="페이지" className="cm-pager ad-pager">
          <button aria-label="이전" disabled type="button">‹</button>
          <button className="cm-on" type="button">1</button>
          <button type="button">2</button>
          <button type="button">3</button>
          <button type="button">4</button>
          <button aria-label="다음" type="button">›</button>
        </nav>
      </div>
    </>
  );
}
