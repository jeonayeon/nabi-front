import { useState, useEffect, useRef } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { useSearchParams, useNavigate } from 'react-router-dom';

/**
 * 성적 입력 (?type=SCHOOL/MOCK)
 * URL: /mypage/gradeReg
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const ETC_TYPE = "체육·예술·과탐실험"; // 등급 없는 과목 구분

// 표 빈 줄 하나
const newRow = () => ({
  id: Date.now() + Math.random(),
  subject: "", subjectType: "", credit: "",
  rawScore: "", subjectAvg: "", achievement: "", rankGrade: "", studentCnt: "",
});

const FIELD_LIST = [
  { for: "gr-y", text: "학년", options: [{ text: "1학년" }, { text: "2학년" }, { text: "3학년" }] },
  { for: "gr-s", text: "학기", options: [{ text: "1학기" }, { text: "2학기" }] },
  { for: "gr-k", text: "성적 구분", options: [{ text: "학기 성적 (성적표)" }, { text: "중간고사" }, { text: "기말고사" }] },
];
const TR_LIST = [
  {
    title: "공통국어1",
    selected: "보통교과",
    value: "4",
    hasInput: true,
    value2: "86",
    hasDesc: false,
    hasInput2: true,
    value3: "71.2",
    hasDesc2: false,
    selected2: "B",
    hasInput3: true,
    selected3: "2",
    hasDesc3: false,
    hasInput4: true,
    hasDesc4: false,
  },
  {
    title: "공통수학1",
    selected: "보통교과",
    value: "4",
    hasInput: true,
    value2: "76",
    hasDesc: false,
    hasInput2: true,
    value3: "62.4",
    hasDesc2: false,
    selected2: "C",
    hasInput3: true,
    selected3: "3",
    hasDesc3: false,
    hasInput4: true,
    hasDesc4: false,
  },
  {
    title: "공통영어1",
    selected: "보통교과",
    value: "4",
    hasInput: true,
    value2: "91",
    hasDesc: false,
    hasInput2: true,
    value3: "70.5",
    hasDesc2: false,
    selected2: "A",
    hasInput3: true,
    selected3: "1",
    hasDesc3: false,
    hasInput4: true,
    hasDesc4: false,
  },
  {
    title: "과학탐구실험1",
    selected: "체육·예술·과탐실험",
    value: "1",
    hasInput: false,
    hasDesc: true,
    hasInput2: false,
    hasDesc2: true,
    selected2: "A",
    hasInput3: false,
    hasDesc3: true,
    hasInput4: false,
    hasDesc4: true,
  },
];
const FIELD_LIST_MOCK = [
  { for: "gm-y", text: "학년", options: [{ text: "1학년" }, { text: "2학년" }, { text: "3학년" }] },
  { for: "gm-e", text: "시험", options: [{ text: "2026 9월 학력평가" }, { text: "2026 6월 학력평가" }] },
  { for: "gm-o", text: "시행 기관", options: [{ text: "시 · 도 교육청" }, { text: "평가원" }] },
];
const TR_LIST_MOCK = [
  {
    title: "국어",
    value: "78",
    desc: "/ 100",
    hasInput: true,
    value2: "118",
    hasDesc: false,
    hasInput2: true,
    value3: "82",
    hasDesc2: false,
    selected: "3",
  },
  {
    title: "수학",
    value: "84",
    desc: "/ 100",
    hasInput: true,
    value2: "129",
    hasDesc: false,
    hasInput2: true,
    value3: "90",
    hasDesc2: false,
    selected: "2",
  },
  { title: "영어", value: "88", desc: "/ 100", hasInput: false, hasDesc: true, hasInput2: false, hasDesc2: true, selected: "2" },
  { title: "한국사", value: "40", desc: "/ 50", hasInput: false, hasDesc: true, hasInput2: false, hasDesc2: true, selected: "2" },
  {
    title: "통합사회",
    value: "41",
    desc: "/ 50",
    hasInput: true,
    value2: "63",
    hasDesc: false,
    hasInput2: true,
    value3: "91",
    hasDesc2: false,
    selected: "2",
  },
  {
    title: "통합과학",
    value: "36",
    desc: "/ 50",
    hasInput: true,
    value2: "58",
    hasDesc: false,
    hasInput2: true,
    value3: "78",
    hasDesc2: false,
    selected: "3",
  },
];
const LI_LIST = [
  { no: "1", title: "성적표 사진 올리기", desc: "사진이나 PDF를 올리면 표가 자동으로 채워져요." },
  { no: "2", title: "잘못 읽힌 칸 고치기", desc: "칸을 눌러 바로 고칠 수 있어요." },
  { no: "3", title: "저장", desc: "저장하면 상담과 목표 판정에 바로 쓰여요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 성적 입력, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>성적 입력, 이렇게 써요</h2>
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

/* 화면 상태: mock */
function MyPageGradeRegMock() {
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb-row">
            <span className="cm-crumb">마이페이지</span>
            <a className="cm-back">← 성적 목록</a>
          </div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M15 4l5 5L9 20H4v-5z" />
                <path d="M15 4l5 5L9 20H4v-5zM13 6l5 5" />
              </svg>
            </span>
            <h1>성적 입력</h1>
            <button className="cm-guide-btn" data-page="GRADE_REG" type="button">
              <b>?</b>
              {' '}이용 방법
            </button>
          </div>
        </div>
        <div className="cm-seg" role="tablist">
          <button aria-selected="false" role="tab" type="button">고등 내신</button>
          <button aria-selected="true" className="cm-on" role="tab" type="button">모의고사 · 수능</button>
        </div>
        <div className="cm-dropzone cm-inline">
          <div>
            <b>모의고사 · 수능 성적표 찍어서 올리기</b>
            <div className="cm-small cm-muted">사진이나 PDF를 올리면 아래 표가 자동으로 채워져요 · 잘못 읽힌 칸은 바로 고치면 돼요 · 없으면 표에 직접 입력</div>
          </div>
          <span className="cm-btn cm-sm cm-dark">사진 · 파일 올리기</span>
        </div>
        <div className="cm-form-grid cm-g3">
          {FIELD_LIST_MOCK.map((it, i) => (
            <div key={i} className="cm-field">
              <label htmlFor={it.for}>{it.text}</label>
              <select className="cm-input">
                {it.options.map((x, xi) => (
                  <option key={xi}>{x.text}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
        <p className="cm-hint-box">모의고사는 내신과 달리 9등급제 그대로예요. 영어 · 한국사는 절대평가라 원점수와 등급만 넣어요.</p>
        <div className="cm-tablebox">
          <table>
            <thead>
              <tr>
                <th>영역</th>
                <th>원점수</th>
                <th>표준점수</th>
                <th>백분위</th>
                <th>등급</th>
              </tr>
            </thead>
            <tbody>
              {TR_LIST_MOCK.map((it, i) => (
                <tr key={i}>
                  <td>
                    <b>{it.title}</b>
                  </td>
                  <td>
                    <input className="cm-input cm-xs" style={{ width: "64px" }} defaultValue={it.value} />
                    <span className="cm-tiny cm-muted">{it.desc}</span>
                  </td>
                  <td>
                    {it.hasInput && (
                      <input className="cm-input cm-xs" style={{ width: "64px" }} defaultValue={it.value2} />
                    )}
                    {it.hasDesc && (
                      <span className="cm-muted">—</span>
                    )}
                  </td>
                  <td>
                    {it.hasInput2 && (
                      <input className="cm-input cm-xs" style={{ width: "64px" }} defaultValue={it.value3} />
                    )}
                    {it.hasDesc2 && (
                      <span className="cm-muted">—</span>
                    )}
                  </td>
                  <td>
                    <select className="cm-input cm-xs" style={{ width: "56px" }} defaultValue={it.selected}>
                      <option>1</option>
                      <option>2</option>
                      <option>3</option>
                      <option>4</option>
                      <option>5</option>
                      <option>6</option>
                      <option>7</option>
                      <option>8</option>
                      <option>9</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="cm-card cm-note cm-between">
          <span className="cm-small">저장하면 정시 상담 · 수능 최저 계산에 바로 쓰여요</span>
          <div className="cm-row">
            <a className="cm-btn">취소</a>
            <button className="cm-btn cm-primary" type="button">저장</button>
          </div>
        </div>
      </div>
    </>
  );
}

export default function MyPageGradeReg() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [params] = useSearchParams();
  const view = params.get('type') === 'MOCK' ? 'mock' : 'main'; // ?type=SCHOOL(고등 내신) | MOCK(모의고사)
  
  const navigate = useNavigate();
  const [token, setToken] = useAtom(tokenAtom);
  const fileRef = useRef();

  const [schoolGrade, setSchoolGrade] = useState(1); // 학년
  const [semester, setSemester] = useState(1); // 학기
  const [rows, setRows] = useState([newRow()]); // 표(과목 줄들)
  const [loading, setLoading] = useState(false); // 사진 읽는 중
  const [msg, setMsg] = useState(''); // 안내 문구
  const [fileName, setFileName] = useState(''); // 올린 파일 이름

  // 표 칸 하나 바꾸기
  const changeRow = (id, key, value) =>
    setRows(rows.map((r) => (
      r.id === id ? {...r, [key]: value} : r )));

  const addRow = () => setRows([...rows, newRow()]);
  const removeRow = (id) => setRows(rows.filter((r) => r.id !== id));
  
  // 빈칸 → null, 나머지 → 숫자
  const toNum = (v) => (v === '' || v === null || v === undefined
    ? null : Number(v));

  // 사진·PDF 올리기 → AI가 읽은 값으로 표 채우기
  const upload = (e) => {
    const file = e.target.files[0];
    if(!file) return;
    setFileName(file.name);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'NAESIN');
    setLoading(true);
    setMsg('');

    kaxios(token, setToken).post('/mypage/score/parse', formData)
      .then(res => {
        if(res.data.error || !res.data.subjects) {
          setMsg("성적표를 읽지 못했어요 · 표에 직접 입력해 주세요");
          return;
        }
        // 파이썬 칸 이름(name, raw...)이든 저장 칸 이름(subject, rawScore...)이든 다 받기
        setRows(res.data.subjects.map((s) => ({
          id: Date.now() + Math.random(),
          subject: s.subject ?? s.name ?? '',
          subjectType: s.subjectType ?? s.category ?? '',
          credit: s.credit ?? '',
          rawScore: s.rawScore ?? s.raw ?? '',
          subjectAvg: s.subjectAvg ?? s.avg ?? '',
          achievement: s.achievement ?? s.achieve ?? '',
          rankGrade: s.rankGrade ?? s.rank ?? '', 
          studentCnt: s.studentCnt ?? s.count ?? ''
        })));
      }).catch((err) => {
        console.log("성적표 읽기 오류", err);
        setMsg('성적표를 읽지 못했어요 · 표에 직접 입력해 주세요');
      }).finally(() => {
        setLoading(false);
        if (fileRef.current) fileRef.current.value = ''; // 같은 파일 다시 올릴 수 있게
      });
  };

  // 저장
  const save = () => {
    const list = rows.filter((r) => r.subject.trim()); //과목명 있는 줄만
    if(list.length == 0) {
      setMsg('과목을 하나 이상 입력해 주세요');
      return;
    }
    const body = list.map((r) => {
      const etc = r.subjectType === ETC_TYPE; // 등급 없는 과목은 점수 칸 비움
      return {
        schoolGrade,
        semester,
        subject: r.subject.trim(),
        subjectType: r.subjectType || null,
        credit: toNum(r.credit),
        rawScore: etc ? null : toNum(r.rawScore),
        subjectAvg: etc ? null : toNum(r.subjectAvg),
        achievement: r.achievement || null,
        rankGrade: etc ? null : toNum(r.rankGrade),
        studentCnt: etc ? null : toNum(r.studentCnt)
      };
    });

  kaxios(token, setToken).post('/mypage/score/naesin/write', body)
    .then(() => navigate('/mypage/grade'))
    .catch((err) => {
      console.log("성적 저장 오류", err)
      setMsg('저장하지 못했어요 · 이미 등록한 학년·학기인지 확인해 주세요');
    });
  };



  
  if (view === 'mock') return <MyPageGradeRegMock />;
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb-row">
            <span className="cm-crumb">마이페이지</span>
            <a className="cm-back">← 성적 목록</a>
          </div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M15 4l5 5L9 20H4v-5z" />
                <path d="M15 4l5 5L9 20H4v-5zM13 6l5 5" />
              </svg>
            </span>
            <h1>성적 입력</h1>
            <button className="cm-guide-btn" data-page="GRADE_REG" type="button" onClick={() => setModal('GuideModal')}>
              <b>?</b>
              {' '}이용 방법
            </button>
          </div>
        </div>
        <div className="cm-seg" role="tablist">
          <button aria-selected="true" className="cm-on" role="tab" type="button">고등 내신</button>
          <button aria-selected="false" role="tab" type="button"
            onClick={()=>navigate('/mypage/grade/reg?type=MOCK')}>모의고사 · 수능</button>
        </div>
        <div className="cm-dropzone cm-inline">
          <div>
            <b>성적표 찍어서 올리기</b>
            {fileName ? (
              <div className='cm-small'>
                {fileName}{loading ? '· 읽는 중…' : ' · 아래 표를 확인하고 틀린 칸은 고쳐 주세요'}
              </div>
          ) : (
            <div className="cm-small cm-muted">사진이나 PDF를 올리면 아래 표가 자동으로 채워져요 · 잘못 읽힌 칸은 바로 고치면 돼요 · 없으면 표에 직접 입력</div>
          )}
          </div>
          <button className="cm-btn cm-sm cm-dark"
            type="button" disabled={loading}
            onClick={() => fileRef.current?.click()}>
              사진 · 파일 올리기</button>
          <input ref={fileRef} type="file" accept='image/*,.pdf' hidden onChange={upload}/>
        </div>
        <div className="cm-form-grid cm-g3">
          <div className="cm-field">
            <label htmlFor="gr-y">학년</label>
            <select className="cm-input" id="gr-y" value={schoolGrade}
              onChange={(e) => setSchoolGrade(Number(e.target.value))}>
              <option value={1}>1학년</option>
              <option value={2}>2학년</option>
              <option value={3}>3학년</option>
            </select>
          </div>
          <div className="cm-field">
            <label htmlFor="gr-s">학기</label>
            <select id="gr-s" className="cm-input" value={semester}
              onChange={(e) => setSemester(Number(e.target.value))}>
              <option value={1}>1학기</option>
              <option value={2}>2학기</option>
            </select>
          </div>          
          <div className="cm-field">
            <label htmlFor="gr-k">성적 구분</label>
            <select id="gr-k" className="cm-input">
              <option>학기 성적 (성적표)</option>
            </select>
          </div>
        </div>
        {msg && <p className="cm-small" style={{ color: 'var(--cm-pt-d)' }}>{msg}</p>}
        <p className="cm-hint-box">2025년 고1부터 내신은 5등급제(석차등급 1~5)와 성취도(A~E)를 함께 받아요. 학기말 성적표(학생부)에 있는 값을 그대로 옮겨 적어 주세요.</p>
        <div className="cm-tablebox">
          <table>
            <thead>
              <tr>
                <th>과목</th>
                <th>과목 구분</th>
                <th>학점</th>
                <th>원점수</th>
                <th>과목 평균</th>
                <th>성취도</th>
                <th>석차등급</th>
                <th>수강자 수</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const etc = r.subjectType === ETC_TYPE; // 등급 없는 과목인지
                
                return(
                <tr key={r.id}>
                  {/* 과목명 */}
                  <td>
                    <input className="cm-input cm-xs" style={{ width: "110px" }} placeholder="과목명"
                      value={r.subject}
                      onChange={(e) => changeRow(r.id, 'subject', e.target.value)} />
                  </td>
                  {/* 과목 구분 */}
                  <td>
                    <select className="cm-input cm-xs" style={{ width: "150px" }} value={r.subjectType}
                      onChange={(e) => changeRow(r.id, 'subjectType', e.target.value)}>
                      <option value="" disabled>-</option>
                      <option>보통교과</option>
                      <option>{ETC_TYPE}</option>
                    </select>
                  </td>
                  {/* 학점 */}
                  <td>
                    <input className="cm-input cm-xs" style={{ width: "52px" }}
                      value={r.credit}
                      onChange={(e) => changeRow(r.id, 'credit', e.target.value)} />
                  </td>
                  {/* 원점수 */}
                  <td>
                    {etc ? (
                      <span className="cm-muted">—</span>
                    ) : (
                      <input className="cm-input cm-xs" style={{ width: "64px" }}
                        value={r.rawScore}
                        onChange={(e) => changeRow(r.id, 'rawScore', e.target.value)} />
                    )}
                  </td>
                  {/* 과목 평균 */}
                  <td>
                    {etc ? (
                      <span className="cm-muted">—</span>
                    ) : (
                      <input className="cm-input cm-xs" style={{ width: "64px" }}
                        value={r.subjectAvg}
                        onChange={(e) => changeRow(r.id, 'subjectAvg', e.target.value)} />
                    )}
                  </td>
                  {/* 성취도 */}
                  <td>
                    <select className="cm-input cm-xs" style={{ width: "62px" }} value={r.achievement}
                      onChange={(e) => changeRow(r.id, 'achievement', e.target.value)}>
                      <option value="" disabled>-</option>
                      <option>A</option>
                      <option>B</option>
                      <option>C</option>
                      <option>D</option>
                      <option>E</option>
                    </select>
                  </td>
                  {/* 석차등급 */}
                  <td>
                    {etc ? (
                      <span className="cm-muted">—</span>
                    ) : (
                      <select className="cm-input cm-xs" style={{ width: "56px" }} value={r.rankGrade}
                        onChange={(e) => changeRow(r.id, 'rankGrade', e.target.value)}>
                        <option value="" disabled>-</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                        <option value="5">5</option>
                      </select>
                    )}
                  </td>
                  {/* 수강자 수 */}
                  <td>
                    {etc ? (
                      <span className="cm-muted">—</span>
                    ) : (
                      <input className="cm-input cm-xs" style={{ width: "64px" }}
                        value={r.studentCnt}
                        onChange={(e) => changeRow(r.id, 'studentCnt', e.target.value)} />
                    )}
                  </td>
                  {/* 줄 삭제 */}
                  <td>
                    <button className="cm-btn cm-xs cm-ghost" aria-label="과목 빼기" type="button"
                      onClick={() => removeRow(r.id)}>✕</button>
                  </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <button className="cm-textlink" style={{ alignSelf: "flex-start" }} type="button">+ 과목 추가</button>
        <div className="cm-card cm-note cm-between">
          <span className="cm-small">저장하면 내신 상담 · 목표 학교 판정에 바로 쓰여요</span>
          <div className="cm-row">
            <a className="cm-btn" onClick={() => navigate(-1)}>취소</a>
            <button className="cm-btn cm-primary" type="button"
              onClick={save}>저장</button>
          </div>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
