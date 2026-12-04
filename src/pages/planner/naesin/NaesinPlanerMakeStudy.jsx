import { useEffect, useState } from 'react';
import Modal from '../../../components/common/Modal';
import { naesinMake1Atom, naesinMake2Atom, tokenAtom } from '../../../atoms';
import { useAtom } from 'jotai/react';
import { kaxios } from '../../../config';


/**
 * 내신 플랜 만들기 2단계 · 내가 하는 학습 (9번)
 * URL: /naesinPlaner/make/study
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */

const CHIP_LIST = [
  { chip: "+ 교과서" },
  { chip: "+ 학교 프린트" },
  { chip: "+ 부교재" },
  { chip: "+ 자습서" },
];
const STEPS_LIST = [
  { no: "1", title: "기간 · 범위 넣기", desc: "시험 날짜와 범위, 공부할 교재를 넣어요." },
  { no: "2", title: "AI 정리 확인", desc: "AI가 나눈 할 일을 확인하고 고쳐요." },
  { no: "3", title: "저장", desc: "저장하면 주간 플랜으로 바로 시작해요." },
];
const CHIP_LIST_M = [
  { on: true, background: "#d98fa8", chip: "국어" },
  { on: false, background: "#a99bd6", chip: "영어" },
  { on: false, background: "#8aa3d9", chip: "수학" },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 플랜 만들기, 이렇게 써요 이 화면에 */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">플랜 만들기, 이렇게 써요</h2>
          <p className="gd-sub">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="gd-steps">
            {STEPS_LIST.map((it, i) => (
              <li key={i}>
                <span className="gd-no">{it.no}</span>
                <div>
                  <b>{it.title}</b>
                  <div className="gd-desc">{it.desc}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="gd-note">안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.</p>
          <div className="gd-foot">
            <label className="gd-check">
              <input type="checkbox" />
              {' '}다시 보지 않기
            </label>
            <button className="cm-btn cm-primary" onClick={onClose}>시작하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 시험 범위 · 교재 목차 사진을 올려 주세요 교재 목차나 시험 범위표 */
function PhotoModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog pl-wide cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>시험 범위 · 교재 목차 사진을 올려 주세요</h3>
          <p className="cm-sub">교재 목차나 시험 범위표, 인강 강의 목록을 찍은 사진이면 돼요. AI가 항목 이름과 위치를 읽어서 시험 범위 칸을 채워 줘요. 안 올려도 플랜은 만들어져요.</p>
          <div className="pl-lbl" style={{ marginTop: "0" }}>어떤 사진인가요?</div>
          <div className="pl-chips">
            <span className="pl-chip cm-on">교재 목차 (한 권)</span>
            <span className="pl-chip">시험 범위표 (여러 과목)</span>
          </div>
          <div className="pl-lbl">어떤 교재의 목차인가요?</div>
          <div className="pl-chips" style={{ marginBottom: "8px" }}>
            {CHIP_LIST_M.map((it, i) => (
              <span key={i} className={`pl-chip${it.on ? ' cm-on' : ''}`}>
                <span className="cm-dot" style={{ background: it.background }}></span>
                {it.chip}
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <select className="cm-input" style={{ flex: 1 }} defaultValue="0">
              <option value="0">교과서 문학 전범위</option>
              <option value="1">문학 표현상 특징 특강</option>
              <option value="-1">+ 새 교재로 넣기</option>
            </select>
          </div>
          <div className="pl-lbl">
            올린 사진{' '}
            <span className="cm-muted" style={{ fontWeight: 500 }}>0장 · 한 번에 최대 10장</span>
          </div>
          <label className="pl-drop">
            <input accept="image/*" multiple style={{ display: "none" }} type="file" />
            {' '}
            <b>사진을 끌어다 놓거나 [사진 고르기]를 눌러 주세요</b>
            <span className="cm-muted" style={{ fontSize: "12px" }}>JPG · PNG · 장당 10MB까지 · 휴대폰에서는 바로 찍을 수 있어요</span>
            {' '}
            <span className="cm-btn cm-sm cm-btn-outline" style={{ marginTop: "6px" }}>사진 고르기</span>
          </label>
          <div style={{ marginTop: "8px" }}>
            <span className="cm-small-link" style={{ fontSize: "12.5px", color: "var(--muted)" }}>사진이 없으면 예시 사진으로 해 보기</span>
          </div>
          <div className="pl-ok" style={{ marginTop: "12px" }}>잘 찍는 법 · 목차나 범위표가 한 장에 다 보이게, 글자가 흐리지 않게 찍어 주세요. 읽은 내용이 틀리면 다음 화면에서 고칠 수 있어요.</div>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary" disabled style={{ opacity: ".5", cursor: "default" }}>AI로 읽기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 화면 상태: review */
function NaesinPlanerMakeStudyReview() {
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
                AI가 이렇게 정리했어요
              </h1>
              <button className="cm-helpbtn">
                <span className="cm-qicon">?</span>
                이용 방법
              </button>
            </div>
            <p>
              내용이 다르면 [고치기]를 누르거나, 아래에 말로 적어 바로 더할 수 있어요 ·{' '}
              <span className="ai-rep" data-ai-key="fill-naesin-sum">⚑ AI 오류 신고</span>
            </p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", marginBottom: "4px" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-done">✓</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 500 }}>기간·목표시험</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--accent)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-on">2</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 650 }}>내가 하는 학습</div>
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
          <div className="cm-flex-between">
            <div>
              <span className="cm-dot" style={{ background: "#d98fa8" }}></span>
              <b style={{ fontSize: "16px" }}>국어</b>
              {' '}
              <span className="cm-muted" style={{ marginLeft: "6px" }}>교재 2개</span>
            </div>
            <span className="cm-small-link">고치기</span>
          </div>
          <table className="pl-table" style={{ marginTop: "8px" }}>
            <tbody>
              <tr>
                <th style={{ width: "120px" }}>종류</th>
                <th>교재 · 자료</th>
                <th>시험 범위</th>
                <th style={{ width: "140px" }}>목차</th>
              </tr>
              <tr>
                <td>
                  <span className="cm-badge">교과서·개념서</span>
                </td>
                <td>
                  <b>교과서 문학 전범위</b>
                </td>
                <td>p.73~130</td>
                <td>
                  <span className="cm-muted">없음</span>
                </td>
              </tr>
              <tr>
                <td>
                  <span className="cm-badge">인강</span>
                </td>
                <td>
                  <b>문학 표현상 특징 특강</b>
                </td>
                <td>1~12강</td>
                <td>
                  <span className="cm-muted">없음</span>
                </td>
              </tr>
              <tr>
                <td>
                  <span className="cm-badge">바라는 점</span>
                </td>
                <td colSpan="3">문학 갈래 비교 복습 주 1회 · 학교 문학 숙제</td>
              </tr>
            </tbody>
          </table>
          <span className="pl-chip cm-dashed" style={{ marginTop: "10px" }}>+ 항목 직접 추가</span>
        </div>
        <div className="cm-card">
          <div className="cm-flex-between">
            <div>
              <span className="cm-dot" style={{ background: "#a99bd6" }}></span>
              <b style={{ fontSize: "16px" }}>영어</b>
              {' '}
              <span className="cm-muted" style={{ marginLeft: "6px" }}>교재 2개</span>
            </div>
            <span className="cm-small-link">고치기</span>
          </div>
          <table className="pl-table" style={{ marginTop: "8px" }}>
            <tbody>
              <tr>
                <th style={{ width: "120px" }}>종류</th>
                <th>교재 · 자료</th>
                <th>시험 범위</th>
                <th style={{ width: "140px" }}>목차</th>
              </tr>
              <tr>
                <td>
                  <span className="cm-badge">교과서·개념서</span>
                </td>
                <td>
                  <b>교과서 본문 암기</b>
                </td>
                <td>매일 1회</td>
                <td>
                  <span className="cm-muted">없음</span>
                </td>
              </tr>
              <tr>
                <td>
                  <span className="cm-badge">교과서·개념서</span>
                </td>
                <td>
                  <b>영단어 50개 암기</b>
                </td>
                <td>매일</td>
                <td>
                  <span className="cm-muted">없음</span>
                </td>
              </tr>
              <tr>
                <td>
                  <span className="cm-badge">바라는 점</span>
                </td>
                <td colSpan="3">단어 암기 주 5회 · 학교 영어 숙제</td>
              </tr>
            </tbody>
          </table>
          <span className="pl-chip cm-dashed" style={{ marginTop: "10px" }}>+ 항목 직접 추가</span>
        </div>
        <div className="cm-card">
          <div className="cm-flex-between">
            <div>
              <span className="cm-dot" style={{ background: "#8aa3d9" }}></span>
              <b style={{ fontSize: "16px" }}>수학</b>
              {' '}
              <span className="cm-muted" style={{ marginLeft: "6px" }}>교재 3개</span>
            </div>
            <span className="cm-small-link">고치기</span>
          </div>
          <table className="pl-table" style={{ marginTop: "8px" }}>
            <tbody>
              <tr>
                <th style={{ width: "120px" }}>종류</th>
                <th>교재 · 자료</th>
                <th>시험 범위</th>
                <th style={{ width: "140px" }}>목차</th>
              </tr>
              <tr>
                <td>
                  <span className="cm-badge">문제집</span>
                </td>
                <td>
                  <b>쎈 수학1 시험범위</b>
                </td>
                <td>p.86~190</td>
                <td>
                  <span className="cm-muted">없음</span>
                </td>
              </tr>
              <tr>
                <td>
                  <span className="cm-badge">교과서·개념서</span>
                </td>
                <td>
                  <b>이차함수 그래프 개념+점검</b>
                </td>
                <td>3/3 완료</td>
                <td>
                  <span className="cm-muted">없음</span>
                </td>
              </tr>
              <tr>
                <td>
                  <span className="cm-badge">문제집</span>
                </td>
                <td>
                  <b>1단원 오답 복습</b>
                </td>
                <td>약점 1위</td>
                <td>
                  <span className="cm-muted">없음</span>
                </td>
              </tr>
              <tr>
                <td>
                  <span className="cm-badge">바라는 점</span>
                </td>
                <td colSpan="3">이차함수 그래프 오답 복습 · 학교 수학 숙제</td>
              </tr>
            </tbody>
          </table>
          <span className="pl-chip cm-dashed" style={{ marginTop: "10px" }}>+ 항목 직접 추가</span>
        </div>
        <div className="pl-note">교재별 시간은 따로 받지 않아요. 3단계 과목 간 시간 배분에 맞춰 AI가 나누고, 위에 적은 바라는 점을 반영해요.</div>
        <div className="cm-card">
          <b>말로 고치거나 더 넣기 (선택)</b>
          <textarea className="cm-input" placeholder="예) 영어: 수능 듣기 교재 추가" rows="2" style={{ marginTop: "8px" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "8px" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <button className="cm-btn cm-sm cm-btn-outline">사진 올리기</button>
              <span className="cm-muted" style={{ fontSize: "12px" }}>교재 목차나 시험 범위표 사진을 올리면 AI가 범위로 더해 줘요</span>
            </span>
            <button className="cm-btn cm-sm cm-btn-outline">반영하기</button>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "14px" }}>
          <button className="cm-btn cm-btn-outline">이전</button>
          <button className="cm-btn cm-primary">다음 · 일정·시간배분</button>
        </div>
      </div>
    </>
  );
}

export default function NaesinPlanerMakeStudy() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [token, setToken] = useAtom(tokenAtom)
  const [naesinMake1, setNaesinMake1] = useAtom(naesinMake1Atom)
  const [naesinMake2, setNaesinMake2] = useAtom(naesinMake2Atom)
  const [text, setText] = useState('')
  const [form, setForm] = useState({
    planType:'NAESIN',
    subject:["KOR","ENG","MATH"],
    text:'',
    selectedSubjects:''
  })

  const subList = [
    { code: "KOR", background: "#d98fa8", subtab: "국어" },
    { code: "ENG", background: "#a99bd6", subtab: "영어" },
    { code: "MATH", background: "#8aa3d9", subtab: "수학" },
  ];
  
  const subtabList = subList.filter(s => (naesinMake1?.subjects ?? []).includes(s.code));
  const [currentSubject, setCurrentSubject] = useState(subtabList[0]?.code)
  const fill = () => {
    const payload = {
      planType: 'NAESIN',
      selectedSubjects: naesinMake1.subjects,
      fallbackSubject: currentSubject,
      text,
    };
    console.log(payload)
    kaxios(token,setToken).post('/naesinPlaner/fill', payload)
        .then(res=>{
          console.log(res)
        })
        .catch(err=>{
          console.log(err)
        })
  };

  useEffect(() => {
    console.log(form);
  }, [form]);

  const [books, setBooks] = useState({
    KOR:  { rows: [{ bookKind: '교과서·개념서', title: '', range: '' }], wish: '' },
    ENG:  { rows: [{ bookKind: '교과서·개념서', title: '', range: '' }], wish: '' },
    MATH: { rows: [{ bookKind: '교과서·개념서', title: '', range: '' }], wish: '' },
  })

    useEffect(() => {
    console.log(books);
  }, [books]);

  const cur = books[currentSubject] ?? { rows: [], wish: '' }  // 지금 펼친 공책
  const meta = subList.find(s => s.code === currentSubject)   // 이름, 색  

  const exam = naesinMake1?.exam
  const subjectExam = exam?.subjects?.find(s => s.subjectCode === currentSubject)

  const updateRow = (i, field, value) => {
    setBooks(prev => ({
      ...prev,
      [currentSubject]: {
        ...prev[currentSubject],
        rows: prev[currentSubject].rows.map((r, idx) =>
          idx === i ? { ...r, [field]: value } : r      // i번째 줄만 새 객체로 바꿈
        ),
      },
    }))
  }

let examText = null
if (exam?.name && subjectExam) {
  const d = new Date(subjectExam.examDate)                 // 'YYYY-MM-DD' (UTC로 읽힘)
  const t = new Date(new Date().toISOString().slice(0, 10)) // 오늘 날짜(UTC 기준)
  const diff = Math.round((d - t) / (1000 * 60 * 60 * 24))
  const day = ['일','월','화','수','목','금','토'][d.getUTCDay()]
  examText = `${exam.name} ${d.getUTCMonth() + 1}/${d.getUTCDate()} (${day}) · ${diff === 0 ? 'D-DAY' : `D-${diff}`}`
}

  const view = 'main'; // 더미 — [정리본 받기]를 누르면 'review'(AI 정리본) 화면
  if (view === 'review') return <NaesinPlanerMakeStudyReview />;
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
                시험 범위와 공부 자료
              </h1>
              <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
                <span className="cm-qicon">?</span>
                이용 방법
              </button>
            </div>
            <p>학교에서 나온 시험 범위와 따로 하는 교재·인강을 알려 주면 분량을 짤 때 참고해요</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", marginBottom: "4px" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-done">✓</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 500 }}>기간·목표시험</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--accent)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-on">2</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 650 }}>내가 하는 학습</div>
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
          <div className="cm-flex-between">
            <div>
              <b style={{ fontSize: "16px" }}>한 번에 적기</b>
              {' '}
              <span className="cm-muted" style={{ fontSize: "12.5px", marginLeft: "6px" }}>과목 구분 없이 적어도 AI가 과목별 칸으로 나눠 채워요</span>
            </div>
            <span className="cm-badge cm-badge-soft">가장 빠른 방법</span>
          </div>
          <textarea className="cm-input" placeholder="예) 국어: 문학 교과서 4~6단원, 문학 인강 13~30강
            영어: 교과서 본문 1~3과, 단어장 Day 1~20
            수학: 쎈 수학1 p.110~190, 수학 인강" rows="3" style={{ marginTop: "10px" }} 
            value={text}
             onChange={(e) => setText(e.target.value)}/>
          <div className="cm-flex-between" style={{ marginTop: "8px" }}>
            <span className="cm-muted" style={{ fontSize: "12px" }}>과목 · 교재 이름 · 앞으로 할 범위(단원·쪽수) 순서로 적으면 잘 나눠요 · 요일·시간·마감은 아래 '바라는 점'에 적어요</span>
            <button className="cm-btn cm-sm cm-primary" onClick={fill}>AI로 칸 채우기</button>
          </div>
        </div>
        <div className="pl-subtabs" style={{ marginTop: "18px" }}>
          {subtabList.map((it, i) => (
            <div key={it.code}
                className={`pl-subtab${it.code === currentSubject ? ' cm-on' : ''}`}
                onClick={() => setCurrentSubject(it.code)}>
              <span className="cm-dot" style={{ background: it.background }}></span>
              {it.subtab}
              <span className="pl-cnt">{it.cnt}</span>
            </div>
          ))}
        </div>

        {/* 시험 범위 넣는 것 이거 과목별로 해야됨 */}
        <div className="cm-card">
          <div className="cm-flex-between">
            <div>
              <span className="cm-dot" style={{ background: meta.background }}></span>
              <b style={{ fontSize: "17px" }}>{meta.subtab}</b>
              {' '}
              {examText && (
                <span className="cm-muted" style={{ marginLeft: "6px" }}>{examText}</span>
              )}                      
            </div>
              <span className="cm-muted">교재 {cur.rows.length}개</span>
          </div>
          {
            
          }
          <div className="pl-books" data-bk="naesin-국어">
            <div className="cm-muted" style={{ fontSize: "12.5px", marginBottom: "8px" }}>
              시험 범위에는{' '}
              <b>이미 끝낸 부분은 빼고, 앞으로 할 범위</b>
              만 적어요 · 모르면 비워 둬도 돼요
            </div>
            <div className="pl-bk pl-bk-head">
              <span>종류</span>
              <span>교재 · 자료 이름</span>
              <span>시험 범위 (단원 · 쪽수)</span>
              <span>목차</span>
              <span></span>
            </div>
            {cur.rows.map((row, i) => (
              <div className="pl-bk">
                <select className="cm-input" defaultValue="교과서·개념서">
                  <option>교과서·개념서</option>
                  <option>문제집</option>
                  <option>프린트</option>
                  <option>인강</option>
                </select>
                <div className="pl-bk-name">
                  <input className="cm-input" 
                    placeholder="교재 이름 (목록에서 고르거나 직접 입력)"
                    value={row.title ?? ''}
                     onChange={e => updateRow(i, 'title', e.target.value)}/>
                    
                </div>
                <input className="cm-input" placeholder="예) 3~5단원 · p.60~110"
                  value={row.range ?? ''}
                  onChange={e => updateRow(i, 'range', e.target.value)}/>
                <button className="pl-tocbtn" onClick={() => setModal('PhotoModal')}>사진 올리기</button>
                <span className="cm-small-link" style={{ color: "var(--bad)", textAlign: "center" }}>삭제</span>
              </div>
            ))}
            <datalist>
              <option value="교과서"></option>
              <option value="학교 프린트"></option>
              <option value="비문학 부교재"></option>
              <option value="자습서"></option>
            </datalist>
            <div className="pl-bk-add">
              {CHIP_LIST.map((it, i) => (
                <span key={i} className="pl-chip">{it.chip}</span>
              ))}
              <span className="pl-chip cm-dashed">+ 직접 추가</span>
              <span className="pl-chip cm-dashed">목차 사진으로 추가</span>
            </div>
          </div>
          <div className="pl-lbl" style={{ marginTop: "16px" }}>플랜에 바라는 점 · 요일 · 시간 · 그 밖에 하는 공부 (선택)</div>
          <textarea className="cm-input" placeholder="예) 한 번에 1시간쯤씩 · 12/1까지 문학은 한 번 다 돌리고 싶어요 · 인강은 화·목에 들어요 · 학교 숙제" rows="2" defaultValue="문학 갈래 비교 복습 주 1회 · 학교 문학 숙제" />
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "6px" }}>
            하고 싶은 요일·시간, 한 번에 하는 양, 끝내고 싶은 시점, 고정된 인강 일정을 말로 적어 주세요. 비워 두면 AI가 시간 배분에 맞춰 알아서 나눠요.
          </div>
          <div className="cm-flex-between" style={{ marginTop: "16px" }}>
            <span></span>
            <button className="cm-btn cm-sm cm-btn-outline">다음 과목 · 영어 →</button>
          </div>
        </div>
        <div style={{ background: "var(--info-bg)", borderRadius: "12px", padding: "12px 14px", fontSize: "12.5px", color: "var(--muted)", margin: "14px 0" }}>
          국어·영어·수학 모두 1학기 기말 성적이 입력돼 있어요 (영어는 약점 분석이 아직 없어요)
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button className="cm-btn cm-btn-outline">이전</button>
          <button className="cm-btn cm-primary">정리본 받기</button>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PhotoModal' && <PhotoModal onClose={() => setModal(null)} />}
    </>
  );
}
