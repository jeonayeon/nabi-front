import { useState, useEffect } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { useNavigate } from 'react-router-dom';
import PremiumLock from '../../components/common/PremiumLock';
import usePremium from '../../components/consult/usePremium'; // [프리미엄 잠금] 추가: 서버(/premium/check)에서 멤버십 확인
import useConsultCredit from '../../components/consult/useConsultCredit'; // [입시 크레딧] 추가: 크레딧 금액 · 남은 크레딧
import ConsultCreditNotice from '../../components/consult/ConsultCreditNotice'; // [입시 크레딧] 추가: 크레딧 안내 카드 (레벨테스트와 같은 모양)

/**
 * 입시 상담 시작
 * URL: /consult
 * 정의서: 아연_입시컨설팅 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
// 수시 전형 - 목표 진로와 같은 code로 저장
const TRACKS = [
  { code: 'GYOGWA', label: '학생부교과' },
  { code: 'JONGHAP', label: '학생부종합' },
  { code: 'NONSUL', label: '논술' },
];

const FIELDS = [
  { code: 'HUMANITIES', label: '인문 계열' },
  { code: 'SOCIAL', label: '사회 계열' },
  { code: 'NATURAL', label: '자연 계열' },
  { code: 'ENGINEERING', label: '공학 계열' },
  { code: 'MEDICAL', label: '의약 계열' },
  { code: 'EDUCATION', label: '교육 계열' },
  { code: 'ARTS', label: '예체능 계열' },
];

// 서버 글자(JSON) → 배열, 비었거나 깨졌으면 빈 배열
// 문자열로 된 JSON 데이터를 객체나 배열로 변환하고 값이 없으면 빈 배열로 반환하는 기능
// "[\"JONGHAP\",\"GYOGWA\"]" 처럼 글자로 오기 때문에 parse로 배열로 바꿔야함
const parse = (s) => {
  try { // JSON.parse - JSON 문자열을 자바스크립트 데이터로 변환
    // s ?? '[]' - s에 값이 없으면 빈 배열 문자열 사용, 변환 결과가 null 또는 undefined일때 오른쪽 값 사용하는 연산자
    return JSON.parse(s ?? '[]') ?? []; 
  } catch { return [];}
}


// [입시 흐름] 수정: 이 화면 3단계(주제 · 성적 · 시작)만 있던 안내 → 상담 끝 · 로드맵까지 전체 흐름 4단계
//   (상담을 끝내야 요약이 생기고, 그 요약으로 로드맵을 만든다는 걸 처음부터 알 수 있게)
const LI_LIST = [
  { no: "1", title: "주제 고르기", desc: "수시 · 정시와 전형을 고르면 등록된 내신 · 모의고사 · 학생부를 자동으로 가져와요." },
  { no: "2", title: "AI와 상담", desc: "학교마다 안정 · 적정 · 상향 판정을 받고, 궁금한 걸 이어서 물어봐요." },
  { no: "3", title: "상담 끝내기", desc: "다 물어봤으면 [상담 끝내기]를 눌러요. 상담 내용이 요약으로 정리돼요." },
  { no: "4", title: "로드맵 만들기", desc: "요약 창의 [로드맵 만들러 가기]에서 그 상담으로 학기별 계획을 만들어요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 입시 상담, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>입시 상담, 이렇게 써요</h2>
          <p className="cm-muted cm-small">상담을 시작해서 로드맵을 받기까지 4단계예요.</p>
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

/* 팝업: 목표 학교 · 학과 추가 이 상담에만 써요 · 학교만 · 학과만 · 둘  */
function AddModal({ onClose, onAdd }) {
  const [token, setToken] = useAtom(tokenAtom);

  // 학교
  const [univKw, setUnivKw] = useState(''); // 학교 검색어
  const [univRes, setUnivRes] = useState([]);      // 학교 검색 결과
  const [univSel, setUnivSel] = useState(null);    // 고른 학교
  const [univSearched, setUnivSearched] = useState(false);

  // 학과
  const [majorKw, setMajorKw] = useState('');
  const [majorRes, setMajorRes] = useState([]);
  const [majorSel, setMajorSel] = useState(null);
  const [majorSearched, setMajorSearched] = useState(false);

  const [err, setErr] = useState(''); // 안내 문구

  // 학교 검색 - 학과 이미 적었으면 그 학과 있는 학교만
  const searchUniv = () => {
    if(!univKw.trim() && !majorSel) { setErr('학교 이름을 입력해 주세요'); return; }
    setErr('');

    kaxios(token, setToken).get('/mypage/goal/univ', {
      params: { keyword: univKw.trim(), major: majorSel }
    }).then((res) => { setUnivRes(res.data ?? []); setUnivSearched(true); })
    .catch((err) => console.log('학교 검색 오류', err));
  };

  // 학과 검색 - 학교 이미 적었으면 그 학교에 있는 학과만
  const searchMajor = () => {
    if(!majorKw.trim() && !univSel) { setErr('학과 이름을 입력해 주세요'); return; }
    setErr('');

    kaxios(token, setToken).get('/mypage/goal/major', {
      params: { keyword: majorKw.trim(), univ: univSel }
    }).then((res) => { setMajorRes(res.data ?? []); setMajorSearched(true); })
    .catch((err) => console.log('학과 검색 오류', err));
  };


  // 학교·학과 한 칸 - 검색칸은 항상 보이고, 고르면 칸에 이름이 들어가고 목록은 닫힘
  const pickBox = ({ label, placeholder, kw, setKw, search, res, searched, sel, setSel, reset, limit }) => (
    <div className="cm-field">
      <span className="cm-label">{label}</span>
      <div className="cm-row cm-nowrap">
        <input className="cm-input" placeholder={placeholder} value={kw}
          onChange={(e) => {
            setKw(e.target.value);
            if (sel) setSel(null); // 고른 뒤에 글자를 고치면 선택 풀림
          }}
          onKeyDown={(e) => e.key === 'Enter' && search()} />
        <button className="cm-btn cm-primary" type="button" onClick={search}
          style={{ flexShrink: 0, whiteSpace: "nowrap" }}>검색</button>
      </div>
      {/* 아직 안 골랐을 때만 결과 목록 */}
      {!sel && res.length > 0 && (
        <div className="cm-list" style={{ maxHeight: "220px", overflowY: "auto", marginTop: "8px" }}>
          {res.map((name) => (
            <div key={name} className="cm-li" style={{ padding: "10px 0px" }}>
              <b className="cm-grow">{name}</b>
              <button className="cm-btn cm-sm" type="button"
                onClick={() => { setSel(name); setKw(name); reset(); }}>선택</button>
            </div>
          ))}
        </div>
      )}
      {!sel && res.length === limit && (
        <p className="cm-tiny cm-muted" style={{ marginTop: "8px" }}>결과가 많아서 {limit}개까지만 보여요 · 이름을 더 자세히 입력해 주세요</p>
      )}
      {!sel && searched && res.length === 0 && (
        <p className="cm-tiny cm-muted" style={{ marginTop: "8px" }}>검색 결과가 없어요</p>
      )}
    </div>
  );

  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="목표 학교 · 학과 추가" aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>목표 학교 · 학과 추가</h2>
            <p className="cm-desc">이 상담에만 써요 · 학교만 · 학과만 · 둘 다 골라도 돼요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button"
            onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack cm-s12">
            {pickBox({
              label: '학교', placeholder: '예: △△대학교', kw: univKw, setKw: setUnivKw,
              search: searchUniv, res: univRes, searched: univSearched,
              sel: univSel, setSel: setUnivSel, limit: majorSel ? 200 : 30,
              reset: () => { setUnivRes([]); setUnivSearched(false); },
            })}
            {pickBox({
              label: '학과', placeholder: univSel ? '비워 두고 검색하면 이 학교 학과가 다 나와요' : '예: 컴퓨터공학과',
              kw: majorKw, setKw: setMajorKw, search: searchMajor,
              res: majorRes, searched: majorSearched,
              sel: majorSel, setSel: setMajorSel, limit: univSel ? 200 : 30,
              reset: () => { setMajorRes([]); setMajorSearched(false); },
            })}
            {err && <p className="cm-tiny" style={{ color: '#c0493c' }}>{err}</p>}
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-primary" type="button"
            disabled={!univSel && !majorSel}
            onClick={() => onAdd([{univ: univSel, major: majorSel}])}>추가하기</button>
        </div>
      </section>
    </div>
    </>
  );
}  


