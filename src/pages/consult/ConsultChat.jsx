// useState  - 화면에 보여 줄 값을 담아 두는 상자 (답변, 로딩 중인지 등)
// useEffect - 화면이 처음 열릴 때 한 번 실행할 일 (답변 불러오기)
// useRef    - 화면이 다시 그려져도 값이 유지되는 메모장 (요청을 이미 보냈는지 기억)

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; // useParams - 주소창의 /consult/3 에서 3(상담 번호)을 꺼내는 도구
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import PremiumLock from '../../components/common/PremiumLock';

/**
 * 입시 상담 채팅 (상담 목록·AI 대화)
 * URL: /consult/:consultNum
 * 정의서: 아연_입시컨설팅 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const ITEM_LIST = [
  { on: true, desc: "11월 11일 · 수시", title: "지금 성적으로 수시 어디까지 가능해?" },
  { on: false, desc: "11월 11일 · 수시", title: "컴퓨터 · 데이터 쪽 수시 가능 범위" },
  { on: false, desc: "11월 8일 · 수시", title: "○○대 △△학과 가능성" },
];
const TR_LIST = [
  {
    title: "○○대 △△학과",
    hasVTry: true,
    hasVFit: false,
    hasVSafe: false,
    desc: "교과 100",
    desc2: "1.5 · 0.4 부족",
    desc3: "국·수·영·탐 중 2개 합 5",
    hasDiv: true,
    green: true,
    red: false,
    title2: "충족",
    text: "(수학 2 + 영어 2 = 4)",
    hasBtn: true,
    hasDesc: false,
  },
  {
    title: "□□대 ◇◇학과",
    hasVTry: false,
    hasVFit: true,
    hasVSafe: false,
    desc: "교과 70 + 서류 30",
    desc2: "2.0 · 0.1 여유",
    desc3: "없음",
    hasDiv: false,
    hasBtn: false,
    hasDesc: true,
  },
  {
    title: "◇◇대 ○○학과",
    hasVTry: false,
    hasVFit: false,
    hasVSafe: true,
    desc: "교과 100",
    desc2: "2.1 · 0.2 여유",
    desc3: "3개 합 6",
    hasDiv: true,
    green: false,
    red: true,
    title2: "미충족",
    text: "(국 3 + 수 2 + 영 2 = 7 · 1 부족)",
    hasBtn: true,
    hasDesc: false,
  },
];
const TR_LIST_2 = [
  {
    title: "◎◎대 ☆☆학과",
    hasBOk: true,
    hasBDash: false,
    desc: "수학 탐구 · 데이터 분석이 인재상과 맞아요",
    desc2: "1.5 ~ 2.0 · 범위 안",
    desc3: "없음",
    hasVFit: true,
    hasVSafe: false,
    hasVTry: false,
    hasDesc: true,
    hasBtn: false,
  },
  {
    title: "◇◇대 ○○학과",
    hasBOk: true,
    hasBDash: false,
    desc: "동아리 프로젝트 경험이 강점이에요",
    desc2: "1.8 ~ 2.4 · 범위 안",
    desc3: "없음",
    hasVFit: false,
    hasVSafe: true,
    hasVTry: false,
    hasDesc: false,
    hasBtn: true,
  },
  {
    title: "○○대 △△학과",
    hasBOk: false,
    hasBDash: true,
    desc: "전공 관련 과학 탐구가 아직 없어요",
    desc2: "1.3 ~ 1.8 · 0.1 아래",
    desc3: "2개 합 5 · 충족 (수 2 + 영 2)",
    hasVFit: false,
    hasVSafe: false,
    hasVTry: true,
    hasDesc: false,
    hasBtn: true,
  },
];
const CHIP_LIST = [
  { chip: "교과랑 종합 중 뭐가 더 유리해?" },
  { chip: "◇◇대 최저 맞추려면 뭐부터 해?" },
  { chip: "비슷한 학과 더 찾아줘" },
  { chip: "2학년 선택 과목 추천해줘" },
];
const LI_LIST = [
  { no: "1", title: "상담 고르기", desc: "왼쪽 목록에서 지난 상담을 골라 이어서 물어봐요." },
  { no: "2", title: "목표로 등록", desc: "답변 표에서 마음에 드는 학교를 목표로 바로 등록해요." },
  { no: "3", title: "상담 끝내기", desc: "끝내면 최종 요약이 만들어지고 로드맵에 쓸 수 있어요." },
];
const CHIP_LIST_M = [
  { on: true, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: false, chip: "기타" },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 상담 기록, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>상담 기록, 이렇게 써요</h2>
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

/* 팝업: AI 오류 신고 ✕ 어떤 점이 틀렸나요? 하나만 골라 주세요 채점 오류  */
function ReportModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="AI 오류 신고" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>AI 오류 신고</h2>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack">
            <div className="cm-field">
              <span className="cm-label">
                어떤 점이 틀렸나요?{' '}
                <span className="cm-tiny cm-muted">하나만 골라 주세요</span>
              </span>
              <div className="cm-chips">
                {CHIP_LIST_M.map((it, i) => (
                  <button key={i} className={`cm-chip cm-sm${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
                ))}
              </div>
            </div>
            <div className="cm-field">
              <label htmlFor="rp-detail">
                자세히 알려 주세요{' '}
                <span className="cm-tiny cm-muted">선택</span>
              </label>
              <textarea className="cm-input" placeholder="예: ◇◇대 수능 최저는 3개 합 7인데 6으로 나와요" />
            </div>
            <p className="cm-hint-box">신고한 답변과 그때 쓴 기준 성적이 함께 전송돼요 · 확인되면 알림으로 알려 드려요</p>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-dark" type="button">신고하기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 상담을 끝낼까요? ✕ 지금까지 대화를 모아 최종 요약을 만들어요. 끝낸  */
function EndPlanModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="상담을 끝낼까요?" aria-modal="true" className="cm-modal cm-sm" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>상담을 끝낼까요?</h2>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <p className="cm-small">지금까지 대화를 모아 최종 요약을 만들어요.</p>
          <p className="cm-tiny cm-muted" style={{ marginTop: "6px" }}>끝낸 상담에는 더 질문할 수 없어요 · 요약은 이 상담에서 언제든 다시 볼 수 있고, 로드맵 만들 때 쓰여요.</p>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>계속 상담하기</button>
          <button className="cm-btn cm-dark" type="button"
            onClick={onClose}>끝내고 요약 보기</button>
        </div>
      </section>
    </div>
    </>
  );
}

// 판정 글자 → 배지 색 class (표 그릴때 사용)
const VERDICT_CLASS = { '안정': 'cm-v-safe', '적정': 'cm-v-fit', '소신': 'cm-v-try', '상향': 'cm-v-try' };
// 전형 code → 화면 글자
const TRACK_LABEL = { GYOGWA: '교과', JONGHAP: '종합', NONSUL: '논술' };
const FIELD_LABEL = {
  HUMANITIES: '인문 계열', SOCIAL: '사회 계열', NATURAL: '자연 계열', ENGINEERING: '공학 계열',
  MEDICAL: '의약 계열', EDUCATION: '교육 계열', ARTS: '예체능 계열',
};

// "2026-12-11T00:35:12" → "12월 11일"
const dayText = (s) => {
  if (!s) return '';
  const d = new Date(s); // 날짜로 바꾸기
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
};


// 한 줄 안의 **굵게** → 굵게 바꾸기, <b>로 바꿔 줌
// "**결론**이에요" → ["", "결론", "이에요"] 로 쪼개짐 → 홀수 번째(1)가 ** 안쪽 글자
const boldText = (line) =>
  line.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 === 1 ? <b key={i}>{part}</b> : part));

// 요약 글을 세 부분으로 나눔
// first: 첫 줄(결론) / body: 중간 줄들 / last: 마지막 마무리 인사("더 궁금한 ~")
const splitAnswer = (text) => {
  const lines = (text ?? '').split('\n').filter((line) => line.trim());
  const rest = lines.slice(1);
  // 마지막 줄이 "- " 목록이 아니면 마무리 인사로 봄
  const hasLast = rest.length > 0 && !rest[rest.length - 1].startsWith('- ');
  return {
    first: lines[0] ?? '',
    body: hasLast ? rest.slice(0, -1) : rest,
    last: hasLast ? rest[rest.length - 1] : '',
  };
};

// 한 줄 그리기 - "- "로 시작하면 들여쓴 목록, 아니면 문단
const AnswerLine = ({ line }) =>
  line.startsWith('- ')
    ? <p style={{ paddingLeft: "12px" }}>· {boldText(line.slice(2))}</p>
    : <p>{boldText(line)}</p>;


// 수능 최저 칸 - 교과 종합 논술 표가 같이 사용
// 기준 글자를 보여주고, 충족/미충족일때만 아래 근거 붙임
const MinCell = ({ row }) => (
  // minWidth - "확인 필요"가 두 줄로 안 꺾이게 최소 폭
  <td className="cm-small" style={{ minWidth: "88px" }}>
    {row.minRule}
    {(row.minMet === '충족' || row.minMet === '미충족') && (
      <div className={row.minMet === '충족' ? 'cm-green' : 'cm-red'}>
        <b>{row.minMet}</b>{' '}{row.minDetail}
      </div>
    )}
  </td>
);


// 더미 — 헤더 정보 API의 membership으로 바꾸세요
const IS_PREMIUM = true; 

export default function ConsultChat() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const navigate = useNavigate();

  const { consultNum } = useParams();;

  const [token, setToken] = useAtom(tokenAtom);

  // 답변 담아두는 상자 → 받은 답변 {answer, tables} - 처음엔 없음(null)
  const [report, setReport] = useState(null); 
  // 불러오는 중인지 - 들어오자마자 부르니까 처음부터 true
  const [loading, setLoading] = useState(true);
  // 에러 문구 - 없으면 빈 글자
  const [err, setErr] = useState('');

  // 상담 상세
  const [detail, setDetail] = useState(null);

  // 왼쪽 목록
  // [{consultId, title, type, createdAt, endedAt}]
  const [list, setList] = useState([]);
  const [tab, setTab] = useState('ALL'); // 전체 SUSI JEONGSI

  // 탭이 바뀔 때마다 목록 다시 받기
  useEffect(() => {
    if(!token) return;
    kaxios(token, setToken).get('/consult/list', {
      params: tab === 'ALL' ? {} : {type: tab},
    }).then((res) => setList(res.data ?? []))
    .catch((err) => console.log('상담 목록 오류', err));
  }, [token, tab]);

  // 상담 상세 불러오기
  useEffect(() => {
    if(!token) return;
    kaxios(token, setToken).get(`/consult/detail/${consultNum}`)
      .then((res) => setDetail(res.data))
      .catch((err) => console.log("상담 상세 오류", err));
  }, [token, consultNum]);

  // 마지막으로 답변 요청 보낸 상담 번호 - 같은 상담으로 두 번 보내는 거 막기 (돈 두 번 방지)
  const called = useRef(null);

  // 화면 들어오면 답변 불러오기
  useEffect(() => {
    if(!token) return;
    if(called.current === consultNum) return; // 이미 보냈으면 또 안보냄
    called.current = consultNum;

    // 다른 상담으로 바뀌었으니 이전 답변 지우고 로딩부터
    setReport(null);
    setErr('');
    setLoading(true);

    // 답변 만드는데 오래걸림, 이 요청만 3분까지 기다림
    kaxios(token, setToken).post(`/consult/report/${consultNum}`, null, { timeout: 180000 })
      .then((res) => { // 받은 {answer, tables} 저장
        setReport(res.data); 
        if(res.data?.title) {
          setList((prev) => prev.map((it) =>
          String(it.consultId) === consultNum ? {...it, title: res.data.title } : it));
        }
      }).catch((err) => {
        console.log('상담 답변 오류', err);
        setErr('답변을 만들지 못했어요 · 새로고침해서 다시 시도해 주세요');
      }).finally(() => setLoading(false)) // 성공이든 실패든 로딩 끝
  }, [token, consultNum]);

  // 받은 표에서 전형별로 꺼내기, 없으면 null
  // track을 전달하면 해당 전형에 맞는 표를 찾아줌
  const tableOf = (track) => report?.tables?.find((t) => t.track === track) ?? null;
  const gyogwa = tableOf("GYOGWA");
  const jonghap = tableOf("JONGHAP");
  const nonsul = tableOf("NONSUL");

  // 요약 글 나누기 - 답변 없으면 null
  const ans = report ? splitAnswer(report.answer) : null;

  // 상단 제목 - report에서 온 게 있으면 그거(AI 제목), 없으면 상세의 제목
  const title = report?.title || detail?.title || '';

  // 상단 부분
  // 배지 - 수시/정시, 전형
  const topBadge = !detail ? ''
    : detail.type === 'SUSI'
      ? ['수시', ...(detail.tracks ?? []).map((c) => TRACK_LABEL[c]).filter(Boolean)].join(' · ')
      : '정시';

  // 내신 등급
  const topInfo = !detail ? ''
    : detail.type === 'SUSI' && detail.naesinAvg != null
      ? `내신 ${Number(detail.naesinAvg).toFixed(2)}등급`
      : '';
  
  // 목표 줄
  const target = detail?.target ?? {};
  // 없이 상담이면 학교 안 보임
  const goalUniv = target.useGoal ? (target.univ ?? []) : [];

  return (
    <PremiumLock locked={!IS_PREMIUM} title="입시 컨설팅">
        <div className="cm-root cs-area cm-screen">
          <div className="cm-container cm-mid cm-main">
            <div className="cm-page-head">
              <div className="cm-crumb">입시 컨설팅</div>
              <div className="cm-ph-title">
                <span className="cm-ph-icon">
                  <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <path className="cm-i-fill" d="M4 5h16v11H9l-5 4z" />
                    <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
                  </svg>
                </span>
                <h1>상담 기록</h1>
                <button className="cm-guide-btn" data-page="CONSULT_CHAT" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">지난 상담을 다시 보고 이어서 물어볼 수 있어요 · 상담을 끝내면 최종 요약이 만들어져요</p>
            </div>
            <div className="cs-chat-shell">
              <aside className="cs-chat-side">
                {/* 새 상담 */}
                <a className="cm-btn cm-dark cm-block"
                  onClick={() => navigate('/consult/setup')}>+ 새 상담</a>
                
                {/* 탭 - 누르면 tab 바뀌고 useEffect가 목록 다시 받음 */}
                <div className="cm-seg" role="tablist">
                  {[['ALL', '전체'], ['SUSI', '수시'], ['JEONGSI', '정시']]
                    .map(([code, label]) => (
                      <button key={code} aria-selected={tab === code} role="tab" type="button"
                         className={tab === code ? 'cm-on' : ''}
                         onClick={() => setTab(code)}>{label}</button>
                    ))}
                </div>
                {/* 상담 목록 */}
                <div style={{
                  maxHeight: "480px",
                  overflowY: "auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  scrollbarWidth: "none", // 스크롤바 숨기기 - 자리도 안 차지해서 항목이 안 밀림
                }}>
                  {list.length === 0 ? (
                    <div className="cm-empty-box cm-tiny" style={{ padding: "18px 8px" }}>
                      {tab === 'SUSI' ? '수시 ' : tab === 'JEONGSI' ? '정시 ' : ''}상담이 아직 없어요
                    </div>
                  ) : list.map((it) => (
                    <a key={it.consultId}
                      className={`cs-item${String(it.consultId) === consultNum ? ' cm-on' : ''}`}
                      style={{ textDecoration: "none", color: "inherit", cursor: "pointer"}}
                      onClick={() => navigate(`/consult/${it.consultId}`)}>
                      <span className="cm-tiny cm-muted">
                        {dayText(it.createdAt)} · {it.type === 'SUSI' ? '수시' : '정시'}
                        {it.endedAt && ' · 끝남'}</span>
                      <b style={{ fontSize: "13.5px" }}>{it.title}</b>
                    </a>
                  ))}
                </div>
              </aside>

              <section className="cs-chat-main">
                <div className="cs-chat-top">
                  {/* 상담 제목만 */}
                  {title && <b style={{ fontSize: "16px" }}>{title}</b>}
                </div>
                <div className="cs-chat-goal">
                  {/* 묶음마다 같은 형식: 작은 이름표 + 태그 */}

                  {/* 상담 종류 */}
                  {topBadge && (
                    <>
                      <span className="cm-tiny cm-muted">상담</span>
                      <span className="cm-tag">{topBadge}</span>
                    </>
                  )}

                  {/* 내신 - 수시이고 값 있을 때만 */}
                  {detail?.type === 'SUSI' && detail?.naesinAvg != null && (
                    <>
                      <span className="cm-tiny cm-muted" style={{ marginLeft: "12px" }}>내신</span>
                      <span className="cm-tag">{Number(detail.naesinAvg).toFixed(2)}등급</span>
                    </>
                  )}

                  {/* 희망 계열 */}
                  {(target.fields ?? []).length > 0 && (
                    <>
                      <span className="cm-tiny cm-muted" style={{ marginLeft: "12px" }}>희망 계열</span>
                      {target.fields.map((code) => (
                        <span key={code} className="cm-tag">{FIELD_LABEL[code] ?? code}</span>
                      ))}
                    </>
                  )}

                  {/* 목표 학교 */}
                  {goalUniv.length > 0 && (
                    <>
                      <span className="cm-tiny cm-muted" style={{ marginLeft: "12px" }}>목표 학교</span>
                      {goalUniv.map((u, i) => (
                        <span key={i} className="cm-tag">
                          {u.univ && <b>{u.univ}</b>}
                          {u.major && (
                            <span style={{ marginLeft: u.univ ? "5px" : 0 }}>{u.major}</span>
                          )}
                        </span>
                      ))}
                    </>
                  )}

                  {/* 계열도 학교도 없으면 - 같은 형식으로 */}
                  {detail && (target.fields ?? []).length === 0 && goalUniv.length === 0 && (
                    <>
                      <span className="cm-tiny cm-muted" style={{ marginLeft: "12px" }}>목표</span>
                      <span className="cm-tag">없이 상담</span>
                    </>
                  )}
                </div>
                {/* 이전 대화 보기 */}
                <div className="cs-chat-body">
                  <div className="cs-turn-sum">
                    <button aria-expanded="false" className="cs-turn-head" type="button">
                      <span className="cs-turn-line"></span>
                      <span>이전 대화 보기 · 1~10번째</span>
                      <span className="cm-tiny">펼치기 ▾</span>
                      <span className="cs-turn-line"></span>
                    </button>
                  </div>
                  {/* 내 질문 - 질문 없이 시작한 상담이면 말풍선 안 그림 */}
                  {detail?.question && (
                    <div className="cs-bubble-me">{detail.question}</div>
                  )}
                  <div className="cs-ai-row">
                    <span className="cs-ai-av">AI</span>
                    <div className="cs-ai-msg">
                      {loading ? (
                        // 1. 불러오는 중 - 1분 넘게 걸림, 기다리라고 안내
                        <p className="cm-muted">학생부와 성적을 분석하는 중이에요 · 1분 정도 걸려요</p>
                      ) : err ? (
                        // 2. 실패
                        <p className="cm-red">{err}</p>
                      ) : (
                        // 3. 성공 - 요약 표
                        <>
                          {/* 결론 - 박스로 맨 위에 */}
                          <div className="cm-hint-box" style={{ marginBottom: "10px" }}>{boldText(ans.first)}</div>
                          {/* 핵심 목록 */}
                          {ans.body.map((line, i) => <AnswerLine key={i} line={line} />)}
                          {/* 학생부교과 표 - 상담에서 교과 골랐을 때만 */}
                          {gyogwa && (
                            <>
                              <h4 style={{ marginTop: "22px" }}>
                                학생부교과{' '}
                                <small>내신 중심 · 서류 평가가 있는 대학은 세특도 봐요</small>
                              </h4>
                              <div className="cm-tablebox">
                                <table>
                                  <thead>
                                    <tr>
                                      <th>대학 · 학과</th>
                                      <th>판정</th>
                                      <th>평가 방식</th>
                                      <th>내신 (70% 컷)</th>
                                      <th>수능 최저</th>
                                      <th></th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {gyogwa.rows.map((it, i) => (
                                      <tr key={i}>
                                        {/* 1. 학교 + 학과, 아래 전형 이름 */}
                                        <td>
                                          <b>{it.univ}</b>{' '}{it.major}
                                          <div className="cm-tiny cm-muted">{it.method}</div>
                                        </td>
                                        {/* 2. 판정 */}
                                        <td style={{ whiteSpace: "nowrap" }}>
                                          <span className={`cm-verdict ${VERDICT_CLASS[it.verdict] ?? ''}`}>{it.verdict}</span>
                                        </td>
                                        {/* 3. 평가 방식 - "교과 100"이 안 꺾이게 */}
                                        <td className="cm-small" style={{ whiteSpace: "nowrap" }}>{it.evalWay}</td>
                                        {/* 4. 70% 컷 / 아래 여유·부족 - "약 2.2등급(추정)"이 안 꺾이게 */}
                                        <td className="cm-small" style={{ whiteSpace: "nowrap" }}>
                                          {it.naesinCut}
                                          <div className="cm-tiny cm-muted">{it.naesinGapText}</div>
                                        </td>
                                        {/* 5. 수능 최저 */}
                                        <MinCell row={it} />
                                        {/* 6. 목표로 등록 */}
                                        <td style={{ whiteSpace: "nowrap" }}>
                                          <button className="cm-btn cm-xs" type="button">목표로 등록</button>
                                        </td>
                                      </tr>
                                    ))}    
                                  </tbody>
                                </table>
                              </div>
                            </>
                          )}

                          {/* 학생부 종합 표 */}
                          {jonghap && (
                            <>
                              <h4 style={{ marginTop: "22px" }}>
                                학생부종합{' '}
                                <small>세특 · 창체 + 내신</small>
                              </h4>
                              <div className="cm-tablebox">
                                <table>
                                  <thead>
                                    <tr>
                                      <th>대학 · 학과</th>
                                      <th>판정</th>
                                      <th>세특 연결도</th>
                                      <th>내신 (합격자 범위)</th>
                                      <th>수능 최저</th>
                                      <th></th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {jonghap.rows.map((it, i) => (
                                      <tr key={i}>
                                        {/* 1. 학교 + 학과, 아래 전형 이름 */}
                                        <td>
                                          <b>{it.univ}</b>{' '}{it.major}
                                          <div className="cm-tiny cm-muted">{it.method}</div>
                                        </td>
                                        {/* 2. 판정 - 다른 표들이랑 같은 자리 */}
                                        <td style={{ whiteSpace: "nowrap" }}>
                                          <span className={`cm-verdict ${VERDICT_CLASS[it.verdict] ?? ''}`}>{it.verdict}</span>
                                        </td>
                                        {/* 3. 세특 연결도 - 높음은 진한 배지, 보통·낮음은 점선 / 아래 근거 활동 */}
                                        <td className="cm-small">
                                          <span className={`cm-badge ${it.seteukLevel === '높음' ? 'cm-b-ok' : 'cm-b-dash'}`}>{it.seteukLevel}</span>
                                          <div className="cm-tiny cm-muted">{it.seteukReason}</div>
                                        </td>
                                        {/* 4. 합격자 내신 범위 / 아래 내 위치 */}
                                        <td className="cm-small">
                                          {it.naesinRange}
                                          <div className="cm-tiny cm-muted">{it.naesinPos}</div>
                                        </td>
                                        {/* 5. 수능 최저 */}
                                        <MinCell row={it} />
                                        {/* 6. 목표로 등록 */}
                                        <td style={{ whiteSpace: "nowrap" }}>
                                          <button className="cm-btn cm-xs" type="button">목표로 등록</button>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </>
                          )}

                          {/* 논술표 */}
                          {nonsul && (
                            <>
                              <h4 style={{ marginTop: "22px" }}>
                                논술{' '}
                                <small>논술 실력은 알 수 없어서 수능 최저 · 수학 등급으로 판정했어요</small>
                              </h4>
                              <div className="cm-tablebox">
                                <table>
                                  <thead>
                                    <tr>
                                      <th>대학 · 학과</th>
                                      <th>판정</th>
                                      <th>평가 방식</th>
                                      <th>논술 유형 · 시험</th>
                                      <th>수능 최저</th>
                                      <th></th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {nonsul.rows.map((it, i) => (
                                      <tr key={i}>
                                        <td>
                                          <b>{it.univ}</b>{' '}{it.major}
                                          <div className='cm-tiny cm-muted'>{it.method}</div>
                                        </td>
                                        {/* 등급 범위 */}
                                        <td style={{ whiteSpace: "nowrap" }}>
                                          <span className={`cm-verdict ${VERDICT_CLASS[it.verdict] ?? ''}`}>{it.verdict}</span>
                                        </td>
                                        <td className='cm-small'>{it.evalWay}</td>
                                        {/* "수리논술 · 수능 후", 아래 작게 경쟁률(알 때만) · 포인트 */}
                                        <td className='cm-small'>
                                          {it.examType} · {it.examTiming}
                                          <div className='cm-tiny cm-muted'>
                                            {it.compRate && it.compRate !== '확인 필요' ? `${it.compRate} · ` : ''}{it.point}
                                          </div>
                                        </td>
                                        <MinCell row={it} />
                                        <td style={{ whiteSpace: "nowrap" }}>
                                          <button className="cm-btn cm-xs" type="button">목표로 등록</button>
                                        </td>                                      
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </>
                          )}

                          {/* 마무리 인사 - 표를 다 본 다음에 */}
                          {ans.last && <p>{boldText(ans.last)}</p>}

                          {/* 맨 아래 한 줄: 왼쪽 안내 문구, 오른쪽 오류 신고 */}
                          <div className="cm-row" style={{ justifyContent: "space-between", borderTop: "1px dashed var(--cm-line)", paddingTop: "8px" }}>
                            <span className="cm-tiny cm-muted">입결·수능최저는 AI 추정치예요 · 최신 모집요강을 꼭 확인해 주세요</span>
                            <button className="cm-ulink cm-tiny" type="button"
                            onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</button>
                          </div>                         
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="cs-chat-input">
                  <div className="cm-row" style={{ gap: "6px" }}>
                    <span className="cm-tiny cm-muted">추천 질문</span>
                    {CHIP_LIST.map((it, i) => (
                      <button key={i} className="cm-chip cm-sm" type="button">{it.chip}</button>
                    ))}
                  </div>
                  <div className="cm-row cm-nowrap">
                    <input className="cm-input" placeholder="성적, 학교, 전형에 대해 물어보세요" />
                    <button className="cm-btn cm-dark" type="button">보내기</button>
                  </div>
                  <div className="cm-row" style={{ justifyContent: "flex-end" }}>
                    <button className="cm-btn cm-sm cm-primary" type="button" onClick={() => setModal('EndPlanModal')}>상담 끝내기</button>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
        {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
        {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
        {modal === 'EndPlanModal' && <EndPlanModal onClose={() => setModal(null)} />}
    </PremiumLock>
  );
}
