import { baseUrl, kaxios } from '../../config';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAtomValue, useSetAtom } from 'jotai'
import { tokenAtom } from '../../atoms';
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
  record: ['/records'],
  jokbo: ['/jokbo'],
  consult: ['/consult'],
};





// UserLayout.jsx도 맞춰서 바꿔야 함

export default function Header({ guest = false }) {

  const { pathname } = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);
  const navCls = (key) => 'cm-navitem' + (NAV_MATCH[key].some((p) => pathname.startsWith(p)) ? ' cm-on' : '');
  const navigate = useNavigate();

  // 로그인 여부를 헤더에서 직접 확인해서 해당하는 케이스로 보낸다
  const accessToken = useAtomValue(tokenAtom)
  const isLogin = !!accessToken

  const isAdmin = pathname.startsWith('/admin')

  const member = useAtomValue(memberAtom)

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
          <span>{member?.point}</span>
        </div>
        )}


        {/* 4. 알림 */}
        {/* <div aria-label="알림" className="cm-bell" onClick={() => setNotifOpen((v) => !v)}>
          <svg aria-hidden="true" fill="none" height="17" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 24 24" width="17">
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          {HEADER_INFO.unreadCnt > 0 && <div className="cm-dot" style={{ display: "flex" }}>{HEADER_INFO.unreadCnt}</div>}
          {notifOpen && (
          <div className="cm-dropdown" onClick={(e) => e.stopPropagation()} style={{ display: "block", left: "50%", right: "auto", transform: "translateX(-50%)" }}>
            <div className="cm-dropdown-inner" id="cm-notif-inner" style={{ width: "340px" }}>
              <div className="nt-head">
                <b>알림</b>
                <span className="nt-unread">
                  안 읽은 알림{' '}
                  <b>{HEADER_INFO.unreadCnt}</b>
                </span>
                <button className="nt-allread">모두 읽음</button>
              </div>
              <div className="nt-list">
                <button className="nt-li" type="button">
                  <span className="cm-line-item">
                    <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
                      <circle className="cm-i-fill" cx="12" cy="12" r="8.5" />
                      <circle cx="12" cy="12" r="8.5" />
                      <path d="M12 7.5V12l3 2" />
                    </svg>
                  </span>
                  {' '}
                  <span className="nt-body">
                    <span className="nt-top">
                      <b className="nt-title">오늘의 할 일 알림</b>
                      <span className="nt-time">10분 전</span>
                    </span>
                    <span className="nt-sub">수학 '이차함수 그래프 개념+점검' 40분이 아직 남았어요</span>
                  </span>
                  {' '}
                  <span className="nt-dot"></span>
                </button>
                <button className="nt-li" type="button">
                  <span className="cm-line-item">
                    <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
                      <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                      <rect height="16" rx="2" width="18" x="3" y="5" />
                      <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                    </svg>
                  </span>
                  {' '}
                  <span className="nt-body">
                    <span className="nt-top">
                      <b className="nt-title">내신 플랜 주간 점검</b>
                      <span className="nt-time">2일 전</span>
                    </span>
                    <span className="nt-sub">11/16(월) 점검을 아직 안 했어요. 지난주 결과로 이번 주 할 일을 맞춰 보세요</span>
                  </span>
                  {' '}
                  <span className="nt-dot"></span>
                </button>
                <button className="nt-li" type="button">
                  <span className="cm-line-item">
                    <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
                      <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                      <rect height="16" rx="2" width="18" x="3" y="5" />
                      <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                    </svg>
                  </span>
                  {' '}
                  <span className="nt-body">
                    <span className="nt-top">
                      <b className="nt-title">정시 플랜 주간 점검</b>
                      <span className="nt-time">2일 전</span>
                    </span>
                    <span className="nt-sub">11/16(월) 점검을 아직 안 했어요. 지난주 결과로 이번 주 할 일을 맞춰 보세요</span>
                  </span>
                  {' '}
                  <span className="nt-dot"></span>
                </button>
                <button className="nt-li" type="button">
                  <span className="cm-line-item">
                    <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
                      <path className="cm-i-fill" d="M4 5h16v11H9l-5 4z" />
                      <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
                    </svg>
                  </span>
                  {' '}
                  <span className="nt-body">
                    <span className="nt-top">
                      <b className="nt-title">AI 입시 컨설팅 답변 도착</b>
                      <span className="nt-time">3시간 전</span>
                    </span>
                    <span className="nt-sub">최근 모의고사 추이 질문에 대한 답변이 도착했어요</span>
                  </span>
                  {' '}
                  <span className="nt-dot"></span>
                </button>
                <button className="nt-li cm-read" type="button">
                  <span className="cm-line-item">
                    <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="18">
                      <rect className="cm-i-fill" height="5" rx="1" width="14" x="5" y="4" />
                      <rect height="17" rx="2" width="14" x="5" y="4" />
                      <path d="M9 2.5h6v3H9zM8.5 12.5h7M8.5 16h4.5" />
                    </svg>
                  </span>
                  {' '}
                  <span className="nt-body">
                    <span className="nt-top">
                      <b className="nt-title">족보 승인 완료</b>
                      <span className="nt-time">어제</span>
                    </span>
                    <span className="nt-sub">업로드한 '2학기 중간고사 수학' 족보가 승인됐어요</span>
                  </span>
                  {' '}
                  <span className="nt-dot"></span>
                </button>
              </div>
              <div className="nt-foot">
                <span className="cm-small-link" onClick={() => navigate('/mypage/notiList')}>전체 보기 →</span>
              </div>
            </div>
          </div>
          )}
        </div> */}


        {/* 5. 프리미엄 여부
        {`${member?.membership === 'PREMINUM'}` && (
            <div className="cm-premium" id="cm-premium-badge" style={{ cursor: "pointer" }} onClick={() => navigate('/mypage/membership')}>
            프리미엄</div>
        )} */}

        {/* 6. 프로필 사진/이름 */}
        <div className="cm-mypage" style={{ cursor: "pointer" }} onClick={() => navigate('/mypage/profile')}>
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