export default function ConsultSetup() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [token, setToken] = useAtom(tokenAtom);
  const premium = usePremium(); // [프리미엄 잠금] 추가: null(확인 중) | true(프리미엄) | false(잠금)
  // [입시 크레딧] 추가: 상담 시작(첫 답변) 금액 · 남은 크레딧 - 모자라면 시작 전에 막음 (상담만 만들어지고 답이 안 나오는 일 없게)
  const { credit } = useConsultCredit(premium);
  const startShort = credit?.start != null && credit.remaining < credit.start;
  const navigate = useNavigate();

  // 서버에서 받은 것 - 화면에 보여주는 용도
  const [setup, setSetup] = useState(null); // /consult/setup 응답 통째로 
  const [loaded, setLoaded] = useState(false); // 불러오기 끝났는지

  // 이 상담에서 고르는 것 - 마이페이지에 저장 안함
  const [type, setType] = useState('SUSI'); // 수시 정시 - SUSI, JEONGSI
  const [tracks, setTracks] = useState([]); // 고른 전형 code

  // 목표 학교 있이 / 없이
  const [useGoal, setUseGoal] = useState(true);
  // 희망 계열 code
  const [fields, setFields] = useState([]); // 고른 계열 code
  // [{univ, major, on}] on = 체크
  const [univList, setUnivList] = useState([]); // 고른 대학, 학과 [{univ, major}]

  // 모의고사 목록 - 체크한 항목 id
  const [mockIds, setMockIds] = useState([]);

  // 먼저 물어볼 것
  const [question, setQuestion] = useState('');
  // 상담 시작 중인지 - 중복 방지
  const [starting, setStarting] = useState(false);
  // 버튼 옆 안내 문구
  const [msg, setMsg] = useState('');


  // 처음 들어올 때 - 상담 설정 목록 불러오기
  useEffect(() => {
    if(!token) return; // 토큰 준비 전이면 기다림(401 방지)
    if(premium !== true) return; // [프리미엄 잠금] 추가: 프리미엄일 때만 불러옴 - 잠금(false) · 확인 중(null)이면 서버가 403으로 막아서 요청 안 보냄
    kaxios(token, setToken).get("/consult/setup")
      .then((res) => {
        console.log('상담 설정', res.data);
        setSetup(res.data);

        // 목표, 진로에서 고른 전형으로 시작 - 정시는 제거
        const goalTracks = parse(res.data?.goal?.tracks);
        // 서버에서 받아온 목표 계열 데이터 가져옴 → 미리 정해준 계열 목록에 해당하는 값만 골라 화면에 저장
        // some() - 배열 안에 조건 만족하는 데이터 하나라도 있는지 확인하는 기능
        // TRACKS에 없는 건 거르고 있는 것만 가져오겠다
        setTracks(goalTracks.filter((c) => TRACKS.some((t) => t.code === c)));
        setFields(parse(res.data?.goal?.fields));

        const goalUniv = parse(res.data?.goal?.univ);
        setUnivList(goalUniv.map((u) => ({...u, on: true})));
        setUseGoal(goalUniv.length > 0);
      }).catch((err) => {
        console.log('상담 설정 불러오기 오류', err)
      }).finally(() => setLoaded(true));
  }, [token, premium]) // [프리미엄 잠금] premium 추가 - 확인이 끝나면 다시 실행

    
  // 칩 토글 - 현재 선택된 항목들의 배열, 선택된 항목을 변경하는 함수, 지금 클릭한 항목의 코드
  const toggle = (list, setList, code) => {
    // includes() - 배열 안에 특정 값 있는지 확인, 즉 지금 클릭한 항목이 이미 선택되어 있는지 확인
    setList(list.includes(code) ? list.filter((x) => x !== code)
      : [...list, code]);
  };

  // 내신 목록 - setup 없으면 빈 배열
  const naesin = setup?.naesin ?? [];
  // { schoolGrade: 1, semester: 2 } → "고1 2학기"
  const term = (n) => `고${n.schoolGrade} ${n.semester}학기`;
  // 맨 뒤(가장 오래됨) ~ 맨 앞(최근)
  const naesinRange = naesin.length > 0
    ? `${term(naesin[naesin.length - 1])} ~ ${term(naesin[0])}`
    : '';

  // 모의고사 목록 - 최근 시험부터
  const mocks = setup?.mock ?? [];
  // 영역 등급 → "국어2 수학1 영어2" (제2외국어는 과목명으로)
  const areaText = (area) =>
    // area에 값 없으면 빈 배열, map()이 배열에 사용할 수 있어서
    (area ?? []).map((a)=>
      // 왼쪽 값 없거나 빈 값처럼 취급되면 오른쪽 값 사용 / elective - 선택과목명
      // join() - 배열에 있는 여러 값을 하나의 문자열로 합치는 기능
      `${a.elective || a.area} ${a.grade ?? '-'}`).join(' · ');

  // 학생부 항목 가져오기 - 탭별 개수, 올린 파일 (없으면 빈 값)
  const counts = setup?.recordCounts ?? {};
  const recordFile = setup?.recordFile ?? null;

  // 팝업에서 추가 - 이 상담 목록에만
  const addUniv = (rows) => {
    const same = (a,b) => (a.univ ?? '') === (b.univ ?? '') && (a.major ?? '') === (b.major ?? ''); 
    const news = rows
      .filter((r) => !univList.some((u) => same(u, r)))
      .map((r) => ({...r, on: true}));
    setUnivList([...univList, ...news]);
    setModal(null);
  };

  // 상담 시작 - 고른 것 보내고 만들어진 상담 번호로 이동
  const start = () => {
    if(starting) return; // 이미 보내는 중이면 무시

    // 빈 값 확인
    if(type == 'SUSI' && tracks.length === 0) { setMsg('전형을 하나 이상 골라 주세요'); return; }
    if(type === 'JEONGSI' && mockIds.length === 0) { setMsg('모의고사를 하나 이상 골라 주세요'); return; }

    // 체크된 목표 학교만 {univ, major}로
    const pickedUniv = univList.filter((u) => u.on).map((u) => ({
      univ: u.univ, major: u.major
    }));
    if(useGoal && pickedUniv.length === 0) { setMsg('목표 학교 · 학과를 하나 이상 체크하거나 [없이 상담]을 골라 주세요'); return; }
    if (!useGoal && fields.length === 0) { setMsg('없이 상담은 희망 계열을 하나 이상 골라 주세요'); return; }
    if(startShort) return; // [입시 크레딧] 부족하면 시작 안 함 (안내 카드에 부족 문구가 보임)
    setMsg('');
    setStarting(true);

    kaxios(token, setToken).post('/consult/start', {
      type,
      tracks: type === 'SUSI' ? tracks: ['JEONGSI'], // 정시는 전형 칩 없음, 고정
      mockIds,
      useGoal,
      fields,
      univ: useGoal ? pickedUniv : [],
      question: question.trim()
    }).then((res) => {
      navigate(`/consult/${res.data}`); // res.data = consultId
    }).catch((err) => {
      console.log('상담 시작 오류', err);
      setMsg('상담을 시작하지 못했어요 · 잠시 후 다시 시도해 주세요');
      setStarting(false);
    });
  };

  // [프리미엄 잠금] 추가: 멤버십 확인이 끝나기 전에는 아무것도 안 그림 (잠금 화면이 깜빡이지 않게)
  //   ※ 모든 훅(useState·useEffect 등) 뒤에 있어야 해서 여기(return 바로 위)에 둠
  if (premium === null) return null;

  // [프리미엄 잠금] locked={!premium} (프리미엄이 아니면 잠금 카드가 뜸)
  return (
    // [프리미엄 잠금] 추가: 잠금 카드 색을 족보처럼 맞추려고 바깥을 화면 틀(cm-root cs-area cm-screen)로 감쌈
    //   잠금 카드는 감싼 틀의 포인트 색(--cm-pt)을 따라감 → 족보와 같은 코랄색 + 같은 카드 모양
    //   (감싸지 않으면 틀 바깥이라 앱 기본 주황색에 카드 글씨 크기 · 체크 표시 색이 달라짐)
    <div className="cm-root cs-area cm-screen">
    <PremiumLock locked={!premium} title="입시 컨설팅">
        <div className="cm-root cs-area cm-screen">
          <div className="cm-container cm-mid cm-main">
            <div className="cm-page-head">
              <div className="cm-crumb">입시 컨설팅</div>
              <div className="cm-ph-title">
                <span className="cm-ph-icon">
                  <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <path className="cm-i-fill" d="M2 9l10-5 10 5-10 5z" />
                    <path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6" />
                  </svg>
                </span>
                <h1>입시 상담</h1>
                <button className="cm-guide-btn" data-page="CONSULT" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">내 성적으로 갈 수 있는 학교와 목표까지 필요한 점수를 AI와 상담해요</p>
              {/* [입시 흐름] 추가: 안내 팝업을 안 열어도 전체 흐름이 보이게 - 제목 아래 한 줄 (지금 어디인지 표시는 안 함, 순서만)
                    단계 이름은 이용 방법 팝업(LI_LIST)과 같음 */}
              <ol className="cs-flow-line" aria-label="입시 상담 순서">
                {LI_LIST.map((it, i) => (
                  <li key={it.no}>
                    {i > 0 && <span className="cs-flow-arrow" aria-hidden="true">→</span>}
                    <span className="cs-no">{it.no}</span>
                    {it.title}
                  </li>
                ))}
              </ol>
            </div>
            <div className="cm-panel cm-stack cm-s24 cs-steps">
              <section>
                <h2 className="cs-step-title">
                  <span className="cs-no">1</span>
                  상담 주제
                </h2>
                <div className="cm-grid2">
                  <button className={`cs-pick${type === 'SUSI' ? ' cm-on' : ''}`}
                    type="button" onClick={() => setType('SUSI')}>
                    <b>대입 수시</b>
                    <span>학생부교과 · 학생부종합 · 논술</span>
                  </button>
                  <button className={`cs-pick${type === 'JEONGSI' ? ' cm-on' : ''}`}
                   type="button" onClick={() => setType('JEONGSI')}>
                    <b>대입 정시</b>
                    <span>모의고사 성적 기준</span>
                  </button>
                </div>
                {/* 전형 선택은 수시일때만 보임 */}
                {type === 'SUSI' && (
                  <div className="cm-row" style={{ marginTop: "12px" }}>
                    <b className="cm-small">전형</b>
                    <div className="cm-chips">
                      {TRACKS.map((it) => (
                        <button key={it.code} className={`cm-chip cm-sm${tracks.includes(it.code) ? ' cm-on' : ''}`}
                          type="button" onClick={() => toggle(tracks, setTracks, it.code)}>{it.label}</button>
                      ))}
                    </div>
                    <span className="cm-tiny cm-muted">여러 개 고를 수 있어요 · 처음엔 목표 · 진로의 관심 전형이 골라져 있어요 · 여기서 바꿔도 마이페이지는 그대로예요</span>
                  </div>
                )}
              </section>

              <section className="cm-stack cm-s12">
                <h2 className="cs-step-title">
                  <span className="cs-no">2</span>
                  기준 성적
                </h2>
                {type === 'SUSI' && (
                  <>
                    <div className="cm-between">
                      <b>내신</b>
                      <a className="cm-btn cm-xs" onClick={() => navigate('/mypage/grade/reg')}>+ 내신 추가</a>
                    </div>
                    <div className="cm-card cm-shadow cm-tight cm-between">
                      <div>
                        <b>내신 전체 · 등록된 성적을 자동으로 가져와요</b>
                        <p className="cm-small cm-muted">
                          {!loaded ? '...'
                            : naesin.length === 0 ? '등록된 내신이 없어요'
                            : <>{' '}{naesinRange} 평균 {Number(setup.naesinAvg).toFixed(2)}등급</>}
                        </p>
                      </div>
                      <a className="cm-ulink" onClick={() => navigate('/mypage/grade')}>항목 보기</a>
                    </div>
                    <p className="cm-tiny cm-muted" style={{ marginTop: "-6px" }}>대학마다 반영 과목 · 학년 비율이 달라 대학별로 따로 계산해요</p>                   
                  </>
                )}

                <div className="cm-between">
                  <b>모의고사</b>
                  <a className="cm-btn cm-xs"
                    onClick={() => navigate('/mypage/grade/reg?type=MOCK')}>+ 모의고사 추가</a>
                </div>
                {loaded && mocks.length === 0 ? (
                  <div className="cm-empty-box">등록된 모의고사가 없어요</div>
                ) : (
                  <div className="cs-checklist">
                    {mocks.map((m) => (
                      <label key={m.mock.mockId} className="cs-ci cm-check">
                        <input checked={mockIds.includes(m.mock.mockId)} type="checkbox"
                          onChange={() => toggle(mockIds, setMockIds, m.mock.mockId)} />
                        <b style={{ width: "150px" }}>{m.mock.examName}</b>
                        <span className="cm-small cm-muted">{areaText(m.area)}</span>
                      </label>
                    ))}
                  </div>
                )}

                <p className="cm-tiny cm-muted" style={{ marginTop: "-6px" }}>여러 회차를 고르면 평균과 흐름을 같이 봐요</p>
                
                {type === 'SUSI' && (
                  <>
                    <div className="cm-between">
                      <b>학생부 항목</b>
                      <a className="cm-btn cm-xs" onClick={() => navigate('/mypage/record')}>학생부 파일 바꾸기</a>
                    </div>
                    <div className="cm-card cm-shadow cm-tight cm-between">
                      <div>
                        <b>교과 세특 {counts.SUBJECT ?? 0}개 · 창체 {counts.CREATIVE ?? 0}개 · 행동특성 {counts.BEHAVIOR ?? 0}개</b>
                        <p className="cm-small cm-muted">
                          {recordFile
                            ? `${recordFile.fileName} · ${String(recordFile.createdAt).slice(0, 10).replaceAll('-','.')} 올림`
                            : '올린 학생부 파일이 없어요'
                          }
                        </p>
                      </div>
                      <a className="cm-ulink"
                        onClick={() => navigate('/mypage/record')}>항목 보기</a>
                    </div>                    
                  </>
                )}
              </section>
              <section className="cm-stack cm-s12">
                <div className="cm-between">
                  <h2 className="cs-step-title" style={{ margin: "0px" }}>
                    <span className="cs-no">3</span>
                    목표 학교{' '}
                    <span className="cm-small cm-muted">(선택)</span>
                  </h2>
                  {useGoal && (
                    <button className="cm-btn cm-xs" type="button"
                      onClick={() => setModal('AddModal')}>+ 학교 · 학과 추가</button>
                  )}
                </div>
                <div className="cm-grid2">
                  <button className={`cs-pick${useGoal ? ' cm-on' : ''}`} type="button"
                    onClick={() => setUseGoal(true)}>
                    <b>목표 학교 · 학과</b>
                    <span>고른 전형으로 목표 학교 골라서 상담</span>
                  </button>
                  <button className={`cs-pick${!useGoal ? ' cm-on' : ''}`} type="button"
                    onClick={() => setUseGoal(false)}>
                    <b>없이 상담</b>
                    <span>성적으로 갈 수 있는 곳부터 찾아요</span>
                  </button>
                </div>
                <p className="cm-tiny cm-muted" style={{ margin: "-4px 0px 0px" }}>처음엔 마이페이지 › 목표 · 진로에 넣은 걸 불러와요 · 여기서 바꾸거나 추가한 건 이 상담에만 써요</p>
                    <div className="cm-row cm-small">
                      <b>희망 계열</b>
                      <div className="cm-chips">
                        {FIELDS.map((it) => (
                          <button key={it.code} className={`cm-chip cm-sm${fields.includes(it.code) ? ' cm-on' : ''}`}
                            type="button" onClick={() => toggle(fields, setFields, it.code)}>{it.label}</button>
                        ))}
                      </div>
                    </div>                
                { useGoal && (
                  <>
                    {loaded && univList.length === 0 ? (
                      <div className="cm-empty-box">목표 학교가 없어요 · [+ 학교 · 학과 추가]로 이 상담에만 넣을 수 있어요</div>
                    ) : (
                      <div className="cs-checklist">
                        {univList.map((it, i) => (
                          <label key={`${it.univ}-${it.major}-${i}`} className="cs-ci cm-check">
                            <input checked={it.on} type="checkbox"
                              onChange={() => setUnivList(univList.map((u, idx) =>
                              (idx === i ? {...u, on: !u.on} : u)))} />
                            <b style={{ width: "150px" }}>
                              {it.univ || <span className="cm-muted">—</span>}
                            </b>
                            <span style={{ width: "150px" }}>
                              {it.major || <span className="cm-muted">—</span>}
                            </span>
                          </label>
                        ))}                          
                      </div>   
                    )}
                  </>
                )}

              </section>
              <section className="cm-stack cm-s12">
                <h2 className="cs-step-title">
                  <span className="cs-no">4</span>
                  먼저 물어볼 것{' '}
                  <span className="cm-small cm-muted">(선택)</span>
                </h2>
                <textarea className="cm-input" placeholder="예: 지금 성적으로 수시 어디까지 가능해?"
                  value={question} onChange={(e) => setQuestion(e.target.value)}/>
                {/* [입시 크레딧] 추가: 시작 크레딧 안내 - 레벨테스트 분석 안내와 같은 카드 */}
                <ConsultCreditNotice title="AI 입시 상담 시작" required={credit?.start} credit={credit}
                  description="첫 상담 답변(학교별 판정 표 포함)을 만들 때 한 번 차감돼요 · 답변을 만들지 못하면 돌려드려요" />
                <div className="cm-row">
                  <button className="cm-btn cm-primary cm-lg" type="button"
                    disabled={starting || startShort} onClick={start}>{starting ? '준비 중…' : '상담 시작'}</button>
                  {msg
                    ? <span className="cm-small" style={{ color: '#c0493c' }}>{msg}</span>
                    : <span className="cm-small cm-muted">상담 내용은 입시 상담 왼쪽 목록에 저장돼요</span>
                  }   
                </div>
              </section>
            </div>
          </div>
        </div>
        {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
        {modal === 'AddModal' && <AddModal onClose={() => setModal(null)} onAdd={addUniv}/>}
    </PremiumLock>
    {/* [프리미엄 잠금] 추가: 아래 </div> = 위 화면 틀 닫기 */}
    </div>
  );
}
