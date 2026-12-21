import { useState, useEffect } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import PremiumLock from '../../components/common/PremiumLock'; // [프리미엄 잠금] 추가: 잠금 화면
import usePremium from '../../components/consult/usePremium';   // [프리미엄 잠금] 추가: 서버(/premium/check)에서 멤버십 확인
import { toneOf, SubjectTag } from '../../components/jokbo/JokboTitle'; // [족보 과목 색] 추가: 족보 목록과 같은 과목 색 (결과 그래프에만)
import AiWaiting from '../../components/common/AiWaiting'; // [경향 로딩] 추가: 기다리는 동안 보여 주는 공통 로딩 카드

/* [경향 로딩] 추가: 처음 화면을 열 때(아직 경향 데이터가 없을 때)만 그래프 자리에 뜨는 로딩 카드
   - card: 화면을 덮지 않고 그래프 자리에만 들어감 → 위쪽 탭 · 필터는 그대로 누를 수 있음
   - 10초 기준으로 단계 문구가 넘어감 / 0.4초 안에 끝나면 아예 안 보임 (빠를 때 깜빡임 방지)
   - 필터를 바꿀 때는 data를 비우지 않아서 이 카드가 다시 뜨지 않고, 새 결과가 오면 그래프만 바뀜 */
// [필터 로딩] 수정: 큰 로딩 카드(✦ · 단계 3개 · 진행 막대) → 필터 바꿀 때와 같은 작은 한 줄 표시
//   저장된 값만 세서 보통 금방 오니까 큰 카드는 과함 / 0.3초 안에 오면 아예 안 보임
const TrendLoading = () => (
  <AiWaiting variant="inline" title="족보 경향을 불러오고 있어요" estSec={3} delayMs={300} />
);

/**
 * 오답·출제 경향
 * URL: /jokbo?tab=trend
 * 서버: GET /jokbo/trend?subject=MATH&grade=1&exam=2-FINAL (학년 · 시험은 없으면 전체)
 * 분석은 서버가 알아서 함 - 관리자 승인 즉시 + 10분마다 (JokboAutoAnalyzer) → 화면에 새로고침 버튼 없음
 */

// 필터 선택지 - 값이 ''이면 전체
const GRADE_LIST = [1, 2, 3];
// 시험 = 학기 + 종류, 서버로 "학기-종류" 그대로 보냄 (족보 목록 필터와 같은 값)
const EXAM_LIST = [
  { label: '1학기 중간고사', key: '1-MIDTERM' },
  { label: '1학기 기말고사', key: '1-FINAL' },
  { label: '2학기 중간고사', key: '2-MIDTERM' },
  { label: '2학기 기말고사', key: '2-FINAL' },
];

// 지금 다가오는 시험 - 3~4월 1학기 중간 / 5~7월 1학기 기말 / 8~10월 2학기 중간 / 11~2월 2학기 기말
const nextExam = () => {
  const m = new Date().getMonth() + 1;
  if(m >= 3 && m <= 4) return '1-MIDTERM';
  if(m >= 5 && m <= 7) return '1-FINAL';
  if(m >= 8 && m <= 10) return '2-MIDTERM';
  return '2-FINAL';
};

/* ---------- 출제 경향 그리기 도구 ---------- */
// 도넛 · 범례 색 - 더미 디자인과 같은 순서 (6개까지)
const DONUT_COLORS = ['#5B7BD5', '#E3895E', '#3FA585', '#D6A548', '#CF86A4', '#8E93AB'];
const DONUT_R = 52; // 도넛 반지름 - 원래 디자인 그대로
const DONUT_C = 2 * Math.PI * DONUT_R; // 둘레 = 한 바퀴 길이 (약 326.7)

/* 도넛 + 범례 - list: [{name, rate}] (rate는 %)
   조각 하나 = 원 테두리를 점선처럼 그려서 자기 몫만큼만 보이게 (strokeDasharray)
   다음 조각은 앞 조각들 길이만큼 밀어서 시작 (strokeDashoffset) */
