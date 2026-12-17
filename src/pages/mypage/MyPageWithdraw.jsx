import { useAtom } from "jotai";
import { kaxios } from "../../config";
import { tokenAtom } from "../../atoms";
import { useNavigate } from "react-router-dom";
import { useState } from "react";



/**
 * 회원 탈퇴
 * URL: /mypage/withdraw
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */




export default function MyPageWithdraw() {

  const [withdrawReason, setWithdrawReason] = useState('')
  const [agreed, setAgreed] = useState(false)

  const [token, setToken] = useAtom(tokenAtom)

  const navigate = useNavigate()



  const withdraw = () => {
    kaxios(token, setToken).post("/withdraw", null, {
      params: {withdrawReason}
    }).then(res=> {
      // 탈퇴 시, 자동 로그아웃 처리
      setToken(null)
      kaxios(null, null).get("/logout")
      navigate("/")
    }).catch(err=> {
      console.log(err)
    })
  }




  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
              <path className="cm-i-fill" d="M6 3h10v18H6z" />
              <path d="M6 21V3h10v18M3 21h18M13 12h.01" />
              </svg>
            </span>
            <h1>회원 탈퇴</h1>
          </div>
          <p className="cm-ph-desc">탈퇴 전에 지워지는 정보와 남는 정보를 확인해요</p>
        </div>
        <div className="cm-card" style={{ borderColor: "var(--bad)" }}>
          <div className="cm-section-title" style={{ color: "var(--bad)" }}>회원 탈퇴 전 꼭 확인하세요</div>
          <ul style={{ margin: "10px 0 0 18px", fontSize: "15px", lineHeight: 1.9 }}>
            <li>탈퇴하면 내 정보·성적·학생부 기록·학습 기록이 모두 삭제되고 복구할 수 없어요</li>
            <li>이용 중인 프리미엄 구독은 즉시 종료되며, 남은 기간에 대해 환불되지 않아요</li>
            <li>보유 포인트 3,200P와 구매한 족보는 모두 사라져요</li>
            <li>작성한 1:1 문의, 동의 내역도 함께 삭제돼요</li>
          </ul>
        </div>
        <div className="cm-card">
          <b>
            탈퇴 사유{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>선택</span>
          </b>
          {' '}
          <select className="cm-input" style={{ marginTop: "6px" }} onChange={(e)=>setWithdrawReason(e.target.value)}>
            <option value="">선택 안 함</option>
            <option>서비스를 잘 이용하지 않아요</option>
            <option>원하는 기능이 없어요</option>
            <option>가격이 부담돼요</option>
            <option>다른 서비스를 이용해요</option>
            <option>기타</option>
          </select>
        </div>
        <div className="cm-card">
          <label style={{ display: "flex", alignItems: "flex-start", gap: "10px", cursor: "pointer" }}>
            <input style={{ marginTop: "3px" }} type="checkbox" checked={agreed} onChange={(e)=>setAgreed(e.target.checked)} />
            {' '}
            <span>위 내용을 모두 확인했으며, 탈퇴에 동의해요.</span>
          </label>
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ color: "var(--bad)" }} onClick={withdraw} disabled={!agreed}>회원 탈퇴</button>
          </div>
        </div>
      </div>
    </>
  );
}
