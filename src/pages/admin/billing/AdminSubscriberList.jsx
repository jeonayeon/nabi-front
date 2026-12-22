import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../../config';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import Pager from '../../../components/common/admin_paging/Pager';
import usePagination from '../../../components/common/admin_paging/usePagination';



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

  const [orders, setOrders] = useState([])
  useEffect(() => {
    if (!token) return;
    kaxios(token, setToken).get("/admin/toss-test-orders")
      .then(res => setOrders(res.data)).catch(() => setOrders(null))
  }, [token, setToken])

  const [membershipList, setMembershipList] = useState([])

  const { page, setPage, allPage, pageBtn, applyPageInfo } = usePagination()
  
  const navigate = useNavigate();


  // 1. 처음 화면 렌더링 되고 나서, 구독자 목록 조회
  const submit = () => {
    kaxios(token, setToken).post("/admin/membershipList", null, {
      params: {page}
    }).then(res=> {
      return res.data
    }).then(data=> {
      setMembershipList(data.membershipList)
      applyPageInfo(data.pageInfo)
    }).catch(() => setMembershipList([]))
  }

  useEffect(()=> {
    submit()
  }, [page])


  const fmtDate = (str) => {
    if (!str) return '';
    const d = new Date(str);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())}`;
  };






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
              <th>결제 금액</th>
              <th>상태</th>
            </tr>
            {membershipList.map(membership => (
              <tr key={membership.membershipUserId}>
                <td><b>{membership.memberName}</b></td>
                <td>{membership.membershipType === "PREMIUM" ? "프리미엄" : membership.membershipType} {membership.tossTest && "· 테스트"}</td>
                <td>{fmtDate(membership.startAt)}</td>
                <td>{fmtDate(membership.nextPayAt)}</td>
                <td>{membership.membershipPrice?.toLocaleString()}원</td>
                <td>
                  {(membership.status === 'ACTIVE' || membership.status === 'SUCCESS') && (
                    <span className="cm-badge cm-badge-good">{membership.cancelAt ? "해지 예정" : membership.endAt && new Date(membership.endAt) <= new Date() ? "만료" : "정상"}</span>
                  )}
                  {membership.status === 'CANCEL' && (
                    <span className="cm-badge cm-badge-bad">취소</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <Pager page={page} setPage={setPage} allPage={allPage} pageBtn={pageBtn} />
        
      </div>
      <section className="cm-card" style={{ overflowX: "auto" }}>
        <h2 className="cm-section-title">토스 테스트 주문 · 최근 100건</h2>
        <p>실제 청구 0원 · 운영 매출 제외</p>
        {!orders ? <p>주문 조회 실패</p> : !orders.length ? <p>주문 없음</p> : (
          <table className="cm-table">
            <thead><tr><th>주문번호</th><th>일시</th><th>이용권</th><th>수단</th><th>주문 금액</th><th>상태</th></tr></thead>
            <tbody>{orders.map(order => (
              <tr key={order.historyId}>
                <td>{order.orderNo}</td><td>{(order.paidAt || order.createdAt)?.replace("T", " ").slice(0,19)}</td>
                <td>{order.membershipName} {order.durationMonths}개월</td>
                <td>{order.cardName} **** {order.cardLast}</td><td>{order.amount.toLocaleString()}원</td>
                <td>{order.type === "REFUND" && "취소 요청 · "}{{SUCCESS:"승인", PENDING:"결과 확인 중", FAILED:"실패", CANCELED:"취소"}[order.status] || order.status}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </section>
    </>
  );
}