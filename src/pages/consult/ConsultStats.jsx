import { useState, useEffect } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';


import PremiumLock from '../../components/common/PremiumLock';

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



const CARD_LIST = [
  { title: "□□대 ◇◇학과 · 교과", desc: "합격 23 / 지원 41", left: "30%", width: "calc(25%)", desc2: "내 1.9등급 · 합격자 범위 안" },
  { title: "○○대 △△학과 · 교과", desc: "합격 9 / 지원 35", left: "15%", width: "calc(20%)", desc2: "내 1.9등급 · 합격자 중 가장 낮은 1.7보다 0.2 아래" },
  { title: "◎◎대 ☆☆학과 · 종합", desc: "합격 11 / 지원 28", left: "25%", width: "calc(40%)", desc2: "학생부종합은 내신만으로 판정하지 않아요 · 참고 범위" },
];
const G_LIST = [
  { y1: "24", y2: "24", y: "28", text: "1.0등급" },
  { y1: "64", y2: "64", y: "68", text: "1.5등급" },
  { y1: "104", y2: "104", y: "108", text: "2.0등급" },
  { y1: "144", y2: "144", y: "148", text: "2.5등급" },
  { y1: "184", y2: "184", y: "188", text: "3.0등급" },
];
const LI_LIST = [
  { no: "1", title: "비교 기준 고르기", desc: "수시는 내신, 정시는 모의고사로 비교해요." },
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

const IS_PREMIUM = true; // 더미 — 헤더 정보 API의 membership으로 바꾸세요

export default function ConsultStats() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름

  const [token, setToken] = useAtom(tokenAtom);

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

  // 1. 처음 한 번 - 목표 기준 + 내 성적 받기
  useEffect(() => {
    if(!token) return;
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
    }).catch((err) => console.log('통계 기준 불러오기 오류', err));
  }, [token]);

  // 2. 기준 바뀌면 통계 다시 받기
  useEffect(() => {
    if(!ready) return;
    if(myGrade == null)  {
      setStats(null);
      setStatsErr('성적을 먼저 등록해 주세요 · 마이페이지 › 성적에서 등록할 수 있어요');
      return;
    }

    kaxios(token, setToken).get('/consult/stats', {
      params: {
        period,
        admType: period === 'JEONGSI' ? '' : admType, // 정시는 전형 수능뿐, 조건 없음
        track,
        grade: myGrade,
      },
    }).then((res) => {
      setStats(res.data);
      setStatsErr('');
    }).catch((err) => {
      console.log('통계 오류', err);
      setStats(null);
      setStatsErr(typeof err.response?.data === 'string' ? err.response.data : '통계를 불러오지 못했어요');
    });
  },[ready, period, admType, track, myGrade]);

  // 막대 그래프 계산, 목표 학교 막대
  // 눈금 범위를 합격자 범위와 내 성적이 다 들어가게 정함 (1등급 단위, 1~5등급 안)

  return (
    <PremiumLock locked={!IS_PREMIUM} title="입시 컨설팅">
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
              {/* 통계 3칸 - 표본이 모자라면 안내 한 줄로 대신 */}
              {stats && (stats.enough ? (
                <div className="cm-stats cm-c3">
                  <div className="cm-stat">
                    <span className="cm-k">비교한 졸업생</span>
                    <span className="cm-v">{stats.total}명</span>
                    <span className="cm-s">합격 결과를 입력한 이용자</span>
                  </div>
                  <div className="cm-stat cm-pop">
                    <span className="cm-k">합격률</span>
                    <span className="cm-v">{stats.passRate}</span>
                    <span className="cm-s">지원한 곳 중 합격한 비율</span>
                  </div>
                  <div className="cm-stat">
                    <span className="cm-k">1인당 평균</span>
                    <span className="cm-v">지원 {stats.acgApply}곳 · 합격 {stats.avgPass}곳</span>
                    <span className="cm-s">{period == 'JEONGSI' ? '정시 3장 기준' : '수시 6장 기준'}</span>
                  </div>
                </div>
              ) : (
                <div className="cm-empty-box">
                  아직 표본이 적어요 · 해당 조건의 졸업생이 {stats.total}명이라 {stats.minSample}명 이상 모이면 보여 드려요 · 전형이나 계열을 전체로 넓혀 보세요
                </div>
              ))}

              <div className="cm-cols" style={{ gridTemplateColumns: "minmax(0px, 1.2fr) minmax(0px, 1fr)" }}>
                <section className="cm-card cm-strong cm-flat">
                  <h2 className="cm-sec-title" style={{ padding: "18px 20px 0px" }}>비슷한 성적대 졸업생이 많이 합격한 곳</h2>
                  
                  {/* 표본이 모자라거나 결과가 없으면 rows가 빈 배열 */}
                  {!stats?.row?.length ? (
                    <p className='cm-small cm-muted' style={{ padding: "16px 20px" }}>아직 보여 드릴 학교가 없어요</p>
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
                        {stats.row.map((r) => (
                          // 대학 학과 전형이 한 줄, 셋이 합쳐서 key
                          <tr key={`${r.univName}|${r.majorName}|${r.admType}`}>
                            <td>
                              <b>{r.univName} {r.majorName}</b>
                              {r.isTarget && <span className="cm-badge cm-b-hl">내 목표</span>}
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
                  <p className="cm-tiny cm-muted" style={{ padding: "10px 20px 16px" }}>
                    합격자 {period === 'JEONGSI' ? '수능' : '내신'}은 그 학과 합격자 가운데 중간 50% 범위 · 합격자 수가 많은 순</p>
                </section>

                <section className="cm-card cm-strong cm-stack cm-s12">
                  <h2 className="cm-sec-title" style={{ margin: "0px" }}>
                    내 목표 학교 · 합격자와 내 위치</h2>
                  <div className="cs-scale-row">
                    <span>1.0등급</span>
                    <span>1.5</span>
                    <span>2.0</span>
                    <span>2.5</span>
                    <span>3.0등급</span>
                  </div>

                  {CARD_LIST.map((it, i) => (
                    <div key={i} className="cm-stack" style={{ gap: "6px" }}>
                      <div className="cm-between">
                        <b className="cm-small">{it.title}</b>
                        <span className="cm-tiny cm-muted">{it.desc}</span>
                      </div>
                      <div className="cs-range">
                        <span className="cs-fill" style={{ left: it.left, width: it.width }}></span>
                        <span className="cs-me" style={{ left: "45%" }}>
                          <b>나 1.9</b>
                        </span>
                      </div>
                      <span className="cm-tiny cm-muted">{it.desc2}</span>
                    </div>
                  ))}
                  <div className="cs-legend">
                    <span>
                      <span className="cs-sw" style={{ background: "var(--cm-pt-fill)" }}></span>
                      합격자 내신 범위
                    </span>
                    <span>
                      <span className="cs-sw" style={{ background: "var(--cm-pt-d)", borderRadius: "50%" }}></span>
                      내 위치
                    </span>
                  </div>
                </section>
              </div>
              <section className="cm-card cm-strong cs-chart">
                <div className="cm-card-head">
                  <h2>합격한 졸업생의 학기별 내신 변화</h2>
                  <select className="cm-input cm-sm" style={{ width: "220px" }}>
                    <option>□□대 ◇◇학과 합격자</option>
                    <option>○○대 △△학과 합격자</option>
                  </select>
                </div>
                <svg aria-label="합격자 학기별 내신 변화" role="img" viewBox="0 0 900 230">
                  {G_LIST.map((it, i) => (
                    <g key={i}>
                      <line stroke="#ECEAE2" strokeDasharray="2 4" x1="60" x2="880" y1={it.y1} y2={it.y2}></line>
                      <text fill="#9A958B" fontSize="11" x="8" y={it.y}>{it.text}</text>
                    </g>
                  ))}
                  <path d="M90,64 L285,62.4 L480,60 L675,57.599999999999994 L870,52.00000000000001 L870,124 L675,132 L480,136 L285,140 L90,144 Z" strokeWidth="1" style={{ fill: "var(--cm-pt-l)", stroke: "var(--cm-pt-fill)" }} />
                  <path d="M90,104 L285,100 L480,96 L675,92 L870,88" fill="none" strokeDasharray="6 5" strokeLinecap="round" strokeWidth="2.5" style={{ stroke: "var(--cm-pt)" }} />
                  <text fontSize="11.5" style={{ fill: "var(--cm-pt-d)" }} x="878" y="56.00000000000001">상위</text>
                  <text fontSize="11.5" fontWeight="700" style={{ fill: "var(--cm-pt-d)" }} x="878" y="92">중간</text>
                  <text fontSize="11.5" style={{ fill: "var(--cm-pt-d)" }} x="878" y="128">하위</text>
                  <g>
                    <circle cx="90" cy="96" fill="#fff" r="8" strokeWidth="4" style={{ stroke: "var(--cm-pt-d)" }} />
                    <rect height="24" rx="12" style={{ fill: "var(--cm-pt-d)" }} width="64" x="58" y="56" />
                    <text fill="#fff" fontSize="13" fontWeight="700" textAnchor="middle" x="90" y="73">나 1.9</text>
                  </g>
                  <text fill="#8A857B" fontSize="11.5" textAnchor="middle" x="90" y="222">고1 1학기</text>
                  <text fill="#8A857B" fontSize="11.5" textAnchor="middle" x="285" y="222">고1 2학기</text>
                  <text fill="#8A857B" fontSize="11.5" textAnchor="middle" x="480" y="222">고2 1학기</text>
                  <text fill="#8A857B" fontSize="11.5" textAnchor="middle" x="675" y="222">고2 2학기</text>
                  <text fill="#8A857B" fontSize="11.5" textAnchor="middle" x="870" y="222">고3 1학기</text>
                </svg>
                <div className="cs-legend">
                  <span>
                    <span className="cs-sw" style={{ background: "var(--cm-pt-l)", border: "1px solid var(--cm-pt-fill)" }}></span>
                    합격자 범위 (상위 ~ 하위)
                  </span>
                  <span>
                    <i className="cs-dash" style={{ borderTopColor: "var(--cm-pt)" }}></i>
                    합격자 중간
                  </span>
                  <span>
                    <span className="cs-sw" style={{ background: "var(--cm-pt-d)", borderRadius: "50%" }}></span>
                    내 위치
                  </span>
                  <span>· 위로 갈수록 좋은 등급</span>
                </div>
                <p className="cm-small" style={{ marginTop: "6px" }}>이 학과 합격자는 고1 1학기에 평균 2.0등급이었고, 고3 1학기까지 0.2등급을 올렸어요. 지금 성적이면 비슷한 흐름이에요.</p>
              </section>
              <p className="cm-tiny cm-muted">합격 결과 입력에서 모은 졸업생 익명 데이터예요 · 표본이 30명보다 적은 학교 · 학과는 보여 주지 않아요 · 이용자 데이터라 실제 전체 입결과 다를 수 있어요</p>
            </div>
          </div>
        </div>
        {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </PremiumLock>
  );
}