function Donut({list, empty}) {
  if(!list?.length) return <p className='cm-small cm-muted'>{empty}</p>;

  // 상위 6개만 받아서 합이 100이 안 될 수 있음 → 6개 합 기준으로 원을 꽉 채움
  const sum = list.reduce((a, it) => a + it.rate, 0) || 1;
  let start = 0; // 지금까지 그린 길이
  const pieces = list.map((it, i) => {
    const len = (it.rate / sum) * DONUT_C;
    const piece = {
      ...it, 
      color: DONUT_COLORS[i % DONUT_COLORS.length],
      dash: `${Math.max(len - 2, 0)} ${DONUT_C}`, // 조각 사이 틈
      offset: -start
    };
    start += len;
    return piece;
  })

return (
  <div className='jb-donut'>
    <svg aria-label="비율 도넛 그래프" height="140" role="img" viewBox="0 0 140 140" width="140">
      {pieces.map((p) => (
        <circle key={p.name} cx="70" cy="70" fill="none" r={DONUT_R} stroke={p.color}
          strokeDasharray={p.dash} strokeDashoffset={p.offset} strokeWidth="22" transform="rotate(-90 70 70)">
          <title>{`${p.name} ${p.rate}%`}</title>
        </circle>
      ))}
    </svg>
    <ul className='jb-legend'>
        {pieces.map((p) => (
          <li key={p.name}>
            <i style={{ background: p.color }}></i>
            <span className="cm-grow">{p.name}</span>
            <b className="cm-num">{p.rate}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* 꺾은선 - counts: 시험마다 문항 수 (오래된 것부터), labels: 시험 이름
   가로 8~142, 세로 6(많음)~24(0문항) 안에 점을 고르게 놓음 */
function Spark({ counts, labels, max }) {
  const n = counts.length;
  const xs = counts.map((_, i) => (n === 1 ? 75 : 8 + (134 * i) / (n - 1)));
  const ys = counts.map((c) => 24 - (18 * c) / (max || 1));
  const title = counts.map((c, i) => `${labels[i]} ${c}문항`).join(' · ');
  return (
    <svg aria-label={title} className="jb-spark" height="30" role="img" viewBox="0 0 150 30" width="150">
      <title>{title}</title>
      {n > 1 && (
        <polyline fill="none" points={xs.map((x, i) => `${x},${ys[i]}`).join(' ')}
          stroke="var(--cm-pt)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
      )}
      {xs.map((x, i) => (
        // 마지막(가장 최근) 시험 점만 크게
        <circle key={i} cx={x} cy={ys[i]} fill="var(--cm-pt)" r={i === n - 1 ? 3.5 : 2.5} stroke="#fff" strokeWidth="1.2" />
      ))}
    </svg>
  );
}

// 흐름 - 가장 최근 시험을 그 전 시험들 평균과 비교 (0.5문항 넘게 차이 나면 늘어남/줄어듦)
const trendOf = (counts) => {
  if(counts.length < 2) return { cls: 'jb-flat', text: '비교할 시험이 없어요' };
  const last = counts[counts.length - 1];
  const prev = counts.slice(0, -1);
  const avg = prev.reduce((a, c) => a + c, 0) / prev.length;
  if(last > avg + 0.5) return { cls: 'jb-up', text: '늘어나는 중' };
  if(last < avg - 0.5) return { cls: 'jb-down', text: '줄어드는 중' };
  return { cls: 'jb-flat', text: '비슷해요' };
};


/* ---------- 오답 경향 ---------- */
// 오답 원인별 고치는 법 - 분석 AI가 쓰는 기본 원인 이름과 같아야 함 (jokbo_analyze.py BASE_MISTAKES)
// 목록에 없는 원인(AI가 새로 만든 이름)은 고치는 법 없이 이름 · 횟수만 보여줌
const MISTAKE_FIX = {
  '계산 실수': '답을 쓰기 전에 마지막 계산을 한 번 더 거꾸로 확인해요',
  '개념 혼동': '헷갈린 개념을 교과서 정의 그대로 다시 정리해요',
  '조건 누락': '문제 조건에 밑줄을 긋고, 답을 쓴 뒤 조건을 다시 확인해요',
  '문제 잘못 읽음': '"옳은 것 / 옳지 않은 것"처럼 묻는 말에 먼저 표시해요',
  '풀이 미완성': '서술형은 답까지 끝까지 쓰고, 마지막 줄에 답을 따로 적어요',
  '선지 판단 오류': '선지마다 맞고 틀린 근거를 짧게 적어 보고 골라요',
};

// 객관식 번호 → 동그라미 ("3" → ③, "2,4" → ②, ④)
const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'];
const circled = (v) => String(v).split(',').map((n) => CIRCLED[Number(n.trim()) - 1] ?? n.trim()).join(', ');


/* 오답 경향 화면 - data: /jokbo/trend 응답 그대로 (출제 경향과 같은 응답을 나눠 씀) */
function WrongTrend({ onUpload, data, gradeText, examText }) {
  if(!data) return <TrendLoading />; // [경향 로딩] 수정: "불러오는 중..." 글자 → 로딩 카드
  const w = data.wrongSummary;

  // 채점된 답이 하나도 없으면 안내 - 학생 답 · 채점이 있는 시험지가 모여야 오답 경향이 생김
  if(w.answerCount === 0) {
    return (
      <div className="cm-empty-box">
        <b style={{ color: "var(--cm-ink)" }}>
          아직 채점된 시험지가 없어요</b>
        <p className="cm-small" style={{ marginTop: "4px" }}>
          내 답과 정답을 같이 넣어 시험지를 올리면 · 모이는 대로 많이 틀리는 유형을 알려 드릴게요</p>
        {onUpload && (
          <div style={{ marginTop: "14px" }}>
            <button className="cm-btn cm-primary cm-sm"
              type="button" onClick={onUpload}>시험지 올리기</button>
          </div>
        )}  
      </div>      
    )
  }
  
  const top = data.weak[0]; // 가장 많이 틀린 유형

  return (
    <>
      {/* 요약 4칸 */}
      <div className="cm-stats">
        <div className="cm-stat">
          <span className="cm-k">채점된 시험지</span>
          <span className="cm-v">{w.paperCount}장</span>
          <span className="cm-s">학생 답이 있는 시험지</span>
        </div>

        <div className="cm-stat">
          <span className="cm-k">참여 학생</span>
          <span className="cm-v">{w.studentCount}명</span>
          <span className="cm-s">모두 익명이에요</span>
        </div>

        <div className="cm-stat cm-pop">
          <span className="cm-k">가장 많이 틀린 유형</span>
          <span className="cm-v">{top?.name ?? '-'}</span>
          <span className="cm-s">{top ? `오답률 ${top.rate}%` : '틀린 문항이 없어요'}</span>
        </div>

        <div className="cm-stat">
          <span className="cm-k">채점된 답</span>
          <span className="cm-v">{w.answerCount}개</span>
          <span className="cm-s">많을수록 정확해요</span>
        </div>
      </div>

      <div className="cm-cols jb-cols">
        {/* 취약 유형 순위 - 오답률 높은 순, 막대 + 몇 번 중 몇 번 틀렸는지 + 틀린 이유 */}
        <section className="cm-card cm-strong">
          <div className="cm-card-head">
            <h2>취약 유형 순위</h2>
            <span className="cm-tiny cm-muted">오답률 높은 순</span>
          </div>
          {data.weak.length === 0 ? (
            <p className="cm-small cm-muted">틀린 유형이 없어요</p>
          ) : (
            <div className="jb-bars">
              {data.weak.map((it, i) => (
                <div key={it.name} className="jb-weak">
                  <div className="cm-between" style={{ flexWrap: "nowrap" }}>
                    <span>
                      <span className="cm-hand cm-red" style={{ fontSize: "18px", marginRight: "6px" }}>{i + 1}</span>
                      <b>{it.name}</b>
                    </span>
                    <span className="cm-num cm-bold">{it.rate}%</span>
                  </div>
                  <span className="cm-track">
                    <i className="cm-red" style={{ width: `${it.rate}%` }}></i>
                  </span>
                  {/* 여기가 아까 바꾼 줄 - map 안이라 it을 쓸 수 있음 */}
                  <span className="cm-tiny cm-muted">
                    {it.total}번 중 {it.wrong}번 틀림{it.why ? ` · ${it.why}` : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 오답률 높은 문제 - 시험 · 번호, 많이 고른 오답과 그 비율, 오답 원인 */}  
        <section className="cm-card cm-strong">
          <div className="cm-card-head">
            <h2>오답률 높은 문제</h2>
            <span className="cm-tiny cm-muted">많이 고른 오답</span>
          </div>
          {(data.wrongItems ?? []).length === 0? (
            <p className='cm-small cm-muted'>틀린 문제가 없어요</p>
          ) : (
            <div className="cm-list jb-bars">
              {(data.wrongItems ?? []).map((it) => (
                <div key={`${it.exam}-${it.no}`} className="jb-wq">
                  <div className="cm-between" style={{ flexWrap: "nowrap" }}>
                    <span>
                      {/* "2026 1학기 중간 8번" / 서술형은 번호에 이미 "서술형 1"이 들어 있음 */}
                      <b>{it.exam} {/^\d+$/.test(it.no) ? `${it.no}번` : it.no}</b>
                      {' '}
                      {it.kind && <span className="cm-tag">{it.kind}</span>}
                    </span>

                    <span className="cm-small" style={{ whiteSpace: "nowrap" }}>
                      오답 <b className="cm-red">{it.rate}%</b>
                      <span className="cm-tiny cm-muted"> · {it.total}명 중 {it.wrong}명</span>
                    </span>
                  </div>

                  <div className="jb-wq-pick">
                    {/* 많이 고른 오답 - 답과 비율을 떨어뜨려 씀
                        객관식: "③ 고름 · 67%" / 서술형: "답 90 · 67%" (서술형 답은 숫자라 비율과 붙으면 헷갈림) */}
                    {it.topPick && (
                      <span className="cm-badge cm-b-bad" title={it.topPick}
                        style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {it.type === 'CHOICE' ? `${circled(it.topPick)} 고름` : `답 ${it.topPick}`}
                        {' · '}{it.topPickRate}%
                      </span>
                    )}
                    {it.why && <span className="cm-small">{it.why}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 자주 하는 실수 - 원인별 횟수 + 많이 나온 유형 + 고치는 법 */}
      <section className="cm-card cm-strong">
        <div className="cm-card-head">
          <h2>자주 하는 실수</h2>
          <span className="cm-tiny cm-muted">틀린 답안을 묶어 정리했어요</span>
        </div>
        {(data.mistakes ?? []).length === 0 ? (
          <p className="cm-small cm-muted">아직 묶을 실수가 없어요</p>
        ) : (        
        <div className="cm-grid3">
          {(data.mistakes ?? []).map((it) => (
            <div key={it.name} className="jb-mistake">
              {it.kinds.length > 0 && <span className="cm-tag">{it.kinds.join(' · ')}</span>}
              <b>{it.name}</b>
              <p className="cm-small cm-muted">{it.count}번 나왔어요</p>
                {(it.fixes?.length > 0 || MISTAKE_FIX[it.name]) && (
                  <p className="jb-fix">
                    <b>이렇게 고쳐요</b>
                    {(it.fixes?.length > 0 ? it.fixes : [MISTAKE_FIX[it.name]]).map((f) => (
                      <span key={f} style={{ display: "block" }}>· {f}</span>
                    ))}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default function JokboTrend({ onUpload }) {
  const [token, setToken] = useAtom(tokenAtom);
  const premium = usePremium(); // [프리미엄 잠금] 추가: null(확인 중) | true(프리미엄) | false(잠금)
  const [mode, setMode] = useState('EXAM'); // EXAM 출제 경향 / WRONG 오답 경향

  // 필터 - grade, exam → 전체면 ''
  const [subjectList, setSubjectList] = useState([]); // [{subjectCode, name}]

  // 고른 필터는 sessionStorage에 남겨서 새로고침(F5) · 토큰 갱신 뒤에도 그대로 (탭 닫으면 초기화)
  const saved = (key, fallback) => sessionStorage.getItem(`jbTrend.${key}`) ?? fallback;
  const [subject, setSubject] = useState(() => saved('subject', ''));
  const [grade, setGrade] = useState(() => saved('grade', '1'));            // 학년 - 처음엔 고1
  const [exam, setExam] = useState(() => saved('exam', nextExam()));        // 시험 - 처음엔 다가오는 시험

  // 서버에서 받은 거
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [refetching, setRefetching] = useState(false); // [필터 로딩] 추가: 필터를 바꿔 다시 받는 중 (예전 그래프는 흐리게 남겨 둠)

  // 과목 목록 - 시험지 올리기 팝업과 같은 API
  useEffect(() => {
    if(!token) return;
    kaxios(token, setToken).get('/mypage/subjects')
      .then((res) => {
        const list = res.data ?? [];
        setSubjectList(list);
        // 이미 고른 과목이 목록에 있으면 그대로 두고, 없을 때만 기본값 (수학 → 없으면 첫 과목)
        setSubject((prev) => list.some((s) => s.subjectCode === prev)
          ? prev
          : (list.find((s) => s.subjectCode === 'MATH') ?? list[0])?.subjectCode ?? '');
      }).catch((err) => console.log('과목 목록 오류', err));
  }, [token]);

  // 필터가 바뀌면 경향 다시 받기 - 저장된 값만 세는 거라 AI 비용 없음
  useEffect(() => {
    if(!token || !subject) return;
    if(premium !== true) return; // [프리미엄 잠금] 추가: 프리미엄일 때만 불러옴 - 잠금(false) · 확인 중(null)이면 서버가 403으로 막아서 요청 안 보냄
    setErr('');
    // [필터 로딩] 추가: 받는 동안 표시 + 빠르게 여러 번 바꿨을 때 늦게 온 예전 결과는 버림 (alive)
    let alive = true;
    setRefetching(true);
    kaxios(token, setToken).get('/jokbo/trend', {
      params: {
        subject, grade: grade || undefined, exam: exam || undefined
      },
    }).then((res) => {
        if(!alive) return;
        setData(res.data);
      })
      .catch((err) => {
        if(!alive) return;
        console.log('경향 불러오기 오류', err);
        setErr(typeof err.response?.data === 'string' ? err.response.data : '족보 경향을 불러오지 못했어요');
      })
      .finally(() => { if(alive) setRefetching(false); });
    return () => { alive = false; };
  }, [token, subject, grade, exam, premium]); // [프리미엄 잠금] premium 추가

  // 필터가 바뀌면 저장 - 다음에 이 화면을 다시 그릴 때 (1)에서 꺼내 씀
  useEffect(() => {
    if(subject) sessionStorage.setItem('jbTrend.subject', subject);
    sessionStorage.setItem('jbTrend.grade', grade);
    sessionStorage.setItem('jbTrend.exam', exam);
  }, [subject, grade, exam]);


  // 머리 줄 글자 - "· 고1 · 2학기 기말고사" (전체면 빠짐)
  const gradeText = grade ? `고${grade}` : '전체 학년';
  const subjectText = subjectList.find((s) => s.subjectCode === subject)?.name ?? '';
  const examText = EXAM_LIST.find((x) => x.key === exam)?.label ?? '전체 시험';

  // [족보 과목 색] 추가: 과목 색 → 그래프 색 값(--cm-pt 묶음)
  const subjectTone = (name) => {
    const t = toneOf(name);
    return { '--cm-pt': t.bg, '--cm-pt-d': t.text, '--cm-pt-l': t.soft, '--cm-pt2': t.bg,
      '--cm-pt-fill': `color-mix(in srgb, ${t.bg} 55%, #fff)` };
  };

  // [프리미엄 잠금] 추가: 멤버십 확인이 끝나기 전에는 아무것도 안 그림 (잠금 화면이 깜빡이지 않게)
  //   ※ 모든 훅(useState·useEffect 등) 뒤에 있어야 해서 여기(return 바로 위)에 둠
  if (premium === null) return null;

  // [프리미엄 잠금] 수정: 원래 <> ... </> 로 묶던 화면을 <PremiumLock> 으로 감쌈 (프리미엄이 아니면 흐리게 + 잠금 카드)
  return (
    <PremiumLock locked={!premium} title="오답·출제 경향">
      <div className="cm-stack">
        <div className="cm-seg" role="tablist">
          <button aria-selected={mode === 'EXAM'} className={mode === 'EXAM' ? 'cm-on' : ''} role="tab" type="button" onClick={() => setMode('EXAM')}>출제 경향</button>
          <button aria-selected={mode === 'WRONG'} className={mode === 'WRONG' ? 'cm-on' : ''} role="tab" type="button" onClick={() => setMode('WRONG')}>오답 경향</button>
        </div>

        {/* 필터 - 학교는 내 학교 고정, 학년 · 과목 · 시험 고르기 */}
        <div className="cm-card cm-strong cm-tight cm-row">
          <span className="cm-row" style={{ gap: "6px", marginRight: "4px" }}>
            <b>내 학교</b>
          </span>
          {/* 학년 */}
          <select className="cm-input cm-sm" style={{ width: 100 }}
            value={grade} onChange={(e) => setGrade(e.target.value)}>
            {GRADE_LIST.map((g) => <option key={g} value={g}>고{g}</option>)}
          </select>
          {/* 과목 */}
          <select className="cm-input cm-sm" style={{ width: 100 }}
            value={subject} onChange={(e) => setSubject(e.target.value)}>
            {subjectList.map((s) => <option key={s.subjectCode} value={s.subjectCode}>{s.name}</option>)}
          </select>
          {/* 시험, 학기 */}
          <select className="cm-input cm-sm" style={{ width: 160 }}
            value={exam} onChange={(e) => setExam(e.target.value)}>
            {EXAM_LIST.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
          </select>
        </div>

        {/* 상단 - 학교, 학년, 과목, 시험 / 몇 번 시험 기준 */}
        <div className="cm-between">
          {/* [경향 제목] 수정: 흐린 작은 글씨 "· 고1 · 수학 · 2학기 기말고사" → 학교 이름 + 과목 색 태그 + 학년 · 시험 굵게
                지금 어떤 과목 · 시험을 보는 중인지 한눈에 보이게 (과목 색은 아래 결과 그래프와 같음) */}
          <div className="jb-trend-head">
            <b className="jb-th-school">{data?.schoolName ?? ''}</b>
            {subjectText && <SubjectTag subject={subjectText} />}
            <b className="jb-th-exam">{gradeText} · {examText}</b>
          </div>
          <span className="cm-tiny cm-muted">시험 {data?.summary?.examCount ?? 0}회 기준</span>
        </div>
        {err && <p className='cm-small cm-red'>{err}</p>}

        {/* [족보 과목 색] 추가: 아래 결과(요약 · 그래프 · 막대)만 고른 과목 색으로 - 위 탭 · 필터는 그대로
              그래프들이 쓰는 --cm-pt 색 값을 이 묶음 안에서만 과목 색으로 바꿈 (국어 분홍 · 영어 보라 · 수학 파랑) */}
        {/* [필터 로딩] 추가: 필터를 바꿔 다시 받는 동안(이미 그래프가 있을 때만) 그래프를 흐리게 + 위에 작은 표시
              0.3초 안에 오면 아무것도 안 보임 (흐려지는 것도 0.3초 뒤에 시작 - styles/jokbo.css [필터 로딩]) */}
        <div className={`cm-stack jb-trend-body${refetching && data ? ' jb-refetch' : ''}`} style={subjectTone(subjectText)}
          aria-busy={refetching && !!data}>
        {refetching && data && (
          <div className="jb-refetch-tag">
            <AiWaiting variant="inline" title="경향을 다시 불러오고 있어요" estSec={3} delayMs={300} />
          </div>
        )}
        {mode === 'WRONG' ? (
          // [경향 로딩] 수정: 처음 불러오다 오류가 났으면 로딩 카드 대신 위 오류 문구만 보이게
          err && !data ? null : <WrongTrend data={data} gradeText={gradeText} examText={examText} onUpload={onUpload} />
        ) : !data ? (
          // [경향 로딩] 수정: "불러오는 중..." 글자 → 로딩 카드 (오류가 났으면 위 오류 문구만 보이게 카드는 안 띄움)
          err ? null : <TrendLoading />
        ) : data.summary.examCount === 0? (
          // 분석된 시험지 없을 때 - [빈 화면 통일] 수정: class 오타 cm-empt-box → cm-empty-box (오답 경향과 같은 점선 상자)
          <div className='cm-empty-box'>
            <b style={{ color: "var(--cm-ink)" }}>아직 분석된 시험지가 없어요</b>
            <p className="cm-small" style={{ marginTop: "4px" }}>
              우리 학교 시험지를 올리면 포인트를 드려요 · 승인된 시험지는 자동으로 분석돼요
            </p>
            {onUpload && (
              <div style={{ marginTop: "14px" }}>
                <button className='cm-btn cm-primary cm-sm' type='button'
                  onClick={onUpload}>시험지 올리기</button>
              </div>
            )}
          </div>  
        ) : (
        <>
        {/* 요약 4칸 */}
        <div className="cm-stats">
          <div className="cm-stat">
            <span className="cm-k">분석한 시험</span>
            <span className="cm-v">{data.summary.examCount}회</span>
            <span className="cm-s">시험지 {data.summary.pageCount}장</span>
          </div>
          <div className="cm-stat">
            <span className="cm-k">객관식 : 서술형</span>
            <span className="cm-v">{data.summary.choiceRate} : {100 - data.summary.choiceRate}</span>
            <span className="cm-s">
              {data.summary.essayMin === data.summary.essayMax
                ? `서술형은 매번 ${data.summary.essayMax}문항`
                : `서술형은 ${data.summary.essayMin}~${data.summary.essayMax}문항`}
            </span>
          </div>

          <div className="cm-stat cm-pop">
            <span className="cm-k">가장 많이 나온 단원</span>
            <span className="cm-v">{data.summary.topUnit ?? '-'}</span>
            <span className="cm-s">{data.summary.topUnit ? `전체 문항의 ${data.summary.topUnitRate}%` : '분석된 단원이 없어요'}</span>
          </div>
          <div className="cm-stat">
            <span className="cm-k">난이도 높은 문항 위치</span>
            <span className="cm-v">{data.summary.hardNos.length ? `${data.summary.hardNos.join(' · ')}번` : '-'}</span>
            <span className="cm-s">{data.summary.hardNos.length ? '어려운 문항이 몰린 번호예요' : '눈에 띄게 어려운 문항이 없어요'}</span>
          </div>
        </div>

        {/* 단원별 출제 - 막대(비율) + 꺾은선(시험마다 문항 수) + 흐름 */}
        <section className="cm-card cm-strong">
          <div className="cm-card-head" style={{ marginBottom: "4px" }}>
            <h2>단원별 출제 · {subjectList.find((s) => s.subjectCode === subject)?.name ?? ''}</h2>
            <span className="cm-tiny cm-muted">
              {data.exams.length > 1
                ? `${data.exams[0].short} → ${data.exams[data.exams.length - 1].short} 흐름`
                : data.exams[0]?.short}
            </span>
          </div>

          <div className="jb-unit">
            {data.units.map((u,i) => {
              const tr = trendOf(u.counts);
              return (
                // 첫 줄(가장 많이 나온 단원)만 강조
                <div key={u.name} className={`jb-unit-row${i === 0 ? ' jb-top' : ''}`}>
                  <b className="jb-unit-name">{u.name}</b>
                  <div className="jb-unit-bar">
                    {/* 막대 길이 - 1등 단원을 100%로 놓고 나머지는 그 비율만큼 */}
                    <span>
                      <i style={{ width: `${(u.rate / data.units[0].rate) * 100}%` }}></i>
                    </span>
                    <b className="cm-num">{u.rate}%</b>
                  </div>
                  <Spark counts={u.counts} labels={data.exams.map((e) => e.short)}
                    max={Math.max(...data.units.flatMap((x) => x.counts))} />
                  <span className={`jb-trend ${tr.cls}`}>{tr.text}</span>
                </div>
              );
            })}
          </div>
        </section>
        
        {/* 시험별 문항 수 - 줄: 단원, 칸: 시험 (오래된 것부터), 진하기 = 그 칸의 문항 수 */}
        <section className="cm-card cm-strong">
          <div className="cm-card-head" style={{ marginBottom: "10px" }}>
            <h2>시험별 문항 수</h2>
            <span className="cm-tiny cm-muted">그 시험에 그 단원이 몇 문제 나왔는지</span>
          </div>
          <div className="jb-cnt-wrap">
            <div className="jb-cnt" style={{ gridTemplateColumns: `130px repeat(${data.exams.length}, minmax(64px, 1fr))` }}>
              <span></span>
              {data.exams.map((e) => (
                <span key={e.jokboId} className="jb-cnt-h">{e.short}</span>
              ))}
              {data.units.map((u) => {
                const max = Math.max(...data.units.flatMap((x) => x.counts)) || 1;
                return [
                  <b key={u.name} className="jb-cnt-u">{u.name}</b>,
                  ...u.counts.map((c, i) => (
                    <span key={`${u.name}-${i}`} className="jb-cnt-v" style={{ "--a": c / max }}>
                      {c}
                      <small>문제</small>
                    </span>
                  )),
                ];
              })}
            </div>
          </div>
        </section>

        {/* 자주 나오는 유형 / 서술형 단골 주제 - 도넛 */}
        <div className="cm-grid2">
          <section className="cm-card cm-strong">
            <div className="cm-card-head" style={{ marginBottom: "6px" }}>
              <h2>자주 나오는 유형</h2>
              <span className="cm-tiny cm-muted">최근 {data.summary.examCount}번 시험 · 유형별 비율</span>
            </div>
            <Donut list={data.kinds} empty="분석된 유형이 없어요" />
          </section>

          <section className="cm-card cm-strong">
            <div className="cm-card-head" style={{ marginBottom: "6px" }}>
              <h2>서술형 단골 주제</h2>
              <span className="cm-tiny cm-muted">서술형 · 주제별 비율</span>
            </div>
            <Donut list={data.topics} empty="서술형 문항이 없어요" />
          </section>
        </div>
        </>
        )}
        </div>{/* [족보 과목 색] 결과 묶음 끝 */}
      </div>
      {/* [프리미엄 잠금] 수정: 아래 </> → </PremiumLock> */}
    </PremiumLock>
  );
}