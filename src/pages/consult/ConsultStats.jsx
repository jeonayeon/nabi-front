import { useState, useEffect } from 'react';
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
const SEM_X = { '1-1': 90, '1-2': 285, '2-1': 480, '2-2': 675, '3-1': 870 };
const SEM_LABEL = { '1-1': '고1 1학기', '1-2': '고1 2학기', '2-1': '고2 1학기', '2-2': '고2 2학기', '3-1': '고3 1학기' };


const LI_LIST = [
  { no: "1", title: "비교 기준 고르기", desc: "수시는 내신, 정시는 수능으로 비교해요." },
  { no: "2", title: "많이 합격한 곳 보기", desc: "비슷한 성적의 졸업생이 붙은 학교를 봐요." },
  { no: "3", title: "내 위치 확인", desc: "목표 학교 합격자 범위 안에서 내 위치를 봐요." },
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
      api.get('/mypage/score/naesin/avg'),
      api.get('/mypage/score/mock/list'),
    ]).then(([g, a, m]) => {
      setPeriod(g.data.period);
      setAdmType(g.data.admType);
      setTrack(g.data.track);

      setNaesinAvg(a.data == null || a.data === '' ? null : Number(a.data));
      // 목록은 최신순
      const s = (m.data ?? []).find((e) => e.examKind === 'SUNEUNG');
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


  // 학기별 그래프 - 고른 학과 ("대학|학과|전형")
  const [trendKey, setTrendKey] = useState('');
  const [trend, setTrend] = useState(null);

  // 그래프로 볼 수 있는 학과 - 표 + 목표 학교 중 합격자가 5명 이상인 곳 (같은 건 한 번만)
  // 5명 미만은 골라도 "표본이 적어요"만 나와서 목록에서 뺌
  // [그래프 2단 선택] 수정: 목표 학교를 먼저 넣고 isGoal 표시 (목록 · 처음 고르는 값이 목표 학교부터)
  const trendOptions = [];
  [...(stats?.targets ?? []).map((r) => ({ ...r, isGoal: true })), ...(stats?.rows ?? [])].forEach((r) => {
    if(!r.passTotal || r.passTotal < (stats?.minSample ?? 5)) return;
    const key = `${r.univName}|${r.majorName}|${r.admType}`;
    if(!trendOptions.some((o) => o.key === key)) trendOptions.push({ key, ...r });
  });
  const optionKeys = trendOptions.map((o) => o.key).join(',');

  // [그래프 2단 선택] 추가: 학과 · 전형이 전부 한 select에 쌓여서 끝없이 길어지던 것 → 학교 먼저, 그다음 그 학교의 학과 · 전형
  //   univGoal: 내 목표 학교 (위 묶음) / univOther: 표에만 나온 학교 (아래 묶음, 가나다순)
  const univGoal = [...new Set(trendOptions.filter((o) => o.isGoal).map((o) => o.univName))];
  const univOther = [...new Set(trendOptions.filter((o) => !univGoal.includes(o.univName)).map((o) => o.univName))]
    .sort((a, b) => a.localeCompare(b, 'ko'));
  const trendUniv = trendKey.split('|')[0] || '';                              // 지금 고른 학교 = 고른 학과의 학교
  const majorOptions = trendOptions.filter((o) => o.univName === trendUniv);   // 그 학교의 학과 · 전형만
  // 학교를 바꾸면 그 학교의 첫 학과 · 전형으로
  const pickUniv = (u) => setTrendKey(trendOptions.find((o) => o.univName === u)?.key ?? '');

  // 목록이 바뀌었는데 고른 학과가 목록에 없으면 첫 번째로 (목표 학교가 앞에 있어서 목표 학교부터 보임)
  useEffect(() => {
    if(!trendOptions.some((o) => o.key === trendKey)) setTrendKey(trendOptions[0]?.key ?? '');
  }, [optionKeys]);

  // 학과 바뀌면 그래프 데이터 받기 (정시는 안 그림)
  useEffect(() => {
    if(!trendKey || period === 'JEONGSI') { setTrend(null); return; }
    if(premium !== true) return; // [프리미엄 잠금] 추가: 프리미엄일 때만 불러옴 - 잠금(false) · 확인 중(null)이면 서버가 403으로 막아서 요청 안 보냄
    const [univName, majorName, admType] = trendKey.split('|');
    kaxios(token, setToken).get('/consult/stats/trend', { params: { univName, majorName, admType } })
      .then((res) => setTrend(res.data))
      .catch((err) => { console.log('학기별 내신 오류', err); setTrend(null); });
  }, [trendKey, period, premium]); // [프리미엄 잠금] premium 추가



  // 막대 그래프 계산, 목표 학교 막대
  // 눈금 범위를 합격자 범위와 내 성적이 다 들어가게 정함 (1등급 단위, 1~5등급 안)

  // 목표 학교 막대 - 눈금 범위를 합격자 범위와 내 성적이 다 들어가게 정함 (1등급 단위, 1~5등급 안)
  const targets = stats?.targets ?? [];
  const vals = [myGrade, ...targets.flatMap((t) => (t.passTotal > 0 ? [t.p25, t.p75] : []))]
    .filter((v) => v != null);
  const scaleLo = vals.length ? Math.max(1, Math.floor(Math.min(...vals))) : 1;
  const scaleHi = vals.length ? Math.max(scaleLo + 1, Math.min(5, Math.ceil(Math.max(...vals)))) : 5;
  // 등급 → 막대 왼쪽에서 몇 % 위치인지
  const pos = (v) => ((v - scaleLo) / (scaleHi - scaleLo)) * 100;
  // 눈금 5개 (양 끝 + 사이 3개)
  // 눈금 - 범위가 2등급 이하면 0.5 간격, 넓으면 1 간격 (반올림 없이 딱 떨어지게)
  const step = scaleHi - scaleLo <= 2 ? 0.5 : 1;
  const ticks = [];
  for(let v = scaleLo; v <= scaleHi + 0.001; v += step) ticks.push(v);

  // 내 성적이 합격자 중간 범위의 어디쯤인지 한 줄로 (등급은 숫자가 작을수록 좋음)
  const posText = (t) => {
    if(t.passTotal === 0) return '아직 합격 결과가 없어요';
    if(t.admType === '학생부종합') return '학생부종합은 내신만으로 판정하지 않아요 · 참고 범위';
    if(myGrade == null) return `합격자 중간 범위 ${t.p25.toFixed(2)} ~ ${t.p75.toFixed(2)}`;
    if(myGrade < t.p25) return `내 ${myGrade.toFixed(2)}등급 · 합격자 중간 범위보다 ${(t.p25 - myGrade).toFixed(2)} 높아요`;
    if(myGrade > t.p75) return `내 ${myGrade.toFixed(2)}등급 · 합격자 중간 범위보다 ${(myGrade - t.p75).toFixed(2)} 낮아요`;
    return `내 ${myGrade.toFixed(2)}등급 · 합격자 중간 범위 안`;
  };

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
              {statsLoading && !stats && !statsErr && (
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

              <div className={`cm-cols cs-stat-body${statsLoading && stats ? ' cs-refetch' : ''}`} style={{ gridTemplateColumns: "minmax(0px, 1.2fr) minmax(0px, 1fr)", alignItems: "stretch" }}>
                <section className="cm-card cm-strong cm-flat" style={{ display: "flex", flexDirection: "column" }}>
                  <h2 className="cm-sec-title" style={{ padding: "18px 20px 0px" }}>비슷한 성적대 졸업생이 많이 합격한 곳</h2>
                  
                  {/* 표본이 모자라거나 결과가 없으면 rows가 빈 배열 */}
                  {!stats?.rows?.length ? (
                    // 바깥 div가 남는 공간을 다 차지 → 안쪽 점선 상자도 그 높이를 다 채움
                    <div style={{ flex: 1, display: "flex", padding: "16px 20px 0" }}>
                      <div className="cm-empty-box"
                        style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {/* [통계 로딩] 수정: 받는 중엔 "없어요" 대신 받는 중이라고 */}
                        {statsLoading && !stats ? '불러오는 중이에요' : '아직 보여 드릴 학교가 없어요'}
                      </div>
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>대학 · 학과</th>
                          <th>전형</th>
                          <th className="cm-num">지원</th>
                          <th className="cm-num">합격</th>
                          <th>합격자 {period === 'JEONGSI' ? '수능' : '내신'}</th>
                        </tr>
                      </thead>

                      <tbody>
                        {stats.rows.map((r) => (
                          // 대학 학과 전형이 한 줄, 셋이 합쳐서 key
                          <tr key={`${r.univName}|${r.majorName}|${r.admType}`}>
                            <td>
                              <b>{r.univName} {r.majorName}</b>
                              {/* 이름이랑 붙지 않게 왼쪽 여백 */}
                              {r.isTarget && <span className="cm-badge cm-b-hl" style={{ marginLeft: "6px" }}>내 목표</span>}
                            </td>
                            <td className="cm-small">{r.admType}</td>
                            <td className="cm-num">{r.apply}명</td>
                            <td className="cm-num">
                              <b>{r.pass}명</b>
                              <span className="cm-tiny cm-muted">({r.rate}%)</span>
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
                    합격자 {period === 'JEONGSI' ? '수능' : '내신'}은 그 학과 합격자 가운데 중간 50% 범위 · 합격자 수가 많은 순</p>
                </section>


                <section className="cm-card cm-strong cm-stack cm-s12">
                  <h2 className="cm-sec-title" style={{ margin: "0px" }}>
                    내 목표 학교 · 합격자와 내 위치</h2>
                  {targets.length === 0? (
                    <p className='cm-small cm-muted'>
                      마이페이지 › 목표에서 학교를 정하면 여기에 보여요</p>
                  ) : (
                    <>
                      {/* 눈금도 막대랑 같은 pos()로 위치를 찍어서 점 · 막대와 정확히 맞춤 */}
                      <div className="cs-scale-row"
                        style={{ borderBottom: "1.5px dashed var(--cm-line)", paddingBottom: "8px", marginBottom: "4px" }}>
                        {ticks.map((v, i) => (
                          <span key={i}>{v.toFixed(1)}</span>
                        ))}
                      </div>

                      {targets.map((it, i) => (
                        <div key={i} className="cm-stack" style={{ gap: "6px" }}>
                          <div className="cm-between">
                            <b className="cm-small">
                              {it.univName} {it.majorName} {it.admType ? `${it.admType}` : ''}</b>
                            <span className="cm-tiny cm-muted">
                              합격 {it.pass} / 지원 {it.apply}</span>
                          </div>
                          <div className="cs-range">
                            {/* 합격자 중간 50% 범위 막대 */}
                            {it.passTotal > 0 && (
                              <span className="cs-fill"
                                style={{ left: `${pos(it.p25)}%`, width: `${Math.max(pos(it.p75) - pos(it.p25), 2)}%`}}>
                              </span>
                            )}
                            {/* 내 위치 점 */}
                            {myGrade != null && (
                              <span className="cs-me"
                                style={{ left: `${pos(myGrade)}%` }}>
                                <b>나 {myGrade.toFixed(2)}</b>
                              </span>
                            )}
                          </div>
                          <span className="cm-tiny cm-muted">
                            {posText(it)}</span>
                        </div>
                      ))}    
                      <div className="cs-legend">
                        <span>
                          <span className="cs-sw" style={{ background: "var(--cm-pt-fill)" }}></span>
                          합격자 중간 50% 범위
                        </span>
                        <span>
                          <span className="cs-sw" style={{ background: "var(--cm-pt-d)", borderRadius: "50%" }}></span>
                          내 위치
                        </span>
                      </div>
                    </>
                  )}
                </section>
              </div>

              {/* 학기별 내신 변화 - 수시 + 볼 수 있는 학과가 있을 때만 */}
              {period === 'SUSI' && (
                <section className="cm-card cm-strong cs-chart">
                  {/* [그래프 2단 선택] 수정: select 하나(학교+학과+전형 전부) → 학교 / 학과 · 전형 두 개
                        학교 목록은 학교 수만큼만, 학과 목록은 고른 학교 것만이라 둘 다 짧게 유지됨
                      [겹침 수정] 다시 수정: 제목 아래 왼쪽으로 내렸던 것 → 원래대로 제목 오른쪽 끝
                        (겹침 원인은 위치가 아니라 select 화살표가 글자 위에 겹친 것 - common.css에서 오른쪽 여백으로 고침) */}
                  <div className="cm-card-head" style={{ flexWrap: "wrap", gap: "8px" }}>
                    <h2>합격한 졸업생의 학기별 내신 변화</h2>
                    {trendOptions.length > 0 && (
                      <div className="cm-row" style={{ gap: "6px", flexWrap: "wrap", marginLeft: "auto" }}>
                        <select className="cm-input cm-sm" aria-label="학교" style={{ width: "auto", maxWidth: "200px" }}
                          value={trendUniv} onChange={(e) => pickUniv(e.target.value)}>
                          {univGoal.length > 0 && (
                            <optgroup label="★ 내 목표 학교">
                              {univGoal.map((u) => <option key={u} value={u}>{u}</option>)}
                            </optgroup>
                          )}
                          {univOther.length > 0 && (
                            <optgroup label={univGoal.length ? '표에 나온 학교' : '학교'}>
                              {univOther.map((u) => <option key={u} value={u}>{u}</option>)}
                            </optgroup>
                          )}
                        </select>
                        <select className="cm-input cm-sm" aria-label="학과 · 전형" style={{ width: "auto", maxWidth: "260px" }}
                          value={trendKey} onChange={(e) => setTrendKey(e.target.value)}>
                          {majorOptions.map((o) => (
                            <option key={o.key} value={o.key}>{o.majorName} · {o.admType}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* 볼 수 있는 학과가 아직 없음 */}
                  {trendOptions.length === 0 && (
                    <div className="cm-empty-box">
                      아직 합격 결과가 쌓인 학과가 없어요 · 표나 목표 학교에 합격자가 생기면 여기서 학기별 내신 흐름을 볼 수 있어요
                    </div>
                  )}

                  {trend && !trend.enough && (
                    <div className="cm-empty-box">
                      아직 표본이 적어요 · 이 학과 합격자가 {trend.total}명이라 {trend.minSample}명 이상 모이면 보여 드려요
                    </div>
                  )}      

                  {trend?.enough && (
                    <>
                      <svg aria-label="합격자 학기별 내신 변화" role="img" viewBox="0 0 900 230">
                        {/* 가로 눈금선 */}
                        {cTicks.map((v, i) => (
                          <g key={i}>
                            <line stroke="#ECEAE2" strokeDasharray="2 4" x1="60" x2="880" y1={cy(v)} y2={cy(v)}></line>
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
                        <span>· 위로 갈수록 좋은 등급</span>
                      </div>
                      {trendText && <p className="cm-small" style={{ marginTop: "6px" }}>{trendText}</p>}
                    </>
                  )}
                </section>
              )}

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