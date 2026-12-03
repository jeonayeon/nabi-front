import { useNavigate } from 'react-router-dom';

/**
 * 회원가입 학교 정보 입력
 * URL: /join/school
 * 정의서: 정회_로그인·회원가입 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CHIP_LIST = [
  { on: false, chip: "중1" },
  { on: false, chip: "중2" },
  { on: false, chip: "중3" },
  { on: true, chip: "고1" },
  { on: false, chip: "고2" },
  { on: false, chip: "고3" },
];

export default function JoinSchool() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-authwrap" style={{ maxWidth: "480px" }}>
        <div className="cm-card" style={{ padding: "36px 34px" }}>
          <div className="cm-hd-logo" style={{ marginBottom: "22px", cursor: "pointer" }} onClick={() => navigate('/')}>
            <svg aria-hidden="true" className="cm-hd-logo-mark" height="30" viewBox="0 0 48 48" width="30">
              <path d="M24 14c-4.5-4-11-5.5-18.5-4.8v26c7.5-.7 14 .8 18.5 4.8z" fill="#C66450" />
              <path d="M24 14c4.5-4 11-5.5 18.5-4.8v26c-7.5-.7-14 .8-18.5 4.8z" fill="#E5806C" />
              <path d="M10 15.5c3.6-.2 6.8.4 9.6 1.8M10 21c3.6-.2 6.8.4 9.6 1.8M10 26.5c3.6-.2 6.8.4 9.6 1.8" opacity=".6" stroke="#fff" strokeLinecap="round" strokeWidth="1.8" />
              <path d="M38 15.5c-3.6-.2-6.8.4-9.6 1.8M38 21c-3.6-.2-6.8.4-9.6 1.8" opacity=".7" stroke="#fff" strokeLinecap="round" strokeWidth="1.8" />
              <path d="M24 14l-2.6-6M24 14l2.6-6" stroke="#C66450" strokeLinecap="round" strokeWidth="2.2" />
              <circle cx="21" cy="6.8" fill="#C66450" r="2" />
              <circle cx="27" cy="6.8" fill="#E5806C" r="2" />
            </svg>
            나비
          </div>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", marginBottom: "4px" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
              <div className="cm-stepcircle cm-done">✓</div>
              <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 500 }}>기본 정보</div>
            </div>
            <div style={{ width: "46px", height: "1.5px", background: "var(--accent)", margin: "13px 2px 0" }}></div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
              <div className="cm-stepcircle cm-on">2</div>
              <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 650 }}>학교 정보</div>
            </div>
          </div>
          <div style={{ marginTop: "18px" }}>
            <h1 style={{ fontSize: "22px", marginBottom: "6px" }}>학교 정보 입력</h1>
            <p className="cm-muted" style={{ marginBottom: "18px" }}>다니고 있는 학교와 학년을 알려주세요.</p>
            <b style={{ display: "block", marginBottom: "6px" }}>학교</b>
            <div style={{ display: "flex", gap: "8px", marginBottom: "18px" }}>
              <input className="cm-input" placeholder="학교 이름 2글자 이상 입력 (예: 서울고)" defaultValue="" />
              <button className="cm-btn cm-btn-outline" style={{ whiteSpace: "nowrap" }}>검색</button>
            </div>
            <b style={{ display: "block", marginBottom: "8px" }}>학년</b>
            <div className="cm-grid3" style={{ gap: "8px", marginBottom: "22px" }}>
              {CHIP_LIST.map((it, i) => (
                <div key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`} style={{ justifyContent: "center" }}>{it.chip}</div>
              ))}
            </div>
            <div style={{ display: "flex", gap: "10px", marginBottom: "14px" }}>
              <button className="cm-btn cm-btn-outline" style={{ flex: 1 }}>이전</button>
              <button className="cm-btn cm-primary" style={{ flex: 1 }} onClick={() => navigate('/join/success')}>가입하기</button>
            </div>
            <div style={{ textAlign: "center" }}>
              <span className="cm-small-link" onClick={() => navigate('/join/success')}>학교 정보 나중에 입력하기</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
