import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';

import PremiumLock from '../../components/common/PremiumLock';
/**
 * 입시 로드맵 (?type=susi / ?type=jeongsi)
 * URL: /consult/roadmap
 * 정의서: 아연_입시컨설팅 탭
 *
 * 수시 · 정시가 같은 화면 구조를 씀 - 다른 점만 JS(정시인지)로 나눔
 * - 수시: 목표 = 내신 등급(작을수록 좋음), 그래프 = 학기별 내신
 * - 정시: 목표 = 백분위(클수록 좋음), 그래프 = 최근 모의고사 4번 + 수능 목표
 * 목표 학교를 누르면 위쪽(목표 · 그래프 · 최저)과 카드 숫자만 바뀜 - 학기별 할 일은 만들 때 한 번 만든 것 고정
 */

/* ---------- 고정 값 ---------- */

// 빈 화면 - 로드맵에 들어가는 것 3가지
const CARD_LIST = [ // 정시
  { title: "목표 학교 · 목표 점수", desc: "고른 학교마다 필요한 백분위" },
  { title: "백분위 변화 그래프", desc: "지금까지 모의고사와 목표" },
  { title: "학기별 로드맵", desc: "수능 · 원서까지 챙길 것" },
];
const SUSI_CARD_LIST = [ // 수시
  { title: "목표 학교 · 목표 내신", desc: "고른 학교마다 필요한 내신" },
  { title: "내신 변화 그래프", desc: "지금까지 내신과 목표" },
  { title: "학기별 로드맵", desc: "원서까지 챙길 것" },
];

// 이용 방법 팝업 안내 3가지
const LI_LIST = [
  { no: "1", title: "수시 · 정시 고르기", desc: "위 탭에서 수시와 정시 로드맵을 바꿔 봐요." },
  { no: "2", title: "학기별 할 일", desc: "학기마다 목표와 할 일, 방학에 할 일을 확인해요. 지금 학기는 자동으로 표시돼요." },
  { no: "3", title: "새로 만들기", desc: "상담을 골라 로드맵을 새로 만들면 이전 로드맵은 기록으로 남아요." },
];
// PDF 팝업 더미 (PDF는 나중에)
const CHECK_LIST = [
  { checked: true, desc: "11월 11일 만듦 · 지금 버전" },
  { checked: false, desc: "11월 1일 만듦 · 이전 버전" },
  { checked: false, desc: "10월 20일 만듦 · 이전 버전" },
];

// 수시 그래프 - 3학년 1학기까지 반영 → 5칸 (x 위치는 시안 그대로)
const G_SEMS = ['1-1', '1-2', '2-1', '2-2', '3-1'];
const G_X = [70, 205, 340, 475, 610];
const G_NAME = ['1학년 1학기', '1학년 2학기', '2학년 1학기', '2학년 2학기', '3학년 1학기'];

// 학기 순서 - 지난 학기인지 비교용
const ALL_SEMS = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2'];

// 카드 색 - 시안 순서 그대로 (첫 카드 = 지금 학기 파랑)
const CARD_COLOR = ['#5B7BD5', '#4E9CBD', '#3FA585', '#D6A548', '#D9806E'];

// 판정 글자 → 배지 색 (상담 화면이랑 같은 class)
const VERDICT_CLASS = { '안정': 'cm-v-safe', '적정': 'cm-v-fit', '소신': 'cm-v-try', '상향': 'cm-v-up' };

const IS_PREMIUM = true; // 더미 — 헤더 정보 API의 membership으로 바꾸세요


/* ---------- 글자 만드는 함수 ---------- */

// "2026-12-11T17:05:23" → "12월 11일"
const dayText = (s) => {
  if(!s) return '';
  const d = new Date(s);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
};

