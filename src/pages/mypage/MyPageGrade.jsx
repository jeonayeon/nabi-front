import { getScoreData } from '../../api/scoreApi';
import { useState, useEffect } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { Link, useLocation, useNavigate } from 'react-router-dom';

/**
 * 성적 관리
 * URL: /mypage/grade
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const LI_LIST = [
  { no: "1", title: "성적 한눈에", desc: "내신 평균과 최근 모의고사 등급을 봐요." },
  { no: "2", title: "성적 등록", desc: "내신 · 모의고사 성적을 직접 넣거나 성적표 사진으로 채워요." },
  { no: "3", title: "수정 · 삭제", desc: "등록한 성적을 눌러 고치거나 지워요." },
];

// 상승·하락 아이콘 - 꺾은선 + 화살표 (글자색 따라감)
const Trend = ({ up }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
    style={{ verticalAlign: '-2px', margin: '0 2px' }} aria-hidden="true">
    {up
      ? <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />    // 오른쪽 위로 올라가는 선
      : <path d="M3 7l6 6 4-4 8 8M15 17h6v-6" />}  // 오른쪽 아래로 내려가는 선
  </svg>
);

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 성적 관리, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>성적 관리, 이렇게 써요</h2>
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


export default function MyPageGrade() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름

  const navigate = useNavigate();
  const location = useLocation();
  const [toast, setToast] = useState(location.state?.saved ?? ''); // 저장 완료 문구

  const [token, setToken] = useAtom(tokenAtom);
  const [naesinList, setNaesinList] = useState([]); // 학기별 내신(최신 학기부터)
  const [mockList, setMockList] = useState([]); // 모의고사
  const [totalAvg, setTotalAvg] = useState(null); // 내신 전체 평균(학점 가중)
  // [과목별 평균] 추가: 과목 색 - 플래너(SUBJECT_INFO)와 같은 색 (bg: 박스 테두리 · 바탕, text: 과목 이름)
  const SUB_COLOR = {
    국어: { bg: '#d98fa8', text: '#b5577a' },
    영어: { bg: '#a99bd6', text: '#7a68b8' },
    수학: { bg: '#8aa3d9', text: '#4f71b8' },
  };
  // [과목별 평균] 수정: 과목별 평균 카드 - 내신은 내신 평균 옆, 모의고사는 최근 모의고사 옆에 오게 따로 그림
  //   칸마다 과목 색 점 + 평균 등급 + 아래 과목 색 선
  const subAvgCard = (title, avg) => (
    <div key={title} className="cm-stat">
      <span className="cm-k">{title}</span>
      <div className="my-subavg">
        {['국어', '영어', '수학'].map((sub) => {
          const v = avg?.[sub];
          return (
            <span key={sub} className="my-subavg-cell"
              style={{ "--sc": SUB_COLOR[sub].bg, "--st": SUB_COLOR[sub].text }}>
              <small><i className="my-subavg-dot"></i>{sub}</small>
              <b>{subjectAvg === undefined ? '...' : avgText(v)}</b>
              <span className="my-subavg-bar"></span>
            </span>
          );
        })}
      </div>
    </div>
  );

  // [과목별 평균] 추가: 국어·영어·수학 과목마다 따로 낸 평균 등급
  //   {naesin: {국어: 1.5, 영어: 1.2, 수학: 2.0}, mock: {국어: 2.0, 영어: null, 수학: 1.5}} (성적 없는 과목은 null)
  const [subjectAvg, setSubjectAvg] = useState(undefined); // undefined = 받는 중

  // 화면에 보여줄 목록 개수
  const LIMIT = 3; // 처음에 보여줄 개수
  const [openN, setOpenN] = useState(false); // 내신 전체 보기 펼침
  const [openM, setOpenM] = useState(false); // 모의고사 전체 보기 펼침
  const [selN, setSelN] = useState(null); // 상세 볼 내신
  const [selM, setSelM] = useState(null); // 상세 볼 모고

  const [loaded, setLoaded] = useState(false); // 3개 다 불러왔는지

  // 평균 표시 값 없으면 '-'
  // toFixed(2) - 소수점 둘째 자리까지 표시
  const avgText = (v) => (v == null ? '-' : Number(v).toFixed(2));

  // 화면 처음 열릴때 가져오는 거 - 내신 목록 먼저, 끝나면 나머지 (토큰 재발급 겹침 방지)
  // 성적 데이터 불러오기
  useEffect(() => {
    if(!token) return; // 토큰 없으면 기다림, 들어오면 실행
    const api = kaxios(token, setToken);

    Promise.all([
      api.get("/mypage/score/naesin/list"),
      getScoreData(token),
    ])
      .then(([n, { school, mocks }]) => {
        setNaesinList(n.data);
        setMockList(mocks);
        setTotalAvg(school || null);
      })
        .catch((err) => console.log("성적 불러오기 오류", err))
        .finally(() => setLoaded(true));
  },[token]);

  // [과목별 평균] 추가: 국영수 과목별 평균 - 위 성적 불러오기(팀 공통 getScoreData)와 따로 받음
  useEffect(() => {
    if(!token) return;
    kaxios(token, setToken).get("/mypage/score/subject/avg")
      .then((res) => setSubjectAvg(res.data || null))
      .catch((err) => { console.log("과목별 평균 오류", err); setSubjectAvg(null); });
  }, [token]);

  // 성적 등록하고 뜨는 알림
  useEffect(() => {
    if (!toast) return;
    navigate(location.pathname, { replace: true });   // 넘어온 state 비우기 → 새로고침해도 다시 안 뜸
    const t = setTimeout(() => setToast(''), 2500);  // 2.5초 뒤 사라짐
    return () => clearTimeout(t);
  }, [toast]);

  // 직전 대비 변화 - 등급은 숫자가 작을수록 좋음 → 줄면 ▲ 상승
  // 성적 차이 계산
  const diffText = (cur, prev) => {
    if(cur == null || prev == null) return null;
    const d = Number(cur) - Number(prev);
    if(d === 0) return <span className="my-trend same">변화 없음</span>;
    const up = d < 0; // 현재 2.0 - 이전 3.0 = -1.0 → 상승으로 표시
    return (
      <> <span className={`my-trend ${up ? '' : 'down'}`}>
        {/* Math.abs() - 음수 기호 없애고 차이의 크기만 표시 */}
        <Trend up={up} />{Math.abs(d).toFixed(2)} {up ? '상승' : '하락'}
      </span></>
    );
  };

  // 내신 목록이 최신순 → [0]이 최근 학기
  // 최근 성적과 이전 성적 비교
  const lastN = naesinList[0]; // 최근 학기, 가장 최근 성적
  const prevN = naesinList[1]; // 직전 학기, 이전 성적
  const firstN = naesinList[naesinList.length - 1]; // 첫 학기
  const lastM = mockList[0]; // 최근 모고
  const prevM = mockList[1]; // 그 전 모고

  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-row">
            <div>
              <div className="cm-ph-title">
                <span className="cm-ph-icon">
                  <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <rect className="cm-i-fill" height="8" width="3" x="5" y="11" />
                    <rect className="cm-i-fill" height="12" width="3" x="14" y="7" />
                    <path d="M3 20h18M5 19v-8h3v8M9.5 19V4h3v15M14 19V7h3v12" />
                  </svg>
                </span>
                <h1>성적 관리</h1>
                <button className="cm-guide-btn" data-page="GRADE" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">내신과 모의고사 성적을 등록하고 관리해요</p>
            </div>
            <Link to="/mypage/grade/reg" className="cm-btn cm-primary">+ 성적 등록</Link>
          </div>
        </div>
        {/* [과목별 평균] 수정: 카드 3개(cm-c3) → 4개 (내신 평균 · 내신 과목별 · 최근 모의고사 · 모의고사 과목별) */}
        <div className="cm-stats">
          <div className="cm-stat cm-pop">
            <span className="cm-k">내신 평균</span>
            <span className="cm-v">
              {!loaded ? '...' : totalAvg != null ? totalAvg.toFixed(2) : '-'}
              <small>등급</small>
              {loaded && diffText(lastN?.avgGrade, prevN?.avgGrade)}
            </span>
            <span className="cm-s">
              {!loaded ? '...' : !lastN ? '등록된 내신이 없어요'
                : naesinList.length === 1
                  ? `고${lastN.schoolGrade} ${lastN.semester}학기`
                  : `고${firstN.schoolGrade} ${firstN.semester}학기 ~ 고${lastN.schoolGrade} ${lastN.semester}학기`}
            </span>
          </div>
          {/* [과목별 평균] 수정: 내신끼리 · 모의고사끼리 옆에 붙임 */}
          {subAvgCard('내신 과목별 평균', subjectAvg?.naesin)}
          <div className="cm-stat">
            <span className="cm-k">최근 모의고사</span>
            <span className="cm-v">
              {!loaded ? '...' : lastM
                ? <>평균 {Number(lastM.avgGrade).toFixed(2)}<small>등급</small>{diffText(lastM.avgGrade, prevM?.avgGrade)}</>
                : '-'}
            </span>
            <span className="cm-s">
              {lastM
                ? `${lastM.examName}`
                : '등록된 모의고사가 없어요'}
            </span>
          </div>
          {subAvgCard('모의고사 과목별 평균', subjectAvg?.mock)}
        </div>
        <section className="cm-card cm-strong">
          <div className="cm-card-head">
            <h2>내신</h2>
            {naesinList.length > LIMIT && (
              <button className="tl-more" type="button"
                onClick={()=>setOpenN(!openN)}>
                  {openN ? '접기 ▴' : `전체 보기 (${naesinList.length}) ▾`}
                </button>
            )}              
          </div>
          <div className="my-score-list">
            {loaded && naesinList.length === 0 &&
              <p className='cm-small cm-muted'>등록된 내신 성적이 없어요</p>}
            {(openN ? naesinList : naesinList.slice(0, LIMIT)).map((n) => (
              <button className="tl-item" type="button" key={n.scoreId}
                onClick={() => navigate(`/mypage/grade/reg?scoreId=${n.scoreId}`)}>
                <span className="tl-date">고{n.schoolGrade} {n.semester}학기</span>
                <span className="tl-name">학기 성적</span>
                <span className="tl-go">평균 {avgText(n.avgGrade)}등급 ›</span>
              </button>
            ))} 
          </div>
        </section>

        <section className="cm-card cm-strong">
          <div className="cm-card-head">
            <h2>모의고사</h2>
            {mockList.length > LIMIT && (
              <button className='tl-more' type='button'
                onClick={()=>setOpenM(!openM)}>
                  {openM ? '접기 ▴' : `전체 보기 (${mockList.length}) ▾`}
                </button>
            )}            
          </div>
          <div className="my-score-list">
            {loaded && mockList.length === 0 &&
              <p className='cm-cmall cm-muted'>등록된 모의고사 성적이 없어요</p>}
            {(openM ? mockList : mockList.slice(0, LIMIT)).map((m) => (
              <button key={m.mockId} className="tl-item" type="button"
                onClick={() => navigate(`/mypage/grade/reg?type=MOCK&mockId=${m.mockId}`)}>
                <span className="tl-date">{m.examDate?.slice(0,10).replaceAll('-', '.')}</span>
                <span className="tl-name">
                  {m.examName}
                  <span className="tl-type">{m.examKind === 'SUNEUNG' ? '수능' : (m.examOrg || '모의고사')}</span>
                </span>
                <span className="tl-go">평균 {avgText(m.avgGrade)}등급 ›</span>                
              </button>
            ))}  
          </div>
        </section>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {toast && <div className="my-toast">✓ {toast}</div>}
    </>
  );
}