import { baseUrl, kaxios } from '../../config';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { fcmMessageAtom, tokenAtom } from '../../atoms';
import { memberAtom } from '../../atoms';



/**
 * 공통 헤더 — 정의서: 정회_헤더 탭
 * - 로그인 전(랜딩)에는 guest 모드: 로그인 · 무료로 시작하기 버튼
 * - 메뉴 활성 표시는 주소로 정함, 알림 창은 종 아이콘을 누르면 열고 닫음
 */


const NAV_MATCH = {
  today: ['/today'],
  solve: ['/problems'],
  naesin: ['/naesinPlaner'],
  jeongsi: ['/jeongsiPlaner'],
  record: ['/records', '/level-test'],
  jokbo: ['/jokbo'],
  consult: ['/consult'],
};

/* ── category → 프론트 그룹 ── */
const CATEGORY_GROUP = {
  PLAN: 'study',
  AI: 'study',
  JOKBO: 'study',
  CONSULT: 'study',
  PAYMENT: 'payment',
  REPORT: 'inquiry',
  CERT: 'inquiry',
  NOTICE: 'notice',
  SYSTEM: 'notice',
};

/* ── 그룹별 아이콘 ── */
function NotiIcon({ group }) {
  const base = { fill: 'none', height: 18, width: 18, stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: 1.8, viewBox: '0 0 24 24' };

  if (group === 'study') {
    return (
      <svg aria-hidden="true" {...base}>
        <circle className="cm-i-fill" cx="12" cy="12" r="8.5" />
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </svg>
    );
  }
  if (group === 'payment') {
    return (
      <svg aria-hidden="true" {...base}>
        <rect className="cm-i-fill" height="3" width="18" x="3" y="9" />
        <rect height="14" rx="2" width="18" x="3" y="5" />
        <path d="M3 9h18M3 12h18M7 16h4" />
      </svg>
    );
  }
  if (group === 'inquiry') {
    return (
      <svg aria-hidden="true" {...base}>
        <rect className="cm-i-fill" height="13" rx="2" width="18" x="3" y="5.5" />
        <rect height="13" rx="2" width="18" x="3" y="5.5" />
        <path d="M3.5 7l8.5 6 8.5-6" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" {...base}>
      <path className="cm-i-fill" d="M4 10v4h3l8 4V6l-8 4z" />
      <path d="M4 10v4h3l8 4V6l-8 4zM7 14l1 5h3l-1-4M18 9a3 3 0 0 1 0 6" />
    </svg>
  );
}



// UserLayout.jsx도 맞춰서 바꿔야 함

export default function Header({ guest = false }) {

  const { pathname } = useLocation();

  const navCls = (key) => 'cm-navitem' + (NAV_MATCH[key].some((p) => pathname.startsWith(p)) ? ' cm-on' : '');
  const navigate = useNavigate();

  // 로그인 여부를 헤더에서 직접 확인해서 해당하는 케이스로 보낸다
  const accessToken = useAtomValue(tokenAtom)
  const isLogin = !!accessToken

  const isAdmin = pathname.startsWith('/admin')

  const member = useAtomValue(memberAtom)

  const [point, setPoint] = useState(0)

  // 토큰 갱신용 - kaxios가 토큰 만료 시 새 토큰을 저장할 때 씀
  const setToken = useSetAtom(tokenAtom);

  // 상담 기록 - 가장 최근 상담 방으로 이동, 상담이 없으면 상담 시작 화면으로
  const goLatestConsult = () => {
    kaxios(accessToken, setToken).get('/consult/list')
      .then((res) => {
        const latest = res.data?.[0]; // 목록은 최신순이라 0번이 가장 최근 상담
        navigate(latest ? `/consult/${latest.consultId}` : '/consult/setup');
      })
      .catch((err) => {
        console.log('상담 목록 불러오기 오류', err);
        navigate('/consult/setup'); // 실패해도 상담 화면은 들어갈 수 있게
      });
  };


  // 포인트
  const handlePoint = () => {
    kaxios(accessToken, setToken).post("/header/point")
    .then(res=> {
      return res.data
    }).then(data=> {
      setPoint(data)
    }).catch(err=> {
      console.log(err)
    })
  }

  useEffect(()=> {
    if (isLogin) handlePoint()
  }, [])


  // 알림
  const [fcmMessage, setFcmMessage] = useAtom(fcmMessageAtom)
  const [fcmNoticeList, setFcmNoticeList] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [notifOpen, setNotifOpen] = useState(false);

  //   1) 처음 화면 열릴 때, 읽지 않은 알림 목록 + 개수 가져오기
  const getFcmNoticeList = () => {
    kaxios(accessToken, setToken).post("/member/fcmNoticeList")
        .then(res=> {
          setFcmNoticeList(res.data)
          setUnreadCount(res.data.length)
        }).catch(err=> {
          console.log(err)
        })
  }

  useEffect(()=> {
    if (isLogin) getFcmNoticeList()
  }, [])

  /* 5개까지만 보여주고 나머지는 더보기 */
  const [showAll, setShowAll] = useState(false)
  const showFive = showAll ? fcmNoticeList : fcmNoticeList.slice(0, 5)



  //   2) 종 아이콘 클릭할 때, 모달 열고 읽지 않은 알림 목록 가져오기
  const fcmNoticeClick = () => {
    if (unreadCount === 0) return
    if (!notifOpen) getFcmNoticeList()
    setNotifOpen(!notifOpen)
  }


  //   3) 새 알림이 실시간으로 올 때
  useEffect(()=> {
    if (fcmMessage) {
      setUnreadCount(unreadCount+1)
      setFcmMessage(null)
    }
  }, [fcmMessage])


  //   4) 알림 목록에서 확인하고 클릭할 때
  const confirm = (fcmNotice) => {
    kaxios(accessToken, setToken).post("/member/fcmNoticeConfirm", null, {
      params: {notiId : fcmNotice.notiId}
    }).then(res=> {
      if (res.data === true) {
        setFcmNoticeList(fcmNoticeList.filter(f=> f.notiId != fcmNotice.notiId))
        setUnreadCount(prev => prev - 1)
        if (fcmNotice.linkUrl) navigate(fcmNotice.linkUrl)
      }
    }).catch(err=> {
      console.log(err)
    })
  }


  const fmtDate = (str) => {
  if (!str) return '';
  const d = new Date(str);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };



  return (

    <>
      {!isLogin && (
        <header id="cm-app-header">

            {/* 1. 로고 */}
            <div className="cm-hd-logo" style={{ cursor: "pointer" }} onClick={() => navigate('/')}>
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

            {/* 2. 필터 */}
            <nav className="cm-lpnav">{/* 랜딩에서만 보이는 메뉴(CSS가 숨김) */}
              <a>주요 기능</a>
              <a>고민 해결</a>
              <a>이용 방법</a>
              <a>후기</a>
            </nav>

            <div className="cm-headright" >
              {/* 3. 로그인/회원가입 */}
              <div className="cm-headright" id="cm-head-right-guest">
                <button className="cm-btn cm-sm hd-login" onClick={() => navigate('/login')}>로그인</button>
                <button className="cm-btn cm-sm hd-start" onClick={() => navigate('/join')}>무료로 시작하기</button>
              </div>
            </div>

        </header>
      )}





      {isLogin && (
      <header id="cm-app-header">
        <div style={{ display: "flex", alignItems: "center" }}>

          {/* 1. 로고 */}
          <div style={{ display: "flex", alignItems: "center" }}>
            <div className="cm-hd-logo" style={{ cursor: "pointer" }} onClick={() => navigate('/')}>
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
          </div>


          {/* 2. 필터 */}
          {!isAdmin && (
          <nav className="cm-mainnav">
            <div className={navCls('today')} id="cm-nav-today">
              <Link to="/today">오늘의 학습</Link>
            </div>

            <div className={navCls('solve')} id="cm-nav-solve">
              <a className="cm-nav-top">
                문제풀이{' '}
                <span className="cm-caret">▾</span>
              </a>
              <div className="cm-dropdown">
                <div className="cm-dropdown-inner">
                  <Link to="/problems/naesin/today">내신·학교 시험</Link>
                  {' '}
                  <Link to="/problems/jeongsi/today">수능·모의고사</Link>
                  {' '}
                  <Link to="/problems/general">일반</Link>
                </div>
              </div>
            </div>

            <div className={navCls('naesin')} id="cm-nav-naesin">
              <Link to="/naesinPlaner/week">내신플랜</Link>
            </div>

            <div className={navCls('jeongsi')} id="cm-nav-jeongsi">
              <Link to="/jeongsiPlaner/week">정시플랜</Link>
            </div>

            <div className={navCls('record')} id="cm-nav-record">
              <a className="cm-nav-top">
                학습 기록{' '}
                <span className="cm-caret">▾</span>
              </a>
              <div className="cm-dropdown">
                <div className="cm-dropdown-inner">
                  <Link to="/records/history">풀이 내역</Link>
                  {' '}
                  <Link to="/records/wrong-notes">오답노트</Link>
                  {' '}
                  <Link to="/records/weakness">약점 분석</Link>
                  {' '}
                  <Link to="/records/grades">성적 분석</Link>
                  {' '}
                  <Link to="/level-test">레벨테스트</Link>
                </div>
              </div>
            </div>

            <div className={navCls('jokbo')} id="cm-nav-jokbo">
              <a className="cm-nav-top">
                족보{' '}
                <span className="cm-caret">▾</span>
              </a>
              <div className="cm-dropdown">
                <div className="cm-dropdown-inner">
                  <Link to="/jokbo?tab=list">족보 목록</Link>
                  {' '}
                  <Link to="/jokbo?tab=owned">보유 중인 족보</Link>
                  {' '}
                  <Link to="/jokbo?tab=trend">오답·출제 경향</Link>
                  {' '}
                  <Link to="/jokbo?tab=mine">내가 올린 자료</Link>
                </div>
              </div>
            </div>

            <div className={navCls('consult')} id="cm-nav-consult">
              <a className="cm-nav-top">
                입시 컨설팅{' '}
                <span className="cm-caret">▾</span>
              </a>
              <div className="cm-dropdown">
                <div className="cm-dropdown-inner">
                  <Link to="/consult/setup">입시 상담</Link>
                  {' '}
                  <a onClick={goLatestConsult} style={{ cursor: "pointer" }}>상담 기록</a>
                  {' '}
                  <Link to="/consult/roadmap?type=susi">입시 로드맵</Link>
                  {' '}
                  <Link to="/consult/stats">비슷한 성적대 통계</Link>
                  {' '}
                  <Link to="/consult/result">합격 결과 입력</Link>
                </div>
              </div>
            </div>
          </nav>
          )}
        </div>



        <div className="cm-headright" id="cm-head-right-user">


        {/* 3. 포인트 */}
        {!isAdmin && (
        <div className="hd-pchip" title="포인트" onClick={() => navigate('/mypage/point')}>
          <span className="hd-p">P</span>
          <span>{point}</span>
        </div>
        )}


        {/* 4. 알림 */}
        <div aria-label="알림" className="cm-bell" onClick={fcmNoticeClick}>
          <svg aria-hidden="true" fill="none" height="17" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 24 24" width="17">
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          {unreadCount > 0 && <div className="cm-dot" style={{ display: "flex" }}>{unreadCount}</div>}
          {notifOpen && (
            <div className="cm-dropdown" onClick={(e) => e.stopPropagation()} style={{ display: "block", left: "50%", right: "auto", transform: "translateX(-50%)" }}>
              <div className="cm-dropdown-inner" id="cm-notif-inner" style={{ width: "340px" }}>
                <div className="nt-head">
                  <b>알림</b>
                  <span className="nt-unread">
                    안 읽은 알림{' '}
                    <b>{unreadCount}</b>
                  </span>
                </div>
                <div className="nt-list">
                  {showFive.map(fcmNotice => {
                    const group = CATEGORY_GROUP[fcmNotice.category] || 'notice';
                    return (
                      <button className="nt-li" type="button" key={fcmNotice.notiId} onClick={() => confirm(fcmNotice)}>
                        <span className="cm-line-item">
                          <NotiIcon group={group} />
                        </span>
                        {' '}
                        <span className="nt-body">
                          <span className="nt-top">
                            <b className="nt-title">{fcmNotice.title}</b>
                            <span className="nt-time">{fmtDate(fcmNotice.createdAt)}</span>
                          </span>
                          <span className="nt-sub">{fcmNotice.content}</span>
                        </span>
                        {' '}
                        <span className="nt-dot" onClick={(e) => { e.stopPropagation(); confirm(fcmNotice); }}></span>
                      </button>
                    );
                  })}

                  {/* 더보기 버튼 */}
                  {fcmNoticeList.length > 5 && (
                    <button
                      className="cm-btn cm-sm cm-ghost"
                      style={{ width: '100%', marginTop: 8 }}
                      type="button"
                      onClick={() => setShowAll(prev => !prev)}
                    >
                      {showAll ? '접기 ▲' : `더보기 (${fcmNoticeList.length - 5}) ▼`}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>




        {/* 5. 프리미엄 여부
        {`${member?.membership === 'PREMINUM'}` && (
            <div className="cm-premium" id="cm-premium-badge" style={{ cursor: "pointer" }} onClick={() => navigate('/mypage/membership')}>
            프리미엄</div>
        )} */}

        {/* 6. 프로필 사진/이름 */}
        <div className="cm-mypage" style={{ cursor: "pointer" }} onClick={() => navigate(isAdmin ? '/admin/dashboard' : '/mypage/profile')}>
          <img src={member?.profileImg ? `${baseUrl}/image/pupload?filename=${member?.profileImg}`
                                      : "/person.svg"}
              className="cm-avatar" id="cm-head-avatar"
              width="35px" style={{ borderRadius: "50%", objectFit: "cover" }} />
          {' '}
          <span>{member?.name}</span>
        </div>

      </div>
      </header>
      )}

    </>
  );
}