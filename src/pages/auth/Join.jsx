import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * 회원가입 1단계 (이메일 인증)
 * URL: /join
 * 정의서: 정회_로그인·회원가입 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CARD_LIST = [
  { hasSpan: true, hasDesc: false, text: "이용약관 동의" },
  { hasSpan: true, hasDesc: false, text: "개인정보 처리방침 동의" },
  { hasSpan: false, hasDesc: true, text: "마케팅 정보 수신 동의" },
];

/* 팝업: ✕ 마케팅 정보 수신 약관 제1조 (목적) 이벤트 · 할인 소식 같은 광 */
function PopupModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>마케팅 정보 수신 약관</h3>
          <div style={{ whiteSpace: "pre-line", lineHeight: 1.8, maxHeight: "50vh", overflow: "auto", marginTop: "12px" }}>
            제1조 (목적) 이벤트 · 할인 소식 같은 광고성 정보를 보내기 위한 동의예요. 제2조 (보내는 방법) 앱 알림 · 이메일로 보내요. 밤 9시 ~ 아침 8시에는 보내지 않아요. 제3조 (철회) 마이페이지 › 알림 설정에서 언제든 끌 수 있어요.
          </div>
          <div style={{ textAlign: "right", marginTop: "14px" }}>
            <button className="cm-btn cm-primary cm-sm" onClick={onClose}>확인</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function Join() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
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
              <div className="cm-stepcircle cm-on">1</div>
              <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 650 }}>기본 정보</div>
            </div>
            <div style={{ width: "46px", height: "1.5px", background: "var(--line)", margin: "13px 2px 0" }}></div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
              <div className="cm-stepcircle">2</div>
              <div style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 500 }}>학교 정보</div>
            </div>
          </div>
          <div style={{ marginTop: "18px" }}>
            <h1 style={{ fontSize: "22px", marginBottom: "18px" }}>기본 정보 입력</h1>
            <div style={{ textAlign: "center", marginBottom: "18px" }}>
              <div style={{ width: "68px", height: "68px", borderRadius: "16px", background: "var(--info-bg)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px", margin: "0 auto 8px", color: "var(--muted)" }}>
                👤
              </div>
              <span className="cm-muted">프로필 사진 (선택)</span>
            </div>
            <b style={{ display: "block", marginBottom: "6px" }}>이름</b>
            {' '}
            <input className="cm-input" placeholder="홍길동" style={{ marginBottom: "16px" }} />
            {' '}
            <b style={{ display: "block", marginBottom: "6px" }}>아이디</b>
            <div style={{ display: "flex", gap: "8px" }}>
              <input className="cm-input" placeholder="영문, 숫자 포함 4~16자" style={{ flex: 1 }} />
              <button className="cm-btn cm-btn-outline" style={{ whiteSpace: "nowrap" }}>중복확인</button>
            </div>
            <div className="cm-auth-idmsg"></div>
            <div style={{ height: "16px" }}></div>
            <b style={{ display: "block", marginBottom: "6px" }}>이메일</b>
            <div style={{ marginBottom: "16px" }}>
              <div style={{ display: "flex", gap: "8px" }}>
                <input className="cm-input" placeholder="example@email.com" style={{ flex: 1 }} defaultValue="" />
                <button className="cm-btn cm-btn-outline" style={{ whiteSpace: "nowrap" }}>인증번호 전송</button>
              </div>
              <div></div>
            </div>
            <b style={{ display: "block", marginBottom: "6px" }}>비밀번호</b>
            {' '}
            <input className="cm-input" placeholder="8~20자, 영문·숫자·특수문자 포함" style={{ marginBottom: "16px" }} type="password" />
            {' '}
            <b style={{ display: "block", marginBottom: "6px" }}>비밀번호 확인</b>
            {' '}
            <input className="cm-input" placeholder="비밀번호를 다시 입력하세요" style={{ marginBottom: "18px" }} type="password" />
            <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", padding: "14px", marginBottom: "18px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 650, marginBottom: "8px" }}>
                <input type="checkbox" />
                전체 동의
              </label>
              <hr className="cm-sep" style={{ margin: "6px 0" }} />
              {CARD_LIST.map((it, i) => (
                <div key={i} className="cm-flex-between" style={{ padding: "4px 0" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <input type="checkbox" />
                    {it.hasSpan && (
                      <span style={{ color: "var(--bad)" }}>[필수]</span>
                    )}
                    {it.hasDesc && (
                      <span className="cm-muted">[선택]</span>
                    )}
                    {' '}{it.text}
                  </label>
                  <span className="cm-small-link" onClick={() => setModal('PopupModal')}>보기</span>
                </div>
              ))}
            </div>
            <button className="cm-btn cm-primary" style={{ width: "100%", marginBottom: "14px" }} onClick={() => navigate('/join/school')}>다음 단계</button>
            <div style={{ textAlign: "center", fontSize: "15px" }}>
              이미 계정이 있으신가요?{' '}
              <span className="cm-small-link" style={{ color: "var(--accent-text)" }} onClick={() => navigate('/login')}>로그인</span>
            </div>
          </div>
        </div>
      </div>
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
    </>
  );
}
