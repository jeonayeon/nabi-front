import { useNavigate } from 'react-router-dom';

/**
 * 학교 수정 — 학교 수정 화면과 같은 입력 칸 (지금 값이 채워진 상태로 열면 돼요)
 * URL: /admin/school/detail/modify
 * 정의서: 정회_관리자 탭 · 프로토타입은 등록 화면만 있어서 같은 모양을 써요.
 */

/* ---------- 더미 데이터 ---------- */
const CARD_LIST = [
  { title: "학교명", hasInput: true, hasInput2: false, hasDiv: true, hasTitle: false, hasInput3: false },
  {
    title: "학교급",
    hasInput: false,
    hasInput2: true,
    options: [{ text: "학교급 선택" }, { text: "중학교" }, { text: "고등학교" }],
    hasDiv: false,
    hasTitle: true,
    title2: "학교 유형",
    hasInput3: true,
    text: "학교 유형 선택",
    text2: "공립",
    text3: "사립",
    text4: "특성화고",
    text5: "특수목적고",
  },
  {
    title: "시·도",
    hasInput: false,
    hasInput2: true,
    options: [{ text: "시·도 선택" }, { text: "서울" }, { text: "경기" }, { text: "인천" }, { text: "부산" }],
    hasDiv: false,
    hasTitle: true,
    title2: "시·군·구",
    hasInput3: true,
    text: "시·군·구 선택",
    text2: "종로구",
    text3: "성동구",
    text4: "강남구",
    text5: "금천구",
  },
];

export default function AdminSchoolModify() {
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
        <div className="cm-tab" onClick={() => navigate('/admin/school/list')}>학교 목록</div>
        <div className="cm-tab" onClick={() => navigate('/admin/jokbo/list')}>족보 관리</div>
      </div>
      <div className="cm-card">
        <div className="cm-section-title">학교 신규 등록</div>
        {CARD_LIST.map((it, i) => (
          <div key={i} className="cm-row" style={{ marginBottom: "16px" }}>
            <div className="cm-col">
              <b>
                {it.title}{' '}
                <span style={{ color: "#c0493c" }}>*</span>
              </b>
              {it.hasInput && (
                <input className="cm-input" style={{ marginTop: "6px" }} />
              )}
              {it.hasInput2 && (
                <select className="cm-input" style={{ marginTop: "6px" }}>
                  {it.options.map((x, xi) => (
                    <option key={xi}>{x.text}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="cm-col">
              {it.hasDiv && (
                <div className="cm-row" style={{ alignItems: "flex-end" }}>
                  <div className="cm-col">
                    <b>
                      학교 코드{' '}
                      <span style={{ color: "#c0493c" }}>*</span>
                    </b>
                    <input className="cm-input" style={{ marginTop: "6px" }} />
                  </div>
                  <button className="cm-btn cm-btn-outline">중복 확인</button>
                </div>
              )}
              {it.hasTitle && (
                <b>
                  {it.title2}{' '}
                  <span style={{ color: "#c0493c" }}>*</span>
                </b>
              )}
              {it.hasInput3 && (
                <select className="cm-input" style={{ marginTop: "6px" }}>
                  <option>{it.text}</option>
                  <option>{it.text2}</option>
                  <option>{it.text3}</option>
                  <option>{it.text4}</option>
                  <option>{it.text5}</option>
                </select>
              )}
            </div>
          </div>
        ))}
        <b>
          학교 주소{' '}
          <span style={{ color: "#c0493c" }}>*</span>
        </b>
        <input className="cm-input" style={{ marginTop: "6px", marginBottom: "16px" }} />
        {' '}
        <b>
          운영 상태{' '}
          <span style={{ color: "#c0493c" }}>*</span>
        </b>
        <select className="cm-input" style={{ marginTop: "6px", maxWidth: "300px" }}>
          <option>운영</option>
          <option>휴교</option>
          <option>폐교</option>
        </select>
        <div style={{ textAlign: "right", marginTop: "20px" }}>
          <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }} onClick={() => navigate('/admin/school/list')}>취소</button>
          <button className="cm-btn cm-primary" onClick={() => navigate('/admin/school/list')}>등록</button>
        </div>
      </div>
    </>
  );
}
