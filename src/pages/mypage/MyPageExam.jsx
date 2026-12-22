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

const TYPE_LABEL = { NAESIN: '내신', JEONGSI: '모의고사 · 수능' };
// "2026-12-08" → "12월 8일"
const fmt = (d) => new Date(d).toLocaleDateString('ko-KR', {month: 'long', day: 'numeric'});
// "2026-12-01" → "12월 1일 (화)"
const fmtW = (d) => `${fmt(d)} (${'일월화수목금토'[new Date(d).getDay()]})`;
// "2026-12-01" → "12/1 (화)"
const shortW = (d) => `${Number(d.slice(5,7))}/${Number(d.slice(8, 10))} (${'일월화수목금토'[new Date(d).getDay()]})`;

// 과목 일정을 날짜별로 묶기 → [["2026-12-01", ["국어","수학"]], ...]
const groupByDate = (subjects) => {
  const result = {}; // 빈 객체 만들기, 날짜별 과목 저장할 공간
  subjects.forEach((s) => { // 과목 하나씩 꺼내서 확인
    const date = s.examDate; // 날짜 가져오기
    if(result[date] === undefined) { // 해당 날짜 없으면 빈 배열 만들기
      result[date] = [];
    }
    result[date].push(s.subjectName); // 같은 날짜에 있는 과목 계속 추가
  });
  return Object.entries(result); // 객체를 배열로 변환
};


  /* 팝업: ✕ 처음 오셨나요? · 페이지 안내 시험 일정, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  const [hide, setHide] = useState(false); // 다시 보지 않기 체크 여부
  
  // 체크되어 있으면 기억
  const close = () => {
    // hide가 true면 숨기기 체크 → 브라우저의 localStorage에 숨김 설정 저장
    // 'guide-EXAM'이라는 이름으로 'hide'라는 값을 저장 
    if(hide) localStorage.setItem('guide-EXAM', 'hide');
    // 부모 컴포넌트에 모달을 닫아달라고 요청
    onClose();
  };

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
            <input type="checkbox"
              checked={hide}
              onChange={(e)=>setHide(e.target.checked)}/>
            다시 보지 않기
          </label>
          <button className="cm-btn cm-dark" type="button" onClick={close}>시작하기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 일정 관리 앞으로 볼 시험의 기간과 과목별 날짜를 직접 넣어요 ✕ 2학기 */
