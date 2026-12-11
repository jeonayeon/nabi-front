import { useState, useEffect } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';

/**
 * 목표·진로
 * URL: /mypage/goal
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
// 관심 전형 - db에 code로 저장
const TRACKS = [
  { code: 'GYOGWA', label: "학생부교과" },
  { code: 'JONGHAP', label: "학생부종합" },
  { code: 'NONSUL', label: "논술" },
  { code: 'JEONGSI', label: "정시" },
];
// 관심 계열 - db에 code로 저장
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
const parse = (s) => {
  try {
    return JSON.parse(s ?? '[]') ?? [];
  } catch { return [];}
}

// 팝업 줄 하나
const newRow = () => ({
  id:Date.now() + Math.random(), univ: '', major: '', univOpts: [], majorOpts: []
});

const LI_LIST = [
  {
    hand: "1",
    text: "○○대학교",
    hasDesc: false,
    text2: "△△학과",
    hasDesc2: false,
    hasVTry: true,
    hasVFit: false,
    hasVerdict: false,
    desc: "11월 8일 상담 기준",
  },
  {
    hand: "2",
    text: "□□대학교",
    hasDesc: false,
    text2: "◇◇학과",
    hasDesc2: false,
    hasVTry: false,
    hasVFit: true,
    hasVerdict: false,
    desc: "11월 1일 상담 기준",
  },
  {
    hand: "3",
    text: "△△대학교",
    hasDesc: false,
    text2: "컴퓨터공학과",
    hasDesc2: false,
    hasVTry: false,
    hasVFit: false,
    hasVerdict: true,
    desc: "상담하면 판정이 생겨요",
  },
  {
    hand: "4",
    text: "◎◎대학교",
    hasDesc: false,
    text2: "",
    hasDesc2: true,
    hasVTry: false,
    hasVFit: false,
    hasVerdict: true,
    desc: "상담하면 판정이 생겨요",
  },
  {
    hand: "5",
    text: "",
    hasDesc: true,
    text2: "데이터사이언스학과",
    hasDesc2: false,
    hasVTry: false,
    hasVFit: false,
    hasVerdict: true,
    desc: "상담하면 판정이 생겨요",
  },
];
const LI_LIST_M = [
  { no: "1", title: "관심 전형 · 계열", desc: "관심 있는 전형과 계열, 희망 진로를 골라요." },
  { no: "2", title: "목표 학교 추가", desc: "학교와 학과를 찾아 목표로 넣어요." },
  { no: "3", title: "우선순위", desc: "↑ ↓로 목표 학교 순서를 바꿔요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 목표 · 진로, 이렇게 써요 이 화면 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>목표 · 진로, 이렇게 써요</h2>
          <p className="cm-muted cm-small">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="cm-stack cm-s12" style={{ listStyle: "none", padding: "0px", margin: "14px 0px 0px" }}>
            {LI_LIST_M.map((it, i) => (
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

/* 팝업: 목표 학교 · 학과 추가 학교만 · 학과만 · 둘 다 적어도 돼요 ✕ 학 */
function AddModal({ onClose, onAdd }) {
  const [token, setToken] = useAtom(tokenAtom);
  const [rows, setRows] = useState([newRow()]);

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
  const searchMajor = (r, keyword) => {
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
        <button className="cm-btn cm-dark" type="button" onClick={search}>검색</button>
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
            <p className="cm-desc">학교만 · 학과만 · 둘 다 적어도 돼요</p>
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

export default function MyPageGoal() {
  const [token, setToken] = useAtom(tokenAtom); 
  const [modal, setModal] = useState(null); // 열린 팝업 이름

  const [tracks, setTracks] = useState([]); // 관심 전형 code 목록
  const [fields, setFields] = useState([]); // 희망 계열 code 목록
  const [univList, setUnivList] = useState([]); // 목표 학교 [{univ, major}] - 순서 = 우선순위
  const [dirty, setDirty] = useState(false); // 저장 안한 변경 있는지
  const [toast, setToast] = useState(''); // 완료 문구

  // 내 목표 불러오기 - 저장한 적 없으면 null, 빈 배열로 시작
  useEffect(() => {
    kaxios(token, setToken).get('/mypage/goal')
      .then((res) => {
        setTracks(parse(res.data?.tracks))
        setFields(parse(res.data?.fields))
        setUnivList(parse(res.data?.univ))
      }).catch((err) => console.log('목록 불러오기 오류', err));
  },[token]);

  // 완료 문구 2.5초 유지
  useEffect(() => {
    if(!toast) return;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  // 칩 누르기 - 있으면 빼고 없으면 넣기
  const toggle = (list, setList, code) => {
    setList(list.includes(code) ? list.filter((c) => c !== code)
      : [...list, code]);
      setDirty(true);
  };

  // ↑↓ - i번째와 j번째 자리 바꾸기 
  const move = (i, j) => {
    if(j < 0 || j >= univList.length) return;
    const next = [...univList];
    [next[i], next[j]] = [next[j], next[i]];
    setUnivList(next);
    setDirty(true);
  };

  // 목표 학교 삭제
  const remove = (i) => {
    setUnivList(univList.filter((_, idx) => idx !== i));
    setDirty(true);
  };

  // 팝업에서 추가 - 이미 있는 학교, 학과 조합은 빼고 뒤에 붙임
  const addUniv = (rows) => {
    const same = (a,b) => (a.univ ?? '') === (b.univ ?? '') && (a.major ?? '') === (b.major ?? ''); 
    const news = rows.filter((r) => !univList.some((u) => same(u, r)));
    setUnivList([...univList, ...news]);
    setDirty(true);
    setModal(null);
  };

  // 저장 - 배열은 JSON 글자로 바꿔서 보냄
  const save = () => {
    kaxios(token, setToken).post('/mypage/goal/save', {
      tracks: JSON.stringify(tracks),
      fields: JSON.stringify(fields),
      univ: JSON.stringify(univList)
    }).then(() => { setDirty(false); setToast('목표를 저장했어요'); })
    .catch((err) => console.log('목표 저장 오류', err));
  };

  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <circle className="cm-i-fill" cx="12" cy="12" r="5" />
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="5" />
                <circle cx="12" cy="12" r="1.5" />
              </svg>
            </span>
            <h1>목표 · 진로</h1>
            <button className="cm-guide-btn" data-page="GOAL" type="button" onClick={() => setModal('GuideModal')}>
              <b>?</b>
              {' '}이용 방법
            </button>
          </div>

          <p className="cm-ph-desc">관심 전형과 희망 계열, 목표 학교를 정해 두면 상담에 반영돼요</p>
        </div>
        <section className="cm-card cm-strong">
          <h2 className="cm-sec-title" style={{ marginBottom: "2px" }}>관심 전형</h2>
          <p className="cm-tiny cm-muted" style={{ marginBottom: "10px" }}>선택 · 여러 개 가능</p>
          <div className="cm-chips">
            {TRACKS.map((it) => (
              <button key={it.code} className={`cm-chip${tracks.includes(it.code) ? ' cm-on' : ''}`}
                type="button" onClick={() => toggle(tracks, setTracks, it.code)}>{it.label}</button>
            ))}
          </div>
          <p className="cm-tiny cm-muted" style={{ marginTop: "10px" }}>고르면 입시 상담을 시작할 때 이 전형이 먼저 골라져 있어요 · 나중에 바꿔도 돼요</p>
        </section>
        <section className="cm-card cm-strong">
          <h2 className="cm-sec-title" style={{ marginBottom: "2px" }}>희망 계열</h2>
          <p className="cm-tiny cm-muted" style={{ marginBottom: "10px" }}>선택 · 여러 개 가능</p>
          <div className="cm-chips">
            {FIELDS.map((it) => (
              <button key={it.code} className={`cm-chip${fields.includes(it.code) ? ' cm-on' : ''}`}
                type="button" onClick={() => toggle(fields, setFields, it.code)}>{it.label}</button>
            ))}
          </div>
          <p className="cm-tiny cm-muted" style={{ marginTop: "10px" }}>학교를 아직 못 정했으면 계열만 골라도 돼요 · 상담에서 이 계열 안에서 학교를 찾아 줘요</p>
        </section>
        <section className="cm-card cm-strong">
          <div className="cm-card-head">
            <h2>
              목표 학교 · 학과{' '}
              <span className="cm-small cm-muted">{univList.length}개</span>
            </h2>
            <button className="cm-btn cm-sm" type="button"
              onClick={() => setModal('AddModal')}>+ 학교 · 학과 추가</button>
          </div>
          {univList.length === 0 ? (
            <div className="cm-empty-box">아직 목표 학교가 없어요 · [+ 학교 · 학과 추가]로 넣어 주세요</div>              
          ) : (
            <>
              <div className="cm-tg-list cm-tiny cm-muted">
                <span></span>
                <span>학교</span>
                <span>학과</span>
                <span>판정</span>
              </div>
              <div className="cm-list">
                {univList.map((it, i) => (
                  <div key={`${it.univ}-${it.major}-${i}`} className="cm-li">
                    <span className="cm-hand" style={{ fontSize: "20px", width: "20px" }}>{i + 1}</span>
                    <b style={{ width: "150px" }}>
                      {it.univ || <span className="cm-muted">—</span>}
                    </b>
                    <span style={{ width: "160px" }}>
                      {it.major || <span className="cm-muted">—</span>}
                    </span>
                    {/* 판정은 상담 기능 붙으면 연결 */}
                    <span className="cm-verdict">판정 전</span>
                    <span className="cm-tiny cm-muted cm-grow">상담하면 판정이 생겨요</span>
                    {/* {it.hasVFit && (
                      <span className="cm-verdict cm-v-fit">적정</span>
                    )}
                    {it.hasVerdict && (
                      <span className="cm-verdict">판정 전</span>
                    )} */}

                    <button className="cm-btn cm-xs" aria-label="위로" type="button"
                      disabled={i === 0} onClick={() => move(i, i - 1)}>↑</button>
                    <button className="cm-btn cm-xs" aria-label="아래로" type="button"
                      disabled={i === univList.length - 1} onClick={() => move(i, i + 1)}>↓</button>
                    <button className="cm-btn cm-xs cm-danger" type="button"
                      onClick={() => remove(i)}>삭제</button>
                  </div>
                ))}
              </div>            
            </>
          )}

          <p className="cm-tiny cm-muted" style={{ marginTop: "8px" }}>
            학교만 · 학과만 적어도 돼요 · 계열 · 전형은 위에서 고른 걸 따라요 · 입시 상담에서 [목표로 등록]한 곳도 여기 모여요 · 판정은 안정 · 적정 · 소신 · 상향 4단계
          </p>
        </section>
        <div className="cm-row" style={{ justifyContent: "flex-end" }}>
          {dirty && <span className="cm-small cm-muted">저장하지 않은 변경이 있어요</span>}
          <button className="cm-btn cm-primary" type="button"
            onClick={save}>저장</button>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'AddModal' && <AddModal onClose={() => setModal(null)} onAdd={addUniv}/>}
      {toast && <div className='my-toast'>✓ {toast}</div>}
    </>
  );
}
