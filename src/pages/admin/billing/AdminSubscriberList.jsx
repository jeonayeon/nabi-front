import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../../config';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';



/**
 * 구독·결제 현황 (구독 현황 + 결제 내역 통합)
 * URL: /admin/billing/subscribers
 */



const TAB_LIST = [
  { on: true, to: "/admin/billing/subscribers", tab: "구독·결제 현황" },
  { on: false, to: "/admin/billing/membership", tab: "요금제 관리" },
  { on: false, to: "/admin/billing/refunds", tab: "환불 처리" },
];



export default function AdminSubscriberList() {

  const [token, setToken] = useAtom(tokenAtom)

  const [membershipList, setMembershipList] = useState([])
  
  const navigate = useNavigate();


  // 1. 처음 화면 렌더링 되고 나서, 구독자 목록 조회
  const submit = () => {
    kaxios(token, setToken).post("/admin/membershipList", null

    ).then(res=> {
      console.log(res)
      return res.data
    }).then(data=> {
      setMembershipList(data.membershipList)
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    submit()
  }, [])



  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <rect className="cm-i-fill" height="3" width="18" x="3" y="9" />
                  <rect height="14" rx="2" width="18" x="3" y="5" />
                  <path d="M3 9h18M3 12h18M7 16h4" />
                </svg>
              </span>
              구독·결제 관리
            </h1>
          </div>
          <p>회원 구독 현황과 결제·환불을 관리합니다.</p>
        </div>
      </div>


      {/* 탭 */}
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
        ))}
      </div>


      <div className="cm-card">
        <div className="cm-section-title">구독·결제 현황</div>
        <table>
          <tbody>
            <tr>
              <th>회원명</th>
              <th>플랜</th>
              <th>시작일</th>
              <th>다음 결제일</th>
              <th>최근 결제일</th>
              <th>결제 금액</th>
              <th>상태</th>
            </tr>
            {membershipList.map(membership => (
              <tr key={membership.membershipUserId}>
                <td><b>{membership.name}</b></td>
                <td>프리미엄</td>
                <td>{membership.startAt}</td>
                <td>{membership.nextDate}</td>
                <td></td>
                <td></td>
                <td>
                  {/* {it.hasBadgeGood && (
                    <span className="cm-badge cm-badge-good">정상</span>
                  )}
                  {it.hasBadgeBad && (
                    <span className="cm-badge cm-badge-bad">결제 실패</span>
                  )} */}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}