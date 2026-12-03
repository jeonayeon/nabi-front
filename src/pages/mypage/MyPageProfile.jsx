import { useState } from 'react';

/**
 * 내 정보 수정 (프로필·학교 정보·비밀번호 변경)
 * URL: /mypage/profile
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const LI_LIST = [
  { no: "1", title: "프로필 사진", desc: "사진을 바꾸거나 지울 수 있어요." },
  { no: "2", title: "닉네임 · 학교 · 학년", desc: "학교를 찾아 바꾸면 족보와 시험 일정이 내 학교에 맞춰져요." },
  { no: "3", title: "비밀번호", desc: "이메일 인증 후 새 비밀번호로 바꿔요." },
];
const LI_LIST_M = [
  { title: "○○고등학교", desc: "서울 ○○구" },
  { title: "○○고등학교", desc: "경기 ○○시" },
  { title: "○○여자고등학교", desc: "서울 ○○구" },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 내 정보 수정, 이렇게 써요 이 화면 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>내 정보 수정, 이렇게 써요</h2>
          <p className="cm-muted cm-small">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="cm-stack cm-s12" style={{ listStyle: "none", padding: "0px", margin: "14px 0px 0px" }}>
            {LI_LIST.map((it, i) => (
              <li key={i} className="cm-row cm-nowrap" style={{ alignItems: "flex-start" }}>
                <span className="cs-step-title" style={{ margin: "0px" }}>
                  <span className="cs-no">{it.no}</span>
                </span>
                <div>
                  <b>{it.title}</b>
                  <div className="cm-small cm-muted">{it.desc}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="cm-tiny cm-muted" style={{ marginTop: "12px" }}>안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.</p>
        </div>
        <div className="cm-modal-foot">
          <label className="cm-check cm-grow">
            <input type="checkbox" />
            다시 보지 않기
          </label>
          <button className="cm-btn cm-dark" type="button" onClick={onClose}>시작하기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 학교 찾기 학교 이름 2글자 이상으로 찾아요 ✕ 검색 ○○고등학교 서울  */
function PopupModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="학교 찾기" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>학교 찾기</h2>
            <p className="cm-desc">학교 이름 2글자 이상으로 찾아요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-row cm-nowrap" style={{ marginBottom: "12px" }}>
            <input className="cm-input" placeholder="예: ○○고" defaultValue="" />
            <button className="cm-btn cm-dark" type="button">검색</button>
          </div>
          <div className="cm-list">
            {LI_LIST_M.map((it, i) => (
              <div key={i} className="cm-li" style={{ padding: "10px 0px" }}>
                <div className="cm-grow">
                  <b>{it.title}</b>
                  <div className="cm-tiny cm-muted">{it.desc}</div>
                </div>
                <button className="cm-btn cm-sm" type="button">선택</button>
              </div>
            ))}
          </div>
          <p className="cm-tiny cm-muted" style={{ marginTop: "10px" }}>
            찾는 학교가 없나요?{' '}
            <button className="cm-ulink" type="button">직접 등록 요청</button>
          </p>
        </div>
      </section>
    </div>
    </>
  );
}

export default function MyPageProfile() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <circle className="cm-i-fill" cx="12" cy="8" r="4" />
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </svg>
            </span>
            <h1>내 정보 수정</h1>
            <button className="cm-guide-btn" data-page="PROFILE" type="button" onClick={() => setModal('GuideModal')}>
              <b>?</b>
              {' '}이용 방법
            </button>
          </div>
          <p className="cm-ph-desc">프로필과 학교 정보, 비밀번호를 바꿀 수 있어요</p>
        </div>
        <section className="cm-card cm-strong">
          <h2 className="cm-sec-title">프로필</h2>
          <div className="cm-row" style={{ gap: "16px", marginBottom: "16px" }}>
            <div aria-label="프로필 사진" style={{ width: "72px", height: "72px", borderRadius: "36px", border: "2px solid var(--cm-ink)" }}></div>
            <label className="cm-btn cm-sm" style={{ cursor: "pointer" }}>
              사진 바꾸기
              <input accept="image/*" style={{ display: "none" }} type="file" />
            </label>
          </div>
          <div className="cm-form-grid">
            <div className="cm-field">
              <label htmlFor="pf-nick">닉네임</label>
              <input className="cm-input" defaultValue="공부하는고1" />
              <span className="cm-help">30일에 한 번 바꿀 수 있어요</span>
            </div>
            <div className="cm-field">
              <label htmlFor="pf-mail">이메일</label>
              <input className="cm-input" readOnly defaultValue="example@email.com" />
              <span className="cm-help">로그인 아이디라 바꿀 수 없어요</span>
            </div>
          </div>
        </section>
        <section className="cm-card cm-strong">
          <h2 className="cm-sec-title">학교 정보</h2>
          <div className="cm-form-grid">
            <div className="cm-field">
              <label htmlFor="pf-level">학교급</label>
              <select className="cm-input" defaultValue="HIGH">
                <option value="MIDDLE">중학교</option>
                <option value="HIGH">고등학교</option>
              </select>
            </div>
            <div className="cm-field">
              <label htmlFor="pf-school">학교</label>
              <div className="cm-row cm-nowrap">
                <input className="cm-input" readOnly defaultValue="○○고등학교 · 서울 ○○구" />
                <button className="cm-btn" type="button" onClick={() => setModal('PopupModal')}>학교 찾기</button>
              </div>
              <span className="cm-help">바꾸면 우리 학교 족보도 새 학교로 바뀌어요 · 전학이 아니면 그대로 두세요</span>
            </div>
            <div className="cm-field">
              <label htmlFor="pf-grade">학년</label>
              <select className="cm-input" defaultValue="1">
                <option value="1">1학년</option>
                <option value="2">2학년</option>
                <option value="3">3학년</option>
              </select>
            </div>
          </div>
        </section>
        <section className="cm-card cm-strong">
          <div className="cm-between">
            <div>
              <h2 className="cm-sec-title" style={{ marginBottom: "4px" }}>비밀번호</h2>
              <p className="cm-small">
                <span style={{ letterSpacing: "2px" }}>●●●●●●●●</span>
                {' '}
                <span className="cm-muted">· 마지막 변경 3개월 전</span>
              </p>
            </div>
            <a className="cm-btn">비밀번호 재설정</a>
          </div>
          <p className="cm-tiny cm-muted" style={{ marginTop: "10px" }}>카카오 · 구글로 가입한 계정은 이 칸 대신 "○○로 가입한 계정이에요"가 보여요</p>
        </section>
        <section className="cm-card cm-strong cm-between">
          <div className="cm-grow">
            <h2 className="cm-sec-title" style={{ marginBottom: "4px" }}>입시 통계 활용 동의</h2>
            <p className="cm-small cm-muted">성적 · 학생부 분석 · 상담 기록을 이름 없이 비슷한 성적대 통계와 판정 개선에 써요 · 끄면 앞으로 쓰이지 않아요</p>
          </div>
          <label aria-label="입시 통계 활용 동의" className="cm-toggle">
            <input defaultChecked type="checkbox" />
            <span></span>
          </label>
        </section>
        <div className="cm-row" style={{ justifyContent: "flex-end" }}>
          <button className="cm-btn cm-primary" type="button">저장</button>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
    </>
  );
}