// "2026-12-16T15:53:32" → "12월 16일 15:53" (같은 날 여러 번 만들어도 구분되게 시간까지)
const verText = (s) => {
  const d = new Date(s);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

// 등급 글자 - 2 → "2.0", 1.45 → "1.45" (정수만 .0 붙이고 소수는 그대로)
const gText = (v) => {
  const n = Number(v);
  return Number.isInteger(n) ? n.toFixed(1) : String(n);
};

// 백분위 글자 - 91.666 → "91.7", 92 → "92" (소수 한 자리까지)
const pText = (v) => String(Math.round(Number(v) * 10) / 10);

// "2-2" → "2학년 2학기"
const semLabel = (s) => {
  const [g, t] = s.split('-');
  return `${g}학년 ${t}학기`;
};

// 학기 뒤 방학 - 1학기는 여름, 2학기는 겨울, 3학년 2학기는 원서 · 수능 시즌이라 없음
const vacLabel = (s) => (s === '3-2' ? '' : s.endsWith('-1') ? '여름방학' : '겨울방학');

// 모의고사 그래프 아래 이름 - "2026-09-03" + MOCK → "9월 모의" / SUNEUNG → "11월 수능"
const mockLabel = (m) => {
  const month = m.date ? Number(m.date.split('-')[1]) : null;
  const kind = m.kind === 'SUNEUNG' ? '수능' : '모의';
  return month ? `${month}월 ${kind}` : (m.name ?? kind);
};


/* 팝업: 처음 오셨나요? · 페이지 안내 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>입시 로드맵, 이렇게 써요</h2>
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

/* 팝업: 로드맵 PDF 받기 (아직 더미 - 나중에) */
function PopupModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="로드맵 PDF 받기" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>로드맵 PDF 받기</h2>
            <p className="cm-desc">받고 싶은 로드맵을 골라 주세요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack cm-s8">
            {CHECK_LIST.map((it, i) => (
              <label key={i} className="cs-pick cm-check" style={{ flexDirection: "row", alignItems: "flex-start", gap: "12px" }}>
                <input style={{ marginTop: "3px" }} defaultChecked={it.checked} type="checkbox" />
                <span className="cm-stack" style={{ gap: "0px" }}>
                  <b>수시 로드맵</b>
                  <span className="cm-tiny cm-muted">{it.desc}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-dark" type="button">받기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 어떤 상담으로 (다시) 만들까요? - 끝낸 상담만 보여주고 체크해서 만들기
   typeName: "수시" / "정시" - 문구에 씀 */
function PopupModal2({ typeName, picks, selected, onToggle, onMake, making, err, hasRoadmap, onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="어떤 상담으로 만들까요?" aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>{hasRoadmap ? '어떤 상담으로 다시 만들까요?' : '어떤 상담으로 만들까요?'}</h2>
            <p className="cm-desc">
              고른 상담에 나온 내용으로 만들어요{hasRoadmap ? ' · 지금 로드맵은 이전 버전으로 남아요' : ''}</p>
          </div>
          {/* 만드는 중에는 닫기 막음 (닫아도 서버는 계속 만들어서 헷갈림) */}
          <button aria-label="닫기" className="cm-modal-x" type="button"
            onClick={onClose} disabled={making}>✕</button>
        </div>
        
        <div className="cm-modal-body">
          <div className="cm-stack cm-s8">
            {picks.length === 0 && (
              <div className="cm-empty-box cm-small">끝낸 {typeName} 상담이 아직 없어요 · 상담을 끝내면 여기서 고를 수 있어요</div>
            )}
            {picks.map((it) => {
              const on = selected.includes(it.consultId); // 체크했는지
              return (
                <label key={it.consultId} className={`cs-pick cm-check${on ? ' cm-on' : ''}`}
                  style={{ flexDirection: "row", alignItems: "flex-start", gap: "12px", cursor: "pointer" }}>
                  <input style={{ marginTop: "4px" }} type="checkbox" checked={on}
                    disabled={making} onChange={() => onToggle(it.consultId)} />
                  <span className="cm-stack" style={{ gap: "0px" }}>
                    <span className="cm-tiny cm-muted">{dayText(it.createdAt)} · {typeName}</span>
                    <b>{it.title}</b>
                    <span className="cm-tiny cm-muted">학교 {it.univCnt}곳</span>
                  </span>
                </label>
              );
            })}
            <p className="cm-hint-box">
              끝낸 상담만 보여요 · 고른 상담에 나온 학교를 모두 담아요 · 만드는 데 20초쯤 걸려요</p>
            {/* 실패 문구 */}
            {err && <p className='cm-tiny cm-red'>{err}</p>}
          </div>
        </div>

        <div className="cm-modal-foot">
          <button className="cm-btn" type="button"
            disabled={making} onClick={onClose}>취소</button>
          <button className="cm-btn cm-dark" type="button"
            disabled={making || selected.length === 0} onClick={onMake}>
              {making ? '만드는 중...' : hasRoadmap ? '이 상담으로 다시 만들기' : '이 상담으로 만들기'}</button>
        </div>
      </section>
    </div>
    </>
  );
}


export default function ConsultRoadMap() {

  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [token, setToken] = useAtom(tokenAtom);
  const [params] = useSearchParams();

  // 수시 / 정시 - 주소 ?type=jeongsi 면 정시
  const JS = params.get('type') === 'jeongsi';
  const TYPE = JS ? 'JEONGSI' : 'SUSI'; // 서버에 보내는 값
  const TYPE_NAME = JS ? '정시' : '수시'; // 화면 글자

  // 로드맵 데이터
  // { actual: 학기별 내신, mocks: 모의고사별 백분위(정시), nowSem: 지금 학기, roadmap: 저장된 로드맵 | null }
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  // 버전 목록 [{roadmapId, createdAt, isCurrent}]
  const [versions, setVersions] = useState([]);

  // 로드맵 하나 - roadmapId 없으면 지금 버전
  const loadRoadmap = (roadmapId) => {
    kaxios(token, setToken).get('/consult/roadmap/detail', {
      params: { type: TYPE, roadmapId }
    }).then((res) => setData(res.data))
    .catch((err) => console.log("로드맵 오류", err))
    .finally(() => setLoading(false));
  };

  // 버전 목록
  const loadVersions = () => {
    kaxios(token, setToken).get('/consult/roadmap/versions', {
      params: { type: TYPE }
    }).then((res) => setVersions(res.data ?? []))
    .catch((err) => console.log("로드맵 버전 오류", err));
  };

  // ---------- 새로 만들기 팝업 ----------
  const [picks, setPicks] = useState([]);       // 고를 수 있는 상담 목록
  const [selected, setSelected] = useState([]); // 체크한 상담 번호
  const [making, setMaking] = useState(false);  // 만드는 중
  const [makeErr, setMakeErr] = useState('');

  // 팝업 열기 - 상담 목록 받고, 지금 로드맵을 만든 상담은 미리 체크
  const openMake = () => {
    setMakeErr('');
    setSelected((data?.roadmap?.consults ?? []).map((c) => c.consultId));
    kaxios(token, setToken).get('/consult/roadmap/consults', {
      params: { type: TYPE }
    }).then((res) => setPicks((res.data ?? []).filter((it) => it.ready))) // 끝낸 상담만
    .catch((err) => console.log('상담 목록 오류', err));
    setModal('PopupModal2');
  };

  // 체크 켜고 끄기
  const togglePick = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  // 만들기 - 성공하면 받은 로드맵을 바로 화면에 넣고 버전 목록 새로
  const makeRoadmap = () => {
    if(making || selected.length === 0) return;
    setMaking(true);
    setMakeErr('');
    kaxios(token, setToken).post('/consult/roadmap/make',
      { type: TYPE, consultIds: selected }, { timeout: 180000 } // LLM이라 오래 걸림 - 3분까지
    ).then((res) => {
      setData(res.data);
      loadVersions();
      setModal(null);
    }).catch((err) => {
      console.log('로드맵 만들기 오류', err);
      setMakeErr(err.response?.status === 409
        ? '로드맵을 만드는 중이에요 · 잠시 기다려 주세요'
        : (typeof err.response?.data === 'string' && err.response.data)
          || '로드맵을 만들지 못했어요 · 다시 시도해 주세요');
    }).finally(() => setMaking(false));
  };

  // ---------- 기준 학교 ----------
  // base: 목표 학교 칸에서 누른 학교 번호 (-1이면 기준 없음)
  // 학교를 누르면 위쪽(목표 내신 · 그래프 · 최저)과 카드의 숫자만 바뀜
  // 아래 학기별 할 일은 로드맵 만들 때 한 번 만든 것 고정 → 누를 때 서버 안 부름
  const [base, setBase] = useState(-1);

  // 로드맵이 바뀌면(첫 로드 · 버전 선택 · 새로 만들기) 저장된 기준 학교로 초기화
  useEffect(() => {
    setBase(data?.roadmap?.content?.baseIdx ?? -1);
  }, [data?.roadmap?.roadmapId]);

  // 수시 · 정시 탭이 바뀌거나 처음 들어오면 → 지금 버전 + 버전 목록
  useEffect(() => {
    if(!token) return;
    setLoading(true);  // 다른 탭 화면이 잠깐 보이지 않게 비우고 시작
    setData(null);
    setVersions([]);
    loadRoadmap();
    loadVersions();
  }, [token, TYPE]);


  /* ======================= 화면에 쓸 값 계산 ======================= */

  const roadmap = data?.roadmap ?? null; // 안 만들었으면 null

  // 목표 학교 · 기준 학교
  const targets = roadmap?.content?.targets ?? [];
  const baseT = base >= 0 ? targets[base] : null;
  // 목표 점수 칸 이름 - 수시 naesin(등급) / 정시 pct(백분위)
  const goalKey = JS ? 'pct' : 'naesin';
  const baseGoal = baseT?.[goalKey] != null ? Number(baseT[goalKey]) : null;

  // 실제 성적
  const actual = data?.actual ?? {}; // 수시 - {"1-1": 2.6 ...} 학기 순서대로
  const mocks = data?.mocks ?? [];   // 정시 - [{name, date, kind, pct}] 오래된 순
  const actualSems = Object.keys(actual);
  // 지금 성적 - 수시는 마지막 학기 내신, 정시는 가장 최근 모의고사 백분위
  const nowScore = JS
    ? (mocks.length ? Number(mocks[mocks.length - 1].pct) : null)
    : (actualSems.length ? Number(actual[actualSems[actualSems.length - 1]]) : null);
  // 숫자 글자 - 수시 등급 / 정시 백분위
  const sText = JS ? pText : gText;

  // 더 올려야 하는지 - 등급은 숫자가 클수록 나쁨, 백분위는 작을수록 나쁨
  const needUp = nowScore != null && baseGoal != null && (JS ? nowScore < baseGoal : nowScore > baseGoal);
  const gap = needUp ? Math.round(Math.abs(nowScore - baseGoal) * 100) / 100 : 0;


  // ---------- 그래프 ----------
  // gNames: 아래 칸 이름 / gXs: 칸 x 위치 / actPts: 실제 점 [{i: 칸 번호, v: 값}] / nowIdx: 지금 칸
  let gNames, gXs, actPts, nowIdx;
  if(JS) {
    // 정시 - 최근 모의고사 4번 + 마지막 칸은 수능 (목표)
    const mk = mocks.slice(-4);
    gNames = [...mk.map(mockLabel), '수능'];
    const n = gNames.length;
    // 칸 수가 바뀌어도 70 ~ 610 사이에 고르게 (시안의 양 끝 위치)
    gXs = gNames.map((_, i) => (n === 1 ? 340 : 70 + (540 * i) / (n - 1)));
    actPts = mk.map((m, i) => ({ i, v: Number(m.pct) }));
    nowIdx = mk.length ? mk.length - 1 : 0;
  } else {
    // 수시 - 1학년 1학기 ~ 3학년 1학기 5칸, 성적 있는 학기만 점
    gNames = G_NAME;
    gXs = G_X;
    actPts = G_SEMS
      .map((s, i) => (actual[s] != null ? { i, v: Number(actual[s]) } : null))
      .filter(Boolean);
    const last = actPts.length ? actPts[actPts.length - 1].i : null;
    // 지금 칸 - 마지막 실제 학기 (성적 없으면 지금 학기, 3-2면 마지막 칸)
    nowIdx = last != null ? last
      : (G_SEMS.indexOf(data?.nowSem) < 0 ? 4 : G_SEMS.indexOf(data?.nowSem));
  }
  const lastIdx = gNames.length - 1;                       // 마지막 칸 (목표 칸)
  const lastAct = actPts.length ? actPts[actPts.length - 1] : null; // 마지막 실제 점

  // 목표 - 기준 학교 목표가 있고 내 성적도 있을 때만
  const goalV = baseGoal != null && lastAct ? baseGoal : null;

  // 앞으로 점 - 지금부터 마지막 칸까지 목표로 고르게 이어감
  // 이미 목표보다 좋으면 지금 점수 유지 (수시: 더 작은 쪽, 정시: 더 큰 쪽)
  const futPts = [];
  if(goalV != null && nowIdx < lastIdx) {
    const end = JS ? Math.max(goalV, lastAct.v) : Math.min(goalV, lastAct.v);
    for(let k = nowIdx + 1; k <= lastIdx; k++) {
      const v = lastAct.v + (end - lastAct.v) * (k - nowIdx) / (lastIdx - nowIdx);
      // 중간은 소수 한 자리, 마지막 칸은 목표 숫자 그대로
      futPts.push({ i: k, v: k === lastIdx ? end : Math.round(v * 10) / 10 });
    }
  }

  // 그래프에 찍히는 모든 값 (실제 + 앞으로 + 목표) - 세로 범위 계산용
  const allV = [...actPts.map((p) => p.v), ...futPts.map((p) => p.v), ...(goalV != null ? [goalV] : [])];

  // 세로 범위 + 눈금 간격
  let gLo, gHi, gStep;
  if(JS) {
    // 정시 백분위 - 위아래 2 여유, 5 단위로 끊음, 최소 10 폭, 0~100 밖으로 안 나감
    const mn = allV.length ? Math.min(...allV) : 70;
    const mx = allV.length ? Math.max(...allV) : 80;
    gLo = Math.max(0, Math.floor((mn - 2) / 5) * 5);
    gHi = Math.min(100, Math.ceil((mx + 2) / 5) * 5);
    if(gHi - gLo < 10) gLo = Math.max(0, gHi - 10);
    gStep = gHi - gLo > 30 ? 10 : 5; // 범위가 넓으면 눈금 줄이기
  } else {
    // 수시 등급 - 위아래 0.1 여유, 0.5 단위 (1등급보다 위로는 안 감)
    const mn = allV.length ? Math.min(...allV) : 2.0;
    const mx = allV.length ? Math.max(...allV) : 2.0;
    gLo = Math.max(1, Math.floor((mn - 0.1) * 2) / 2);
    gHi = Math.ceil((mx + 0.1) * 2) / 2;
    gStep = 0.5;
  }
  // 값 → y (시안 위 y40 ~ 아래 y230)
  // 수시는 등급 숫자가 작을수록 위, 정시는 백분위가 클수록 위
  const gy = (v) => (JS
    ? 40 + ((gHi - v) / (gHi - gLo)) * 190
    : 40 + ((v - gLo) / (gHi - gLo)) * 190);
  // 눈금
  const gGrid = [];
  for(let g = gLo; g <= gHi + 0.001; g += gStep) gGrid.push(Math.round(g * 10) / 10);
  const gridLabel = (g) => (JS ? `${g}` : `${g.toFixed(1)}등급`);
  const goalLabel = (v) => (JS ? `목표 백분위 ${pText(v)}` : `목표 ${gText(v)}등급`);

  // 선 - 실제는 실선, 앞으로는 마지막 실제 점에서 이어지는 점선
  const actPath = actPts.map((p, k) => `${k ? 'L' : 'M'}${gXs[p.i]},${gy(p.v)}`).join(' ');
  const futPath = futPts.length
    ? `M${gXs[lastAct.i]},${gy(lastAct.v)} ` + futPts.map((p) => `L${gXs[p.i]},${gy(p.v)}`).join(' ')
    : '';

  // 점 + 라벨 - 시안의 세 가지 모양 (지난 / 지금 / 앞으로)
  const gPts = [
    ...actPts.map((p) => ({ ...p, kind: p.i === nowIdx ? 'now' : 'past' })),
    ...futPts.map((p) => ({ ...p, kind: 'fut' })),
  ];

  // 목표 글자("목표 1.6등급") 위치 - 점 · 점 숫자 라벨과 안 겹치는 자리를 찾음
  // 순서: 왼쪽 위 → 왼쪽 아래 → 오른쪽 위 → 오른쪽 아래 (다 겹치면 왼쪽 위)
  // 목표가 첫 학기 점수와 같으면 왼쪽 위 글자가 첫 점에 겹쳐서 생긴 문제
  const goalPos = (() => {
    if(goalV == null) return null;
    const w = goalLabel(goalV).length * 9.5; // 글자 폭 어림 (12px 굵은 글씨 한 글자 약 9.5px)
    const ly = gy(goalV);
    // 피해야 할 상자 - 점(원)과 점 위 숫자 라벨 (아래 점 그리는 코드와 같은 크기 계산)
    const boxes = gPts.flatMap((p) => {
      const cx = gXs[p.i];
      const cy = gy(p.v);
      const lw = (p.kind === 'now' ? `지금 ${sText(p.v)}` : sText(p.v)).length * 7.2 + 16;
      const ry = p.kind === 'fut' ? cy - 33 : cy - 40;
      return [
        { x1: cx - 10, x2: cx + 10, y1: cy - 10, y2: cy + 10 },
        { x1: cx - lw / 2, x2: cx + lw / 2, y1: ry, y2: ry + 22 },
      ];
    });
    const cands = [
      { x: 66, anchor: 'start', y: ly - 6 },
      { x: 66, anchor: 'start', y: ly + 17 },
      { x: 636, anchor: 'end', y: ly - 6 },
      { x: 636, anchor: 'end', y: ly + 17 },
    ];
    // 글자 상자가 어느 상자와 하나라도 겹치는지 (y는 글자 아랫줄 기준이라 위로 12, 아래로 3)
    const hit = (c) => {
      const x1 = c.anchor === 'start' ? c.x : c.x - w;
      const x2 = x1 + w;
      const y1 = c.y - 12;
      const y2 = c.y + 3;
      return boxes.some((b) => x1 < b.x2 && x2 > b.x1 && y1 < b.y2 && y2 > b.y1);
    };
    return cands.find((c) => !hit(c)) ?? cands[0];
  })();


  // ---------- 학기별 로드맵 카드 ----------
  // 할 일은 만들 때 한 번 만든 것 고정 - 어느 학교를 눌러도 같음
  // 카드 굵은 줄의 숫자(목표 등급)는 goalText가 누른 학교 기준으로 따로 계산함
  const semesters = roadmap?.content?.semesters ?? [];
  // 할 일을 만든 기준 - 제목 줄에 씀
  // 새 버전: 희망 학과 (planFocus.majors) / 예전 버전: 저장된 기준 학교의 학과
  const planMajor = roadmap?.content?.planFocus?.majors?.join(' · ')
    ?? targets[roadmap?.content?.planIdx ?? roadmap?.content?.baseIdx ?? -1]?.major
    ?? '';

  const nowOrder = ALL_SEMS.indexOf(data?.nowSem); // 지금 학기 순서 (0 ~ 5)

  // 수시 - 학기별 내신 목표 = 그래프의 앞으로 점과 같은 숫자
  const futGoal = {};
  if(!JS) futPts.forEach((p) => { futGoal[G_SEMS[p.i]] = p.v; });

  // 카드 맨 위 굵은 줄의 앞부분 (목표 숫자)
  const goalText = (s) => {
    if(!JS) {
      // 수시 - 성적이 이미 있으면 "확정", 앞으로 학기면 목표 등급, 3학년 2학기처럼 없으면 빈 글자
      return actual[s] != null ? `내신 ${gText(actual[s])} 확정`
        : futGoal[s] != null ? `내신 ${gText(futGoal[s])}등급`
        : '';
    }
    // 정시 - 지금 학기는 지금 백분위, 앞으로 학기는 3학년 2학기(수능)까지 고르게 올린 목표
    const o = ALL_SEMS.indexOf(s);
    if(nowScore == null || nowOrder < 0) return '';
    if(o === nowOrder) return `지금 백분위 ${pText(nowScore)}`;
    if(goalV == null || o < nowOrder) return '';
    const end = Math.max(goalV, nowScore);
    const total = 5 - nowOrder; // 지금부터 3학년 2학기까지 남은 칸
    if(total <= 0) return '';
    const v = nowScore + (end - nowScore) * (o - nowOrder) / total;
    return o === 5 ? `수능 백분위 ${pText(end)} 목표` : `백분위 ${pText(v)} 목표`;
  };

  // 카드 가로 스크롤 칸 - 처음 열 때 "지금" 카드가 보이게 옮기려고 잡아 둠
  const cardScroll = useRef(null);
  useEffect(() => {
    const box = cardScroll.current;
    if(!box) return;
    const cur = box.querySelector('.rv-cur'); // 지금 학기 카드
    // 지금 카드를 왼쪽 끝 근처로 (앞에 지난 카드가 조금 보이게 16px 여유)
    box.scrollLeft = cur ? Math.max(cur.offsetLeft - 16, 0) : 0;
  }, [data?.roadmap?.roadmapId, data?.nowSem]);

  // 화면에 그릴 카드 - 지난 학기 + 저장된 학기별 할 일
  // 지난 학기 카드: 할 일 없이 성적만 (고3처럼 남은 학기가 1~2개면 길이 너무 비어 보여서 지나온 길도 같이 보여 줌)
  //   저장된 할 일에 이미 있는 학기는 빼고 (예전에 만든 로드맵이면 지난 학기 할 일이 들어 있음)
  const pastSems = nowOrder > 0
    ? ALL_SEMS.slice(0, nowOrder).filter((sem) => !semesters.some((s) => s.sem === sem))
    : [];
  // 색은 시안 순서대로, 지금보다 앞 학기는 past(흐리게)
  const cards = [...pastSems.map((sem) => ({ sem, todos: [] })), ...semesters].map((s, i) => ({
    ...s,
    color: CARD_COLOR[i % CARD_COLOR.length],
    past: nowOrder >= 0 && ALL_SEMS.indexOf(s.sem) < nowOrder,
  }));


  return (
    <PremiumLock locked={!IS_PREMIUM} title="입시 컨설팅">
        <div className="cm-root cs-area cm-screen">
          <div className="cm-container cm-mid cm-main">
            <div className="cm-page-head">
              <div className="cm-crumb">입시 컨설팅</div>
              <div className="cm-ph-row">
                <div>
                  <div className="cm-ph-title">
                    <span className="cm-ph-icon">
                      <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                        <path className="cm-i-fill" d="M9 4l6 2v14l-6-2z" />
                        <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" />
                      </svg>
                    </span>
                    <h1>입시 로드맵</h1>
                    <button className="cm-guide-btn" data-page="ROADMAP" type="button" onClick={() => setModal('GuideModal')}>
                      <b>?</b>
                      {' '}이용 방법
                    </button>
                  </div>
                  
                  <p className="cm-ph-desc">
                    {roadmap
                      ? `고른 상담 ${roadmap.consults.length}개로 만들었어요 · 새 상담을 하면 [새로 만들기]로 다시 만들어요`
                      : '상담 기록 중에서 골라서 만들어요 · 목표 성적과 시기별로 챙길 것을 정리해 드려요'}
                  </p>
                </div>

                {/* 로드맵이 있을 때만 - 버전 선택 · 새로 만들기 */}
                {roadmap && (
                  <div className="cm-ph-actions">
                    <select aria-label="로드맵 버전" className="cm-input cm-sm" style={{ width: "250px" }}
                      value={roadmap.roadmapId}
                      onChange={(e) => loadRoadmap(e.target.value)}>
                      {versions.map((v) => (
                        <option key={v.roadmapId} value={v.roadmapId}>
                          {verText(v.createdAt)} 만듦 · {v.isCurrent ? '지금 버전' : '이전 버전'}</option>
                      ))}
                    </select>
                    <button className="cm-btn cm-sm cm-primary" type="button" onClick={openMake}>
                      새로 만들기
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 수시 · 정시 탭 - 주소만 바꾸면 위 useEffect가 다시 불러옴 */}
            <div className="cm-ptabs" role="tablist">
              <button aria-selected={!JS} className={`cm-ptab${!JS ? ' cm-on' : ''}`} role="tab" type="button"
                onClick={() => navigate('/consult/roadmap?type=susi')}>수시</button>
              <button aria-selected={JS} className={`cm-ptab${JS ? ' cm-on' : ''}`} role="tab" type="button"
                onClick={() => navigate('/consult/roadmap?type=jeongsi')}>정시</button>
            </div>

            {loading ? null : !roadmap ? (
              /* ---------- 빈 화면 - 아직 안 만듦 ---------- */
              <section className="cm-card cm-shadow" style={{ textAlign: "center", padding: "44px 24px" }}>
                <span className="cm-eyebrow">아직 비어 있어요</span>
                <h2 style={{ fontSize: "22px", margin: "4px 0px" }}>
                  {TYPE_NAME} 로드맵을 아직 안 만들었어요</h2>
                <p className="cm-muted cm-small">
                  {TYPE_NAME} 상담 중에서 골라 주면, 그 상담에 나온 학교와 성적으로 만들어요</p>
                <div className="cm-grid3" style={{ maxWidth: "640px", margin: "20px auto", textAlign: "left" }}>
                  {(JS ? CARD_LIST : SUSI_CARD_LIST).map((it, i) => (
                    <div key={i} className="cm-card cm-tight">
                      <b>{it.title}</b>
                      <p className="cm-tiny cm-muted">{it.desc}</p>
                    </div>
                  ))}
                </div>
                <button className="cm-btn cm-primary cm-lg" type="button" onClick={openMake}>로드맵 만들기</button>
                <p className="cm-tiny cm-muted" style={{ marginTop: "10px" }}>
                  끝낸 {TYPE_NAME} 상담만 고를 수 있어요 · 상담이 없으면{' '}
                  <a style={{ cursor: "pointer", textDecoration: "underline" }} onClick={() => navigate('/consult/setup')}>새 상담</a>
                  부터 해 주세요
                </p>
              </section>
            ) : (
              <div className="cm-stack cm-s24">
                <div className="cs-rm-top">
                  {/* ---------- 왼쪽: 목표 학교 ---------- */}
                  <section className="cm-card cm-strong cm-stack cm-s8">
                    <div className="cm-row">
                      <b>목표 학교 {targets.length}곳</b>
                      <span className="cm-tiny cm-muted">누르면 그 학교 기준으로 바뀌어요</span>
                    </div>

                    {/* 학교 목록 - 많으면 이 안에서 스크롤 (상담 화면 대화 영역과 같은 스크롤바) */}
                    <div className="cm-stack cm-s8"
                      style={{
                        maxHeight: "260px",
                        overflowY: "auto",
                        scrollbarWidth: "thin",                       // 스크롤바 얇게
                        scrollbarColor: "var(--cm-line) transparent", // 막대는 테두리 색, 바탕은 투명
                        scrollbarGutter: "stable",                    // 스크롤바 자리를 미리 비워 둠 → 생겨도 카드가 안 밀림
                      }}>
                      {targets.map((t, i) => (
                        <button key={i} className={`cs-tgt${i === base ? ' cm-on' : ''}`} type="button"
                          onClick={() => setBase(i)}>
                          <span>
                            <b className="cm-small">{t.univ} {t.major}</b>
                            {' '}
                            {i === base && <span className="cm-badge cm-b-ink">기준</span>}
                            {/* 전형(정시는 군) - 이름이 길어서 한 줄 따로 */}
                            <span className="cm-tiny cm-muted" style={{ display: "block" }}>{t.method}</span>
                            {/* 목표 점수 - 숫자가 중간에 끊기지 않게 줄 따로 */}
                            <span className="cm-tiny cm-muted" style={{ display: "block" }}>
                              {JS
                                ? (t.pct != null ? `백분위 ${pText(t.pct)} 필요 (추정)` : '목표 점수 정보 없음')
                                : (t.naesin != null
                                  ? `내신 ${gText(t.naesin)} 필요${t.naesinSrc === 'CONSULT' ? ' (추정)' : ' (합격자 기준)'}`
                                  : '내신 기준 정보 없음')}
                            </span>
                          </span>
                          <span className={`cm-verdict ${VERDICT_CLASS[t.verdict] ?? ''}`}>{t.verdict}</span>
                        </button>
                      ))}
                    </div>            

                    {/* 기준 학교로 지금 → 목표 */}  
                    {baseT && (
                      <div style={{ borderTop: "1.5px dashed var(--cm-line)", paddingTop: "8px" }}>
                        <span className="cm-tiny cm-muted">{baseT.univ} {baseT.major} 기준 · 지금 → 목표</span>

                        <div style={{ padding: "6px 0px" }}>
                          {baseGoal == null ? (
                            <span className="cm-small cm-muted">
                              {JS ? '목표 점수 정보가 없어 목표를 정하지 않았어요' : '내신 기준 정보가 없어 목표를 정하지 않았어요'}</span>
                          ) : nowScore == null ? (
                            <span className="cm-small cm-muted">
                              {JS ? '모의고사를 등록하면 지금 성적과 비교해 드려요' : '내신을 등록하면 지금 성적과 비교해 드려요'}</span>
                          ) : (
                            <>
                              {/* 1줄: 라벨 - nowScore는 평균이 아니라 수시는 마지막 학기 내신, 정시는 가장 최근 모의고사 하나라서 이름을 맞춤 */}
                              <span className="cm-small">{JS ? '최근 모의고사 백분위' : '지난 학기 내신'}</span>
                              {/* 2줄: 지금 → 목표 */}
                              <div>
                                <b style={{ fontSize: "20px" }}>{sText(nowScore)}</b>
                                {' '}→{' '}
                                <b className="cm-hl" style={{ fontSize: "20px" }}>
                                  {JS ? pText(baseGoal) : `${gText(baseGoal)}등급`}</b>
                              </div>
                              {/* 3줄: 얼마나 올려야 하는지 */}
                              <span className="cm-hand cm-red" style={{ fontSize: "17px" }}>
                                {needUp ? `${sText(gap)} 올리기` : '유지하기'}
                              </span>
                            </>
                          )}
                        </div>

                        {/* 수능 최저 - 없는 학교면 안 보여줌 · 라벨 뒤에 바로 이어서 한 문단 */}
                        {baseT.minRule && baseT.minRule !== '없음' && (
                          <p className="cm-small" style={{ margin: "0px", paddingTop: "4px" }}>
                            <b>수능 최저</b>{' '}
                            <span className="cm-muted">{baseT.minRule}</span>
                          </p>
                        )}
                      </div>
                    )}
                  </section>
                
                  {/* ---------- 오른쪽: 성적 그래프 ---------- */}
                  <section className="cm-card cm-strong cs-chart">
                    <div className="cm-card-head">
                      <div className="cm-row">
                        <h2>{JS ? '모의고사 백분위 변화와 목표' : '내신 등급 변화와 목표'}</h2>
                        <span className="cs-legend">
                          <span>
                            <i style={{ borderTopColor: "var(--cm-pt-d)", borderTopWidth: "4px" }}></i>
                            실제
                          </span>
                          {/* 목표 점선이 있을 때만 */}
                          {futPts.length > 0 && (
                            <span>
                              <i className="cs-dash" style={{ borderTopColor: "var(--cm-pt)" }}></i>
                              목표
                            </span>
                          )}
                        </span>
                      </div>
                      <a className="cm-textlink" style={{ cursor: "pointer" }}
                        onClick={() => navigate('/mypage/grade')}>성적 관리 →</a>
                    </div>

                    {actPts.length === 0 ? (
                      // 등록한 성적이 하나도 없을 때
                      <div className="cm-empty-box cm-small">
                        {JS ? '모의고사를 등록하면 백분위 그래프가 그려져요' : '내신을 등록하면 학기별 그래프가 그려져요'}</div>
                    ) : (
                      <svg aria-label={JS ? '모의고사 백분위 변화와 목표' : '내신 등급 변화와 목표'} role="img" viewBox="0 0 650 300">
                        {/* 앞으로 영역 - 지금 칸부터 오른쪽 끝까지 (마지막 칸이면 안 그림) */}
                        {nowIdx < lastIdx && (
                          <>
                            <rect height="240" rx="12" style={{ fill: "var(--cm-pt-l)", opacity: 0.6 }}
                              width={640 - gXs[nowIdx]} x={gXs[nowIdx]} y="20" />
                            {/* 글자는 영역 아래쪽 - 위에 두면 점 · 선이랑 겹침 */}
                            <text fontSize="11.5" fontWeight="700" style={{ fill: "var(--cm-pt-d)" }}
                              x={gXs[nowIdx] + 12} y="252">앞으로</text>
                          </>
                        )}

                        {/* 눈금 */}
                        {gGrid.map((g) => (
                          <g key={g}>
                            <line stroke="#ECEAE2" strokeDasharray="2 4" x1="58" x2="640" y1={gy(g)} y2={gy(g)}></line>
                            <text fill="#9A958B" fontSize="11" x="10" y={gy(g) + 4}>{gridLabel(g)}</text>
                          </g>
                        ))}

                        {/* 목표 가로선 */}
                        {goalV != null && (
                          <>
                            <line strokeDasharray="6 5" strokeWidth="1.5" style={{ stroke: "var(--cm-pt2)" }}
                              x1="58" x2="640" y1={gy(goalV)} y2={gy(goalV)} />
                            {/* 위치는 goalPos가 겹치지 않는 자리로 정함 · 흰 테두리(stroke)로 선 위에서도 읽히게 */}
                            <text fontSize="11.5" fontWeight="700" style={{ fill: "var(--cm-pt-d)" }}
                              x={goalPos.x} y={goalPos.y} textAnchor={goalPos.anchor}
                              stroke="#fff" strokeWidth="4" paintOrder="stroke">{goalLabel(goalV)}</text>
                          </>
                        )}

                        {/* 실제 선 */}
                        <path d={actPath} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4"
                          style={{ stroke: "var(--cm-pt-d)" }} />
                        {/* 앞으로 점선 */}
                        {futPath && (
                          <path d={futPath} fill="none" strokeDasharray="2 7" strokeLinecap="round" strokeWidth="3"
                            style={{ stroke: "var(--cm-pt)" }} />
                        )}

                        {/* 점 + 숫자 라벨 (라벨 폭 = 글자 수 × 7.2 + 16, 시안 숫자에서 거꾸로 구한 값) */}
                        {gPts.map((p) => {
                          const cx = gXs[p.i];
                          const cy = gy(p.v);
                          const label = p.kind === 'now' ? `지금 ${sText(p.v)}` : sText(p.v);
                          const w = label.length * 7.2 + 16;
                          const ry = p.kind === 'fut' ? cy - 33 : cy - 40;
                          return (
                            <g key={p.i}>
                              <circle cx={cx} cy={cy} fill="#fff"
                                r={p.kind === 'now' ? 8 : p.kind === 'fut' ? 7 : 6}
                                strokeWidth={p.kind === 'fut' ? 3 : 4}
                                style={{ stroke: p.kind === 'fut' ? "var(--cm-pt)" : "var(--cm-pt-d)" }}></circle>
                              <rect height="22" rx="11" width={w} x={cx - w / 2} y={ry}
                                style={p.kind === 'now'
                                  ? { fill: "var(--cm-pt-d)" }
                                  : { fill: "#fff", stroke: "var(--cm-pt-fill)" }}></rect>
                              <text fontSize="12.5" fontWeight="700" textAnchor="middle" x={cx} y={ry + 15}
                                style={{ fill: p.kind === 'now' ? "#fff" : "var(--cm-pt-d)" }}>{label}</text>
                            </g>
                          );
                        })}

                        {/* 아래 칸 이름 - 지금 칸만 진하게 */}
                        {gNames.map((name, i) => (
                          <text key={i} fontSize="11.5" textAnchor="middle" x={gXs[i]} y="288"
                            fontWeight={i === nowIdx ? 700 : 400}
                            style={{ fill: i === nowIdx ? "var(--cm-ink)" : "rgb(138, 133, 123)" }}>{name}</text>
                        ))}
                      </svg>
                    )}
                  </section>
                </div>

                {/* ---------- 학기별 로드맵 카드 ---------- */}
                <section>
                  <div className="cm-row" style={{ marginBottom: "12px" }}>
                    <h2 className="cm-sec-title" style={{ margin: "0px" }}>학기별 로드맵</h2>
                    <span className="cm-small cm-muted">
                      {/* 할 일은 고정이라 "누른 학교 기준"이 아니라 희망 학과 기준임을 보여 줌 */}
                      {planMajor ? `목표 학교 공통 · ${planMajor} 기준 · ` : ''}
                      {JS ? '학기마다 올릴 백분위와 챙길 것' : '학기마다 올릴 등급과 챙길 것'}</span>
                  </div>

                  {semesters.length === 0 ? (
                    // 할 일이 없는 로드맵 (남은 학기가 없을 때 등)
                    <div className="cm-empty-box cm-small">학기별 할 일이 없어요</div>
                  ) : (
                    /* 가로 스크롤 칸 - 카드가 5장(시안 한 화면)보다 많으면 옆으로 넘겨서 봄
                       묶음 너비 = 카드 수 ÷ 5 → 카드 한 장은 시안 크기 그대로
                       5장 이하면 100% 안에 들어가서 스크롤 없이 가운데, 6장이면 120%라 옆으로 넘김
                       (도로 · 핀도 묶음 안에 있어서 카드와 같이 움직임) */
                    <div ref={cardScroll}
                      style={{
                        overflowX: "auto",
                        overflowY: "hidden",   // 세로 스크롤바 안 생기게 (가로만 넘김)
                        paddingTop: "12px",     // 지금 카드가 위로 떠 있어서 윗부분 안 잘리게
                        paddingBottom: "34px",  // 핀 밑 "지금 여기" 말풍선 안 잘리게
                        scrollbarWidth: "thin",                       // 목표 학교 목록과 같은 얇은 스크롤바
                        scrollbarColor: "var(--cm-line) transparent",
                      }}>
                    <div className="rv-a"
                      style={{ width: `${(cards.length / 5) * 100}%`, margin: "0px auto" }}>
                      {/* 카드 수만큼 칸을 나눔 */}
                      <div className="rv-a-cards" style={{ gridTemplateColumns: `repeat(${cards.length}, 1fr)` }}>
                        {cards.map((s, i) => {
                          const isNow = s.sem === data?.nowSem; // 지금 학기 카드 - rv-cur로 띄워짐
                          const vac = s.past ? '' : vacLabel(s.sem); // 지난 학기는 방학 표시 안 함
                          // 위 굵은 줄 - 목표 숫자 · 이 학기 핵심 (시안 "내신 1.8등급 · 국수영 합 7" 모양)
                          const goal = [goalText(s.sem), s.focus].filter(Boolean).join(' · ');
                          return (
                            <div key={s.sem} className={`rv-a-card${isNow ? ' rv-cur' : ''}`}
                              // 지난 학기 카드는 같은 색 그대로 흐리게
                              style={{ "--sc": s.color, opacity: s.past ? 0.5 : 1 }}>
                              <div className="rv-a-top" style={{ background: s.color }}>
                                <span className="rv-a-no">{String(i + 1).padStart(2, '0')}</span>
                                <b>
                                  {semLabel(s.sem)}{' '}
                                  {isNow && <span className="cm-badge cm-b-ink">지금</span>}
                                </b>
                                {vac && <span className="cm-tiny">+ {vac}</span>}
                              </div>
                              <div className="rv-a-body">
                                {goal && <span className="cs-goal">{goal}</span>}
                                <ul>
                                  {(s.todos ?? []).map((t, j) => <li key={j}>{t}</li>)}
                                </ul>
                                {/* 지난 학기 카드 - 할 일 대신 한 줄 */}
                                {s.past && (s.todos ?? []).length === 0 && (
                                  <p className="cm-tiny cm-muted">지난 학기예요</p>
                                )}
                              </div>
                              <div className="rv-a-foot">
                                {/* 방학 할 일 - 방학이 있고 할 일이 있을 때만 */}
                                {vac && (s.vacTodos ?? []).length > 0 && (
                                  <div className="rv-vac">
                                    <span className="rv-vac-h">{vac}</span>
                                    <ul>
                                      {s.vacTodos.map((t, j) => <li key={j}>{t}</li>)}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="rv-a-roadbox">
                        <svg aria-hidden="true" className="rv-a-road" preserveAspectRatio="none" viewBox="0 0 1000 80">
                          <path d="M0 50 C120 50 120 22 200 22 S300 60 400 50 S520 14 600 22 S720 64 800 50 S920 22 1000 28" fill="none" stroke="#3A3D44" strokeLinecap="round" strokeWidth="20" />
                          <path d="M0 50 C120 50 120 22 200 22 S300 60 400 50 S520 14 600 22 S720 64 800 50 S920 22 1000 28" fill="none" stroke="#fff" strokeDasharray="14 12" strokeWidth="2.5" />
                        </svg>
                        {/* 핀도 카드와 같은 칸 수 - 각 카드 밑에 오게, 지금 학기 핀에만 "지금 여기" */}
                        <div className="rv-a-pins" style={{ gridTemplateColumns: `repeat(${cards.length}, 1fr)` }}>
                          {cards.map((s) => {
                            const isNow = s.sem === data?.nowSem;
                            return (
                              <span key={s.sem} className={`rv-a-pin${isNow ? ' rv-you' : ''}`}
                                style={{ "--sc": s.color, opacity: s.past ? 0.5 : 1 }}>
                                {isNow && <span className="rv-a-here">지금 여기</span>}
                                <svg height="32" viewBox="0 0 26 34" width="24">
                                  <path d="M13 33C13 33 2 20 2 12a11 11 0 0 1 22 0c0 8-11 21-11 21z" fill={s.color} stroke="#fff" strokeWidth="2" />
                                  <circle cx="13" cy="12" fill="#fff" r="4.5" />
                                </svg>
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                    </div>
                  )}
                </section>

                {/* ---------- 이 로드맵을 만든 상담 - 누르면 그 상담으로 ---------- */}
                <div className="cs-from">
                  <span className="cm-tiny cm-muted">이 로드맵을 만든 상담 {roadmap.consults.length}개</span>
                  {roadmap.consults.map((c) => (
                    <a key={c.consultId} className="cs-from-chip" style={{ cursor: "pointer" }}
                      title={c.title} onClick={() => navigate(`/consult/${c.consultId}`)}>
                      <span className="cm-muted">{dayText(c.createdAt)}</span>
                      {' '}{c.title} →
                    </a>
                  ))}
                </div>
              </div>
            )}

          </div>
          {/* 만들기 팝업 - 판정 색 · cm-on 스타일이 cs-area 안에서만 먹어서 root 안에서 그림 */}
          {modal === 'PopupModal2' && (
            <PopupModal2 typeName={TYPE_NAME} picks={picks} selected={selected} onToggle={togglePick}
              onMake={makeRoadmap} making={making} err={makeErr}
              hasRoadmap={!!roadmap} onClose={() => !making && setModal(null)} />
          )}
        </div>
        {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
        {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
    </PremiumLock>
  );
}