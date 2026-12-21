import { getScoreData } from '../../api/scoreApi';
import { useState, useEffect, useRef } from 'react'; // [통계 상세] useRef 추가: 늦게 온 AI 해석 버리기
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';


import PremiumLock from '../../components/common/PremiumLock';
import AiWaiting from '../../components/common/AiWaiting'; // [통계 로딩] 추가: 짧은 한 줄 로딩 (족보 경향과 같은 모양)
import usePremium from '../../components/consult/usePremium'; // [프리미엄 잠금] 추가: 서버(/premium/check)에서 멤버십 확인

/**
 * 비슷한 성적대 통계
 * URL: /consult/stats
 * 정의서: 아연_입시컨설팅 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */


// 수시 · 정시 - value는 서버로 보내는 값
const PERIOD_LIST = [
  { label: '수시 (내신 기준)', value: 'SUSI' },
  { label: '정시 (수능 기준)', value: 'JEONGSI' },
];
// 결과 입력 화면이랑 같은 글자 - 합격 결과에 이 글자 그대로 저장돼서 그대로 비교함
const ADM_TYPE_LIST = ['학생부교과', '학생부종합', '논술'];
const TRACK_LIST = ['인문 계열', '사회 계열', '자연 계열', '공학 계열', '의약 계열', '교육 계열', '예체능 계열'];

// 그래프 학기 - x 위치 (시안 좌표 그대로)
// [통계 상세] 수정: 그래프를 오른쪽 칸으로 옮겨서 폭을 좁힘 (viewBox 900 → 480)
const SEM_X = { '1-1': 72, '1-2': 162, '2-1': 252, '2-2': 342, '3-1': 432 };
const SEM_LABEL = { '1-1': '고1 1학기', '1-2': '고1 2학기', '2-1': '고2 1학기', '2-2': '고2 2학기', '3-1': '고3 1학기' };


