import { useState, useEffect } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';

/**
 * 시험 일정
 * URL: /mypage/exam
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const LI_LIST = [
  { no: "1", title: "올해 시험 한눈에", desc: "내신 · 모의고사 · 수능 일정을 달력 줄로 봐요." },
  { no: "2", title: "일정 관리", desc: "시험 기간과 과목별 날짜를 직접 넣고 고쳐요." },
  { no: "3", title: "D-day", desc: "다음 시험까지 남은 날이 위에 표시돼요." },
];

const TYPE_LABEL = { NAESIN: '내신', MOCK: '모의고사', SUNEUNG: '수능' };
// "2026-12-08" → "12월 8일"
const fmt = (d) => new Date(d).toLocaleDateString('ko-KR', {month: 'long', day: 'numeric'});
// "2026-12-01" → "12월 1일 (화)"
const fmtW = (d) => `${fmt(d)} (${'일월화수목금토'[new Date(d).getDay()]})`;
// "2026-12-01" → "12/1 (화)"
const shortW = (d) => `${Number(d.slice(5,7))}/${Number(d.slice(8, 10))} (${'일월화수목금토'[new Date(d).getDay()]})`;

// 과목 일정을 날짜별로 묶기 → [["2026-12-01", ["국어","수학"]], ...]
  const groupByDate = (subjects) =>
    Object.entries(
      subjects.reduce((acc, s) => {
        (acc[s.examDate] = acc[s.examDate] || []).push(s.subjectName);
        return acc;
      },{})
    );


  /* 팝업: ✕ 처음 오셨나요? · 페이지 안내 시험 일정, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>시험 일정, 이렇게 써요</h2>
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

/* 팝업: 일정 관리 앞으로 볼 시험의 기간과 과목별 날짜를 직접 넣어요 ✕ 2학기 */
function PopupModal({ onClose }) {
  //  시험 일정 등록
  // days - 시험 하나에 들어있는 과목별 일정 목록(id, date, subjects)
  const [addForms, setAddForms] = useState([{id:Date.now(), examName: "", examType: "", startDate: "", endDate: "", days: []}]); // [추가한 시험 입력 폼들을 저장하는 배열, 기존 배열에 새로운 시험 정보를 추가]
  const [addFormErr, setAddFormErr] = useState({});
  const [token, setToken] = useAtom(tokenAtom);

  const [openId, setOpenId] = useState(null);
  const toggle = (id) => setOpenId(openId === id ? null : id);

  // 과목 목록
  const [subjectList, setSubjectList] = useState([]);
  useEffect(()=> {
    kaxios(token, setToken).get("mypage/subjects")
      .then(res => {
        setSubjectList(res.data);
      }).catch(err => {
        console.log("과목 목록 오류", err);
      })
  },[]);

  // 시험 추가 버튼 누르면 입력 폼 배열에 추가 
  const addExamForm = () => {
    setAddForms((prev) => [...prev, {
      id: Date.now(), // 각 입력 폼 구분하기 위한 고유 ID - formId
      examName: "", // 각 배열 초기화
      examType: "",
      startDate: "",
      endDate: "",
      days: []
    }]);
  };

  // 취소 버튼 누른 폼 제거
  const removeExamForm = (id) => {
    // 전달받은 ID와 일치하지 않는 시험만 남김
    setAddForms((prev) => prev.filter((item) => item.id !== id));

    // 삭제한 시험의 오류 정보도 제거
    setAddFormErr((prev) => {
      const next = {...prev}; // 기존 오류 객체 복사
      delete next[id]; // 삭제한 시험의 오류 정보 제거
      return next; // 변경된 오류 객체 반환
    });
  };
  
  // ------------------------------------------------------------
  // 과목별 일정(dyas) 함수 - id, date, subjects(배열)
  // 공통 : 여러 시험 카드 중 formId에 해당하는 시험 하나의 days만 바꾸는 함수
  // fn - 기존 days를 받아서 새 days를 돌려줌
  const updateDays = (formId, fn) =>
    setAddForms((prev) =>               // 시험 카드 배열 갱신
      prev.map((f) =>                   // 카드를 하나씩 확인
        f.id === formId                 // 지금 바꾸는 시험이면
          ? { ...f, days: fn(f.days) }  // days만 새로 바꾸기
          : f                           // 다른 시험은 그대로
      )
    );

  // 시험 날짜 추가 버튼 → 칸 추가
  const addDay = (formId) =>
    updateDays(formId, (days) => [
      ...days,                                  // 기존 날짜 그대로
      { id: Date.now(), date: "", subjects: [] } // 맨 끝에 빈 줄 추가
    ]);

  // 날짜 달력에서 날짜 선택 → date 변경
  const changeDate = (formId, dayId, date) =>
    updateDays(formId, (days) =>
      days.map((d) =>
        d.id === dayId          // 지금 고른 날짜인가?
          ? { ...d, date }      // 맞으면 날짜만 변경
          : d
      )
    );

  // 삭제
  const removeDay = (formId, dayId) =>
    updateDays(formId, (days) =>
      days.filter((d) => d.id !== dayId) // 지우려는 줄만 빼고 나머지만 남김
    );

  // 과목 선택 → subjects에 추가
  const addSubject = (formId, dayId, subjectId) =>
    updateDays(formId, (days) =>
      days.map((d) =>
        d.id === dayId
          // 기존에 있던 과목 뒤로 이어서 넣는것
          ? { ...d, subjects: [...d.subjects, subjectId] }
          : d
      )
    );

  // 과목 제거
  const removeSubject = (formId, dayId, subjectId) =>
    updateDays(formId, (days) =>
      days.map((d) =>
        d.id === dayId
          ? { ...d, subjects: d.subjects.filter((s) => s !== subjectId) } // 지우려는 과목만 빼고 남김
          : d
      )
    );

  // 과목 번호 → 과목 이름으로 보여주기
  // subjects에는 번호만 저장됨 → db에서 불러온 subjectList에서 이름 찾기
  const subjectName = (id) =>
    subjectList.find((s) => s.subjectCode === id)?.name || '';
  // ------------------------------------------------------------

  // 시험 일정 저장 - 저장 버튼 누르면 실행
  const submit = () => {
    const errs = {}; // 빈 항목 있는지 확인하기 위한 객체, 시험별 오류 저장할 객체

    addForms.forEach((form) => { // 추가된 시험 폼들을 하나씩 확인
      errs[form.id] = { // 각 폼의 필수 입력값 검사
        examName: !form.examName.trim(),
        examType: !form.examType,
        startDate: !form.startDate,
        endDate: !form.endDate
      };
    });
    setAddFormErr(errs); // 검사 결과 상태에 저장, jsx에서 값을 확인해서 비어있으면 표시

    // 모든 시험 중 하나라도 비어있는지 확인, Object.values() - 객체 안에 들어있는 오류 확인
    const hasErr = Object.values(errs).some((error) =>
      // 한 시험 중 하나라도 오류인지 확인
      Object.values(error).some((value) => value)
    );
    if(hasErr) return; // 비어있으면 아래 api 요청 실행X, 종료


    // 추가한 게 없으면 그냥 닫기   
    if (addForms.length === 0) {
      onClose();
      return;
    }    
    // 모든 입력값 정상 → 서버에 일정 등록 요청
    // addForms 배열에 들어있는 시험 폼을 하나씩 꺼내 각각 api 요청 보냄
    // promise.all - 여러 시험의 API 요청이 모두 완료될 때까지 기다림
    Promise.all(
      addForms.map((form) => 
        // 1) 시험 저장 → 응답으로 새 시험 번호 받음
        kaxios(token, setToken).post("/mypage/exam/schedule/write", {
          examName: form.examName,
          examType: form.examType,
          startDate: form.startDate,
          endDate: form.endDate,       
        }).then((res) => {
          
        const scheduleId = res.data; // 방금 저장된 시험 번호

        // 2) 날짜별 과목을 "날짜 + 과목" 한 줄씩으로 풀기
        const rows = form.days
          .filter((d) => d.date && d.subjects.length) // 날짜·과목 둘 다 있는 줄만
          .flatMap((d) => d.subjects.map((code)=> ({
            examDate: d.date, 
            subjectCode: code,
            subjectName: subjectName(code),  
            examName: form.examName,
            examType: form.examType      
          })));

        // 3) 한 줄씩 과목 일정 저장 → 다 끝날때까지 기다림
        return Promise.all(
          rows.map((row) => 
            kaxios(token, setToken).post(`/mypage/exam/${scheduleId}/subject/write`, row)
            )
          );
        }) // ← .then 닫기
      ) // ← addForms.map 닫기
    ).then(() => { // ← 바깥 Promise.all 닫고 최종 처리
        console.log("일정 등록 성공")
        onClose(); // 시험 + 과목 일정 전부 저장된 다음에 한 번만 닫기
      }).catch(err => {
        console.log("일정 등록 오류", err) // 하나라도 실패하면 여기로, 창은 안 닫힘
      });
    };

  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="일정 관리" aria-modal="true" className="cm-modal cm-xl" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>시험 추가</h2>
            <p className="cm-desc">앞으로 볼 시험의 기간과 과목별 날짜를 넣어요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="ex2-ed">
            <div style={{ marginTop: 6 }}>
              {/* 여러 시험 입력 폼 화면에 표시
                map() - addForms 배열에 들어있는 시험 하나씩 표시 */}
              {addForms.map((form) => (
                <div key={form.id} className="ex2-card" style={{ marginTop: 10 }}>
                  <div className="ex2-new-row">
                  <input
                    // 입력 칸 오류 표시
                    // addFormErr[form.id] : 현재 시험 폼 검사 결과 가져오기
                    className={`cm-input cm-sm ${addFormErr[form.id]?.examName ? 'cm-error' : ''}`}
                    placeholder="시험 이름 (예: 2학기 기말고사)"
                    value={form.examName}
                    // 입력값 변경
                    onChange={(e) => {
                      setAddForms((prev) => // 시험 입력 폼 배열 갱신
                        prev.map((item) => // 배열의 각 시험 확인
                          item.id === form.id // 현재 수정 중인 시험인지 확인
                            ? { ...item, examName: e.target.value } // 기존 시험 정보는 유지하면서 시험 이름만 변경
                            : item
                        )
                      );
                    }}
                  />

                  <select
                    aria-label="시험 종류"
                    className={`cm-input cm-sm ${addFormErr[form.id]?.examType ? 'cm-error' : ''}`}
                    value={form.examType}
                    onChange={(e) => {
                      setAddForms((prev) =>
                        prev.map((item) =>
                          item.id === form.id
                            ? { ...item, examType: e.target.value }
                            : item
                        )
                      );
                    }}
                  >
                    <option value="" disabled>시험 유형</option>
                    <option value="NAESIN">내신</option>
                    <option value="MOCK">모의고사</option>
                    <option value="SUNEUNG">수능</option>
                  </select>

                  <input
                    aria-label="시작일"
                    className={`cm-input cm-sm ${addFormErr[form.id]?.startDate ? 'cm-error' : ''}`}
                    type="date"
                    value={form.startDate}
                    onChange={(e) => {
                      setAddForms((prev) =>
                        prev.map((item) =>
                          item.id === form.id
                            ? { ...item, startDate: e.target.value }
                            : item
                        )
                      );
                    }}
                  />

                  <input
                    aria-label="종료일"
                    className={`cm-input cm-sm ${addFormErr[form.id]?.endDate ? 'cm-error' : ''}`}
                    min={form.startDate}
                    type="date"
                    value={form.endDate}
                    onChange={(e) => {
                      setAddForms((prev) =>
                        prev.map((item) =>
                          item.id === form.id
                            ? { ...item, endDate: e.target.value }
                            : item
                        )
                      );
                    }}
                  />

                  <button aria-label="이 시험 빼기" className="ex2-x" type="button"
                    onClick={() => removeExamForm(form.id)}>✕</button>
                  </div>
                  {/* 과목별 일정 (디자인용 더미) */}
                  <button className={`ex2-toggle ${openId === form.id ? 'ex2-open' : ''}`} type="button"
                    disabled={!form.startDate || !form.endDate}
                    onClick={() => toggle(form.id)}>
                    <span>과목별 일정</span>
                    <span className="cm-muted">
                      {!form.startDate || !form.endDate ? '기간을 먼저 넣어 주세요'
                        : form.days.length
                          ? `${form.days.length}일 · ${form.days.reduce((sum, d) => sum + d.subjects.length, 0)}과목 `
                          : '아직 없어요'}
                    </span>
                    <span className="ex2-chev">›</span>
                  </button>

                  {openId === form.id && (
                    <div className="ex2-days">
                      <p className="ex2-rule">시험 기간 {form.startDate} ~ {form.endDate} 안의 날짜를 고르고, 그날 보는 과목을 넣어요</p>
                      {form.days.map((day) => (
                        <div key={day.id} className="ex2-day">
                          {/* 날짜 */}
                          <input aria-label='시험 날짜' className='cm-input cm-sm ex2-dpick' type='date'
                            min={form.startDate} max={form.endDate}
                            value={day.date}
                            onChange={(e)=>changeDate(form.id, day.id, e.target.value)}/>
                          <div className="ex2-subs">
                            {/* 그날 넣은 과목 */}
                            {day.subjects.map((s) => (
                              <span key={s} className="ex2-sub">
                                {subjectName(s)}
                                <button aria-label={`${subjectName(s)} 빼기`} type="button"
                                  onClick={()=>removeSubject(form.id, day.id, s)}>✕</button></span>
                            ))}
                          {/* 과목 추가 - db 과목 목록 */}
                          <select className="ex2-add" aria-label="과목 추가" value=""
                            onChange={(e) => addSubject(form.id, day.id, e.target.value)}>
                            <option disabled value="">+ 과목</option>
                              {subjectList.map((s) => (
                                <option key={s.subjectCode} value={s.subjectCode}
                                  disabled={day.subjects.includes(s.subjectCode)}>{s.name}</option>
                              ))}
                          </select>
                          <button className="ex2-x ex2-dayx" aria-label="이 날짜 빼기" type="button"
                            onClick={() => removeDay(form.id, day.id)}>✕</button>
                        </div>
                      </div>
                    ))}
                    {/* 누르면 이 시험(formId)에 빈 날짜 생김 */}
                    <button className="ex2-addday" type="button"
                      disabled={!form.startDate || !form.endDate}
                      onClick={() => addDay(form.id)}>+ 시험 날짜 추가</button>
                  </div>
                )}
                </div>
              ))}

              <button type="button" onClick={addExamForm}
                style={{
                  display: 'block', width: '100%', marginTop: 10, padding: '12px 0',
                  border: '1.5px dashed var(--cm-line-d)', borderRadius: 14, background: 'none',
                  font: 'inherit', fontSize: 13.5, fontWeight: 700, color: 'var(--cm-pt-d)', cursor: 'pointer',
                }}>
                + 시험 추가
              </button>
            </div>
          </div>
          <p className="cm-tiny cm-muted" style={{ marginTop: "10px" }}>지난 시험은 과목 일정에서 고쳐요 · 하루만 보는 시험은 시작일과 종료일을 같은 날로 넣어요</p>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-primary" type="button" onClick={submit}>저장</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 시험 상세 (보기) */
function ExamDetailModal({ exam, ddayText, onClose }) {

  return (
    <>
    <div className="cm-modal-back">
      <section aria-label={exam.examName} aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <div className="cm-row" style={{ gap: 6, marginBottom: 6 }}>
              <span className="tl-dd">{ddayText}</span >
              <span className="tl-type" style={{ marginLeft: 0 }}>{TYPE_LABEL[exam.examType]}</span>
            </div>
            <h2>{exam.examName}</h2> 
            <p className="cm-desc">
              {`${fmtW(exam.startDate)} ~ ${fmtW(exam.endDate)}`}
            </p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button"
            onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <b className="cm-small" style={{ display: 'block', marginBottom: 8 }}>과목별 일정</b>
          {exam.subjects.length > 0 ? (
            <div className="tl-subs">
              {groupByDate(exam.subjects).map(([date, names]) => (
                <div key={date} className="tl-sub" style={{ background: 'var(--cm-soft)' }}>
                  <b>{shortW(date)}</b>{names.join(' · ')}
                </div>
              ))}
            </div>
          ) : (
            <p className="cm-small cm-muted" style={{ padding: '8px 0' }}>아직 과목별 일정이 없어요</p>
          )}
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button"
            onClick={onClose}>닫기</button>
        </div>
      </section>
    </div>
    </>
  );
}


export default function MyPageExam() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름

  const [token, setToken] = useAtom(tokenAtom);

  // 전체 목록 불러오기
  const [examList, setExamList] = useState([]); // 내 시험 전체
  const [selectId, SetSelectId] = useState(null); // 눌러서 연 시험 번호
  const [pastAll, setPastAll] = useState(false); // 과거 기록

  // 시험 목록 불러오기
  const getExamList = () => {
    kaxios(token, setToken).get("/mypage/exam/schedule/list")
      .then(res => {
        setExamList(res.data)
      }).catch(err => {
        console.log("시험 목록 오류", err)
      })
  }
  // 화면 열릴때 목록 불러오기
  useEffect(() => {
    token && getExamList();
  },[token]);

  // 오늘 날짜 "2026-12-06" - 지난 시험인지 아닌지 비교용 
  // getMonth()+1 - 0부터 시작함
  const t = new Date();
  const today =
    `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2, '0')}`;
  // 지난 시험
  const pastList = examList.filter((e) => e.endDate && e.endDate < today).reverse();
  // 아직 안 끝난 시험
  const upcoming = examList.filter((e)=>e.startDate && e.endDate >= today);
  // 지금
  const nowExam = upcoming[0];
  // 미래
  const futureList = [...upcoming.slice(1), ...examList.filter((e)=>!e.startDate)];

  // 디데이
  const dday = (d) => {
    const diff = Math.round((new Date(d) - new Date(today))/86400000);
    return diff > 0 ? `D-${diff}` : diff === 0 ? 'D-DAY' : '진행 중';
  };

    // 연간 그래프 관련 ------------------------------------
    // 학년도
    const acYear = t.getMonth() + 1 >= 3 ? t.getFullYear() : t.getFullYear() - 1;
    // 12칸
    const months = [3,4,5,6,7,8,9,10,11,12,1,2].map((m)=>({m, y : m >= 3 ? acYear:acYear+1}));
    // "2026-11" 모양 (시험 시작일 앞 7글자와 비교용)
    const ym = (y,m) => `${y}-${String(m).padStart(2, '0')}`;
    const nowYM = today.slice(0,7);
    // 이번 학년도 시험만
    const yearExams = examList.filter((e) => e.startDate && e.startDate >= `${acYear}-03-01` && e.startDate < `${acYear + 1}-03-01`);
    const passedCnt = yearExams.filter((e) => e.endDate < today).length;
    // 다음 시험 있는 달 - 강조
    const nextYM = nowExam?.startDate?.slice(0, 7);
    // 진행 막대
    const nowIdx = months.findIndex((x) => ym(x.y, x.m) === nowYM);
    const fillPct = nowIdx < 0 ? 0 : ((nowIdx + 0.5) / 12) * 100;
    // 이름이 길면 6글자에서 자르기
    const short = (n) => (n.length > 6 ? n.slice(0, 6) + '…' : n);
    // ---------------------------------------------------
    // 눌러서 연 시험
    const selectExam = examList.find((e)=>e.scheduleId === selectId);
    // 모달 위 뱃지 글자
    const ddayText = (e) => e.endDate < today ? '지난 시험' : dday(e.startDate);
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
                    <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                    <rect height="16" rx="2" width="18" x="3" y="5" />
                    <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                  </svg>
                </span>
                <h1>시험 일정</h1>
                <button className="cm-guide-btn" data-page="EXAM" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">지난 시험과 앞으로의 시험 일정을 관리해요</p>
            </div>
            <button className="cm-btn cm-primary" type="button" onClick={() => setModal('PopupModal')}>시험 추가</button>
          </div>
        </div>
        <section className="cm-card cm-strong ex2-year">
          <div className="ex2-year-h">
            <div>
              <b className="ex2-year-t">{acYear}학년도</b>
              <span className="cm-small cm-muted">
                {yearExams.length ? `올해 시험 ${yearExams.length}번 중 ${passedCnt}번 지났어요`:'올해 등록한 시험이 없어요'}</span>
            </div>
            {nowExam && (
              <div className="ex2-next">
                <span className="cm-small cm-muted">다음 시험</span>
                <b>{nowExam.examName}</b>
                <span className="ex2-dday">{dday(nowExam.startDate)}</span>
              </div>
            )}
          </div>

          <div className="ex2-track">
            <div className="ex2-rail">
              <span className="ex2-fill" style={{ width: `${fillPct}%` }}></span>
            </div>
            {months.map(({y,m}) => {
              const key = ym(y,m);
              const list = yearExams.filter((e)=>e.startDate.slice(0,7)===key); // 이 달에 시작하는 시험
              const first = list[0];
              const isPast = key < nowYM;   // 지난 달
              const isNow = key === nextYM; // 다음 시험이 있는 달
              return (
                <div key={key} className={`ex2-m ${isPast ? 'ex2-past' : ''} ${isNow ? 'ex2-now' : ''}`}>
                  <span className="ex2-lab">
                    {first && (
                      <span className={`ex2-ex ${isNow ? 'ex2-ex-next' : ''}`}>
                        {list.length > 1 ? `시험 ${list.length}개` : short(first.examName)}
                      </span>
                    )}
                  </span>
                  {first
                    ? <i className={`ex2-dot ${list.some((e) => e.examType === 'NAESIN') ? 'ex2-in' : 'ex2-mo'}`}></i>
                    : <i className="ex2-tick"></i>}
                  <span className="ex2-mn">{m}월</span>
                </div>
              );
            })}
          </div>
          <div className="ex2-legend cm-tiny cm-muted">
            <span>
              <i className="ex2-dot ex2-in"></i>
              {' '}내신
            </span>
            <span>
              <i className="ex2-dot ex2-mo"></i>
              {' '}모의고사 · 수능
            </span>
            <span>
              <i className="ex2-fillmark"></i>
              {' '}지난 기간
            </span>
          </div>
        </section>
        
        <section className="cm-card cm-strong">
          {examList.length === 0 && (
            <p className="cm-small cm-muted" style={{ padding: "12px 0" }}>아직 등록한 시험이 없어요 · [시험 추가]로 넣어 주세요</p>
          )}
          {/* 지난 시험: 오래된 것 → 최근 순으로 위에서 아래로 */}
          {pastList.length > 0 && (
            <>
              <div className="tl-sec">
                지난 시험 · {pastList.length}
                {pastList.length > 3 && (
                  <button className="tl-more" type="button" onClick={() => setPastAll(!pastAll)}>
                    {pastAll ? '접기 ▴' : '모두 보기 ▾'}
                  </button>
                )}
              </div>
              {(pastAll ? pastList : pastList.slice(0, 3)).slice().reverse().map((e) => (
                <button key={e.scheduleId} className="tl-item past" type="button" onClick={() => SetSelectId(e.scheduleId)}>
                  <span className="tl-date">{fmt(e.startDate)}</span>
                  <span className="tl-name">{e.examName}<span className="tl-type">{TYPE_LABEL[e.examType]}</span></span>
                  {e.subjects.length > 0 && <span className="tl-go">과목 일정 ›</span>}
                </button>
              ))}
            </>
          )}
          {/* 지금 */}
          {nowExam && (
            <>
              <div className="tl-sec">지금</div>
              <button className="tl-item now" type="button" onClick={() => SetSelectId(nowExam.scheduleId)}>
                <div className="tl-now-top">
                  <span className="tl-now-dd">{dday(nowExam.startDate)}</span>
                  <span className="tl-now-name">{nowExam.examName}</span>
                  <span className="tl-type">{TYPE_LABEL[nowExam.examType]}</span>
                  <span className="tl-go">과목 일정 ›</span>
                </div>
                <div className="tl-now-range">{fmtW(nowExam.startDate)} ~ {fmtW(nowExam.endDate)}</div>
                {nowExam.subjects.length > 0 ? (
                  <div className="tl-subs">
                    {groupByDate(nowExam.subjects).map(([date, names]) => (
                      <div key={date} className="tl-sub">
                        <b>{shortW(date)}</b>{names.join(' · ')}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="cm-tiny cm-muted">아직 과목별 일정이 없어요</div>
                )}
              </button>
            </>
          )}
          {/* 앞으로 */}
          {futureList.length > 0 && (
            <>
              <div className="tl-sec">앞으로</div>
              {futureList.map((e) => (
                <button key={e.scheduleId} className="tl-item" type="button" onClick={() => SetSelectId(e.scheduleId)}>
                  <span className="tl-date">{e.startDate ? fmt(e.startDate) : '날짜 미정'}</span>
                  <span className="tl-name">{e.examName}<span className="tl-type">{TYPE_LABEL[e.examType]}</span></span>
                  {e.startDate
                    ? <span className="tl-dd">{dday(e.startDate)}</span>
                    : <span className="tl-dd tl-nodate">날짜 필요</span>}
                </button>
              ))}
            </>
          )}
        </section>
        <p className="cm-tiny cm-muted">날짜가 지나면 "앞으로 → 지금 → 지난 시험"으로 저절로 넘어가요 · 시험 날짜는 [일정 관리]에서 직접 넣어요</p>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal' && <PopupModal onClose={() => {setModal(null); getExamList();}} />}
      {/* selectExam && - "찾은 시험이 있으면 열어라"
          modal === 'selectExam' - modal 상태가 이 글자와 같으면 열어라 */}
      {selectExam && <ExamDetailModal exam={selectExam} ddayText={ddayText(selectExam)} onClose={() => SetSelectId(null)} />}
    </>
  );
}