import { formatGrade, getScoreResults, latestMockGrade } from '../../api/scoreApi';
import { getTodayDate } from '../../api/todayApi';
import { baseUrl, kaxios } from '../../config';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { fcmMessageAtom, scoreRevisionAtom, tokenAtom } from '../../atoms';
import { memberAtom } from '../../atoms';
import NotiIcon from './NotiIcon';   // 알림 아이콘 공통 컴포넌트 (MyPageNotiList와 공유)
import useHeaderMembership from './useHeaderMembership';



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

// NotiIcon은 ../components/common/NotiIcon.jsx 로 분리됨 (MyPageNotiList와 공유)

function HeaderGrades({ token }) {
  const revision = useAtomValue(scoreRevisionAtom);
  const { pathname } = useLocation();
  const [scores, setScores] = useState(null);
  const today = getTodayDate();

  useEffect(() => {
    let active = true;
    // 여러 과목을 연속 저장할 때 마지막 변경 후 한 번만 갱신해요.
    const timer = setTimeout(() => {
      getScoreResults(token)
        .then(data => {
          if (active) setScores({ ...data, token, revision });
        })
        .catch(() => {
          if (active) setScores({ token, revision });
        });
    }, revision ? 250 : 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [token, revision, pathname, today]);

  const current = scores?.token === token && scores.revision === revision ? scores : null;
  const grade = (label, result, mock = false) => {
    const data = result?.value?.data;
    const failed = result?.status !== 'fulfilled' || (mock && data != null && !Array.isArray(data));
    const value = failed ? '-' : formatGrade(mock ? latestMockGrade(data ?? [], today) : data);
    const text = !current ? '조회 중' : failed ? '조회 실패' : value === '-' ? '미등록' : value;
    return (
      <span>
        {label}
        <b className={value === '-' ? 'hd-muted' : ''}>{text}</b>
      </span>
    );
  };
  return (
    <Link className="hd-grades" to="/mypage/grade" title="성적 관리">
      {grade('내신 평균', current?.school)}
      {grade('모의고사 평균', current?.mock, true)}
    </Link>
  );
}

function HeaderCredits({ membership }) {
  const { loading, error, credits } = membership;
  const text = loading ? '조회 중' : error || !Number.isFinite(credits)
    ? '조회 실패' : credits.toLocaleString('ko-KR') + 'C';
  return (
    <Link className="hd-pchip hd-credits" to="/mypage/membership"
      aria-label={`보유 AI 크레딧 ${text}, 이용권 관리`} title="AI 크레딧 및 이용권 관리">
      <span className="hd-p">
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M13 2 4 14h7l-1 8 10-12h-7z" />
        </svg>
      </span>
      <span aria-live="polite">{text}</span>
    </Link>
  );
}

// UserLayout.jsx도 맞춰서 바꿔야 함
export default function Header({ guest = false }) {

  const { pathname, search } = useLocation();

  const navCls = (key) => 'cm-navitem' + (NAV_MATCH[key].some((p) => pathname.startsWith(p)) ? ' cm-on' : '');
  const navigate = useNavigate();

  // 로그인 여부를 헤더에서 직접 확인해서 해당하는 케이스로 보낸다
  const accessToken = useAtomValue(tokenAtom)
  const isLogin = !!accessToken

  const isAdmin = pathname.startsWith('/admin')

  const member = useAtomValue(memberAtom)

  const membership = useHeaderMembership(isAdmin ? null : accessToken);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => { setMenuOpen(false); }, [pathname, search]);
  useEffect(() => {
    if (!menuOpen) return;
    const close = event => {
      if (event.key === 'Escape' || (event.type === 'pointerdown' && !menuRef.current?.contains(event.target))) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [menuOpen]);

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


  // 알림
  const [fcmMessage, setFcmMessage] = useAtom(fcmMessageAtom)
  const [fcmNoticeList, setFcmNoticeList] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null)   // 바깥 클릭 감지용 — 종+드롭다운을 감싸는 div에 붙임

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



  //   2) 종 아이콘 클릭할 때, 모달 열고/닫기 (닫혀있던 경우엔 목록도 새로 가져옴)
  const fcmNoticeClick = () => {
    if (!notifOpen) getFcmNoticeList()
    setNotifOpen(!notifOpen)
  }

  //   2-1) 드롭다운 바깥을 누르면 자동으로 닫히게
  //       notifRef가 가리키는 영역 밖에서 마우스 다운이 일어나면 닫음
  useEffect(() => {
    if (!notifOpen) return
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [notifOpen])

  //   2-2) 모두 읽음 처리 — 드롭다운/알림 내역에서 호출
  const confirmAll = () => {
    kaxios(accessToken, setToken).post("/member/fcmNoticeAllConfirm")
      .then(res => {
        if (res.data === true) {
          setFcmNoticeList([])
          setUnreadCount(0)
        }
      }).catch(err => console.log(err))
  }


  //   3) 새 알림이 실시간으로 올 때
  //      setUnreadCount(prev => prev + 1) 처럼 함수형으로 써야 짧게 2개 연속 올 때 카운트 유실 없음
  useEffect(()=> {
    if (fcmMessage) {
      setUnreadCount(prev => prev + 1)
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
      <header id="cm-app-header" className={isAdmin ? '' : 'hd-member'}>
        <div ref={menuRef} style={{ display: "flex", alignItems: "center" }}>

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
          <button className="hd-menu-button" type="button" aria-label="메뉴"
            aria-controls="hd-member-nav" aria-expanded={menuOpen}
            onClick={() => setMenuOpen(open => !open)}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
          )}
          {!isAdmin && (
          <nav className="cm-mainnav" id="hd-member-nav" onClick={event => {
            if (event.target.closest('.cm-dropdown a, a[href]')) setMenuOpen(false);
          }}>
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


        {!isAdmin && <HeaderGrades token={accessToken} />}

        {!isAdmin && <HeaderCredits membership={membership} />}

        {/* 4. 알림 */}
        <div aria-label="알림" className="cm-bell" onClick={fcmNoticeClick} ref={notifRef}>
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
                  {/* 모두 읽음 버튼 — 안 읽은 알림이 있을 때만 표시 */}
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className="cm-btn cm-sm cm-ghost"
                      style={{ marginLeft: 'auto', fontSize: 12, padding: '2px 8px' }}
                      onClick={(e) => { e.stopPropagation(); confirmAll(); }}
                    >
                      모두 읽음
                    </button>
                  )}
                </div>
                <div className="nt-list">
                  {fcmNoticeList.length === 0 ? (
                    <p className="cm-muted" style={{ padding: '28px 0', textAlign: 'center', fontSize: '14px', margin: 0 }}>
                      모든 알림을 확인했어요
                    </p>
                  ) : (
                    <>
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
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>




        {/* 6. 프로필 사진/이름 */}
        {/* 관리자 계정이면 어느 페이지에 있든 대시보드로, 일반 유저는 마이페이지 프로필로 이동 */}
        {/* isAdmin(URL 기반)과 달리 role로 체크해야 관리자가 /today 같은 일반 화면에 있을 때도 올바르게 동작 */}
        <div className="cm-mypage" style={{ cursor: "pointer" }} onClick={() => navigate(member?.role === 'ADMIN' ? '/admin/dashboard' : '/mypage/profile')}>
          <div className="hd-profile">
            {membership.premium && (
              <svg className="hd-cap" role="img" aria-label="프리미엄" viewBox="0 0 36 24">
                <path fill="#C66450" d="M8 10v7q10 7 20 0v-7Z" />
                <path fill="#E5806C" stroke="white" strokeWidth="1.4" d="M1 8 18 1l17 7-17 7Z" />
                <path d="m18 8 13 2v8" stroke="#863F30" strokeWidth="1.5" fill="none" />
                <path d="m31 16-2 6h4Z" fill="#C66450" />
              </svg>
            )}
            <img alt="" src={member?.profileImg ? `${baseUrl}/image/pupload?filename=${member?.profileImg}`
                                      : "/person.svg"}
              className="cm-avatar" id="cm-head-avatar"
              width="35px" style={{ borderRadius: "50%", objectFit: "cover" }} />
          </div>
          <span title={member?.name}>{member?.name}</span>
        </div>

      </div>
      </header>
      )}

    </>
  );
}