import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../../config';
import Modal from '../../../components/common/Modal';
import { useAtom } from 'jotai/react';
import { naesinMake1Atom, tokenAtom } from '../../../atoms';
import { usePlanCredit, CreditShortModal } from '../../../components/planner/planCredit';
import { jokboName } from '../../../components/planner/suggestKind';
import RoadmapGoal from '../../../components/planner/RoadmapGoal';

/**
 * 내신 플랜 만들기 1단계 · 기간·목표 시험 (8번)
 * URL: /naesinPlaner/make
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
// 로드맵 목표 배지(BADGE_LIST)는 RoadmapGoal이 실제 로드맵·성적으로 보여 준다

const getToday = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};
const TODAY = getToday();

const PLAN_NAME_MAX = 30;   // 플랜 이름 입력 길이 (DB plan.name은 200자)

const JOKBO_UNITS = 4;      // 족보마다 보여 주는 단원 수

const subject_list = [
  { code: "KOREAN",  background: "#d98fa8", chip: "국어" },
  { code: "ENGLISH",  background: "#a99bd6", chip: "영어" },
  { code: "MATH", background: "#8aa3d9", chip: "수학" },
];

export default function NaesinPlanerMake() {
  const [token, setToken] = useAtom(tokenAtom)
  // 진행 중인 플랜 확인: null 확인 중, true 진행 중(만들기 막음), false 만들 수 있음
  // 첫 화면(Entry)은 진행 중이면 주간 화면을 보여 주지만, 주소를 직접 쳐서 들어오는 경우를 여기서 막는다
  const [active, setActive] = useState(null)
  const credit = usePlanCredit()   // 플랜을 저장할 크레딧이 없으면 시작하지 않는다 (확인 실패면 서버가 막는다)
  useEffect(() => {
    if (!token) return
    kaxios(token, setToken).get('/naesinPlaner/isActive', { params: { type: 'NAESIN' } })
      .then(res => setActive(res.data === true))
      .catch(err => { console.log(err); setActive(false) })   // 확인 실패면 막지 않는다(확정 때 서버가 다시 막음)
  }, [token])

  // kaxios().post() 조회하는건 토큰 만들어지면 하기
  // 진행 중인 플랜이 없을 때만 시험 목록을 부른다
  useEffect(() => {
    if (!token || active !== false) return
    kaxios(token, setToken).get("/naesinPlaner/make")
      .then(res => {
        console.log(res.data)
        setExamList(res.data)
      })
      .then(() => setExamStatus('ok'))
      .catch(err => { console.log(err); setExamStatus('fail') })
  }, [token, active])

  const navigate = useNavigate();
  const [startInfo, setStartInfo] = useState(false);
  const [naesinMake1, setNaesinMake1] = useAtom(naesinMake1Atom)
  const [errors, setErrors] = useState({});
  // 2단계에서 [이전]으로 돌아왔을 때 아톰에 저장된 값으로 시작. 없으면 기본값
  const [mode, setMode] = useState(() =>
    naesinMake1 && !naesinMake1.exam?.id && naesinMake1.planEnd ? 'manual' : 'exam')   // 'exam' | 'manual'
  const [form, setForm] = useState(() => naesinMake1
    ? {
        ...naesinMake1,
        planStart: naesinMake1.planStart < TODAY
            ? TODAY
            : naesinMake1.planStart,
        levelTest: naesinMake1.levelTest ?? true,
        levelTestSelection: naesinMake1.levelTestSelection ?? {},
      }
    : {
        planType: 'NAESIN',
        planName: '',
        subjects: [],
        planStart: TODAY,
        planEnd: '',
        exam: {},
        roadMap: true,
        jokbo: true,
        levelTest: true,
        levelTestSelection: {},
      });
  //지금은 더미 데이터 나중에는 디비에서 가져올거임
  const [examList,setExamList] = useState([]);
  const [examStatus, setExamStatus] = useState('idle'); // 'idle' | 'ok' | 'fail'

  // 쓸 수 있는 내 족보 (구매했거나 내가 올린 우리 학교 · 같은 학년 수학 족보)
  const [jokboList, setJokboList] = useState([]);
  const [jokboStatus, setJokboStatus] = useState('loading');   // 'loading' | 'ok' | 'fail'
  useEffect(() => {
    if (!token || active !== false) return
    kaxios(token, setToken).get('/naesinPlaner/make/jokbo')
      .then(res => { setJokboList(res.data ?? []); setJokboStatus('ok') })
      .catch(err => { console.log(err); setJokboStatus('fail') })
  }, [token, active])
  // form.jokboIds가 없으면 전부 고른 것이다
  const jokboOn = (id) => !Array.isArray(form.jokboIds) || form.jokboIds.includes(id);
  const toggleJokbo = (id) => {
    const ids = jokboList.map(j => j.jokboId).filter(x => (x === id ? !jokboOn(x) : jokboOn(x)));
    setForm(p => ({ ...p, jokboIds: ids }));
  };

  // 레벨테스트 학습 제안
  const [levelTestRecommendations, setLevelTestRecommendations] = useState([]);
  const [levelTestStatus, setLevelTestStatus] = useState('idle');

  // 신규 플랜용 레벨테스트 추천 조회
  useEffect(() => {
      if (!token || active !== false) return;

      let cancelled = false;

      setLevelTestStatus('loading');
      setLevelTestRecommendations([]);

      kaxios(token, setToken)
          .get('/api/level-test/plan/recommendations', {
              params: {
                  planType: 'NAESIN'
              }
          })
          .then(res => {
              if (cancelled) return;

              setLevelTestRecommendations(
                  res.data.recommendations ?? []
              );

              setLevelTestStatus('ok');
          })
          .catch(err => {
              if (cancelled) return;

              console.error('레벨테스트 추천 조회 실패', err);
              setLevelTestStatus('fail');
          });

      return () => {
          cancelled = true;
      };
  }, [token, active]);

  // 플랜에서 선택한 과목에 해당하는 추천만 표시
  const selectedLevelTestRecommendations =
      levelTestRecommendations.filter(item =>
          form.subjects.includes(item.subjectCode)
      );

  // 과목별 추천 그룹 생성
  const levelTestGroups = Object.values(
      selectedLevelTestRecommendations.reduce((acc, item) => {

          const code = item.subjectCode;

          if (!acc[code]) {
              acc[code] = {
                  subjectCode: code,
                  subjectName: item.subjectName,
                  gradeLevel: item.gradeLevel,
                  scope: item.scope,
                  items: []
              };
          }

          acc[code].items.push(item);

          return acc;

      }, {})
  );

  // 학년 표시용
  const levelTestGradeName = grade => {
      if (grade >= 7 && grade <= 9) {
          return `중학교 ${grade - 6}학년`;
      }

      if (grade >= 10 && grade <= 12) {
          return `고등학교 ${grade - 9}학년`;
      }

      return `${grade}학년`;
  };

  // 학습 범위 표시용
  const levelTestScopeName = {
      SEMESTER_1: '1학기',
      MID_SEMESTER_2: '2학기 중간고사 범위',
      ALL: '전체 범위'
  };

  // 과목별 추천 반영 여부 변경
  const changeLevelTestSelection = (group, checked) => {

      setForm(prev => {

          const selection = {
              ...prev.levelTestSelection
          };

          if (checked) {

              selection[group.subjectCode] = {
                  gradeLevel: group.gradeLevel,
                  scope: group.scope
              };

          } else {

              delete selection[group.subjectCode];
          }

          return {
              ...prev,
              levelTestSelection: selection
          };
      });
  };

  const shownSubjects = (form.exam.subjects ?? []).filter(s => form.subjects.includes(s.subjectCode));

  const subjectChange = (name) => {
    setForm(prev => ({ ...prev, subjects: prev.subjects.includes(name) ? prev.subjects.filter(s => s !== name) : [...prev.subjects, name],
    }));
  };


  const submit = () => {
    const newErrors = {};
    if (form.subjects.length === 0) newErrors.subjects = "플랜에 넣을 과목을 하나 이상 골라 주세요";
    if (!form.planStart) newErrors.planStart = "시작일을 선택해 주세요";
    else if (form.planStart < TODAY) newErrors.planStart = "시작일은 오늘부터 고를 수 있어요";
    if (!form.planEnd) newErrors.planEnd = mode === 'exam' ? '목표 시험을 골라 주세요' : '종료일을 선택해 주세요';
    if(form.planStart && form.planEnd && form.planStart > form.planEnd) newErrors.day = "종료일은 시작일 이후로 정해 주세요";
    setErrors(newErrors);
    const keys = Object.keys(newErrors);
    if (keys.length > 0) {
      const target = keys[0] === 'day' ? 'planEnd' : keys[0];
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const validSelection = {};

    if (form.levelTest && levelTestStatus === 'ok') {

        for (const group of levelTestGroups) {

            const selected =
                form.levelTestSelection?.[group.subjectCode];

            if (
                selected?.gradeLevel === group.gradeLevel &&
                selected?.scope === group.scope
            ) {
                validSelection[group.subjectCode] = selected;
            }
        }
    }

    setNaesinMake1({
        ...form,
        levelTest: form.levelTest,
        levelTestSelection: validSelection
    });

    navigate("/naesinPlaner/make/study");
  }

  if (active === null || (!active && credit === null)) return null
  if (active) {
    return (
      <Modal>
        <div className="cm-dialog-bg cm-show">
          <div className="cm-dialog" style={{ maxWidth: '400px' }}>
            <h3>이미 진행 중인 내신 플랜이 있어요</h3>
            <p className="cm-sub">내신 플랜은 하나만 진행할 수 있어요. 지금 플랜을 끝낸 뒤에 새로 만들어 주세요.</p>
            <div className="pl-mfoot">
              <span style={{ flex: 1 }}></span>
              <button className="cm-btn cm-primary" autoFocus onClick={() => navigate('/naesinPlaner/week', { replace: true })}>지금 플랜 보기</button>
            </div>
          </div>
        </div>
      </Modal>
    )
  }

  if (credit && credit.remaining < credit.planSaveCost) {
    return (
      <CreditShortModal what="플랜을 저장하려면" cost={credit.planSaveCost} remaining={credit.remaining}
        onClose={() => navigate('/naesinPlaner/week', { replace: true })} />
    )
  }

  return (
    <>
      <div className="cm-theme-naesin">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">내신플랜</span>
            </div>
            <div className="ph-row">
              <h1 style={{ marginTop: "8px" }}>
                <span className="cm-icon">
                  <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                    <rect height="16" rx="2" width="18" x="3" y="5" />
                    <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                  </svg>
                </span>
                내신 플랜 만들기
              </h1>
            </div>
            <p>단계별로 알려 주시면 AI가 플랜 초안을 만들어요</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", marginBottom: "4px" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-on">1</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 650 }}>기간·목표시험</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--line)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle">2</div>
            <div style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 500 }}>내가 하는 학습</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--line)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle">3</div>
            <div style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 500 }}>일정·시간배분</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--line)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle">4</div>
            <div style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 500 }}>초안 확인</div>
          </div>
        </div>
        <div className="cm-card">
          <div className="cm-section-title">플랜 이름</div>
          <input className="cm-input" type="text"
            maxLength={PLAN_NAME_MAX}
            placeholder={form.planStart ? `비워 두면 '내신 플랜 ${Number(form.planStart.slice(5, 7))}/${Number(form.planStart.slice(8, 10))}'처럼 자동으로 정해요` : '비워 두면 자동으로 정해요'}
            value={form.planName ?? ''}
            onChange={e => setForm(p => ({ ...p, planName: e.target.value }))} />
          <div className="cm-muted" style={{ marginTop: "6px", fontSize: "12px", textAlign: "right" }}>{(form.planName ?? '').length} / {PLAN_NAME_MAX}</div>
        </div>
        <div className="cm-card">
          <div className="cm-section-title">이번 플랜에 넣을 과목</div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }} id="subjects">
            {subject_list.map((it, i) => (
              <div key={i}
                className={`cm-chip ${form.subjects.includes(it.code) ? 'cm-on' : ''}`}
                onClick={() => { subjectChange(it.code); setErrors(p => ({ ...p, subjects: '' })) }}>
                <span className="cm-dot" style={{ background: it.background }}></span>
                {it.chip}
              </div>
            ))}
          </div>
            {errors.subjects && (
              <div style={{marginTop: "8px", color: "#d32f2f", fontSize: "13px"}}>
                {errors.subjects}
              </div>
            )}    
        </div>

        <div className="cm-card">
          <div className="cm-section-title">플랜 기간</div>
          <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
            <div className={`cm-chip ${mode === 'exam' ? 'cm-on' : ''}`}
              onClick={() => {if (mode === 'exam') return; setMode('exam'), setForm(p=>({...p, planEnd:'', exam:{}})), setErrors(p=>({...p, planEnd:'', day:''})), setStartInfo(false)}}>목표 시험 골라서 정하기</div>
            <div className={`cm-chip ${mode === 'manual' ? 'cm-on' : ''}`}
              onClick={() => {if (mode === 'manual') return; setMode('manual'); setForm(p=>({...p, planEnd:'', exam:{}})); setErrors(p=>({...p, planEnd:'', day:''})); setStartInfo(false)}}>직접 입력</div>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            {/* 왼쪽: 시작일 (두 모드 공통) */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="cm-muted" style={{ marginBottom: "6px" }}>시작일 (기본은 오늘이에요)</div>
              <input className="cm-input" type="date"
                id="planStart"
                min={TODAY}
                max={form.planEnd}
                value={form.planStart}
                onChange={e => {setForm(p => ({ ...p, planStart: e.target.value })), setErrors(p=>({...p, planStart:'', day:''})),setStartInfo(false)}} />
            </div>

            {/* 오른쪽: 모드별로 교체 */}
            <div style={{ flex: 1, minWidth: 0 }}>
              {mode === 'exam' ? (
                <>
                  <div className="cm-muted" style={{ marginBottom: "6px" }} id="planEnd">목표 시험</div>
                  <select className="cm-input"  
                    value={form.exam.id ?? ''}
                    onChange={e =>{
                        const selectExam = examList.find(exam => exam.id == e.target.value);
                        if(selectExam==null){
                          setForm(p => ({...p, exam:{}, planEnd:''}))
                          return;
                        }
                        setErrors(p=>({...p, day:'', planEnd:''}))
                        setForm(p => ({...p, exam: selectExam, planEnd:selectExam.end}))
                        setStartInfo(false);
                        if(selectExam.end < form.planStart){
                          setForm(p => ({ ...p, planStart: TODAY }))
                          setStartInfo(true);
                        }
                    }}>
                      <option value="">시험을 골라 주세요</option>
                    {examList.map((exam)=>(
                      <option key={exam.id} value={exam.id}>{exam.name}</option>
                    ))}
                  </select>
                  {examStatus === 'fail' && (
                    <div className="cm-muted" style={{ marginTop: "8px", fontSize: "13px" }}>시험 목록을 불러오지 못했어요. 잠시 뒤 다시 시도하거나 '직접 입력'으로 기간을 정해 주세요</div>
                  )}
                  {examStatus === 'ok' && examList.length === 0 && (
                    <div className="cm-muted" style={{ marginTop: "8px", fontSize: "13px" }}>등록된 시험이 없어요. '직접 입력'으로 기간을 정할 수 있어요</div>
                  )}
                </>
              ) : (
                <>
                  <div className="cm-muted" style={{ marginBottom: "6px" }}>종료일</div>
                  <input className="cm-input" type="date"
                    id="planEnd"
                    min={form.planStart}
                    value={form.planEnd}
                    onChange={e => {setForm(p => ({ ...p, planEnd:e.target.value })), setErrors(p => ({...p, planEnd:'', day:''}))}} />
  
                </>
              )                      }
              {errors.planEnd && (
                      <div style={{marginTop: "8px", color: "#d32f2f", fontSize: "13px"}}>
                        {errors.planEnd}
                      </div>
              )}
              {errors.day && (
                <div style={{marginTop: "8px", color: "#d32f2f", fontSize: "13px"}}>
                  {errors.day}
                </div>
              )}                 
            </div>
          </div>
            {errors.planStart && (
              <div style={{marginTop: "8px", color: "#d32f2f", fontSize: "13px"}}>
                {errors.planStart}
              </div>
            )}        
            {startInfo && (
              <div style={{marginTop: "8px", color: "#d32f2f", fontSize: "13px"}}>
                시작일이 시험 종료일보다 늦어서 오늘로 바꿨어요
              </div>
            )}
            
        </div>

        <div className="cm-card">
          <div className="cm-section-title">과목별 목표 시험</div>          
         {
            shownSubjects.length > 0 ? shownSubjects.map((s, i, arr) => {
              const examDate = new Date(s.examDate);
              const t = new Date(TODAY);
              const result = Math.round((examDate - t) / (1000 * 60 * 60 * 24));
              const backColor = subject_list.find(sub => sub.code === s.subjectCode)?.background;
              const day = ['일', '월', '화', '수', '목', '금', '토'][examDate.getUTCDay()];
              const dateText = `${examDate.getUTCFullYear()}.${examDate.getUTCMonth() + 1}.${examDate.getUTCDate()} (${day})`;

              return (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: "12px", padding: "12px 0",
                  borderBottom: i === arr.length - 1 ? "none" : "1px solid var(--line)",
                }}>
                  <span className="cm-dot" style={{ background: backColor }}></span>
                  <b style={{ width: "48px" }}>{s.subjectName}</b>
                  <span className="cm-muted" style={{ flex: 1 }}>{dateText}</span>
                  <span className={`cm-badge ${result === 0 ? 'cm-badge-dark' : ''}`}
                    style={{ minWidth: "56px", textAlign: "center" }}>
                    {result === 0 ? 'D-DAY' : `D-${result}`}
                  </span>
                </div>
              );
            })
            : <div className="cm-muted" style={{ padding: "12px 0" }}>등록된 과목 일정이 없어요</div>
          }
        </div>

        <div className="cm-card">
          <div className="cm-section-title">이 플랜에 반영할 내 데이터</div>
          {/* <div className="cm-muted" style={{ marginBottom: "12px" }}>국어·영어·수학 모두 1학기 기말 성적이 입력돼 있어요 (영어는 약점 분석이 아직 없어요)</div> */}
          <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
            <input type="checkbox" checked={form.roadMap}
            onChange={e => setForm(p => ({ ...p, roadMap: e.target.checked }))}/>
            {' '}
            <b>입시 로드맵 목표 반영</b>
          </label>
          <RoadmapGoal apiBase="/naesinPlaner" enabled={form.roadMap} subjects={form.subjects}
            value={form.roadmapGoal} onChange={v => setForm(p => ({ ...p, roadmapGoal: v }))} />
          <div style={{ marginTop: "14px", paddingTop: "14px", borderTop: "1px solid var(--line)" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
              <input type="checkbox" checked={form.jokbo}
              onChange={e => setForm(p => ({ ...p, jokbo: e.target.checked }))}/>
              {' '}
              <b>족보 경향 반영</b>
              {' '}
            </label>
            <div className="cm-muted" style={{ fontSize: "12.5px", margin: "6px 0 4px" }}>구매한 우리 학교·같은 학년 족보에서 자주 나온 단원을 변형 연습으로 제안해요. 중간·기말이 달라도 괜찮아요.</div>
            <div className="cm-flex-between" style={{ padding: "6px 0" }}>
              <span className="cm-dot" style={{ background: "#8aa3d9" }}></span>
              <b style={{ flex: 1 }}>수학</b>
            </div>
            {form.jokbo && (
              <div style={{ marginBottom: "8px" }}>
                {jokboStatus === 'loading' && <div className="cm-muted">내 족보를 불러오는 중이에요.</div>}
                {jokboStatus === 'fail' && <div className="cm-muted">내 족보를 불러오지 못했어요. 새로고침해 주세요.</div>}
                {jokboStatus === 'ok' && jokboList.length === 0 && (
                  <div className="cm-muted">
                    쓸 수 있는 족보가 없어요. 우리 학교·같은 학년 수학 족보를 구매하면 여기에 나와요.{' '}
                    <span className="cm-small-link" style={{ cursor: "pointer" }} onClick={() => navigate('/jokbo?tab=list')}>족보 보러 가기 ›</span>
                  </div>
                )}
                {jokboStatus === 'ok' && jokboList.length > 0 && !form.subjects.includes('MATH') && (
                  <div className="cm-muted">위에서 수학을 고르면 아래 족보를 써요.</div>
                )}
                {jokboStatus === 'ok' && jokboList.length > 0 && (
                  <div className="cm-muted" style={{ fontSize: "12.5px" }}>체크한 족보 중 <b>시험 범위와 겹치는 단원이 있는 것만</b> 반영돼요. 범위는 다음 단계에서 넣고, 결과는 초안에서 알려 드려요.</div>
                )}
                {jokboStatus === 'ok' && jokboList.map(j => (
                  <label key={j.jokboId} style={{ display: "flex", alignItems: "flex-start", gap: "8px", cursor: "pointer", background: "var(--info-bg)",
                    border: "1px solid var(--line)", borderRadius: "10px", padding: "10px 12px", marginTop: "8px" }}>
                    <input type="checkbox" style={{ marginTop: "3px" }} checked={jokboOn(j.jokboId)} onChange={() => toggleJokbo(j.jokboId)} />
                    <span>
                      <b>{jokboName(j)}</b>
                      <span className="cm-muted" style={{ display: "block", fontSize: "12px", marginTop: "2px" }}>
                        {j.units.length === 0 ? '나온 단원은 플랜을 만들 때 시험지에서 읽어요'
                          : j.units.slice(0, JOKBO_UNITS).map(u => `${u.name} ${u.count}문제`).join(' · ')
                            + (j.units.length > JOKBO_UNITS ? ` · 그 밖에 ${j.units.length - JOKBO_UNITS}개 단원` : '')}
                      </span>
                    </span>
                  </label>
                ))}
                {jokboStatus === 'ok' && jokboList.length > 0 && !jokboList.some(j => jokboOn(j.jokboId)) && (
                  <div className="cm-muted" style={{ marginTop: "6px" }}>고른 족보가 없어서 족보 제안 없이 만들어요.</div>
                )}
              </div>
            )}
            <div className="cm-muted" style={{ fontSize: "12px" }}>지금은 수학만 반영해요. 다음 단계에서 교과서 목차를 넣어야 족보와 견줄 수 있어요.</div>
          </div>
          {/* 레벨테스트 학습 제안 반영 */}
          <div style={{
              marginTop: "14px",
              paddingTop: "14px",
              borderTop: "1px solid var(--line)"
          }}>

              <label style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "pointer"
              }}>
                  <input
                      type="checkbox"
                      checked={form.levelTest}
                      onChange={e => setForm(p => ({
                          ...p,
                          levelTest: e.target.checked
                      }))}
                  />

                  <b>레벨테스트 학습 제안 반영</b>
              </label>

              <div className="cm-muted" style={{
                  fontSize: "12.5px",
                  margin: "6px 0 10px"
              }}>
                  최근 레벨테스트에서 추천한 학습을
                  선택한 과목과 학습 가능 시간에 맞춰 반영해요.
              </div>

              {form.levelTest && (
                  <>
                      {levelTestStatus === 'loading' && (
                          <div className="cm-muted">
                              레벨테스트 학습 제안을 불러오는 중이에요.
                          </div>
                      )}

                      {levelTestStatus === 'fail' && (
                          <div className="cm-muted">
                              레벨테스트 학습 제안을 불러오지 못했어요.
                          </div>
                      )}

                      {levelTestStatus === 'ok' &&
                          form.subjects.length === 0 && (
                              <div className="cm-muted">
                                  플랜에 넣을 과목을 먼저 선택해 주세요.
                              </div>
                          )
                      }

                      {levelTestStatus === 'ok' &&
                          form.subjects.length > 0 &&
                          levelTestGroups.length === 0 && (
                              <div className="cm-muted">
                                  선택한 과목에 반영할 레벨테스트 결과가 없어요.
                              </div>
                          )
                      }

                      {levelTestStatus === 'ok' &&
                          levelTestGroups.map(group => {

                              const selected =
                                  form.levelTestSelection?.[group.subjectCode];

                              const checked =
                                  selected?.gradeLevel === group.gradeLevel &&
                                  selected?.scope === group.scope;

                              return (
                                  <div
                                      key={group.subjectCode}
                                      style={{
                                          background: "var(--info-bg)",
                                          border: "1px solid var(--line)",
                                          borderRadius: "10px",
                                          padding: "12px",
                                          marginTop: "8px"
                                      }}
                                  >
                                      <label style={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: "8px",
                                          cursor: "pointer"
                                      }}>

                                          <input
                                              type="checkbox"
                                              checked={checked}
                                              onChange={e =>
                                                  changeLevelTestSelection(
                                                      group,
                                                      e.target.checked
                                                  )
                                              }
                                          />

                                          <b style={{ color: "#7953A4" }}>
                                              {group.subjectName}
                                          </b>

                                          <span
                                              className="cm-badge"
                                              style={{
                                                  background: "#EFE8F8",
                                                  color: "#7953A4"
                                              }}
                                          >
                                              추천 {group.items.length}개
                                          </span>

                                      </label>

                                      <div
                                          className="cm-muted"
                                          style={{
                                              fontSize: "12px",
                                              marginTop: "6px"
                                          }}
                                      >
                                          {levelTestGradeName(group.gradeLevel)}
                                          {' · '}
                                          {levelTestScopeName[group.scope]
                                              ?? group.scope}
                                      </div>

                                      <div style={{
                                          display: "flex",
                                          flexWrap: "wrap",
                                          gap: "6px",
                                          marginTop: "10px"
                                      }}>
                                          {group.items.map(item => (
                                              <span
                                                  key={`${item.levelTestSessionId}-${item.levelTestRecommendationNo}`}
                                                  className="cm-badge"
                                                  style={{
                                                      background: "#EFE8F8",
                                                      color: "#7953A4",
                                                      whiteSpace: "normal"
                                                  }}
                                              >
                                                  {item.unitName}
                                              </span>
                                          ))}
                                      </div>

                                  </div>
                              );
                          })
                      }

                      {levelTestStatus === 'ok' &&
                          levelTestGroups.length > 0 && (

                              <div
                                  className="cm-muted"
                                  style={{
                                      fontSize: "12px",
                                      marginTop: "10px"
                                  }}
                              >
                                  학년과 학습 범위를 확인한 후
                                  이번 플랜에 반영할 과목을 선택해 주세요.
                                  배정하지 못한 학습은 학습 제안으로 남겨요.
                              </div>

                          )
                      }
                  </>
              )}

          </div>
        </div>
        {/* <div style={{ background: "var(--info-bg)", borderRadius: "12px", padding: "12px 14px", fontSize: "12.5px", color: "var(--muted)", marginBottom: "14px" }}>
          전체 플랜 기간 11.18 (수) ~ 12.04 (금) (17일) · 한 번에 플랜은 하나만 만들 수 있어요
          <br />
          시험 일정은 마이페이지 시험 일정에서 불러와요. 목록에 없으면 바로 추가할 수 있어요.
        </div> */}
        <br/>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
          <button className="cm-btn cm-btn-outline" onClick={() => navigate('/naesinPlaner/week')}>취소</button>
          <button className="cm-btn cm-primary" onClick={submit}>다음</button>
        </div>
      </div>
    </>
  );
}
