import { useState, useRef, useEffect } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { useNavigate } from 'react-router-dom';
// [프리미엄 잠금] 삭제: PremiumLock import 삭제 — 합격자 등록 화면은 멤버십 없어도 쓸 수 있게 열어 둠 (서버도 /consult/result/** 는 안 막음)


/**
 * 합격 결과 입력
 * URL: /consult/result
 * 정의서: 아연_입시컨설팅 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
// 입시 연도 - 내년 학년도부터 5년 전까지, 최신이 위로
// (2027학년도 = 2026년에 보는 입시라서 올해 + 1부터 시작)
const THIS_YEAR = new Date().getFullYear();
const YEAR_LIST = Array.from({ length: 3 }, (_, i) => THIS_YEAR + 1 - i);
// 2026년이면 → [2027, 2026, 2025, 2024, 2023, 2022]


// 결과 - label: 화면 글자 / value: DB에 저장되는 값 (result 컬럼 10자)
const RESULT_LIST = [
  { label: '합격', value: 'PASS' },
  { label: '불합격', value: 'FAIL' },
];

// 지원 시기 - 학교 카드마다 고름
const PERIOD_LIST = [
  { label: '수시', value: 'SUSI' },
  { label: '정시', value: 'JEONGSI' },
];

const ADM_TYPE_LIST = ['학생부교과', '학생부종합', '논술'];

// 계열 - 마이페이지 목표 학교 화면의 option value랑 똑같이 맞추기 (지금은 글자 그대로)
const TRACK_LIST = ['인문 계열', '사회 계열', '자연 계열', '공학 계열', '의약 계열', '교육 계열', '예체능 계열'];

// 학교 하나 빈 값 - "+ 학교 추가" 누를 때마다 이걸 하나씩 붙임
// proofId: 원래 있던 결과면 번호, 새 학교면 null
const emptyUniv = () => ({
  proofId: null, admPeriod: '', track: '', univName: '', majorName: '', admType: '', result: '',
  susiGrade: '', enrolled: false, file: null, oldFile: null, jeongsiGrade: '',
});

const LI_LIST = [
  { no: "1", title: "지원한 곳 모두 입력", desc: "합격 · 불합격 모두 후배들에게 도움이 돼요." },
  { no: "2", title: "결과 캡처 올리기", desc: "학교마다 결과 조회 화면을 올려 주세요." },
  { no: "3", title: "커피 쿠폰 받기", desc: "확인되면 휴대폰 번호로 보내 드려요." },
];

// 검토 상태 - 관리자 코드에서 쓰는 값 (PENDING / APPROVED / REJECT)
const STATUS = {
  PENDING: { label: '확인 중', cls: 'cm-b-mute' },
  APPROVED: { label: '승인', cls: 'cm-b-ok' },
  REJECT: { label: '반려', cls: 'cm-b-bad' },
};
const COUPON = { WAIT: '지급 전', DONE: '지급 완료' };
const RESULT_LABEL = { PASS: '합격', FAIL: '불합격' };
const PERIOD_LABEL = { SUSI: '수시', JEONGSI: '정시' };

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 합격 결과 입력, 이렇게 써요 이 화 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>합격 결과 입력, 이렇게 써요</h2>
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

/* 팝업: ✓ 고마워요! 확인 중이에요 캡처를 확인하면 커피 쿠폰을 보내 드려요.  */
function ConfirmModal({ onClose }) {
  const navigate = useNavigate();

  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-sm" role="dialog">
        <div className="cm-modal-body">
          <div style={{ textAlign: "center", paddingTop: "8px" }}>
            <div className="cm-done-ico">✓</div>
            <h2 style={{ fontSize: "19px" }}>고마워요! 확인 중이에요</h2>
            <p className="cm-small cm-muted">파일을 확인하면 커피 쿠폰을 보내 드려요.</p>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>닫기</button>
          <button className="cm-btn cm-dark" type="button"
            onClick={() => navigate('/consult/stats')}>통계 보러 가기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 학교별 결과 캡처 업로드 - 파일은 부모(univs)가 들고 있음
   oldName: 원래 올린 캡처 이름 (수정 화면) */
function ResultCapture({ file, onFile, err, oldName }) {
  const inputRef = useRef(null);

  return (
    <div className="cm-field">
      <span className="cm-label">
        증명 파일{' '}
        <span className="cm-tiny cm-muted">해당 학교 결과 조회 화면</span>
      </span>
      <div className={`cm-dropzone cm-inline${err ? ' cm-error' : ''}`}
        role="button" tabIndex="0" onClick={() => inputRef.current?.click()}>
        <div>
          <b style={{ wordBreak: 'break-all' }}>{file?.name || oldName || '조회 화면 파일 올리기'}</b>
          <div className="cm-small cm-muted">
            {file ? '새로 고른 파일 · 저장하면 바뀌어요' : oldName ? '올린 파일 · 누르면 바꿀 수 있어요' : '이미지 · PDF'}
          </div>
        </div>
      </div>
      <input ref={inputRef} accept="image/*, .pdf" hidden type="file"
             onChange={(e) => { const f = e.target.files?.[0];
              if(!f) return; // 파일 창에서 취소 누름
              onFile(f);
              e.target.value = ''; // 비워 둬야 같은 파일을 다시 골라도 onChange가 불림
              }} />
    </div>
  );
}


/* 내가 올린 합격 결과 목록 - 처음 보이는 화면
   확인 중인 게 있으면 [수정], 없으면 [결과 입력] 하나만 */
function ResultList({ list, onOpen, onCapture }) {
  const hasPending = list.some((r) => r.verificationStatus === 'PENDING');
  return (
    <>
      <div className="cm-between cr-list-head">
        <h2 className="cm-sec-title">
          내가 올린 결과{' '}
          <span className="cm-muted cm-small">· {list.length}곳</span>
        </h2>
        <button className="cm-btn cm-sm cm-primary" type="button" onClick={onOpen}>
          {hasPending ? '수정' : '결과 입력'}
        </button>
      </div>

      {list.length === 0 ? (
        <div className="cm-empty-box">
          아직 올린 합격 결과가 없어요 · [결과 입력]으로 지원한 곳을 올려 주세요
        </div>
      ) : (
        <div className="cm-tablebox">
          <table>
            <thead>
              <tr>
                <th>입시</th>
                <th>대학 · 학과</th>
                <th>전형</th>
                <th>결과</th>
                <th>확인</th>
                <th>쿠폰</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => {
                const st = STATUS[r.verificationStatus] ?? { label: r.verificationStatus, cls: 'cm-b-mute' };
                return (
                  <tr key={r.proofId}>
                    <td className="cm-small">{r.year}학년도 · {PERIOD_LABEL[r.admPeriod] ?? r.admPeriod}</td>
                    <td className="cm-small"><b>{r.univName}</b> {r.majorName}</td>
                    <td className="cm-small">{r.admType}</td>
                    <td className="cm-small">{RESULT_LABEL[r.result] ?? r.result}</td>
                    <td>
                      <span className={`cm-badge ${st.cls}`}>{st.label}</span>
                      {/* 반려면 사유 한 줄 */}
                      {r.verificationStatus === 'REJECT' && r.rejectReason && (
                        <div className="cm-tiny cm-muted" style={{ marginTop: 4 }}>{r.rejectReason}</div>
                      )}
                    </td>
                    <td className="cm-small">{COUPON[r.couponStatus] ?? r.couponStatus}</td>
                    <td>
                      <button className="cm-btn cm-xs cm-ghost" type="button"
                        onClick={() => onCapture(r)}>증명 파일</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}


// [프리미엄 잠금] 삭제: 더미 `const IS_PREMIUM = true;` 삭제 — 이 화면은 잠그지 않아서 필요 없음

export default function ConsultResult() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const navigate = useNavigate();
  const [token, setToken] = useAtom(tokenAtom);
  
  // 기본 정보
  const [year, setYear] = useState(YEAR_LIST[0]);
  // 수정 화면 열 때 불러온 확인 중 결과 번호 - 저장할 때 화면에 없는 건 삭제
  const [pendingIds, setPendingIds] = useState([]);
  // 지원한 학교 목록
  const [univs, setUnivs] = useState([emptyUniv()]);
  // 학교마다 { univName: true, file: true ... } - 빈 칸만 true
  const [errs, setErrs] = useState([]);
  const [formErr, setFormErr] = useState('');
  // "지원한 학교" 제목 - 에러 나면 여기로 스크롤
  const listRef = useRef(null); 

  // 통계 활용 동의
  const [agreed, setAgreed] = useState(true);
  // 동의 했는지
  const [agreeCheck, setAgreeCheck] = useState(false);

  // 내 정보에서 동의 여부 가져오기
  const getAgree = () => {
    kaxios(token, setToken).get('/mypage/myprofile')
      .then((res) => setAgreed(!!res.data?.statsAgree))
      .catch((err) => console.log('동의 여부 오류', err));
  }

  // 성적 값 - 내신 1-1 ~ 3-1까지 평균/정시 수능
  const [naesinAvg, setNaesinAvg] = useState(null);
  const [suneung, setSuneung] = useState(null);

  // 성적 화면이랑 같은 api
  const getScore = () => {
    const api = kaxios(token, setToken);
    Promise.all([api.get('/mypage/score/naesin/avg'), api.get('/mypage/score/mock/list')])
      .then(([a, m]) => {
        setNaesinAvg(a.data == null ? null : Number(a.data));
        // 목록읜 최신순 - 종류가 수능, 가장 최근 수능
        const s = (m.data ?? []).find((e) => e.examKind === 'SUNEUNG');
        setSuneung(s ? {avg: Number(s.avgGrade), name: s.examKind} : null);
      }).catch((err) => console.log('성적 불러오기 오류', err));
  } 

  // 새 학교 - 빈 값 + 성적 기본값 (내신 평균, 최근 수능)
  const newUniv = () => ({
    ...emptyUniv(),
    susiGrade: naesinAvg ?? '',
    jeongsiGrade: suneung?.avg ?? '',
  });
  
  
  // 내가 올린 목록
  const [view, setView] = useState('LIST');
  const [list, setList] = useState([]);

  const getList = () => {
    kaxios(token, setToken).get('/consult/result/list')
      .then((res) => setList(res.data ?? []))
      .catch((err) => console.log('합격 결과 목록 오류', err));
  };
  useEffect(() => {
    if(!token) return;
    getList();
    getAgree();
    getScore();
  },[token]);

  // [수정] / [결과 입력] - 확인 중인 결과를 채워서 입력 화면 열기 (없으면 빈 화면)
  const openForm = () => {
    const pending = list.filter((r) => r.verificationStatus === 'PENDING');
    setPendingIds(pending.map((r) => r.proofId));
    setUnivs(pending.length === 0 ? [newUniv()] : pending.map((r) => ({
      proofId: r.proofId,
      admPeriod: r.admPeriod ?? '',
      track: r.track ?? '',
      univName: r.univName ?? '',
      majorName: r.majorName ?? '',
      admType: r.admType ?? '',
      result: r.result ?? '',
      susiGrade: r.susiGrade ?? '',
      jeongsiGrade: r.jeongsiGrade ?? '',
      enrolled: !!r.enrolled,
      file: null, // 새로 고른 캡처만 여기 들어감 (원래 캡처는 서버에 있음) 
      oldFile: r.captureFile ?? null, // 원래 올린 캡처 이름 - 화면에 보여주기만     
    })));
    if(pending.length > 0) setYear(pending[0].year);
    setErrs([]);
    setFormErr('');
    setView('FORM');
  };

  // 캡처 보기 - 새 창으로
  // 창을 클릭하는 순간 먼저 열어 둬야 함 (응답 받은 뒤에 열면 브라우저가 팝업으로 막음)
  const viewCapture = (r) => {
    const w = window.open('', '_blank');
    kaxios(token, setToken).get(`/consult/result/capture/${r.proofId}`, { responseType: 'blob' })
      .then((res) => { w.location.href = URL.createObjectURL(res.data); })
      .catch((err) => { w.close(); console.log('캡처 보기 오류', err); });
  };



  // 학교 추가
  const addUniv = () => setUnivs([...univs, newUniv()]);
  // 학교 삭제
  const removeUniv = (i) => {
    if(univs.length === 1) return;
    setUnivs(univs.filter((_,idx) => idx !== i));
    setErrs(errs.filter((_,idx) => idx !== i));
  }
  // i번째 학교의 key 칸을 value로 바꿈 + 그 칸 에러 지움
  const changeUniv = (i, key, value) => {
    setUnivs(univs.map((u, idx) => (idx === i ? {...u, [key]: value } : u)));
    setErrs(errs.map((e, idx) => (idx === i ? {...e, [key]: false } : e)));
  };

  // 지원 시기 고르기 - 정시는 전형이 '수능'으로 정해져서 자동으로 넣고, 수시로 바꾸면 비움
  const pickPeriod = (i, value) => {
    setUnivs(univs.map((u, idx) => (idx === i
      ? {
          ...u,
          admPeriod: value,
          admType: value === 'JEONGSI' ? '수능' : (u.admType === '수능' ? '' : u.admType),
        }
      : u)));
    setErrs(errs.map((e, idx) => (idx === i ? { ...e, admPeriod: false, admType: false } : e)));
  };

  // 등록할 학교 고르기 - 한 곳만 (하나 체크하면 나머지는 자동으로 풀림)
  const pickEnroll = (i, checked) => {
    setUnivs(univs.map((u, idx) => ({
      ...u,
      enrolled: idx === i ? checked : (checked ? false : u.enrolled),
    })));
  };


  // 저장 - 새 학교는 등록, 원래 학교는 수정, 화면에서 지운 학교는 삭제
  const submit = () => {
    // 1. 학교마다 빈 칸 찾기 - 캡처는 새 학교만 필수 (원래 학교는 서버에 있음)
    const newErrs = univs.map((s) => ({
      admPeriod: !s.admPeriod,
      track: !s.track,
      univName: !s.univName.trim(),
      majorName: !s.majorName.trim(),
      admType: !s.admType,
      result: !s.result,
      file: !s.proofId && !s.file,
    }));
    setErrs(newErrs);
    
    // 2. 빈 칸 있는 학교 번호 모아서 한 번 보여주고 멈춤
    const emptyNos = newErrs
      .map((e, idx) => (Object.values(e).some(Boolean) ? `지원 ${idx + 1}` : null))
      .filter(Boolean);
    if(emptyNos.length > 0) {
      setFormErr(`${emptyNos.join(' · ')}에 비어 있는 칸이 있어요 · 다시 확인해 주세요`);
      listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); // "지원한 학교" 제목이 화면 위에 오게
      return;
    }
    // 동의 안하면 저장 불가
    if(!agreed && !agreeCheck && univs.some((u) => !u.proofId)) {
      setFormErr('통계 활용에 동의해야 저장할 수 있어요 · 아래 제출 동의를 체크해 주세요');
      listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setFormErr('');

    // 3. 서버로 보낼 모양 - file · proofId는 빼고, 연도는 위에서 고른 걸로
    const toBody = ({ file, proofId, oldFile, ...s }) => ({
      ...s,
      susiGrade: s.susiGrade === '' || s.susiGrade == null ? null : Number(s.susiGrade),
      year: Number(year),
      enrolled: s.result === 'PASS' && s.enrolled // 불합 학교는 등록X
    });

    const news = univs.filter((u) => !u.proofId);                     // 새 학교 → 등록
    const olds = univs.filter((u) => u.proofId);                      // 원래 학교 → 수정
    const keepIds = olds.map((u) => u.proofId);
    const removed = pendingIds.filter((id) => !keepIds.includes(id)); // 화면에서 지운 학교 → 삭제

    const api = kaxios(token, setToken);
    const jobs = [];

    // 원래 학교 - 하나씩 수정, 캡처는 새로 골랐을 때만
    olds.forEach((u) => {
      const fd = new FormData();
      fd.append('result', new Blob([JSON.stringify(toBody(u))], { type: 'application/json' }));
      if(u.file) fd.append('file', u.file);
      jobs.push(api.post(`/consult/result/modify/${u.proofId}`, fd));
    });

    // 지운 학교 - 하나씩 삭제
    removed.forEach((id) => jobs.push(api.post(`/consult/result/delete/${id}`)));

    // 새 학교 - 한 번에 등록 (results[i] ↔ files[i] 짝)
    if(news.length > 0) {
      const fd = new FormData();
      fd.append('results', new Blob([JSON.stringify(news.map(toBody))], { type: 'application/json' }));
      news.forEach((u) => fd.append('files', u.file));
      fd.append('agree', agreeCheck);
      jobs.push(api.post('/consult/result/reg', fd));
    }

    // 전부 끝나면 완료 팝업 / 하나라도 실패하면 문구 + 목록 다시 받기 (일부는 이미 저장됐을 수 있음)
    Promise.all(jobs)
      .then(() => setModal('ConfirmModal'))
      .catch((err) => {
        console.log('합격 결과 저장 실패', err);
        setFormErr(typeof err.response?.data === 'string' ? err.response.data : '저장하지 못했어요 · 잠시 후 다시 시도해 주세요');
        listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        getList();
      });
  };

  // 완료 팝업 닫기 - 폼 처음 상태로
  const closeDone = () => {
    setModal(null);
    setUnivs([emptyUniv()]);
    setErrs([]);
    setFormErr('');
    setView('LIST');
    getList();
    getAgree();
    setAgreeCheck(false);
  };

  // [프리미엄 잠금] 수정: <PremiumLock locked={!IS_PREMIUM} ...> 감싸기 → <> (빈 묶음)으로 바꿈
  //   합격자 등록은 멤버십 없이도 쓰는 화면이라 잠금 카드를 안 띄움
  return (
    <>
        <div className="cm-root cs-area cm-screen">
          <div className="cm-container cm-mid cm-main">
            <div className="cm-page-head">
              <div className="cm-crumb">입시 컨설팅</div>
              <div className="cm-ph-title">
                <span className="cm-ph-icon">
                  <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <path className="cm-i-fill" d="M7 4h10v5a5 5 0 0 1-10 0z" />
                    <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8M9 18h6" />
                  </svg>
                </span>
                <h1>합격 결과 입력</h1>
                <button className="cm-guide-btn" data-page="RESULT" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">결과만 입력하면 성적은 기록된 걸로 자동으로 채워져요</p>
            </div>
            <div className="cm-stack">            
              <section className="cm-card cm-notice-card" style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <span className="cm-done-ico" style={{ margin: "0px", flex: "0 0 auto" }}>☕</span>
                <div className="cm-grow">
                  <b style={{ fontSize: "17px" }}>결과를 올려 주면 커피 쿠폰을 드려요</b>
                  <p className="cm-small cm-muted">후배들이 볼 통계에 쓰여요 · 합격 · 불합격 모두 해당 · 지원한 곳을 모두 입력하고 결과가 확정되면 보내 드려요</p>
                </div>
              </section>

              {view === 'LIST' ? (
                <ResultList list={list} onOpen={openForm} onCapture={viewCapture} />
              ) : (
              <>
              <div className="cm-between cr-list-head" ref={listRef}>
                <h2 className="cm-sec-title">
                  지원한 학교{' '}
                  <span className="cm-muted cm-small">· {univs.length}곳</span>
                </h2>
                {/* 오른쪽 - 입시 연도(학교 전부에 같이 들어감) + 학교 추가 */}
                <div className="cm-row" style={{ gap: 8 }}>
                  <select className="cm-input cm-sm" aria-label="입시 연도" style={{ width: 140 }}
                    value={year} onChange={(e) => setYear(e.target.value)}>
                    {YEAR_LIST.map((y) => (
                      // value는 서버로 보낼 숫자
                      <option key={y} value={y}>{y}학년도</option>
                    ))}
                  </select>
                  <button className="cm-btn cm-sm" type="button"
                    onClick={addUniv}>+ 학교 추가</button>
                </div>
              </div>

              {/* 저장 실패 안내 - 빈 칸이 있거나 서버가 거절했을 때만 */}
              {formErr && (
                <div className="cm-hint-box cm-error" role="alert"
                  style={{ background: '#FEF2EC', color: '#C66450', fontWeight: 700 }}>
                  {formErr}
                </div>
              )}  

              {/* 지원한 학교 카드 - univs 개수만큼 반복, i = 몇 번째 학교 (0부터) */}
              {univs.map((u, i) => (
                <section key={i} className="cm-card cm-stack cm-s12 cr-item">
                  <div className="cm-between">
                    <div className="cm-row" style={{ gap: "8px" }}>
                      {/* 화면에는 1부터 보이도록 */}
                      <span className="cm-badge cr-no">지원 {i + 1}</span>
                      {/* 입력한 학교, 학과 보여줌, 없으면 기본값 */}
                      <b>{u.univName || '대학교'} {u.majorName}</b>
                    </div>
                    <button className="cm-btn cm-xs cm-ghost" type="button"
                      onClick={() => removeUniv(i)}>삭제</button>
                  </div>

                <div className="cm-form-grid cm-g4">
                  <div className="cm-field">
                    <label>계열</label>
                    <select className={`cm-input ${errs[i]?.track ? 'cm-error' : ''}`}
                      value={u.track} onChange={(e) => changeUniv(i, 'track', e.target.value)}>
                      <option value="" disabled>계열 선택</option>
                      {TRACK_LIST.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>

                  <div className="cm-field">
                    <label>대학</label>
                    <input className={`cm-input ${errs[i]?.univName ? 'cm-error' : ''}`}
                      placeholder="예: △△대학교" value={u.univName}
                      onChange={(e) => changeUniv(i, 'univName', e.target.value)}/>
                  </div>
                  <div className="cm-field">
                    <label>학과</label>
                    <input className={`cm-input ${errs[i]?.majorName ? 'cm-error' : ''}`}
                      placeholder="예: 컴퓨터공학과" value={u.majorName}
                      onChange={(e) => changeUniv(i, 'majorName', e.target.value)}/>
                  </div>

                  <div className="cm-field">
                    <label>전형</label>
                    {/* 정시는 전형이 수능 하나라 잠금 (값은 pickPeriod가 '수능'으로 넣음) */}
                    <select className={`cm-input ${errs[i]?.admType ? 'cm-error' : ''}`}
                      value={u.admType} disabled={u.admPeriod === 'JEONGSI'}
                      onChange={(e) => changeUniv(i, 'admType', e.target.value)}>
                      <option value="" disabled>전형 선택</option>
                      {u.admPeriod === 'JEONGSI'
                        ? <option value="수능">수능 (정시)</option>
                        : ADM_TYPE_LIST.map((a) =>
                            <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                </div>

                <div className="cr-res-row">
                  <div className="cm-field">
                    <span className="cm-label">지원 시기</span>
                    <div className="cm-chips">
                      {PERIOD_LIST.map((p) => (
                        <button key={p.value} type="button"
                          className={`cm-chip cm-sm${u.admPeriod === p.value ? ' cm-on' : ''}${errs[i]?.admPeriod ? ' cm-error' : ''}`}
                          onClick={() => pickPeriod(i, p.value)}>{p.label}</button>
                      ))}
                    </div>
                  </div>                  
                  <div className="cm-field">
                    <span className="cm-label">
                      결과
                      </span>
                    <div className="cm-chips">
                      {/* 고른 값(u.result)이랑 같은 칩만 cm-on */}
                      {RESULT_LIST.map((r) => (
                        <button key={r.value} type="button"
                          className={`cm-chip cm-sm${u.result === r.value ? ' cm-on' : ''}`}
                          onClick={() =>
                            changeUniv(i, 'result', r.value)}>{r.label}</button>
                      ))}
                    </div>
                  </div>

                  <div className="cm-field cm-grow">
                    <span className="cm-label">
                      최종 반영 성적{' '}
                      <span className="cm-tiny cm-muted">자동으로 채웠어요 · 다르면 고쳐 주세요</span>
                    </span>
                    {(() => {
                      // 수시/정시 아직 안 골랐으면 성적 대신 기본 문구만
                      if(!u.admPeriod) {
                        return (
                          <div className="cm-input cr-score">
                            <span className="cm-muted">지원 시기를 선택하면 성적이 표시돼요</span>
                          </div>
                        );
                      }                      
                      // 정시면 수능, 아니면 내신
                      const isJeongsi = u.admPeriod === 'JEONGSI';
                      const value = isJeongsi ? u.jeongsiGrade : u.susiGrade;
                      const empty = value === '' || value == null;
                      return (
                        <div className="cm-input cr-score">
                          <span className={empty ? 'cm-muted' : ''}>
                            {empty
                              ? (isJeongsi ? '등록된 수능 성적이 없어요' : '등록된 내신 성적이 없어요')
                              : isJeongsi
                                ? `수능 평균 ${Number(value).toFixed(2)}등급`
                                : `내신 ${Number(value).toFixed(2)}등급 · 고3 1학기까지`}
                            </span>
                            {/* 성적이 없으면 등록, 있으면 수정 - 둘 다 성적 화면으로 */}
                          <button className="cm-ulink" type="button"
                            onClick={() => navigate('/mypage/grade')}>
                              {empty ? '성적 등록' : '수정'}
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                </div>
                
                <ResultCapture file={u.file} oldName={u.oldFile}
                  onFile={(f) => changeUniv(i, 'file', f)} err={errs[i]?.file}/>

                <label className="cm-check">
                  {/* 등록은 한 곳만 가능 */}
                  <input type="checkbox" checked={u.enrolled}
                    onChange={(e) => pickEnroll(i, e.target.checked)}/>
                  이 학교에 등록할 거예요
                </label>
              </section>
              ))}

              {!agreed && (
              <section className="cm-card cm-stack cm-s12">
                <div className="cm-between">
                  <div>
                    <h2 className="cm-sec-title">제출 동의</h2>
                      <p className="cm-tiny cm-muted">캡처는 학교마다 위에서 올려 주세요 · 결과 확인에만 쓰여요</p>
                  </div>
                </div>
                <label className="cm-check">
                  <input checked={agreeCheck} type="checkbox"
                    onChange={(e) => setAgreeCheck(e.target.checked)}/>
                  합격 결과와 서비스에 기록된 내 정보를 이름 없이 통계와 판정 개선에 쓰는 데 동의해요 (선물 지급 조건)
                </label>
                <div className="cm-hint-box cm-small">
                  쓰는 정보: 학기별 내신 · 모의고사 · 수능 성적, 학생부 분석 결과 (키워드 · 세특 연결도), 상담 판정 기록
                  <br />
                  쓰지 않는 정보: 이름 · 연락처 · 학교명 · 학생부 원문
                  <br />
                  쓰는 곳: 비슷한 성적대 통계 · AI 판정 정확도 개선 · 동의는 마이페이지 › 내 정보 수정에서 언제든 철회할 수 있어요
                </div>
                <p className="cm-tiny cm-muted">선물은 회원 정보의 휴대폰 번호로 보내요</p>
              </section>              
            )}  

              <div className="cm-between" style={{ borderTop: "1px solid var(--cm-line)", paddingTop: "16px" }}>
                <button className="cm-btn" type="button"
                  onClick={() => setView('LIST')}>취소</button>
                <button className="cm-btn cm-primary" type="button"
                  onClick={submit}>저장하고 선물 받기</button>
              </div>
              </>
              )}
            </div>
          </div>
        </div>
        {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
        {modal === 'ConfirmModal' && <ConfirmModal onClose={closeDone} />}
        {/* [프리미엄 잠금] 수정: 아래 </PremiumLock> → </> */}
    </>
  );
}