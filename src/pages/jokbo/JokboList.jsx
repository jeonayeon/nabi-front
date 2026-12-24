import { useState, useEffect, useRef } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import JokboTitle, { toneStyle } from '../../components/jokbo/JokboTitle'; // [족보 제목] 추가: 과목 색 태그 + 읽기 쉬운 제목

/**
 * 족보 목록 (필터·검색·구매)
 * URL: /jokbo?tab=list
 * 정의서: 아연_족보 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
// 시험 종류 code → 글자
const EXAM_LABEL = { MIDTERM: '중간고사', FINAL: '기말고사' };  // 제목용

// 필터 선택지 - '전체'는 화면에서 따로 그림 (값 null)
const SUBJECT_LIST = ['국어', '수학', '영어'];   // 서버가 과목 이름 그대로 비교 (jokbo.subject)
const GRADE_LIST = [1, 2, 3];

// 시험 칩 하나 = 학기 + 시험 종류 묶음
// key: 서버로 보내는 값 "학기-종류" (백엔드가 '-'로 쪼개서 씀)
const EXAM_LIST = [
  { label: '1학기 중간', key: '1-MIDTERM' },
  { label: '1학기 기말', key: '1-FINAL' },
  { label: '2학기 중간', key: '2-MIDTERM' },
  { label: '2학기 기말', key: '2-FINAL' },
];

// 연도 목록 - 올해부터 9년 (3×3)
const THIS_YEAR = new Date().getFullYear();
const YEAR_LIST = Array.from({ length: 9 }, (_, i) => THIS_YEAR - i);
const MIN_YEAR = YEAR_LIST[YEAR_LIST.length - 1];


/* 팝업: 🔒 2024 2학기 기말고사 · 수학 ○○고등학교 족보를 포인트로 구매해 */
function BuyModal({ item, myPoint, onBought, onClose }) {

  const [token, setToken] = useAtom(tokenAtom);
  const [buying, setBuying] = useState(false); // 구매 중 - 두 번 누르기 막기
  const [err, setErr] = useState('');          // 서버가 보낸 실패 이유

  const lack = Number.isFinite(myPoint) && myPoint < item.price

  const buy = () => {
    if(buying || lack || !Number.isFinite(myPoint)) return;
    setBuying(true);
    setErr('');

    kaxios(token, setToken).post(`/jokbo/buy/${item.jokboId}`)
      .then((res) => onBought(item.jokboId, res.data.remainPoint))
      .catch((err) => {
        console.log('족보 구매 오류', err);
        // 서버가 body에 넣은 이유 ("이미 구매한 족보예요" 등), 없으면 기본 문구
        setErr(typeof err.response?.data === 'string' ? err.response.data : '구매하지 못했어요 · 잠시 후 다시 시도해 주세요');
      }).finally(() => setBuying(false));
  };


  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-sm" role="dialog">
        <div className="cm-modal-body">
          <div className="cm-stack cm-s12" style={{ textAlign: "center", paddingTop: "8px" }}>
            {/* 자물쇠 아이콘 - 마이페이지 제목 아이콘과 같은 모양 (연한 네모 + 주황 선) */}
            <span className="cm-ph-icon" style={{ margin: "0 auto" }}>
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" width="22" viewBox="0 0 24 24"
                stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8">
                <rect className="cm-i-fill" x="5" y="11" width="14" height="10" rx="2" /> {/* 몸통 연한 채움 */}
                <rect x="5" y="11" width="14" height="10" rx="2" />                       {/* 몸통 테두리 */}
                <path d="M8 11V7a4 4 0 0 1 8 0v4M12 15v2" />                              {/* 고리 + 열쇠 구멍 */}
              </svg>
            </span>

            <div>
              <JokboTitle item={item} as="h2" /> {/* [족보 제목] 수정 */}
              <p className="cm-small cm-muted">{item.schoolName} 족보를 포인트로 구매해서 다운로드해요.</p>
            </div>
            <div className="cm-kv-box">
              <span className="cm-muted">필요 포인트</span>
              <b>{item.price}P</b>
            </div>
            <div className="cm-kv-box">
              <span className="cm-muted">내 포인트</span>
              <b>{Number.isFinite(myPoint) ? myPoint.toLocaleString('ko-KR') + 'P' : '잔액 확인 필요'}</b>
            </div>

            {/* 포인트 부족 / 서버 실패 이유 */}
            {lack && <p className="cm-small cm-red">포인트가 {item.price - myPoint}P 부족해요</p>}
            {err && <p className="cm-small cm-red">{err}</p>}
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-dark" type="button"
            disabled={buying || lack || !Number.isFinite(myPoint)}
            onClick={buy}>{buying ? '구매 중...' : `${item.price}P로 구매`}</button>
        </div>
      </section>
    </div>
    </>
  );
}