function PopupModal({ onClose, subjectList  }) {
  //  시험 일정 등록
  // days - 시험 하나에 들어있는 과목별 일정 목록(id, date, subjects)
  const [addForms, setAddForms] = useState([{id:Date.now(), examName: "", examType: "", startDate: "", endDate: "", days: []}]); // [추가한 시험 입력 폼들을 저장하는 배열, 기존 배열에 새로운 시험 정보를 추가]
  const [addFormErr, setAddFormErr] = useState({});
  const [token, setToken] = useAtom(tokenAtom);

  const [openId, setOpenId] = useState(null);
  const toggle = (id) => setOpenId(openId === id ? null : id);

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
            <h2>시험 일정 추가</h2>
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
                    <option value="JEONGSI">모의고사 · 수능</option>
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
                      {/* reduce() - 과목 개수 계산 */}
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
                + 시험 일정 추가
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
function ExamDetailModal({ exam, ddayText, today, onClose, onChange, subjectList }) {
  const [edit, setEdit] = useState(false); // 수정 모드인지 여부
  const [confirmDel, setConfirmDel] = useState(false); // 삭제 확인 여부
  const [token, setToken] = useAtom(tokenAtom);

  const past = ddayText === '지난 시험';

  // 시험 일정 삭제
  const remove = () => {
    kaxios(token, setToken).post(`/mypage/exam/delete/${exam.scheduleId}`)
      .then(() => {
        onClose(); // 모달 닫기
        onChange(); // 목록 다시 불러오기
        console.log("일정 삭제 성공")
      }).catch(err => {
        console.log("일정 삭제 오류", err);
      })
  }

  // 시험 일정 삭제 클릭 → 정말 삭제할건지 한번 더 확인
  // 삭제 확인창 보여줄지, 시험 삭제 버튼 보여줄지 결정
  const delArea = confirmDel ? ( // confirmDel이 true면 실행 → 즉 삭제 버튼 누른 상황
    <div className="ex-del-ask">
      <span>과목 일정까지 모두 삭제돼요</span>
      <button className="ex-del-link" type="button"
        onClick={()=>setConfirmDel(false)}>취소</button>
      <button className="ex-del-link ex-del-ok" type="button"
        onClick={remove}>삭제</button>
    </div>
  ) : (
    <button // confirmDel이 false → 삭제 버튼 안 누름, 처음 화면에 보이는 버튼
      className="ex-del-link"
      type="button"
      onClick={() => setConfirmDel(true)}>시험 삭제
    </button>
  );

  // 일정 수정 - 입력값 저장하는 공간
  const [form, setForm] = useState({});
  const [formErr, setFormErr] = useState({}); // 입력하지 않은 칸 있는지 여부
  // 과목 일정 수정
  const [days, setDays] = useState([]);
  const [dayErr, setDayErr] = useState(false);

  // 서버에서 받은 과목 목록을 날짜별로 묶기
  // [{ id, date, subjects: [{ examSubjectId, subjectCode, subjectName }] }]
  const toDays = (subjects) => {
    const result = [];
    subjects.forEach((s) => {
      let day = result.find((d) => d.date === s.examDate); // 같은 날짜 줄 있는지 찾기
      if(!day) { // 없으면 새 줄 만들기
        day = {id:s.examDate, date:s.examDate, subjects:[]};
        result.push(day);
      }
      day.subjects.push({examSubjectId: s.examSubjectId, subjectCode: s.subjectCode, subjectName:s.subjectName});
    });
    return result;
  };

  // 날짜 줄 하나만 바꾸는 공통 함수
  const updateDay = (dayId, fn) => {
    setDays(days.map((d) => d.id === dayId ? fn(d) : d));
  } 

  // 날짜 줄 추가, 삭제, 날짜 변경
  const addDay = () => setDays([...days, {id:Date.now(), date:'', subjects:[]}]);
  const removeDay = (dayId) => {
    setDays(days.filter((d) => d.id !== dayId));
  }
  const changeDate = (dayId, date) => {
    updateDay(dayId, (d) => ({...d, date}));
    setDayErr(false);
  }

  // 과목 추가 - 새 과목은 examSubjectId가 null → 저장할때 추가로 보냄
  const addSubject = (dayId, code) => {
    updateDay(dayId, (d) => ({
      ...d, subjects:[...d.subjects, {
        examSubjectId:null,
        subjectCode:code,
        subjectName:subjectList.find((s)=>s.subjectCode === code)?.name || ''
      }],
    }));
  }

  // 과목 빼기
  const removeSubject = (dayId, code) => updateDay(dayId, (d) => ({...d, subjects: d.subjects.filter((s)=>s.subjectCode !== code)}));

  // 수정 버튼 누르면 실행
  const openEdit = () => {
    setForm({ // 기존 정보 입력칸에 채우기
      examName: exam.examName,
      examType: exam.examType,
      startDate: exam.startDate,
      endDate: exam.endDate,
    });
    setFormErr({}); // 이전 오류 초기화
    setDays(toDays(exam.subjects)); // 원래 과목 일정 채우기
    setDayErr(false);
    setEdit(true); // 수정 모드로 변경    
  };

  // 입력값 바뀌면 실행
  const change = (key, value) => {
    setForm({...form, [key]: value}); // 변경된 부분만 수정
    setFormErr({...formErr, [key]: false}); // 해당 입력칸 오류 표시 해제
  };

  // 저장 버튼 누를때 실행
  const save = () => {
    // 입력값 검사
    const errs = {
      examName: !form.examName?.trim(),
      examType: !form.examType,
      startDate: !form.startDate,
      endDate: !form.endDate || form.endDate < form.startDate // 종료일이 시작일보다 빠른지 확인
    };
    setFormErr(errs); // 오류 정보 저장

    // 과목이 있는 줄은 날짜가 있어야 함, 시험기간 안이어야 함
    const badDay = days.some((d) => d.subjects.length && (
      !d.date || d.date < form.startDate || d.date > form.endDate
    ));
    setDayErr(badDay);

    // 객체에서 값만 꺼내 배열로 만듦
    // → some() : 배열 안에 true가 하나라도 있는지 확인, 하나라도 있으면 true 전부 false면 false → 따라서 오류가 있으면 return으로 저장 함수 종료
    if(Object.values(errs).some((v) => v) || badDay) return; 

    // 수정한 과목을 한 줄씩 펼치기 → [{ examSubjectId, subjectCode, subjectName, examDate }]
    const edited = days.flatMap((d) => d.subjects.map((s) => ({...s, examDate:d.date })));
    const original = exam.subjects;
    
    // 과목 삭제
    const toDelete = original.filter((o) => !edited.some((e) => e.examSubjectId === o.examSubjectId));
    // 과목 추가
    const toAdd = edited.filter((e) => !e.examSubjectId);
    // 날짜 변경
    const toModify = edited.filter((e) => e.examSubjectId &&
      original.find((o) => o.examSubjectId === e.examSubjectId)?.examDate !== e.examDate);

    const api = kaxios(token, setToken);

    // 1) 시험 정보 수정 → 과목 삭제, 추가, 수정 한번에
    api.post(`/mypage/exam/modify/${exam.scheduleId}`, form)
      .then(() => Promise.all([
        ...toDelete.map((s) => api.post(`/mypage/exam/subject/delete/${s.examSubjectId}`)),
        ...toAdd.map((s) => api.post(`/mypage/exam/${exam.scheduleId}/subject/write`, {
          examDate: s.examDate,
          subjectCode: s.subjectCode,
          subjectName: s.subjectName,
          examName: form.examName,
          examType: form.examType
        })),
        ...toModify.map((s) => api.post(`/mypage/exam/subject/modify/${s.examSubjectId}`, {
          examDate: s.examDate,
          subjectCode: s.subjectCode,
          subjectName: s.subjectName
        })),
      ])).then(() => {
        setEdit(false);
        onChange(); // 목록 다시 불러오기
        console.log("일정 수정 성공")
      }).catch(err => {
        console.log("일정 수정 실패", err)
      })
  };


  return (
    <>
      <div className="cm-modal-back">
        <section
          aria-label={exam.examName}
          aria-modal="true"
          className="cm-modal"
          role="dialog"
        >
          <div className="cm-modal-head">
            <div>
              {edit ? (
                <>
                  <h2>시험 수정</h2>
                  <p className="cm-desc">바꾼 내용은 저장을 눌러야 반영돼요</p>
                </>
              ) : (
                <>
                  <div className="cm-row" style={{ gap: 6, marginBottom: 6 }}>
                    <span className="tl-dd">{ddayText}</span>
                    <span className="tl-type" style={{ marginLeft: 0 }}>
                      {TYPE_LABEL[exam.examType]}
                    </span>
                  </div>
                  <h2>{exam.examName}</h2>
                  <p className="cm-desc">
                    {`${fmtW(exam.startDate)} ~ ${fmtW(exam.endDate)}`}
                  </p>
                </>
              )}
            </div>

            <button
              aria-label="닫기"
              className="cm-modal-x"
              type="button"
              onClick={onClose}
            >
              ✕
            </button>
          </div>

          <div className="cm-modal-body">
            {edit ? (
              <>
                <div className="ex-ed-grid">
                  <div className="cm-field ex-ed-full">
                    <label>시험 이름</label>
                    <input className={`cm-input ${formErr.examName ? 'cm-error' : ''}`}
                      value={form.examName} onChange={(e) => change('examName', e.target.value)}/>
                  </div>

                  <div className="cm-field ex-ed-full">
                    <label>유형</label>
                    <select className={`cm-input ${formErr.examType ? 'cm-error' : ''}`}
                      value={form.examType} onChange={(e) => change('examType', e.target.value)}>
                      {Object.entries(TYPE_LABEL).map(([v, l]) => (
                        <option key={v} value={v}>{l}</option>
                      ))}
                    </select>
                  </div>

                  <div className="cm-field">
                    <label>시작일</label>
                    <input
                      className={`cm-input ${formErr.startDate ? 'cm-error' : ''}`}
                      type="date"
                      value={form.startDate}
                      onChange={(e) => change('startDate', e.target.value)}
                    />
                  </div>

                  <div className="cm-field">
                    <label>종료일</label>
                    <input
                      className={`cm-input ${formErr.endDate ? 'cm-error' : ''}`}
                      type="date"
                      value={form.endDate}
                      onChange={(e) => change('endDate', e.target.value)}
                    />
                  </div>
                </div>

                <b
                  className="cm-small"
                  style={{ display: 'block', margin: '20px 0 4px' }}
                >
                  과목별 일정
                </b>

                <div className="ex2-days">
                  {days.map((day) => (
                    <div className="ex2-day" key={day.id}>
                      <input
                        className="cm-input cm-sm ex2-dpick"
                        type="date"
                        value={day.date}
                        min={form.startDate}
                        max={form.endDate}
                        onChange={(e)=>changeDate(day.id, e.target.value)}/>
                      <div className="ex2-subs">
                        {day.subjects.map((s) => (
                          <span className="ex2-sub" key={s.subjectCode}>
                            {s.subjectName}
                            <button type="button" aria-label={`${s.subjectName} 빼기`}
                              onClick={()=>removeSubject(day.id, s.subjectCode)}>✕</button>
                          </span>
                        ))}
                        <select className="ex2-add" aria-label="과목 추가" value=""
                          onChange={(e)=>addSubject(day.id, e.target.value)}>
                          <option value="" disabled>+ 과목</option>
                          {subjectList.map((s) => (
                            <option key={s.subjectCode} value={s.subjectCode}
                            disabled={day.subjects.some((x) => x.subjectCode === s.subjectCode)}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                        <button
                          className="ex2-x ex2-dayx"
                          type="button"
                          aria-label="날짜 삭제"
                          onClick={() => removeDay(day.id)}>✕</button>
                      </div>
                    </div>
                  ))}
                </div>
                {dayErr && (
                  <p className="cm-tiny" style={{ color: 'var(--cm-pt-d)', marginTop: 6 }}>
                    과목이 있는 날짜는 시험 기간 안에서 골라 주세요
                  </p>
                )}                  
                <button className="ex2-addday" type="button" onClick={addDay}>
                  + 날짜 추가
                </button>
              </>
            ) : (
              <>
                <b
                  className="cm-small"
                  style={{ display: 'block', marginBottom: 8 }}
                >
                  과목별 일정
                </b>

                {exam.subjects.length > 0 ? (
                  <div className="ex-memo">
                    {groupByDate(exam.subjects).map(([date, subs]) => {
                      const done = date < today;

                      return (
                        <div
                          className={`ex-memo-row${done ? ' done' : ''}`}
                          key={date}
                        >
                          <span className="ex-memo-box">
                            {done && (
                              <svg
                                width="10"
                                height="10"
                                viewBox="0 0 12 12"
                                fill="none"
                                stroke="#fff"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="M2.5 6.2 5 8.6 9.5 3.6" />
                              </svg>
                            )}
                          </span>

                          <span className="ex-memo-name">
                            {subs.join(' · ')}
                          </span>

                          <span className="ex-memo-date">
                            {shortW(date)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="cm-small cm-muted" style={{ padding: '8px 0' }}>
                    아직 과목별 일정이 없어요
                  </p>
                )}
              </>
            )}
          </div>

          <div className="cm-modal-foot">
            {edit ? (
              <>
                {delArea}

                <div className="ex-foot-r">
                  <button
                    className="cm-btn cm-primary"
                    type="button"
                    onClick={save}>저장
                  </button>

                  <button
                    className="cm-btn"
                    type="button"
                    onClick={() => {
                      setEdit(false);
                      setConfirmDel(false);
                    }}>취소
                  </button>
                </div>
              </>
            ) : (
              <>
                {past ? delArea : <span />}

                <div className="ex-foot-r">
                  {!past && (
                    <button
                      className="cm-btn cm-primary"
                      type="button"
                      onClick={openEdit}>
                      수정
                    </button>
                  )}

                  <button
                    className="cm-btn"
                    type="button"
                    onClick={onClose}>
                    닫기
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </>
  );
}



export default function MyPageExam() {
  // 다시 보지 않기 안 하면 계속 이용방법 열기
  // 체크하면 guide-EXAM 저장됨
  const [modal, setModal] = useState(
    localStorage.getItem('guide-EXAM') === 'hide' ? null : 'GuideModal');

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

  // 과목 목록 (시험 추가 · 상세 모달 둘 다 사용)
  // 화면 처음 열림 → 서버에 과목 목록 요청 → 서버에서 데이터 도착 → setSubjectList()로 과목 목록 저장 → 화면에 과목 목록 표시
  const [subjectList, setSubjectList] = useState([]);
  useEffect(() => {
    token && kaxios(token, setToken).get("/mypage/subjects")
      .then(res => setSubjectList(res.data))
      .catch(err => console.log("과목 목록 오류", err));
  }, [token]);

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
  // 시험 목록 하나씩 확인 → 종료일 여부 확인 → 있으면, today보다 이전 것만 pastList에 넣음 → reverse() : 배열 순서 반대로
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
    // [일정 그래프] 수정: 학년도(3월~2월) 고정 → 이번 달부터 앞으로 12달
    //   이번 달이 맨 왼쪽, 오른쪽으로 갈수록 뒤의 달 (CSS가 12칸 고정이라 12달)
    const months = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(t.getFullYear(), t.getMonth() + i, 1); // 이번 달 + i달 (12월 다음은 알아서 다음 해 1월)
      return { y: d.getFullYear(), m: d.getMonth() + 1 };
    });
    // "2026-11" 모양 (시험 시작일 앞 7글자와 비교용)
    const ym = (y,m) => `${y}-${String(m).padStart(2, '0')}`;
    const nowYM = today.slice(0,7);
    // [일정 그래프] 수정: 그래프 12달 안에 시작하는 시험만 (이번 달 1일 ~ 12달 뒤 달의 마지막 날)
    const firstYM = ym(months[0].y, months[0].m);
    const lastYM = ym(months[11].y, months[11].m);
    const yearExams = examList.filter((e) => e.startDate && e.startDate.slice(0, 7) >= firstYM && e.startDate.slice(0, 7) <= lastYM);
    const passedCnt = yearExams.filter((e) => e.endDate < today).length; // 이번 달에 이미 끝난 시험
    // [일정 그래프] 추가: 제목에 보여줄 기간 "2026년 12월 ~ 2027년 11월"
    const rangeText = `${months[0].y}년 ${months[0].m}월 ~ ${months[11].y}년 ${months[11].m}월`;
    // 다음 시험 있는 달 - 강조
    const nextYM = nowExam?.startDate?.slice(0, 7);
    // 진행 막대
    const nowIdx = months.findIndex((x) => ym(x.y, x.m) === nowYM);
    const fillPct = nowIdx < 0 ? 0 : ((nowIdx + 0.5) / 12) * 100;
    // 이름이 길면 6글자에서 자르기
    const short = (n) => (n.length > 6 ? n.slice(0, 6) + '…' : n);
    // ---------------------------------------------------
    // 눌러서 연 시험
    // 선택한 시험 번호와 일치하는 시험 하나를 찾음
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
            <button className="cm-btn cm-primary" type="button" onClick={() => setModal('PopupModal')}>시험 일정 추가</button>
          </div>
        </div>
        <section className="cm-card cm-strong ex2-year">
          <div className="ex2-year-h">
            <div>
              {/* [일정 그래프] 수정: "2026학년도" → 그래프 기간, 문구도 앞으로 1년 기준 */}
              <b className="ex2-year-t">{rangeText}</b>
              <span className="cm-small cm-muted">
                {yearExams.length
                  ? `앞으로 1년 동안 시험 ${yearExams.length - passedCnt}번 남았어요`
                  : '앞으로 1년 동안 등록한 시험이 없어요'}</span>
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
      {/* 부모 컴포넌트에서 어떤 모달을 화면에 보여줄지 결정하는 부분
        핵심 개념 - 부모 컴포넌트가 자식 컴포넌트에 필요한 데이터와 함수를 전달 → 전달하는 값을 props라고 부름*/}
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
        {/* setModal(null) - 팝업 닫기, getExamList() - 시험 목록 다시 불러오기, 새로운 일정을 등록하기 때문에 */}
      {modal === 'PopupModal' && <PopupModal subjectList={subjectList} onClose={() => {setModal(null); getExamList();}} />} 
      {/* selectExam && - "찾은 시험이 있으면 열어라"
          modal === 'selectExam' - modal 상태가 이 글자와 같으면 열어라
          부모가 찾은 시험 정보를 자식에게 전달, 시험의 디데이 정보 계산해서 전달, 오늘 날짜 전달, 변경 끝나면 목록을 갱신, 모달 닫기*/}
      {selectExam && <ExamDetailModal subjectList={subjectList} exam={selectExam} ddayText={ddayText(selectExam)} today={today} onChange={getExamList} onClose={() => SetSelectId(null)} />}
    </>
  );
}