const LI_LIST = [
  { no: "1", title: "비교 기준 고르기", desc: "수시는 내신, 정시는 수능으로 비교해요." },
  { no: "2", title: "많이 합격한 곳 보기", desc: "비슷한 성적의 졸업생이 붙은 학교를 봐요." },
  // [통계 상세] 수정: 목표 학교 막대 → 표에서 학교를 눌러 과목 · 선택과목 · 학생부 비교
  { no: "3", title: "합격자와 나 비교", desc: "표에서 학교를 누르면 과목별 등급 · 학기별 흐름 · 선택과목을 합격자와 비교하고 AI 총평도 받아요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 비슷한 성적대 통계, 이렇게 써요 이 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>비슷한 성적대 통계, 이렇게 써요</h2>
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

// [프리미엄 잠금] 수정: 더미 `const IS_PREMIUM = true;` 삭제 → 컴포넌트 안에서 usePremium() 으로 서버 값을 받아 씀

export default function ConsultStats() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름

  const [token, setToken] = useAtom(tokenAtom);
  const premium = usePremium(); // [프리미엄 잠금] 추가: null(확인 중) | true(프리미엄) | false(잠금)

  // 비교 기준 - 처음엔 목표 값으로
  const [period, setPeriod] = useState("SUSI");
  const [admType, setAdmType] = useState('');
  const [track, setTrack] = useState('');

  // 내 성적 - 수시는 내신 평균, 정시는 수능
  const [naesinAvg, setNaesinAvg] = useState(null);
  const [mockAvg, setMockAvg] = useState(null);
  const myGrade = period == 'JEONGSI' ? mockAvg : naesinAvg;

  // 통계 결과
  const [ready, setReady] = useState(false); // 처음 값 다 받았는지
  const [stats, setStats] = useState(null);
  const [statsErr, setStatsErr] = useState('');
  const [statsLoading, setStatsLoading] = useState(true); // [통계 로딩] 추가: 통계 받는 중 (처음엔 받는 중)

  // 1. 처음 한 번 - 목표 기준 + 내 성적 받기
  useEffect(() => {
    if(!token) return;
    if(premium !== true) return; // [프리미엄 잠금] 추가: 프리미엄일 때만 불러옴 - 잠금(false) · 확인 중(null)이면 서버가 403으로 막아서 요청 안 보냄
    //   (여기서 ready가 안 켜지니 아래 통계 요청도 같이 안 나감)
    const api = kaxios(token, setToken);
    Promise.all([
      api.get('/consult/stats/goal'),
      getScoreData(token),
    ]).then(([g, { school, mocks }]) => {
      setPeriod(g.data.period);
      setAdmType(g.data.admType);
      setTrack(g.data.track);

      setNaesinAvg(school == null || school === '' ? null : Number(school));
      // 목록은 최신순
      const s = mocks.find((e) => e.examKind === 'SUNEUNG');
      setMockAvg(s ? Number(s.avgGrade) : null);

      setReady(true);
    }).catch((err) => {
      console.log('통계 기준 불러오기 오류', err);
      setStatsLoading(false); // [통계 로딩] 추가: 기준을 못 받으면 로딩 끄기
    });
  }, [token, premium]); // [프리미엄 잠금] premium 추가

  // 2. 기준 바뀌면 통계 다시 받기
  useEffect(() => {
    if(!ready) return;
    if(myGrade == null)  {
      setStats(null);
      setStatsErr('성적을 먼저 등록해 주세요 · 마이페이지 › 성적에서 등록할 수 있어요');
      setStatsLoading(false); // [통계 로딩] 추가
      return;
    }

    // [통계 로딩] 추가: 받는 동안 표시 + 조건을 빠르게 바꿨을 때 늦게 온 예전 결과는 버림 (alive)
    let alive = true;
    setStatsLoading(true);
    kaxios(token, setToken).get('/consult/stats', {
      params: {
        period,
        admType: period === 'JEONGSI' ? '' : admType, // 정시는 전형 수능뿐, 조건 없음
        track,
        grade: myGrade,
      },
    }).then((res) => {
      if(!alive) return;
      setStats(res.data);
      setStatsErr('');
    }).catch((err) => {
      if(!alive) return;
      console.log('통계 오류', err);
      setStats(null);
      setStatsErr(typeof err.response?.data === 'string' ? err.response.data : '통계를 불러오지 못했어요');
    }).finally(() => { if(alive) setStatsLoading(false); });
    return () => { alive = false; };
  },[ready, period, admType, track, myGrade]);


  // [통계 상세] 수정: 오른쪽 "목표 학교 · 내 위치" 막대 삭제 → 왼쪽 표에서 줄을 누르면
  //   오른쪽에 그 학과 합격자와 나 비교(과목군 · 선택과목 · 학생부 + AI 해석), 아래 학기 그래프도 같은 학과로 바뀜
  //   고른 학과 = "대학|학과|전형" (예전 학교 / 학과 select 두 개 대신 표 클릭)
  const [selKey, setSelKey] = useState('');
  const selKeyRef = useRef('');   // AI 해석이 늦게 왔을 때 그사이 다른 학과를 골랐으면 버리려고
  selKeyRef.current = selKey;
  const [trend, setTrend] = useState(null);

  // 표 줄 - 목표 학교(내 목표 배지)를 먼저, 그다음 많이 합격한 곳 (같은 건 한 번만)
  //   목표 학교는 내 성적대가 아니라 그 학교 합격자 전체 기준 (예전 오른쪽 막대에 있던 것)
  const keyOf = (r) => `${r.univName}|${r.majorName}|${r.admType ?? ''}`;
  const tableRows = [];
  [...(stats?.targets ?? []).map((r) => ({ ...r, isTarget: true })), ...(stats?.rows ?? [])].forEach((r) => {
    const key = keyOf(r);
    if(tableRows.some((o) => o.key === key)) return;
    tableRows.push({ ...r, key, rate: r.rate ?? (r.apply ? Math.round(r.pass * 100 / r.apply) : 0) });
  });
  // 누를 수 있는 줄 = 합격자가 있는 줄 (합격 결과가 없는 목표 학교는 비교할 게 없음)
  const pickable = tableRows.filter((r) => r.passTotal > 0);
  const pickKeys = pickable.map((r) => r.key).join(',');
  const selRow = tableRows.find((r) => r.key === selKey);

  // 목록이 바뀌었는데 고른 줄이 목록에 없으면 첫 줄로 (목표 학교가 앞이라 목표 학교부터 보임)
  useEffect(() => {
    if(!pickable.some((r) => r.key === selKey)) setSelKey(pickable[0]?.key ?? '');
  }, [pickKeys]);

  // 고른 학과 합격자와 나 비교 (과목군 · 선택과목 · 학생부)
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  // AI 해석 - [통계 상세] 수정: 비교 자료가 오면 자동으로 부름 (실패하면 다시 받기 버튼)
  const [comment, setComment] = useState(null);
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentErr, setCommentErr] = useState('');
  // [통계 상세] 추가: 학생부 키워드 (수시만) - 서버가 회원별로 AI로 한 번 뽑아 DB에 저장해 둔 것을 셈
  const [kw, setKw] = useState(null);
  const [kwLoading, setKwLoading] = useState(false);
  const [kwErr, setKwErr] = useState('');

  useEffect(() => {
    setComment(null);     // 학과가 바뀌면 예전 해석은 지움
    setCommentErr('');
    setCommentLoading(false);
    setKw(null);
    setKwErr('');
    setKwLoading(false);
    if(!selKey || premium !== true) { setDetail(null); return; } // 프리미엄일 때만 (잠금이면 서버가 403)
    const [univName, majorName, admType] = selKey.split('|');
    let alive = true;
    setDetailLoading(true);
    kaxios(token, setToken).get('/consult/stats/detail', { params: { period, univName, majorName, admType } })
      .then((res) => {
        if(!alive) return;
        setDetail(res.data);
        // [통계 상세] 수정: 버튼 없이 비교 자료가 오면 학생부 키워드(수시) → 개인 총평 순서로 부름 (표본이 충분할 때만)
        if(res.data?.enough) {
          if(period === 'JEONGSI') loadComment(selKey);
          else loadKeywords(selKey);
        }
      })
      .catch((err) => { if(alive) { console.log('학과 비교 오류', err); setDetail(null); } })
      .finally(() => { if(alive) setDetailLoading(false); });
    return () => { alive = false; };
  }, [selKey, period, premium]);

  // [통계 상세] 추가: 오른쪽 칸 탭 (학기별 그래프 · 선택과목 · 학생부) - 정시는 선택과목만
  const [viewTab, setViewTab] = useState('SUBJECT');
  // [통계 상세] 수정: 과목별(국영수) 탭을 맨 앞에 추가
  const TAB_LIST = period === 'JEONGSI'
    ? [['SUBJECT', '과목별'], ['ELECTIVE', '선택과목']]
    : [['SUBJECT', '과목별'], ['TREND', '학기별 그래프'], ['ELECTIVE', '선택과목']]; // [통계 상세] 수정: 학생부(개수) 탭은 뺌
  if(period !== 'JEONGSI') TAB_LIST.push(['KEYWORD', '학생부 키워드']); // [통계 상세] 추가: 수시만
  const curTab = TAB_LIST.some(([c]) => c === viewTab) ? viewTab : TAB_LIST[0][0];

  // [통계 상세] 추가: 학생부 키워드 받기 → 끝나면 개인 총평 (총평이 키워드를 씀 · 키워드가 실패해도 총평은 부름)
  //   처음 보는 합격자가 있으면 서버가 그 사람 것만 AI로 뽑아 저장하느라 조금 걸림
  const loadKeywords = (key) => {
    const [univName, majorName, admType] = key.split('|');
    setKwLoading(true);
    setKwErr('');
    kaxios(token, setToken).get('/consult/stats/keywords', { params: { univName, majorName, admType } })
      .then((res) => { if(selKeyRef.current === key) setKw(res.data); })
      .catch((err) => {
        console.log('학생부 키워드 오류', err);
        if(selKeyRef.current === key) setKwErr(typeof err.response?.data === 'string' ? err.response.data : '학생부 키워드를 불러오지 못했어요');
      })
      .finally(() => {
        if(selKeyRef.current !== key) return;
        setKwLoading(false);
        loadComment(key);
      });
  };

  // [통계 상세] 추가: 한 번 받은 해석은 기억해 두고 같은 학과를 다시 누르면 그대로 씀 (LLM 다시 안 부름)
  const commentCache = useRef({});

  const loadComment = (key) => {
    const cacheKey = `${period}|${key}`;
    if(commentCache.current[cacheKey]) { setComment(commentCache.current[cacheKey]); return; }
    const [univName, majorName, admType] = key.split('|');
    setCommentLoading(true);
    setCommentErr('');
    kaxios(token, setToken).post('/consult/stats/comment', { period, univName, majorName, admType })
      .then((res) => {
        commentCache.current[cacheKey] = res.data;
        if(selKeyRef.current === key) setComment(res.data);
      })
      .catch((err) => {
        console.log('AI 해석 오류', err);
        if(selKeyRef.current === key) setCommentErr(typeof err.response?.data === 'string' ? err.response.data : 'AI 해석을 만들지 못했어요');
      })
      .finally(() => { if(selKeyRef.current === key) setCommentLoading(false); });
  };

  // 학과 바뀌면 학기별 그래프 데이터 받기 (정시는 안 그림)
  useEffect(() => {
    if(!selKey || period === 'JEONGSI') { setTrend(null); return; }
    if(premium !== true) return; // [프리미엄 잠금] 프리미엄일 때만 불러옴
    const [univName, majorName, admType] = selKey.split('|');
    kaxios(token, setToken).get('/consult/stats/trend', { params: { univName, majorName, admType } })
      .then((res) => setTrend(res.data))
      .catch((err) => { console.log('학기별 내신 오류', err); setTrend(null); });
  }, [selKey, period, premium]);


  // [통계 상세] 수정: 과목군 등급 막대는 화면에서 뺌 (값은 AI 해석에만 씀)

  // [통계 상세] 추가: 과목별 막대 - 국영수만 · 합격자 중간값 vs 나 (막대가 길수록 좋은 등급)
  const SUBJ_NAMES = ['국어', '영어', '수학'];
  const subjRows = SUBJ_NAMES.map((n) => (detail?.groups ?? []).find((g) => g.name === n) ?? { name: n, cnt: 0 });
  const subjMax = period === 'JEONGSI' ? 9 : 5;                       // 정시 모의고사 9등급 · 수시 내신 5등급제
  const subjH = (v) => v == null ? 0 : Math.max(((subjMax - v) / (subjMax - 1)) * 150, 4); // 1등급 = 150px
  const SUBJ_X = [90, 240, 390];                                       // 과목 묶음 가운데

  // 그래프 - 합격자 있는 학기만
  const pts = (trend?.points ?? []).filter((p) => p.cnt > 0);
  const me = trend?.me ?? {};
  const mePts = Object.keys(SEM_X).filter((k) => me[k] != null).map((k) => ({ sem: k, v: me[k] }));

  // 세로 눈금 - 합격자 범위 + 내 성적에 딱 맞게 (위아래 0.05등급만 여유)
  // 범위 폭에 따라 눈금 간격을 정하고, 위 · 아래 끝을 그 간격에 맞춰 끊음 → 띠가 그래프 높이를 꽉 채움
  const cVals = [...pts.flatMap((p) => [p.p25, p.p75]), ...mePts.map((p) => p.v)];
  const vMin = cVals.length ? Math.min(...cVals) - 0.05 : 1;
  const vMax = cVals.length ? Math.max(...cVals) + 0.05 : 3;
  const span = vMax - vMin;
  const cStep = span <= 0.6 ? 0.1 : span <= 1.2 ? 0.2 : span <= 2.5 ? 0.5 : 1;
  const cLo = Math.max(1, Math.floor(vMin / cStep) * cStep);
  const cHi = Math.min(5, Math.max(cLo + cStep * 2, Math.ceil(vMax / cStep) * cStep));
  const cy = (v) => 24 + ((v - cLo) / (cHi - cLo)) * 160; // 등급 → y (24 = 맨 위, 184 = 맨 아래)
  const cTicks = [];
  for(let v = cLo; v <= cHi + 0.001; v += cStep) cTicks.push(v);

  // 띠 = 25% 선을 따라 갔다가 75% 선으로 돌아오는 도형
  const bandPath = pts.length
    ? 'M' + [...pts.map((p) => `${SEM_X[p.sem]},${cy(p.p25)}`), ...[...pts].reverse().map((p) => `${SEM_X[p.sem]},${cy(p.p75)}`)].join(' L') + ' Z'
    : '';
  const midPath = pts.length ? 'M' + pts.map((p) => `${SEM_X[p.sem]},${cy(p.p50)}`).join(' L') : '';
  const lastPt = pts[pts.length - 1];
  const myLast = mePts[mePts.length - 1];

  // 오른쪽 끝 이름표 y - 띠가 좁으면 상위 · 중간 · 하위 글자가 겹쳐서 중간에서 최소 14px씩 띄움
  const midY = lastPt ? cy(lastPt.p50) : 0;
  const labY = lastPt
    ? { top: Math.min(cy(lastPt.p25), midY - 14), mid: midY, bot: Math.max(cy(lastPt.p75), midY + 14) }
    : null;

  // "나" 이름표 - 같은 학기 합격자 중간보다 나쁘면 점 아래, 아니면 점 위 (띠 · 점선과 안 겹치게)
  const meSem = myLast && pts.find((p) => p.sem === myLast.sem);
  const meTagY = !myLast ? 0
    : (meSem && myLast.v > meSem.p50) ? cy(myLast.v) + 16 : cy(myLast.v) - 40;

  // 아래 한 줄 설명 - 템플릿 문장
  let trendText = '';
  if(pts.length >= 2) {
    const d = pts[0].p50 - lastPt.p50; // +면 등급 숫자가 줄어듦 = 성적이 오름
    trendText = `이 학과 합격자는 ${SEM_LABEL[pts[0].sem]} 중간 ${pts[0].p50.toFixed(2)}등급에서 ${SEM_LABEL[lastPt.sem]} ${lastPt.p50.toFixed(2)}등급으로 `
      + (Math.abs(d) < 0.05 ? '비슷하게 유지했어요.' : d > 0 ? `${d.toFixed(2)}등급 올렸어요.` : `${(-d).toFixed(2)}등급 내려갔어요.`);
  }
  const sameSem = myLast && pts.find((p) => p.sem === myLast.sem);
  if(sameSem) {
    trendText += ` 내 ${SEM_LABEL[myLast.sem]} 성적은 같은 학기 합격자 중간 범위`
      + (myLast.v < sameSem.p25 ? '보다 높아요.' : myLast.v > sameSem.p75 ? '보다 낮아요.' : ' 안이에요.');
  }


  // [프리미엄 잠금] 추가: 멤버십 확인이 끝나기 전에는 아무것도 안 그림 (잠금 화면이 깜빡이지 않게)
  //   ※ 모든 훅(useState·useEffect 등) 뒤에 있어야 해서 여기(return 바로 위)에 둠
  if (premium === null) return null;

  // [프리미엄 잠금] 수정: locked={!IS_PREMIUM} → locked={!premium} (프리미엄이 아니면 잠금 카드가 뜸)
  return (
    // [프리미엄 잠금] 추가: 잠금 카드 색을 족보처럼 맞추려고 바깥을 화면 틀(cm-root cs-area cm-screen)로 감쌈
    //   잠금 카드는 감싼 틀의 포인트 색(--cm-pt)을 따라감 → 족보와 같은 코랄색 + 같은 카드 모양
    //   (감싸지 않으면 틀 바깥이라 앱 기본 주황색에 카드 글씨 크기 · 체크 표시 색이 달라짐)
    <div className="cm-root cs-area cm-screen">
    <PremiumLock locked={!premium} title="입시 컨설팅">
        <div className="cm-root cs-area cm-screen">
          <div className="cm-container cm-mid cm-main">
            <div className="cm-page-head">
              <div className="cm-crumb">입시 컨설팅</div>
              <div className="cm-ph-title">
                <span className="cm-ph-icon">
                  <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <rect className="cm-i-fill" height="8" width="3" x="5" y="11" />
                    <rect className="cm-i-fill" height="12" width="3" x="14" y="7" />
                    <path d="M3 20h18M5 19v-8h3v8M9.5 19V4h3v15M14 19V7h3v12" />
                  </svg>
                </span>
                <h1>비슷한 성적대 통계</h1>
                <button className="cm-guide-btn" data-page="STATS" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">우리 서비스 졸업생 중 나와 성적이 비슷했던 학생들이 실제로 어디에 지원해서 어디에 붙었는지 보여 줘요 (익명)</p>
            </div>
            <div className="cm-stack cm-s24">

              <section className="cm-card cm-strong">
                <div className="cm-card-head">
                  <span>
                    <b>비교 기준</b>
                    {' '}
                    <span className="cm-small cm-muted">
                      {myGrade == null
                        ? '성적을 등록하면 비슷한 범위를 자동으로 정해요'
                        : `내 성적 ${myGrade.toFixed(2)}등급과 비슷한 범위(±0.3)는 자동으로 정해요`}
                    </span>
                  </span>
                </div>

                <div className="cm-form-grid cm-g3">
                  <div className='cm-field'>
                    <label>수시 · 정시</label>
                      <select className="cm-input" value={period}
                        onChange={(e) => setPeriod(e.target.value)}>
                        {PERIOD_LIST.map((p) =>
                          <option key={p.value} value={p.value}>{p.label}</option>)}  
                      </select>
                  </div>

                  <div className='cm-field'>
                    <label>전형</label>
                    {/* 정시는 수능 하나, 잠금 */}
                      <select className="cm-input" disabled={period === 'JEONGSI'}
                        value={period === 'JEONGSI' ? '' : admType}
                        onChange={(e) => setAdmType(e.target.value)}>
                        <option value="">{period === 'JEONGSI' ? '수능 (정시)' : '전체'}</option>
                        {period !== 'JEONGSI' && ADM_TYPE_LIST.map((a) =>
                          <option key={a} value={a}>{a}</option>)}  
                      </select>
                  </div>                                    

                  <div className='cm-field'>
                    <label>계열</label>
                      <select className="cm-input" value={track}
                        onChange={(e) => setTrack(e.target.value)}>
                          <option value="">전체</option>
                        {TRACK_LIST.map((t) =>
                          <option key={t} value={t}>{t}</option>)}  
                      </select>
                  </div>   
                </div>

                <p className="cm-tiny cm-muted" style={{ marginTop: "8px" }}>
                  처음엔 목표 · 관심 전형 · 희망 계열이 골라져 있어요 · 조건에 맞는 졸업생이 {stats?.minSample ?? 30}명보다 적으면 "아직 표본이 적어요"라고 알려 줘요
                </p>
              </section>

              {/* 성적 없음, 서버 오류 안내 */}
              {statsErr && <p className='cm-hint-box'>{statsErr}</p>}

              <p className="cm-hint-box">5등급제 기준으로 비교해요 · 수시는 내신 평균, 정시는 수능 평균 등급으로 나와 비슷한 졸업생을 찾아요.</p>
              {/* [통계 로딩] 추가: 처음 들어와서 아직 통계가 없을 때 - 통계 3칸 자리에 짧은 한 줄 (0.3초 안에 오면 안 보임) */}
              {/* [통계 상세] 수정: 조건을 바꿔 다시 받을 때도 로딩 한 줄 보이게 (흐려지기만 하던 것) */}
              {statsLoading && !statsErr && (
                <AiWaiting variant="inline" title="성적대 통계를 불러오고 있어요" estSec={3} delayMs={300} />
              )}
              {/* 통계 3칸 - 표본이 모자라면 안내 한 줄로 대신 */}
              {/* [통계 로딩] 수정: 조건을 바꿔 다시 받는 동안엔 흐리게 (0.3초 뒤부터 - styles/consult.css [통계 로딩]) */}
              {stats && (stats.enough ? (
                <div className={`cm-stats cm-c3 cs-stat-body${statsLoading ? ' cs-refetch' : ''}`}>
                  <div className="cm-stat">
                    <span className="cm-k">비교한 졸업생</span>
                    <span className="cm-v">{stats.total}명</span>
                    <span className="cm-s">합격 결과를 입력한 이용자</span>
                  </div>
                  <div className="cm-stat cm-pop">
                    <span className="cm-k">합격률</span>
                    <span className="cm-v">{stats.passRate}%</span>
                    <span className="cm-s">지원한 곳 중 합격한 비율</span>
                  </div>
                  <div className="cm-stat">
                    <span className="cm-k">1인당 평균</span>
                    <span className="cm-v">지원 {stats.avgApply}곳 · 합격 {stats.avgPass}곳</span>
                    <span className="cm-s">{period == 'JEONGSI' ? '정시 3장 기준' : '수시 6장 기준'}</span>
                  </div>
                </div>
              ) : (
                <div className={`cm-empty-box cs-stat-body${statsLoading ? ' cs-refetch' : ''}`}>
                  아직 표본이 적어요 · 해당 조건의 졸업생이 {stats.total}명이라 {stats.minSample}명 이상 모이면 보여 드려요 · 전형이나 계열을 전체로 넓혀 보세요
                </div>
              ))}

              {/* [통계 상세] 수정: 왼쪽 표(누를 수 있음) + 오른쪽 고른 학과 비교 · 예전 오른쪽 "목표 학교 · 내 위치" 막대는 삭제
                    (목표 학교는 표 맨 위에 "내 목표"로 합침) */}
              <div className={`cm-cols cs-stat-body${statsLoading && stats ? ' cs-refetch' : ''}`} style={{ gridTemplateColumns: "minmax(0px, 1fr) minmax(0px, 1.5fr)", alignItems: "stretch" }}>
                <section className="cm-card cm-strong cm-flat" style={{ display: "flex", flexDirection: "column" }}>
                  <h2 className="cm-sec-title" style={{ padding: "18px 20px 0px" }}>비슷한 성적대 졸업생이 많이 합격한 곳</h2>
                  <p className="cm-tiny cm-muted" style={{ padding: "6px 20px 14px" }}>줄을 누르면 오른쪽에 그 학과 그래프가 떠요 · <span className="cs-star">★</span> 내 목표</p>

                  {!tableRows.length ? (
                    // 바깥 div가 남는 공간을 다 차지 → 안쪽 점선 상자도 그 높이를 다 채움
                    <div style={{ flex: 1, display: "flex", padding: "16px 20px 0" }}>
                      <div className="cm-empty-box"
                        style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {statsLoading && !stats ? '불러오는 중이에요' : '아직 보여 드릴 학교가 없어요'}
                      </div>
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          {/* [통계 상세] 수정: 5칸 → 3칸 (전형은 이름 아래, 지원은 합격 칸에 합침) */}
                          <th>대학 · 학과</th>
                          <th className="cm-num">합격 / 지원</th>
                          <th>합격자 {period === 'JEONGSI' ? '수능' : '내신'}</th>
                        </tr>
                      </thead>

                      <tbody>
                        {tableRows.map((r) => (
                          // 합격자가 있는 줄만 누를 수 있음 - 고른 줄은 색으로 표시
                          <tr key={r.key}
                            className={`${r.passTotal > 0 ? 'cs-row-pick' : ''}${r.key === selKey ? ' cs-row-on' : ''}`}
                            aria-selected={r.key === selKey}
                            onClick={() => { if(r.passTotal > 0) setSelKey(r.key); }}>
                            <td>
                              {/* [통계 상세] 수정: 내 목표는 배지 대신 별표만 */}
                              {r.isTarget && <span className="cs-star" title="내 목표">★ </span>}
                              <b>{r.univName} {r.majorName}</b>
                              {r.admType && <div className="cm-tiny cm-muted">{r.admType}</div>}
                            </td>
                            <td className="cm-num">
                              <b>{r.pass}</b><span className="cm-muted">/{r.apply}명</span>
                              {r.apply > 0 && <div className="cm-tiny cm-muted">{r.rate}%</div>}
                            </td>
                            {/* 합격자 중간 50% 범위 - 합격자 없으면 - */}
                            <td className="cm-small">
                              {r.passTotal > 0 ? `${r.p25.toFixed(2)} ~ ${r.p75.toFixed(2)}` : '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  <p className="cm-tiny cm-muted" style={{ padding: "10px 20px 16px", marginTop: "auto" }}>
                    합격자 {period === 'JEONGSI' ? '수능' : '내신'}은 중간 50% 범위 · 내 목표 다음 합격자 수가 많은 순</p>
                </section>


                <section className="cm-card cm-strong cm-stack cm-s12">
                  <h2 className="cm-sec-title" style={{ margin: "0px" }}>합격자와 나 비교</h2>
                  {!selKey ? (
                    <p className="cm-small cm-muted">왼쪽 표에서 학교를 누르면 여기에 합격자와 비교한 그래프가 떠요</p>
                  ) : detailLoading ? (
                    <AiWaiting variant="inline" title="합격자와 비교하고 있어요" estSec={3} delayMs={300} />
                  ) : !detail ? (
                    <p className="cm-hint-box">비교 자료를 불러오지 못했어요</p>
                  ) : (
                    <div className={`cm-stack cm-s12 cs-stat-body${detailLoading ? ' cs-refetch' : ''}`}>
                      <div className="cm-between">
                        <b className="cm-small">{detail.univName} {detail.majorName}{detail.admType ? ` · ${detail.admType}` : ''}</b>
                        <span className="cm-tiny cm-muted">합격자 {detail.total}명</span>
                      </div>

                      {!detail.enough ? (
                        <div className="cm-empty-box">
                          아직 표본이 적어요 · 이 학과 합격자가 {detail.total}명이라 {detail.minSample}명 이상 모이면 비교해 드려요
                        </div>
                      ) : (
                        <>
                          {/* [통계 상세] 수정: AI 총평을 맨 위로 (결론 먼저) */}
                          <div className="cs-ai-box">
                            {/* [통계 상세] 추가: 학생부 키워드를 먼저 받고 그다음 총평 (처음 보는 합격자가 있으면 조금 걸림) */}
                            {kwLoading && (
                              <AiWaiting variant="inline" title="AI가 합격자 학생부 키워드를 정리하고 있어요" estSec={15} delayMs={300} />
                            )}
                            {commentErr && !commentLoading && (
                              <button className="cm-btn cm-dark" type="button" onClick={() => loadComment(selKey)}>AI 해석 다시 받기</button>
                            )}
                            {commentLoading && (
                              <AiWaiting variant="inline" title="AI가 비교 결과를 해석하고 있어요" estSec={15} delayMs={0} />
                            )}
                            {commentErr && <p className="cm-hint-box">{commentErr}</p>}
                            {comment && (
                              <div className="cm-stack" style={{ gap: "8px" }}>
                                <p className="cm-small"><b>{comment.summary}</b></p>
                                {/* [통계 상세] 수정: 좋은 점 · 보완할 점 목록은 빼고 총평만 */}
                                <p className="cm-tiny cm-muted">이용자 합격 데이터로 만든 참고용 해석이에요</p>
                              </div>
                            )}
                          </div>

                          {/* [통계 상세] 수정: 그래프 · 선택과목 · 학생부를 한꺼번에 쌓지 않고 탭으로 하나씩 */}
                          <div className="cm-seg" role="tablist" style={{ alignSelf: "flex-start" }}>
                            {TAB_LIST.map(([code, label]) => (
                              <button key={code} aria-selected={curTab === code} role="tab" type="button"
                                className={curTab === code ? 'cm-on' : ''}
                                onClick={() => setViewTab(code)}>{label}</button>
                            ))}
                          </div>

                          {curTab === 'SUBJECT' && (
                            <div className="cs-chart cm-stack" style={{ gap: "8px" }}>
                              <svg aria-label="과목별 합격자와 내 등급" role="img" viewBox="0 0 480 220">
                                {/* 바닥선 */}
                                <line stroke="#ECEAE2" x1="20" x2="460" y1="180" y2="180"></line>
                                {subjRows.map((g, i) => (
                                  <g key={g.name}>
                                    {/* 합격자 중간값 막대 */}
                                    {g.cnt > 0 && (
                                      <>
                                        <rect x={SUBJ_X[i] - 46} y={180 - subjH(g.p50)} width="42" height={subjH(g.p50)} rx="6"
                                          style={{ fill: "var(--cm-pt-fill)" }} />
                                        <text fontSize="12" textAnchor="middle" x={SUBJ_X[i] - 25} y={174 - subjH(g.p50)}
                                          style={{ fill: "var(--cm-muted)" }}>{g.p50.toFixed(2)}</text>
                                      </>
                                    )}
                                    {/* 내 막대 */}
                                    {g.me != null && (
                                      <>
                                        <rect x={SUBJ_X[i] + 4} y={180 - subjH(g.me)} width="42" height={subjH(g.me)} rx="6"
                                          style={{ fill: "var(--cm-pt-d)" }} />
                                        <text fontSize="12" fontWeight="700" textAnchor="middle" x={SUBJ_X[i] + 25} y={174 - subjH(g.me)}
                                          style={{ fill: "var(--cm-pt-d)" }}>{g.me.toFixed(2)}</text>
                                      </>
                                    )}
                                    <text fontSize="13" fontWeight="700" textAnchor="middle" x={SUBJ_X[i]} y="204" fill="#5A564F">{g.name}</text>
                                  </g>
                                ))}
                              </svg>
                              <div className="cs-legend">
                                <span>
                                  <span className="cs-sw" style={{ background: "var(--cm-pt-fill)" }}></span>
                                  합격자 중간
                                </span>
                                <span>
                                  <span className="cs-sw" style={{ background: "var(--cm-pt-d)" }}></span>
                                  나
                                </span>
                                <span>· 막대가 길수록 좋은 등급 · {period === 'JEONGSI' ? '모의고사' : '내신'} 기준</span>
                              </div>
                            </div>
                          )}

                          {curTab === 'TREND' && (
                            <div className="cs-chart cm-stack" style={{ gap: "8px" }}>
                              {trend && !trend.enough && (
                                <div className="cm-empty-box">
                                  아직 표본이 적어요 · 이 학과 합격자가 {trend.total}명이라 {trend.minSample}명 이상 모이면 보여 드려요
                                </div>
                              )}      

                              {trend?.enough && (
                                <>
                                  <svg aria-label="합격자 학기별 내신 변화" role="img" viewBox="0 0 480 230">
                                    {/* 가로 눈금선 */}
                                    {cTicks.map((v, i) => (
                                      <g key={i}>
                                        <line stroke="#ECEAE2" strokeDasharray="2 4" x1="60" x2="470" y1={cy(v)} y2={cy(v)}></line>
                                        <text fill="#9A958B" fontSize="11" x="8" y={cy(v) + 4}>{v.toFixed(2)}등급</text>
                                      </g>
                                    ))}
                                    {/* 합격자 25~75% 띠 + 중간값 점선 - 내 성적 선(2.5)보다 가늘게 해서 기준선처럼 보이게 */}
                                    <path d={bandPath} strokeWidth="1" style={{ fill: "var(--cm-pt-l)", stroke: "var(--cm-pt-fill)" }} />
                                    <path d={midPath} fill="none" strokeDasharray="5 4" strokeLinecap="round" strokeWidth="1.5" style={{ stroke: "var(--cm-pt)" }} />
                                    {/* 오른쪽 끝 이름표 - 겹치지 않게 띄운 y(labY) 사용 */}
                                    {labY && (
                                      <>
                                        <text fontSize="11.5" style={{ fill: "var(--cm-pt-d)" }} x={SEM_X[lastPt.sem] + 8} y={labY.top + 4}>상위</text>
                                        <text fontSize="11.5" fontWeight="700" style={{ fill: "var(--cm-pt-d)" }} x={SEM_X[lastPt.sem] + 8} y={labY.mid + 4}>중간</text>
                                        <text fontSize="11.5" style={{ fill: "var(--cm-pt-d)" }} x={SEM_X[lastPt.sem] + 8} y={labY.bot + 4}>하위</text>
                                      </>
                                    )}
                                    {/* 내 학기별 성적 - 선 + 점, 마지막 학기에 이름표 */}
                                    {mePts.length > 1 && (
                                      <polyline fill="none" strokeWidth="2.5" style={{ stroke: "var(--cm-pt-d)" }}
                                        points={mePts.map((p) => `${SEM_X[p.sem]},${cy(p.v)}`).join(' ')} />
                                    )}
                                    {mePts.map((p) => (
                                      <circle key={p.sem} cx={SEM_X[p.sem]} cy={cy(p.v)} fill="#fff" r="6" strokeWidth="3" style={{ stroke: "var(--cm-pt-d)" }} />
                                    ))}
                                    {myLast && (
                                      <g>
                                        <rect height="24" rx="12" style={{ fill: "var(--cm-pt-d)" }} width="72" x={SEM_X[myLast.sem] - 36} y={meTagY} />
                                        <text fill="#fff" fontSize="13" fontWeight="700" textAnchor="middle" x={SEM_X[myLast.sem]} y={meTagY + 17}>나 {myLast.v.toFixed(2)}</text>
                                      </g>
                                    )}
                                    {/* 아래 학기 이름 */}
                                    {Object.keys(SEM_X).map((k) => (
                                      <text key={k} fill="#8A857B" fontSize="11.5" textAnchor="middle" x={SEM_X[k]} y="222">{SEM_LABEL[k]}</text>
                                    ))}
                                  </svg>
                                  <div className="cs-legend">
                                    <span>
                                      <span className="cs-sw" style={{ background: "var(--cm-pt-l)", border: "1px solid var(--cm-pt-fill)" }}></span>
                                      합격자 중간 50% 범위
                                    </span>
                                    <span>
                                      <i className="cs-dash" style={{ borderTopColor: "var(--cm-pt)" }}></i>
                                      합격자 중간
                                    </span>
                                    <span>
                                      <span className="cs-sw" style={{ background: "var(--cm-pt-d)", borderRadius: "50%" }}></span>
                                      내 성적
                                    </span>
                                    <span>· 위가 좋은 등급</span>
                                  </div>
                                  {trendText && <p className="cm-small" style={{ marginTop: "6px" }}>{trendText}</p>}
                                </>
                              )}
                              {!trend && <p className="cm-tiny cm-muted">학기별 성적을 불러오고 있어요</p>}
                            </div>
                          )}

                          {/* [통계 상세] 추가: 학생부 키워드 탭 - 합격자 중 그 키워드가 있는 비율 + 나도 있는지 (선택과목 탭과 같은 모양) */}
                          {curTab === 'KEYWORD' && (
                            <div className="cm-stack" style={{ gap: "8px" }}>
                              {kwLoading && <p className="cm-tiny cm-muted">키워드를 정리하고 있어요</p>}
                              {kwErr && !kwLoading && (
                                <>
                                  <p className="cm-hint-box">{kwErr}</p>
                                  <button className="cm-btn" type="button" style={{ alignSelf: "flex-start" }} onClick={() => loadKeywords(selKey)}>다시 받기</button>
                                </>
                              )}
                              {kw && (!kw.keywords?.length ? (
                                <p className="cm-tiny cm-muted">합격자 20% 이상에게 공통으로 나온 키워드가 아직 없어요</p>
                              ) : (
                                <>
                                  <span className="cm-tiny cm-muted">합격자 학생부에 자주 나온 키워드 · 나에게도 있는지</span>
                                  {kw.keywords.map((k) => (
                                    <div key={k.keyword} className="cs-el-row">
                                      <span className="cm-small cs-el-name">{k.keyword}</span>
                                      <span className="cs-bar"><i style={{ width: `${k.rate}%` }}></i></span>
                                      <span className="cm-tiny cm-num">{k.rate}%</span>
                                      <span className={`cm-badge ${k.mine ? 'cm-b-hl' : 'cm-b-mute'}`}>{k.mine ? '나도 있음' : '없음'}</span>
                                    </div>
                                  ))}
                                </>
                              ))}
                              {kw?.myKeywords?.length > 0 && (
                                <p className="cm-tiny cm-muted">내 키워드 · {kw.myKeywords.join(' · ')}</p>
                              )}
                              {kw && <p className="cm-tiny cm-muted">학생부를 올린 합격자 {kw.keywordTotal}명의 학생부에서 AI가 뽑은 키워드예요</p>}
                            </div>
                          )}

                          {curTab === 'ELECTIVE' && (
                            <div className="cm-stack" style={{ gap: "8px" }}>
                              <span className="cm-tiny cm-muted">합격자 20% 이상이 {period === 'JEONGSI' ? '고른' : '들은'} 과목 · 나도 들었는지</span>
                              {!detail.electives?.length ? (
                                <p className="cm-tiny cm-muted">합격자 20% 이상이 들은 선택과목이 아직 없어요</p>
                              ) : detail.electives.map((e) => (
                                <div key={e.subject} className="cs-el-row">
                                  <span className="cm-small cs-el-name">{e.subject}</span>
                                  <span className="cs-bar"><i style={{ width: `${e.rate}%` }}></i></span>
                                  <span className="cm-tiny cm-num">{e.rate}%</span>
                                  <span className={`cm-badge ${e.mine ? 'cm-b-hl' : 'cm-b-mute'}`}>{e.mine ? '나도 들음' : '안 들음'}</span>
                                </div>
                              ))}

                            </div>
                          )}

                        </>
                      )}
                    </div>
                  )}
                </section>
              </div>

              <p className="cm-tiny cm-muted">합격 결과 입력에서 모은 졸업생 익명 데이터예요 · 표본이 {stats?.minSample ?? 30}명보다 적으면 보여 주지 않아요 · 이용자 데이터라 실제 전체 입결과 다를 수 있어요</p>
            </div>
          </div>
        </div>
        {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </PremiumLock>
    {/* [프리미엄 잠금] 추가: 아래 </div> = 위 화면 틀 닫기 */}
    </div>
  );
}