export default function JokboList({ myPoint, setMyPoint, pointVersion }) {
  // 구매 팝업을 연 족보 (null이면 닫힘)
  const [buyItem, setBuyItem] = useState(null);
  // 구매 완료 안내
  const [toast, setToast] = useState('');

  const [token, setToken] = useAtom(tokenAtom);

  // 서버에서 받은 거
  const [list, setList] = useState([]);
  const [pageInfo, setPageInfo] = useState(null);
  const [page, setPage] = useState(1); // 지금 보는 페이지

  // 필터 상태 - null 이면 전체
  const [year, setYear] = useState(null);
  const [mySchool, setMySchool] = useState(true); // 처음엔 내 학교 (false로 바꾸면 전체 학교부터)
  const [keyword, setKeyword] = useState(''); // 검색창에 치는 중인 글자
  const [schoolName, setSchoolName] = useState(''); // 엔터 쳐서 실제로 검색한 글자
  
  const [subjects, setSubjects] = useState([]);
  const [grades, setGrades] = useState([]);
  const [exams, setExams] = useState([]); // EXAM_LIST 중 하나

  const [yearOpen, setYearOpen] = useState(false); // 연도 목록 펼침 여부
  const yearRef = useRef(null); // 연도 영역 - 바깥 클릭 판단용

  // 조건 바꿀 때 공통 - 값 바꾸고 1페이지
  const pick = (setter, value) => {
    setter(value);
    setPage(1);
  };

  // 칩 켜기/끄기 - 이미 있으면 빼고, 없으면 넣기
  const toggle = (setter, value) => {
    setter((prev) => prev.includes(value)
      ? prev.filter((v) => v !== value) // 켜져 있으면 끄기
      : [...prev, value]); // 꺼져 있으면 켜기
    setPage(1);
  };
  
  // 학교 검색 - 엔터 치면 전체학교로 바꾸고 그 이름으로 검색
  const search = () => {
    setSchoolName(keyword.trim());
    setMySchool(false);
    setPage(1);
  };

  // 펼쳐져 있을 때 연도 영역 바깥을 누르면 닫기
  useEffect(() => {
    if(!yearOpen) return;
    const close = (e) => {
      if(yearRef.current && !yearRef.current.contains(e.target)) setYearOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [yearOpen]);

  // 목록에서 연도 고르기 - 값 바꾸고 닫기
  const pickYear = (y) => {
    pick(setYear, y);
    setYearOpen(false);
  };

  // 화면 열릴 때, 페이지·필터 바뀔 때 목록 다시 받기
  useEffect(() => {
    if(!token) return;

    const request = ++pointVersion.current;
    let active = true;
    kaxios(token, setToken).get('/jokbo/list', {
      params: {
        page,
        mySchool,
        // 내 학교일 땐 이름 검색 안 보냄 (서버도 mySchool이 우선)
        schoolName: !mySchool && schoolName ? schoolName : undefined,
        year: year ?? undefined,
        // 배열 → "국어,수학" 쉼표로 이어서 보냄 (Spring이 List로 자동 분리)
        // 빈 배열이면 undefined → 주소에 안 붙음 = 전체
        subject: subjects.length ? subjects.join(',') : undefined,
        grade: grades.length ? grades.join(',') : undefined,
        exam: exams.length ? exams.join(',') : undefined,        
       }
    }).then((res) => {
      if (!active) return;
      setList(res.data.list ?? []);
      setPageInfo(res.data.pageInfo ?? null);
      if (request === pointVersion.current) setMyPoint(res.data.myPoint ?? 0);
    }).catch(() => {
      if (active && request === pointVersion.current) setMyPoint(undefined);
    });
    return () => { active = false; };
  },[token, page, mySchool, schoolName, year, subjects, grades, exams]);

  useEffect(() => {
    if(!toast) return;
    const t = setTimeout(() => setToast(''), 2500);
    return() => clearTimeout(t);
  },[toast]);

  // 구매 성공
  const bought = (jokboId, remainPoint) => {
    setMyPoint(remainPoint);
    setList(list.map((it) => it.jokboId === jokboId ? {...it, bought: true} : it));
    setBuyItem(null);
    setToast('✓ 구매했어요 · [보유 중인 족보]에서 볼 수 있어요');
  };


  // 페이지 버튼 번호
  const pageBtn = [];
  if(pageInfo) {
    for(let i = pageInfo.startPage; i <= pageInfo.endPage; i++)
      pageBtn.push(i);
  }



  return (
    <>
      <div className="cm-stack">
        <div className="cm-card cm-strong cm-tight jb-filter">
          <div className="jb-f-top">

            <span className="jb-f-k">연도</span>
            <div className="jb-year" ref={yearRef}>
              <button aria-label="이전 연도" type="button"
                disabled={year === MIN_YEAR}
                onClick={()=>pick(setYear, year === null ? THIS_YEAR : year -1)}>‹</button>

              {/* 가운데 - 누르면 목록 열리고 닫힘 */}
              <button aria-expanded={yearOpen} className="jb-year-now" type="button"
                onClick={()=>setYearOpen(!yearOpen)}>{year === null ? '전체 연도' : `${year}년`}</button>
              <button aria-label="다음 연도"
                disabled={year === null} type="button"
                onClick={()=>pick(setYear, year === THIS_YEAR ? null : year + 1)}>›</button>

            {/* 펼친 연도 */}
              {yearOpen && (
                <div className="jb-year-pop">
                  {/* 전체 연도 */}
                  <button className={`jb-year-all${year === null ? ' cm-on' : ''}`}
                  type="button" onClick={() => pickYear(null)}>전체 연도</button>
                  {/* 연도 3칸 격자 */}
                  <div className="jb-year-grid">
                    {YEAR_LIST.map((y) => (
                      <button key={y} className={year === y ? 'cm-on' : ''} type="button"
                        onClick={() => pickYear(y)}>{y}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div aria-label="학교" className="jb-school-seg" role="group">
              <button className={mySchool ? 'cm-on' : ''} type="button"
                onClick={()=>{
                  pick(setMySchool, true);
                  setKeyword('');
                setSchoolName('');
              }}>내 학교</button>              
              <button type="button" className={mySchool ? '' : 'cm-on'}
                onClick={()=>pick(setMySchool, false)}>전체 학교</button>
            </div>

            <div className="cm-searchbox cm-grow">
              <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input className="cm-input cm-sm" placeholder="다른 학교 이름으로 검색 (예: △△고)"
                value={keyword} onChange={(e)=>setKeyword(e.target.value)}
                onKeyDown={(e)=>e.key === 'Enter' && search()}/>
            </div>
          </div>

          {/* 학년 필터 */}
          <div className="jb-f-two">
            <div className="jb-f-g">
              <span className="jb-f-k">학년</span>
              <div className="cm-chips">
                <button
                  className={`cm-chip cm-sm${grades.length === 0 ? ' cm-on' : ''}`}
                  type="button"
                  onClick={() => pick(setGrades, [])}
                >
                  전체
                </button>

                {GRADE_LIST.map((g) => (
                  <button
                    key={g}
                    className={`cm-chip cm-sm${grades.includes(g) ? ' cm-on' : ''}`}
                    type="button"
                    onClick={() => toggle(setGrades, g)}
                  >
                    고{g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 과목 필터 */}
          <div className="jb-f-two">
            <div className="jb-f-g">
              <span className="jb-f-k">과목</span>
              <div className="cm-chips">
                <button
                  className={`cm-chip cm-sm${subjects.length === 0 ? ' cm-on' : ''}`}
                  type="button"
                  onClick={() => pick(setSubjects, [])}
                >
                  전체
                </button>

                {SUBJECT_LIST.map((s) => (
                  <button
                    key={s}
                    className={`cm-chip cm-sm jb-subj-chip${subjects.includes(s) ? ' cm-on' : ''}`}
                    style={toneStyle(s)}
                    type="button"
                    onClick={() => toggle(setSubjects, s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 시험 필터 */}
          <div className="jb-f-two">
            <div className="jb-f-g">
              <span className="jb-f-k">시험</span>
              <div className="cm-chips">
                <button
                  className={`cm-chip cm-sm${exams.length === 0 ? ' cm-on' : ''}`}
                  type="button"
                  onClick={() => pick(setExams, [])}
                >
                  전체
                </button>

                {EXAM_LIST.map((e) => (
                  <button
                    key={e.key}
                    className={`cm-chip cm-sm${exams.includes(e.key) ? ' cm-on' : ''}`}
                    type="button"
                    onClick={() => toggle(setExams, e.key)}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="cm-row">
          <b>{mySchool ? '내 학교 족보' : '전체 족보'}</b>
          <span className="cm-muted cm-small">· {pageInfo?.totalCount ?? 0}개</span>
        </div>

        {/* 조건에 맞는 족보 없음 */}
        {list.length === 0 && (
          <div className="cm-empty-box">조건에 맞는 족보가 없어요</div>
        )}

        {/* 족보 카드 */}
        {list.map((it) => (
          <article key={it.jokboId} className="jb-card jb-sc" style={toneStyle(it.subject)}>
            <div className="cm-grow">
              {/* [족보 제목] 수정: 제목(과목 태그 + 학년·학기·시험)을 맨 위로, 학교는 아래 정보 줄로 */}
              <JokboTitle item={it} />
              <p className="cm-tiny cm-muted jb-meta">
                {it.mySchool && <span className="cm-badge cm-b-mute">내 학교</span>}
                <b>{it.schoolName}</b> · 객관식 {it.choiceCount} + 서술 {it.essayCount} · 시험지 {it.pageCount}장 · {it.hasAnswerKey ? '답지 있음' : '답지 없음'}</p>
            </div>
            {/* 구매 여부 */}
            {it.bought
              ? <span className="cm-btn jb-act jb-act-own"
                  style={{ pointerEvents: "none" }}>✓ 보유 중</span>
              : <button className="cm-btn jb-act" type="button"
                  onClick={() => setBuyItem(it)}>🔒 {it.price}P로 구매</button>
            }            
          </article>
        ))}

        {/* 페이지 버튼 */}
        {list.length > 0 && (
          <nav aria-label='페이지' className='cm-pager'>
            <button disabled={page <= 1} onClick={() => setPage(page-1)}>‹</button>
            {pageBtn.map(p=>(
              <button key={p} className={page === p ? 'cm-on' : ''}
                onClick={()=>setPage(p)}>{p}</button>
            ))}
            <button disabled={page >= (pageInfo?.allPage ?? 1)} onClick={()=>setPage(page+1)}>›</button>
          </nav>          
        )}
      </div>
      {buyItem && <BuyModal item={buyItem} myPoint={myPoint} onClose={() => setBuyItem(null)}
        onBought={bought}/>}
      {toast && <div className='my-toast'>{toast}</div>}  
    </>
  );
}
