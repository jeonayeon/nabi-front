import { useState, useEffect, useRef } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { useSearchParams, useNavigate } from 'react-router-dom';

/**
 * 성적 입력 (?type=SCHOOL/MOCK)
 * URL: /mypage/grade/reg
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const ETC_TYPE = "체육·예술·과탐실험"; // 등급 없는 과목 구분
const ABS_AREAS = ['영어', '한국사', '제2외국어']; // 절대평가 - 표준점수, 백분위 없음
const HALF_AREAS = ['한국사', '통합사회', '통합과학', '제2외국어']; // 50점 만점

// 숫자 전용 입력칸
// type="number"  브라우저가 다른 문자 입력 자체를 막음
const NumInput = ({ value, max, onChange, width = '64px' }) => (
  <input type="number" className="cm-input cm-xs my-num" style={{ width }}
    min="0" max={max} step="any"
    value={value ?? ''}
    onKeyDown={(e) => { if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault(); }}
    onWheel={(e) => e.currentTarget.blur()}   // 마우스 휠로 숫자 바뀌는 것 방지
    onChange={(e) => {
      const v = e.target.value;
      if (v !== '' && max != null && Number(v) > max) return; // 만점 넘으면 무시
      onChange(v);
    }} />
);

const AREA_LIST = ['국어', '수학', '영어', '한국사', '통합사회', '통합과학', '제2외국어']; // 영역 고정 목록

// 과목 이름 → 과목 코드 (DB subject 테이블: KOREAN, MATH, ENGLISH)
// "수학Ⅰ", "확률과 통계", "문학"처럼 세부 과목 이름에 들어 있는 글자로 큰 과목을 정함
// 국어·수학·영어가 아니면 null (통합사회, 물리학 등)
const SUBJECT_KEYS = [
  // 영어를 맨 먼저 봄 → "영어 독해와 작문"(작문), "영미 문학 읽기"(문학)가 국어로 잡히지 않게
  { code: 'ENGLISH', keys: ['영어', '영미'] },
  { code: 'MATH',    keys: ['수학', '대수', '미적분', '확률', '통계', '기하'] },
  { code: 'KOREAN',  keys: ['국어', '문학', '독서', '화법', '작문', '언어', '매체', '고전'] },
];

// [제2외국어] 추가: 이름에 "국어"·"작문" 등이 들어 있어도 국어가 아닌 과목 (중국어 → "국어"가 들어 있음)
const FOREIGN_KEYS = ['중국어', '일본어', '독일어', '프랑스어', '스페인어', '러시아어', '아랍어', '베트남어', '한문'];

const subjectCodeOf = (name) => {
  const n = (name ?? '').replace(/\s/g, ''); // 띄어쓰기 지우기 → "확률과 통계"도 "확률과통계"로 비교
  // [제2외국어] 추가: 영어·수학이 아니고 제2외국어 · 한문이면 국영수 아님 (국어로 잘못 잡히지 않게)
  if (!/영어|영미|수학|대수|미적분|확률|통계|기하/.test(n) && FOREIGN_KEYS.some((k) => n.includes(k))) return null;
  const hit = SUBJECT_KEYS.find((s) => s.keys.some((k) => n.includes(k))); // 글자가 하나라도 들어 있는 첫 과목
  return hit ? hit.code : null;
};

// 표 빈 줄 하나
const newRow = () => ({
  id: Date.now() + Math.random(),
  subject: "", subjectType: "", credit: "",
  rawScore: "", subjectAvg: "", achievement: "", rankGrade: "", studentCnt: "",
});

// 모의고사 빈 줄 하나
const newMockRow = (area = '') => ({
  id: Date.now() + Math.random(),
  area, elective:'', rawScore:'', stdScore:'', percentile:'', grade:'',
});

// 기본 6영역
const mockRows = () =>
  ['국어', '수학', '영어', '한국사', '통합사회', '통합과학'].map((a) => newMockRow(a));

// 값 없는 칸 - 입력칸 글자 시작 위치에 맞춰 왼쪽 정렬
const Dash = ({ w }) => (
  <span className="cm-muted" style={{ display: 'inline-block', width: w, textAlign: 'left', paddingLeft: '10px', boxSizing: 'border-box' }}>—</span>
);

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
  const [modal, setModal] = useState(null);

  const navigate = useNavigate();
  const [token, setToken] = useAtom(tokenAtom);
  const fileRef = useRef();

  const [params] = useSearchParams();
  // 있으면 보기 수정 모드
  const mockId = params.get('mockId');
  // 값이 있으면 true, 없으면 false
  const isEdit = !!mockId;

  const [examName, setExamName] = useState(''); // 시험 이름
  const [examDate, setExamDate] = useState(''); // 시험 날짜
  const [org, setOrg] = useState(''); // 시행 기관
  const [mockGrade, setMockGrade] = useState(1); // 학년
  const [rows, setRows] = useState(mockRows()); // 표
  const [examKind, setExamKind] = useState('MOCK'); // 시험 종류
  const [loading, setLoading] = useState(false); // 사진 읽는 중
  const [msg, setMsg] = useState(''); // 안내 문구
  const [fileName, setFileName] = useState(''); // 올린 파일 이름

  // 처음 불러온 영역 기억
  const [origin, setOrigin] = useState([]);
  // 삭제 한번 더 확인
  const [confirmDel, setConfirmDel] = useState(false);
  // 수정 버튼 눌렀는지
  const [editing, setEditing] = useState(false);
  // 상세 보기 상태(입력 잠금)
  const readOnly = isEdit && !editing;

  // 취소할 때 원래 값으로 되돌리기 위해
  // 서버 과목 → 표 한 줄
  const toRow = (a) => ({
    id: a.areaScoreId,
    areaScoreId: a.areaScoreId,
    area: a.area ?? '',
    elective: a.elective ?? '',
    rawScore: a.rawScore ?? '',
    stdScore: a.stdScore ?? '',
    percentile: a.percentile ?? '',
    grade: a.grade ?? '',
  });  
  
  // 서버 값으로 시험 정보 채우기 (불러올때, 취소할떄 사용)
  const fillinfo = (f) => {
    setExamName(f.examName ?? '');
    setExamDate(f.examDate ?? '');
    setOrg(f.org ?? '');
    setMockGrade(f.schoolGrade ?? 1);
    setExamKind(f.examKind ?? 'MOCK');    
  };

  // 수정 모드면 기존 성적 불러와서 표 채우기
  useEffect(() => {
    if(!token || !mockId) return;
    kaxios(token, setToken).get(`/mypage/score/mock/${mockId}`)
      .then((res) => {
        const  list = res.data;
        setOrigin(list);
        if(list[0]) fillinfo(list[0]);      
        setRows(list.map(toRow));
      })
      .catch((err) => console.log('모의고사 불러오기 오류', err));
  }, [token, mockId])

  // 표 칸 하나 바꾸기
  const changeMockRow = (id, key, value) => 
    setRows(rows.map((r) => (
      r.id === id ? {...r, [key]: value} : r )));

  const addRow = () => setRows([...rows, newMockRow()]);
  const removeRow = (id) => setRows(rows.filter((r) => r.id !== id));
  
  const toNum = (v) => (
    v === '' || v === null || v === undefined ? null : Number(v));
  
  // 파일 업로드 → ai가 읽은 값으로 표 채움
  // 흐름 : 파일 선택 → 스프링에 보냄 → 스프링이 파이썬에 넘김 → ai가 성적표 읽어서 json으로 돌려줌 → 그 값으로 표 채움 
  const upload = (e) => {
    // 고른 파일 꺼내기(취소 → 끝)
    const file = e.target.files[0]
    if(!file) return;

    // 화면에 파일 이름 보여주기
    setFileName(file.name);
    
    // 서버에 보낼 상자 만들기
    const formData = new FormData();
    formData.append('file', file)
    formData.append('type', 'MOCK') // 파이썬 프롬프트 선택

    // 읽는 중 on, 이전 안내 문구 삭제
    setLoading(true);
    setMsg('');

    // 스프링에 보냄
    kaxios(token, setToken).post("/mypage/score/parse", formData)
      .then((res) => {
        // ai가 못 읽었거나 결과에 영역 목록이 없으면 → 안내하고 끝
        if(res.data.error || !res.data.subjects) {
          setMsg('성적표를 읽지 못했어요 · 표에 직접 입력해 주세요');
          return;
        }

        // 수능 성적표면 시행 기관을 평가원으로 자동 선택
        // ai 결과에 examKind: "SUNEUMG" 혹은 "MOCK" 알려줌
        if (res.data.examKind) setExamKind(res.data.examKind);
        if (res.data.examKind === 'SUNEUNG') {
          setOrg('평가원');
          setMockGrade(3);
        }
        if (res.data.examDate) setExamDate(res.data.examDate);
        if (res.data.org) setOrg(res.data.org);

        // ai 결과를 표 한 줄 모양으로 바꿔서 교체
        // ?? : 앞이 비어 있으면(null/undefined) 뒤 값을 씀 → 둘 다 없으면 빈칸('')
        setRows(res.data.subjects.map((s) => ({
          id: Date.now() + Math.random(), // 줄마다 겹치지 않는 번호 (key, 수정·삭제용)
          // 외국어·한문 관련 이름(제2외국어/한문, 일본어Ⅰ 등)이나 목록에 없는 이름 → 제2외국어로 통일
          area: (() => {
            const n = s.area ?? s.name ?? '';
            if (AREA_LIST.includes(n)) return n;
            return n ? '제2외국어' : '';
          })(),
          // 과목명: AI가 준 elective 우선, 없으면 이름이 '일본어Ⅰ'처럼 실제 과목명일 때만 사용
          elective: (() => {
            const n = s.area ?? s.name ?? '';
            if (s.elective) return s.elective;
            if (AREA_LIST.includes(n) || n.includes('외국어') || n.includes('한문')) return '';
            return n;
          })(),
          rawScore: s.rawScore ?? s.raw ?? '', // 원점수
          stdScore: s.stdScore ?? s.std ?? '', // 표준점수(영어, 한국사는 없음)
          percentile: s.percentile ?? '', // 백분위(영어, 한국사 없음)
          grade: s.grade ?? '', // 등급(1~9)
        })));
      }).catch((err) => {
        console.log('모의고사 성적표 읽기 오류', err);
        setMsg('성적표를 읽지 못했어요 · 표에 직접 입력해 주세요');
      }).finally(() => {
        // 성공이든 실패든 마지막에 항상 실행
        setLoading(false); // 읽는 중 끄기
        if(fileRef.current) fileRef.current.value = ''; // 같은 파일 다시 골라도 onChange가 되도록 비우기
      })
  }  

    // 삭제
    const remove = () => {
      kaxios(token, setToken).post(`/mypage/score/mock/delete/${mockId}`)
      .then(() => navigate('/mypage/grade', { state: { saved: '성적을 삭제했어요' } }))
      .catch((err) => console.log('모의고사 삭제 오류', err));       
    };
    
    // 수정 취소
    const cancelEdit = () => {
      setRows(origin.map(toRow));
      if(origin[0]) fillinfo(origin[0]);        
      setMsg('');
      setEditing(false);
    };
    
  // 저장
  // 흐름 : 입력 확인 → 표에서 영역 있는 줄만 고름 → 줄마다 시험 정보+점수 묶기 → 스프링에 보냄 → 성공하면 성적 목록으로 이동
  const save = () => {
    // 시험 이름 날짜 확인
    // 둘 다 꼭 있어야 하는 칸이라, 비어 있으면 보내지 않고 안내만 하고 끝
    // trim() : 앞뒤 공백 지우기 → 띄어쓰기만 넣은 경우도 빈칸으로 봄
    if(!examName.trim() || !examDate) {
      setMsg('시험 이름과 날짜를 입력해 주세요');
      return;
    }
    // 영역 이름이 있는 줄만 남김, 영역 추가로 만들고 비워 둔 줄은 저장X
    const list = rows.filter((r) => r.area.trim()); 
      if(list.length == 0) {
      setMsg('과목을 하나 이상 입력해 주세요');
      return;
    }

    // 원점수가 만점 넘는 줄 찾기
    const over = list.find((r) => r.rawScore !== '' && Number(r.rawScore) > (HALF_AREAS.includes(r.area) ? 50 : 100));
    if(over) {
      setMsg(`${over.area} 원점수가 만점을 넘었어요`);
      return;
    }

    // 줄 하나 → 서버에 보낼 모양
    const toBody = (r) => {
      const abs = ABS_AREAS.includes(r.area); // 절대평가는 표점·백분위 없음
      return {
        schoolGrade: mockGrade,
        examKind,
        examName: examName.trim(),
        examDate,
        org: org || null,
        area: r.area.trim(),
        elective: r.area === '제2외국어' ? (r.elective || null) : null,
        rawScore: toNum(r.rawScore),
        stdScore: abs ? null : toNum(r.stdScore),
        percentile: abs ? null : toNum(r.percentile),
        grade: toNum(r.grade),
      };
    };
    const api = kaxios(token, setToken);

    // 등록 모드
    if (!isEdit) {
      api.post('/mypage/score/mock/write', list.map(toBody))
        .then(() => navigate('/mypage/grade', { state: { saved: `${examName.trim()} 성적이 저장됐어요` } }))
        .catch((err) => {
          console.log('모의고사 저장 오류', err);
          setMsg('저장하지 못했어요 · 이미 등록한 시험(이름·날짜)인지 확인해 주세요');
        });
      return;
    }

    // 수정 모드 - 하나씩 차례로
    const jobs = [
      // 1. 시험 정보
      () => api.post(`/mypage/score/mock/modify/${mockId}`, {
        examName: examName.trim(), examDate, examOrg: org || null, schoolGrade: mockGrade, examKind,
      }),
      // 2. 지운 줄
      ...origin
        .filter((o) => !list.some((r) => r.areaScoreId === o.areaScoreId))
        .map((o) => () => api.post(`/mypage/score/mock/area/delete/${o.areaScoreId}`)),
      // 3. 새 줄
      ...list.filter((r) => !r.areaScoreId)
        .map((r) => () => api.post('/mypage/score/mock/area/write', { ...toBody(r), mockId: Number(mockId) })),
      // 4. 기존 줄 수정
      ...list.filter((r) => r.areaScoreId)
        .map((r) => () => api.post(`/mypage/score/mock/area/modify/${r.areaScoreId}`, toBody(r))),
    ];
    jobs.reduce((p, job) => p.then(job), Promise.resolve())
      .then(() => navigate('/mypage/grade', { state: { saved: `${examName.trim()} 성적을 수정했어요` } }))
      .catch((err) => {
        console.log('모의고사 수정 오류', err);
        setMsg('수정하지 못했어요 · 이미 등록한 시험(이름·날짜)인지 확인해 주세요');
      });
  };

  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb-row">
            <span className="cm-crumb">마이페이지</span>
          </div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M15 4l5 5L9 20H4v-5z" />
                <path d="M15 4l5 5L9 20H4v-5zM13 6l5 5" />
              </svg>
            </span>
            <h1>{!isEdit ? '성적 입력' : editing ? '성적 수정' : '성적 보기'}</h1>
            <button className="cm-guide-btn" data-page="GRADE_REG" type="button" onClick={() => setModal('GuideModal')}>
              <b>?</b>{' '}이용 방법
            </button>
            {!isEdit && (
              <a className="cm-back" style={{ marginLeft: 'auto', cursor: 'pointer' }}
                onClick={() => navigate('/mypage/grade')}>← 성적 목록</a>     
            )}
          </div>
        </div>

        {!isEdit && (
          <>
            {/* 탭 */}
            <div className="cm-seg" role="tablist">
              <button aria-selected="false" role="tab" type="button"
                onClick={() => navigate('/mypage/grade/reg?type="NAESIN"')}>고등 내신</button>
              <button aria-selected="true" className="cm-on" role="tab" type="button">모의고사 · 수능</button>
            </div>

            {/* 업로드 - 칸 전체 클릭 */}
            <div className="cm-dropzone cm-inline" style={{ cursor: loading ? 'default' : 'pointer' }}
              onClick={() => { if (!loading) fileRef.current?.click(); }}>
              <div>
                <b>모의고사 · 수능 성적표 찍어서 올리기</b>
                {fileName ? (
                  <div className="cm-small">
                    {fileName}{loading ? ' · 읽는 중…' : ' · 아래 표를 확인하고 틀린 칸은 고쳐 주세요'}
                  </div>
                ) : (
                  <div className="cm-small cm-muted">사진이나 PDF를 올리면 아래 표가 자동으로 채워져요 · 잘못 읽힌 칸은 바로 고치면 돼요 · 없으면 표에 직접 입력</div>
                )}
              </div>
            </div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,.pdf" hidden onChange={upload} />
          </>
        )}

        {/* 시험 정보 */}
        <fieldset disabled={readOnly} className={readOnly ? 'my-view' : ''} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>    
          <div className="cm-form-grid cm-g3">
            <div className="cm-field">
              <label htmlFor="mk-y">학년</label>
              <select id="mk-y" className="cm-input" value={mockGrade}
                onChange={(e) => setMockGrade(Number(e.target.value))}>
                <option value={1}>1학년</option>
                <option value={2}>2학년</option>
                <option value={3}>3학년</option>
              </select>
            </div>
            <div className="cm-field">
              <label htmlFor="mk-k">시험 종류</label>
              <select id="mk-k" className="cm-input" value={examKind}
                onChange={(e) => setExamKind(e.target.value)}>
                <option value="MOCK">모의고사</option>
                <option value="SUNEUNG">수능</option>
              </select>
            </div>
            <div className="cm-field">
              <label htmlFor="mk-o">시행 기관</label>
              <select id="mk-o" className="cm-input" value={org}
                onChange={(e) => setOrg(e.target.value)}>
                <option value="평가원">평가원</option>
                <option value="교육청">교육청</option>
                <option value="사설">사설</option>
              </select>
            </div>
            <div className="cm-field">
              <label htmlFor="mk-n">시험 이름</label>
              <input id="mk-n" className="cm-input" placeholder="예: 6월 모의평가"
                value={examName} onChange={(e) => setExamName(e.target.value)} />
            </div>
            <div className="cm-field">
              <label htmlFor="mk-d">시험 날짜</label>
              <input id="mk-d" type="date" className="cm-input"
                value={examDate} onChange={(e) => setExamDate(e.target.value)} />
            </div>
          </div>
        </fieldset>
        <p className="cm-hint-box">모의고사는 내신과 달리 9등급제 그대로예요. 영어 · 한국사는 절대평가라 원점수와 등급만 넣어요.</p>

        {/* 영역별 성적 */}
        <fieldset disabled={readOnly} className={readOnly ? 'my-view' : ''} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
          <div className="cm-tablebox my-score-table">
            <table>
              <thead>
                <tr>
                  <th>영역</th>
                  <th>원점수</th>
                  <th>표준점수</th>
                  <th>백분위</th>
                  <th>등급</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const abs = ABS_AREAS.includes(r.area);             // 절대평가 → 표점·백분위 없음
                  const max = HALF_AREAS.includes(r.area) ? 50 : 100; // 만점
                  return (
                    <tr key={r.id}>
                      {/* 영역 (+ 제2외국어면 과목명) */}
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                          <select className="cm-input cm-xs" style={{ width: "110px" }}
                            value={r.area}
                            onChange={(e) => changeMockRow(r.id, 'area', e.target.value)}>
                            <option value="" disabled>—</option>
                            {AREA_LIST.map((a) => <option key={a} value={a}>{a}</option>)}
                          </select>
                          {/* 제2외국어면 select 아래에 과목명 칸 */}
                          {r.area === '제2외국어' && (
                            <input className="cm-input cm-xs" style={{ width: "110px" }} placeholder="과목명"
                              value={r.elective}
                              onChange={(e) => changeMockRow(r.id, 'elective', e.target.value)} />
                          )}
                        </div>
                      </td>
                      {/* 원점수 */}
                      <td>
                        <NumInput className="cm-input cm-xs" style={{ width: "64px" }}
                          value={r.rawScore} max={max}
                          onChange={(v) => changeMockRow(r.id, 'rawScore', v)} />
                        <span className="cm-tiny cm-muted"> / {max}</span>
                      </td>
                      {/* 표준점수 */}
                      <td>
                        {abs ? <Dash w="64px" /> : (
                          <NumInput className="cm-input cm-xs" style={{ width: "64px" }}
                            value={r.stdScore} max={200}
                            onChange={(v) => changeMockRow(r.id, 'stdScore', v)} />
                        )}
                      </td>
                      {/* 백분위 */}
                      <td>
                        {abs ? <Dash w="64px" /> : (
                          <NumInput className="cm-input cm-xs" style={{ width: "64px" }}
                            value={r.percentile} max={100}
                            onChange={(v) => changeMockRow(r.id, 'percentile', v)} />
                        )}
                      </td>
                      {/* 등급 */}
                      <td>
                        <select className="cm-input cm-xs" style={{ width: "56px" }} value={r.grade}
                          onChange={(e) => changeMockRow(r.id, 'grade', e.target.value)}>
                          <option value="" disabled>-</option>
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => <option key={g} value={g}>{g}</option>)}
                        </select>
                      </td>
                      {/* 줄 삭제 */}
                      <td>
                        {!readOnly && (
                          <button className="cm-btn cm-xs cm-ghost" aria-label="영역 빼기" type="button"
                            onClick={() => removeRow(r.id)}>✕</button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </fieldset>        
        {!readOnly && (
          <button className="cm-textlink" style={{ alignSelf: "flex-start" }} type="button" onClick={addRow}>+ 영역 추가</button>
        )}

        <div className="cm-card cm-note cm-between">
          {msg ? (
            <span className="cm-small" style={{ color: 'var(--cm-pt-d)' }}>{msg}</span>
          ) : readOnly ? (
            confirmDel ? (
              <div className="ex-del-ask">
                <span>영역 성적까지 모두 삭제돼요</span>
                <button className="ex-del-link" type="button" onClick={() => setConfirmDel(false)}>취소</button>
                <button className="ex-del-link ex-del-ok" type="button" onClick={remove}>삭제</button>
              </div>
            ) : (
              <button className="ex-del-link" type="button" onClick={() => setConfirmDel(true)}>성적 삭제</button>
            )
          ) : (
            <span className="cm-small">저장하면 정시 상담 · 수능 최저 계산에 바로 쓰여요</span>
          )}
          <div className="cm-row">
            {readOnly ? (
              <>
                <a className="cm-btn" onClick={() => navigate('/mypage/grade')}>목록</a>
                <button className="cm-btn cm-primary" type="button" onClick={() => setEditing(true)}>수정</button>
              </>
            ) : (
              <>
                <a className="cm-btn" onClick={isEdit ? cancelEdit : () => navigate('/mypage/grade')}>취소</a>
                <button className="cm-btn cm-primary" type="button" onClick={save}>저장</button>
              </>
            )}
          </div>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}

export default function MyPageGradeReg() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  // 주소 뒤에 붙은 ? 부분(쿼리스트링)을 읽는 훅 → type=MOCK&scoreNum=3
  // 탭을 누를 때 주로만 바꾸면 이 줄이 다시 읽어서 화면이 바뀐다?
  // params.get(...)은 항상 글자 → 숫자로 쓰려면 Number() 해야함
  const [params] = useSearchParams(); 

  // ?type=SCHOOL(고등 내신) | MOCK(모의고사) - 주소의 type 값을 보고 어떤 화면을 보여줄지 정함
  // params.get('type') - 주소에서 type= 뒤의 값을 꺼냄. MOCK면 'MOCK', NAESIN이면 'NAESIN', 없으면 null
  // === 'MOCK' - 값이 'MOCK'랑 같은지 비교. true or false
  const view = params.get('type') === 'MOCK' ? 'mock' : 'naesin'; // MOCK이 아니면 전부 다 main(=NAESIN 화면)
  
  const scoreId = params.get('scoreId'); // 있으면 수정 모드
  const isEdit = !!scoreId; // !! → 값이 있으면 true, 없으면 false

  const navigate = useNavigate();
  const [token, setToken] = useAtom(tokenAtom);
  const fileRef = useRef();

  const [schoolGrade, setSchoolGrade] = useState(1); // 학년
  const [semester, setSemester] = useState(1); // 학기
  const [rows, setRows] = useState([newRow()]); // 표(과목 줄들)
  const [loading, setLoading] = useState(false); // 사진 읽는 중
  const [msg, setMsg] = useState(''); // 안내 문구
  const [fileName, setFileName] = useState(''); // 올린 파일 이름

  // 처음 불러온 줄을 기억 → 저장할 때 화면에 없는 줄을 찾아서 삭제 요청을 보냄
  const [origin, setOrigin] = useState([]);
  // 삭제 한번 더 확인
  const [confirmDel, setConfirmDel] = useState(false);
  // 수정 버튼 눌렀는지
  const [editing, setEditing] = useState(false);
  // 상세 보기 상태(입력 잠금)
  const readOnly = isEdit && !editing;

  // 취소할 때 원래 값으로 되돌리기 위해
  // 서버 과목 → 표 한 줄
  const toRow = (s) => ({
    id: s.subjectScoreId,
    subjectScoreId: s.subjectScoreId,
    subject: s.subject ?? '',
    subjectType: s.subjectType ?? '',
    credit: s.credit ?? '',
    rawScore: s.rawScore ?? '',
    subjectAvg: s.subjectAvg ?? '',
    achievement: s.achievement ?? '',
    rankGrade: s.rankGrade ?? '',
    studentCnt: s.studentCnt ?? '',
  });

  // 수정 모드면 기존 성적 불러와서 표 채우기
  useEffect(() => {
    if(!token || !scoreId) return;
    kaxios(token, setToken).get(`/mypage/score/naesin/${scoreId}`)
      .then((res) => {
        const list = res.data;
        setOrigin(list);
        if(list[0]) {
          setSchoolGrade(list[0].schoolGrade);
          setSemester(list[0].semester);
        }
        setRows(list.map(toRow));

      }).catch((err) => console.log('성적 불러오기 오류', err));
  },[token, scoreId]);

  // 표의 입력값 변경
  const changeRow = (id, key, value) =>
    setRows(rows.map((r) => (
      r.id === id ? {...r, [key]: value} : r ))); // 기존 과목 유지, 입력칸만 변경
  
  // 기존 배열 복사, 맨 뒤에 새로운 과목 줄 추가
  const addRow = () => setRows([...rows, newRow()]);
  // filter - 조건에 맞는 항목만 남김 → !== 그래서 사용
  const removeRow = (id) => setRows(rows.filter((r) => r.id !== id));
  
  // 빈칸 → null, 나머지 → 숫자
  // 입력칸의 값을 DB에 보낼 수 있는 모양으로 바꾸는 함수
  const toNum = (v) => (v === '' || v === null || v === undefined
    ? null : Number(v));

  // 사진·PDF 올리기 → AI가 읽은 값으로 표 채우기
  const upload = (e) => {
    const file = e.target.files[0]; // 사용자가 선택한 파일 가져오기, 선택 파일 중 첫번째
    if(!file) return;
    setFileName(file.name);
    const formData = new FormData(); // 파일 서버로 보낼때 사용하는 객체 → 파일 포함한 multipart 요청으로 보냄
    formData.append('file', file); 
    formData.append('type', 'NAESIN'); // ai에게 어떤 성적표인지 알려주는 값
    setLoading(true);
    setMsg('');

    // Spring Boot로 전송 → boot가 파이썬 서버에 전달해서 분석, 결과 반환
    kaxios(token, setToken).post('/mypage/score/parse', formData)
      .then(res => {
        // AI 결과 처리
        if(res.data.error || !res.data.subjects) {
          setMsg("성적표를 읽지 못했어요 · 표에 직접 입력해 주세요");
          return;
        }
        // 성적표에 학년 학기 있으면 위 선택칸도 자동 선택
        if (res.data.schoolGrade) setSchoolGrade(Number(res.data.schoolGrade));
        if (res.data.semester) setSemester(Number(res.data.semester));
        // 파이썬 칸 이름(name, raw...)이든 저장 칸 이름(subject, rawScore...)이든 다 받기
        // ai 결과 표에 넣기
        // ?? → 앞의 값이 null 또는 undefined일때 뒤의 값 사용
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
      }).finally(() => { // 성공 여부 관계 없이 반드시 실행
        setLoading(false); // 읽는 중이라는 표시 끌때 사용
        if (fileRef.current) fileRef.current.value = ''; // 같은 파일 다시 올릴 수 있게
      });
  };

  // 평균 등급 미리보기 - 백엔드랑 같은 방식(학점 가중 평균)
  // 석차등급·학점 둘 다 있는 줄만 계산, 체육·예술 등 등급 없는 과목은 빠짐
  const avgPreview = (() => {
    let sum = 0;
    let creditSum = 0;

    rows.forEach((r) => {
      const g = Number(r.rankGrade), c = Number(r.credit);
      if (r.subjectType === ETC_TYPE || !g || !c) return;
      sum += g * c;
      creditSum += c;
    });
    return creditSum ? (sum / creditSum).toFixed(2) : null;
  })();

  // 서버에 보낼 데이터 만들기
  const toBody = (r) => {
    const etc = r.subjectType === ETC_TYPE; // 등급 없는 과목은 점수 칸 비움
    return {
      schoolGrade,
      semester,
      subject: r.subject.trim(),
      subjectCode: subjectCodeOf(r.subject), // 과목 코드 - 백엔드가 이 코드로 과목 테이블과 연결      
      subjectType: r.subjectType || null,
      credit: toNum(r.credit),
      rawScore: etc ? null : toNum(r.rawScore),
      subjectAvg: etc ? null : toNum(r.subjectAvg),
      achievement: r.achievement || null,
      rankGrade: etc ? null : toNum(r.rankGrade),
      studentCnt: etc ? null : toNum(r.studentCnt),      
    };
  };

  // 저장 - 등록 모드 / 수정 모드
  const save = () => {
    const list = rows.filter((r) => r.subject.trim()); //과목명 있는 줄만
    if(list.length == 0) {
      setMsg('과목을 하나 이상 입력해 주세요');
      return;
    }
    const api = kaxios(token, setToken);

    // 등록 모드 - 기존 그대로
    if(!isEdit) {
      api.post('/mypage/score/naesin/write', list.map(toBody))
        .then(() => navigate('/mypage/grade', { state: { saved: `${schoolGrade}학년 ${semester}학기 성적이 저장됐어요` }}))
        .catch((err) => {
        console.log("성적 저장 오류", err)
        setMsg('저장하지 못했어요 · 이미 등록한 학년·학기인지 확인해 주세요');
      });
    return; // 등록과 수정 구분하기 위해
  }
  
  // 수정 모드 - 수정할 작업을 여러 개 만들어서 차례대로 실행하는 방식
  // Promise.resolve() - 처음 시작할때 사용할 완료된 Promise를 만듦 → 그다음 reduce()가 작업을 하나씩 이어 붙임
  const jobs = [
    // 1. 학년, 학기
    () => api.post(`/mypage/score/naesin/modify/${scoreId}`, {schoolGrade, semester}),
    // 2. 화면에서 지운 줄 삭제
    ...origin
      .filter((o) => !list.some((r) => r.subjectScoreId === o.subjectScoreId))
      .map((o) => () => api.post(`/mypage/score/naesin/subject/delete/${o.subjectScoreId}`)),
    // 3. 새로 추가한 줄
    ...list.filter((r) => !r.subjectScoreId)
      .map((r) => () => api.post('/mypage/score/naesin/subject/write', {...toBody(r), scoreId: Number(scoreId)})),
    // 4. 원래 있던 줄 수정 (전체 덮어쓰기)
    ...list.filter((r) => r.subjectScoreId)
      .map((r) => () => api.post(`/mypage/score/naesin/subject/modify/${r.subjectScoreId}`, toBody(r))),        
  ];

  // 하나씩 차례로 실행 (동시에 보내면 서버 평균 계산 꼬일 수 있음
  jobs.reduce((p, job) => p.then(job), Promise.resolve())
    .then(() => navigate('/mypage/grade', {state: {saved: `${schoolGrade}학년 ${semester}학기 성적을 수정했어요`}}))
    .catch((err) => {
      console.log("성적 수정 오류", err);
      setMsg('수정하지 못했어요 · 이미 등록한 학년·학기인지 확인해 주세요');
    });
  };

  // 삭제 목록으로
  const remove = () => {
    kaxios(token, setToken).post(`/mypage/score/naesin/delete/${scoreId}`)
      .then(() => navigate('/mypage/grade', {state: {saved: '성적을 삭제했어요'}}))
      .catch((err) => console.log('성적 삭제 오류', err));
  };
  
  // 수정 취소 원래 값으로 되돌리고 보기 상태
  const cancelEdit = () => {
    setRows(origin.map(toRow));
    if(origin[0]) {
      setSchoolGrade(origin[0].schoolGrade);
      setSemester(origin[0].semester);
    }
    setMsg('');
    setEditing(false);
  };

  if (view === 'mock') return <MyPageGradeRegMock />;
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb-row">
            <span className="cm-crumb">마이페이지</span>
          </div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M15 4l5 5L9 20H4v-5z" />
                <path d="M15 4l5 5L9 20H4v-5zM13 6l5 5" />
              </svg>
            </span>
            <h1>{!isEdit ? '성적 입력' : editing ? '성적 수정' : '성적 보기'}</h1>
            <button className="cm-guide-btn" data-page="GRADE_REG" type="button" onClick={() => setModal('GuideModal')}>
              <b>?</b>
              {' '}이용 방법
            </button>
            {!isEdit && (
              <a className="cm-back" style={{ marginLeft: 'auto', cursor: 'pointer' }}
                onClick={() => navigate('/mypage/grade')}>← 성적 목록</a>  
            )}
          </div>
        </div>
        {!isEdit && (
          <div className="cm-seg" role="tablist">
            <button aria-selected="true" className="cm-on" role="tab" type="button">고등 내신</button>
            <button aria-selected="false" role="tab" type="button"
              onClick={()=>navigate('/mypage/grade/reg?type=MOCK')}>모의고사 · 수능</button>
          </div>
        )}
        {!isEdit && (
          <>
          <div className="cm-dropzone cm-inline" style={{cursor: loading ? 'default' : 'pointer'}}
            onClick={() => {if(!loading) fileRef.current?.click();}}>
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
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,.pdf" hidden onChange={upload}/>
          </>
        )}
        <fieldset disabled={readOnly} className={readOnly ? 'my-view' : ''} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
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
              <label htmlFor="gr-a">평균 등급 (자동 계산)</label>
              <input id="gr-a" className="cm-input" readOnly tabIndex={-1}
                value={avgPreview ? `${avgPreview} 등급` : ''} />
            </div>  
          </div>
        </fieldset>

        <p className="cm-hint-box">2025년 고1부터 내신은 5등급제(등급 1~5)와 성취도(A~E)를 함께 받아요. 학기말 성적표(학생부)에 있는 값을 그대로 옮겨 적어 주세요.</p>
        <fieldset disabled={readOnly} className={readOnly ? 'my-view' : ''} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <div className="cm-tablebox my-score-table">
          <table>
            <thead>
              <tr>
                <th>과목</th>
                <th>과목 구분</th>
                <th>학점</th>
                <th>원점수</th>
                <th>과목 평균</th>
                <th>성취도</th>
                <th>등급</th>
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
                      <option>보통교과</option>
                      <option>{ETC_TYPE}</option>
                    </select>
                  </td>
                  {/* 학점 */}
                  <td>
                    <NumInput className="cm-input cm-xs" style={{ width: "52px" }}
                      value={r.credit} max={10}
                      onChange={(v) => changeRow(r.id, 'credit', v)} />
                  </td>
                  {/* 원점수 */}
                  <td>
                    {etc ? (
                      <Dash w="64px" />
                    ) : (
                      <NumInput className="cm-input cm-xs" style={{ width: "64px" }}
                        value={r.rawScore} max={100}
                        onChange={(v) => changeRow(r.id, 'rawScore', v)} />
                    )}
                  </td>
                  {/* 과목 평균 */}
                  <td>
                    {etc ? (
                      <Dash w="64px" />
                    ) : (
                      <NumInput  className="cm-input cm-xs" style={{ width: "64px" }}
                        value={r.subjectAvg} max={100}
                        onChange={(v) => changeRow(r.id, 'subjectAvg', v)} />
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
                      <Dash w="64px" />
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
                      <Dash w="64px" />
                    ) : (
                      <NumInput  className="cm-input cm-xs" style={{ width: "64px" }}
                        value={r.studentCnt}
                        onChange={(v) => changeRow(r.id, 'studentCnt', v)} />
                    )}
                  </td>
                  {/* 줄 삭제 */}
                  <td>
                    {!readOnly && (
                      <button className="cm-btn cm-xs cm-ghost" aria-label="과목 빼기" type="button"
                        onClick={() => removeRow(r.id)}>✕</button>
                    )}
                  </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </fieldset>

        {!readOnly && (
          <button className="cm-textlink" style={{ alignSelf: "flex-start" }} type="button"
            onClick={addRow}>+ 과목 추가</button>
        )}
        <div className="cm-card cm-note cm-between">
          {msg ? (
            <span className="cm-small" style={{ color: 'var(--cm-pt-d)' }}>{msg}</span>
          ) : readOnly ? (
            confirmDel ? (
              <div className="ex-del-ask">
                <span>과목 성적까지 모두 삭제돼요</span>
                <button className="ex-del-link" type="button" onClick={() => setConfirmDel(false)}>취소</button>
                <button className="ex-del-link ex-del-ok" type="button" onClick={remove}>삭제</button>
              </div>
            ) : (
              <button className="ex-del-link" type="button" onClick={() => setConfirmDel(true)}>성적 삭제</button>
            )
          ) : (
            <span className="cm-small">저장하면 내신 상담 · 목표 학교 판정에 바로 쓰여요</span>
          )}
          <div className="cm-row">
            {readOnly ? (
              <>
                <a className="cm-btn" onClick={() => navigate('/mypage/grade')}>목록</a>
                <button className="cm-btn cm-primary" type="button" onClick={() => setEditing(true)}>수정</button>
              </>
            ) : (
              <>
                <a className="cm-btn" onClick={isEdit ? cancelEdit : () => navigate('/mypage/grade')}>취소</a>
                <button className="cm-btn cm-primary" type="button" onClick={save}>저장</button>
              </>
            )}
          </div>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}