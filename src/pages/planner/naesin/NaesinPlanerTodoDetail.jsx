import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAtom } from 'jotai';
import Modal from '../../../components/common/Modal';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';
import { taskAction } from '../../../components/planner/taskAction';
import { suggestKindName, suggestTagClass } from '../../../components/planner/suggestKind';
import { SuggestCreditNote } from '../../../components/planner/planCredit';

/**
 * 내신 할 일 상세 (4번)
 * URL: /naesinPlaner/study/detail/:studyId
 * 정의서: 준수_통합 플래너_v16 탭
 * 조회 GET /naesinPlaner/study/detail?studyId=, 체크 POST /naesinPlaner/check?studyId=&checked=,
 * 메모 POST /naesinPlaner/study/memo {studyId, memo}
 * 정시 화면(JeongsiPlanerTodoDetail.jsx)은 이 파일에서 맨 위 상수만 다른 복사본이에요. 고치면 같이 고쳐 주세요.
 */

/* ---------- 내신/정시가 다른 값 ---------- */
const BASE = '/naesinPlaner';
const THEME = 'cm-theme-naesin';
const MODAL_THEME = '';               // 팝업 배경에 붙일 테마 클래스
const SUGGEST_CLASS = '';             // 제안 칩·머리 카드에 더 붙일 클래스
const AI_KEY = 'naesin';

// 레벨테스트 학습 제안 배지
const LEVEL_TEST_TAG_STYLE = {
    background: '#EFE8F8',
    color: '#7953A4',
    borderColor: '#D9C8ED',
    whiteSpace: 'nowrap'
};

/* ---------- 상수 ---------- */
const SUBJECT_INFO = {
  KOREAN: { name: '국어', bg: '#d98fa8', text: '#b5577a' },
  ENGLISH: { name: '영어', bg: '#a99bd6', text: '#7a68b8' },
  MATH: { name: '수학', bg: '#8aa3d9', text: '#4f71b8' },
};
const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];
const MEMO_MAX = 1000;                 // 서버 PlanServiceImpl.MEMO_MAX와 같게

const CHIP_LIST = [
  { on: false, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: true, chip: "기타" },
];

/* ---------- 도우미 ---------- */
// "2026-12-08" → 로컬 Date (new Date(문자열)은 UTC로 읽혀서 쓰지 않는다)
const parseDate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
// "2026-12-08" → "12/8 (화)"
const mdw = (s) => {
  if (!s) return '';
  const d = parseDate(s);
  return `${d.getMonth() + 1}/${d.getDate()} (${DAY_NAMES[d.getDay()]})`;
};
// 분 → "1시간 40분"
const fmtMin = (m) => {
  if (m == null) return '';
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r}분`;
  if (r === 0) return `${h}시간`;
  return `${h}시간 ${r}분`;
};
// JSON 문자열 → 배열 (null이거나 깨졌으면 빈 배열)
const parseList = (s) => {
  if (!s) return [];
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
// SUGGEST: 학습 제안, USER_*: 주간 화면에서 직접 추가, 그 밖(교재·인강 등): 플랜을 만들 때 넣은 내 학습
const categoryLabel = (c, originType) => {
    if (c === 'SUGGEST') {
        return suggestKindName(originType);
    }

    if (c && c.startsWith('USER_')) {
        return '직접 추가';
    }

    return '내 학습';
};

/* 팝업: 할 일 일정 변경 (지금 날짜 → 옮길 날짜, 저장은 부모의 changeDay) */
function DayModal({ detail, onClose, onChange }) {
  const [day, setDay] = useState(detail.studyDate);
  const info = SUBJECT_INFO[detail.subject] || {};
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const changed = day && day !== detail.studyDate;
  const canSave = changed && day >= today && day <= detail.planEndDate;
  const md = (s) => { const d = parseDate(s); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
  const dow = (s) => `${DAY_NAMES[parseDate(s).getDay()]}요일`;
  return (
    <Modal>
      <div className={`cm-dialog-bg ${MODAL_THEME} cm-show cm-modal-view`}>
        <div className="cm-dialog cm-modal-view-body dm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>언제로 옮길까요?</h3>
          <p className="dm-task">
            <span className="dm-dot" style={{ background: info.bg }}></span>
            <b style={{ color: info.text }}>{info.name}</b>
            <span className="dm-title">{detail.title}</span>
          </p>
          <div className="dm-days">
            <div className="dm-day">
              <span className="dm-lbl">지금</span>
              <b>{md(detail.studyDate)}</b>
              <span className="dm-dow">{dow(detail.studyDate)}</span>
            </div>
            <span className="dm-arrow">→</span>
            {/* 칸 전체가 날짜 입력칸이다. 투명한 input을 위에 덮어서 어디를 눌러도 달력이 열린다 */}
            <label className={`dm-day dm-pick${changed ? ' cm-on' : ''}`}>
              <span className="dm-lbl">옮길 날</span>
              <b>{changed ? md(day) : '날짜 고르기'}</b>
              <span className="dm-dow">{changed ? dow(day) : '눌러서 달력 열기'}</span>
              <input type="date" aria-label="옮길 날"
                min={today} max={detail.planEndDate}
                value={day}
                onClick={(e) => e.currentTarget.showPicker?.()}
                onChange={(e) => setDay(e.target.value)} />
            </label>
          </div>
          <p className="dm-help">
            오늘부터 플랜 마지막 날인 <b>{mdw(detail.planEndDate)}</b>까지 고를 수 있어요.
            <br />
            이 할 일만 옮겨지고 다른 할 일은 그대로예요.
          </p>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary" disabled={!canSave} onClick={() => onChange(day)}>변경 저장</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: 이 할 일을 플랜에서 뺄까요? (저장은 부모의 deleteStudy) */
function DayModal2({ detail, onClose, onChange }) {
  const info = SUBJECT_INFO[detail.subject] || {};
  return (
    <Modal>
      <div className={`cm-dialog-bg ${MODAL_THEME} cm-show cm-modal-view`}>
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>이 할 일을 플랜에서 뺄까요?</h3>
          <p className="cm-sub">
            <span style={{ color: info.text, fontWeight: 650 }}>{info.name}</span>
            {' '}· {detail.title} · {mdw(detail.studyDate)}
          </p>
          <div className="pl-note" style={{ lineHeight: 1.8, color: "var(--ink)", margin: "0" }}>
            · 오늘의 할 일과 주간 보기에서 사라져요
            <br />
            · 이미 체크한 기록과 푼 문제는 풀이 내역에 그대로 남아요
            {/* <br />
            · 학습 제안 항목은 학습 제안에서 다시 넣을 수 있어요 */}
            <br />
            · 직접 넣은 항목은 다시 만들어야 해요
          </div>
          <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "10px" }}>플랜 전체나 다른 할 일에는 영향이 없어요.</div>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary" onClick={onChange}>플랜에서 제거</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: AI 오류 신고 (신고 API는 아직 없음) */
function ReportModal({ detail, onClose }) {
  const info = SUBJECT_INFO[detail.subject] || {};
  return (
    <Modal>
      <div className={`cm-dialog-bg ${MODAL_THEME} cm-show`}>
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">{info.name} · {detail.title}</p>
          <div className="pl-lbl" style={{ marginTop: "4px" }}>
            어떤 점이 틀렸나요?{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>하나만 골라 주세요</span>
          </div>
          <div className="pl-chips">
            {CHIP_LIST.map((it, i) => (
              <span key={i} className={`pl-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</span>
            ))}
          </div>
          <div className="pl-lbl">
            자세히 알려 주세요{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>선택</span>
          </div>
          <textarea className="cm-input" placeholder="예) 이 단원은 이미 끝냈어요" rows="3" />
          <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "10px" }}>신고한 AI 결과와 그때 입력한 내용이 함께 전송돼요 · 확인되면 알림으로 알려 드려요</div>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary">신고하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function NaesinPlanerTodoDetail() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null);        // 열린 팝업 이름
  const { studyId } = useParams();
  const [token, setToken] = useAtom(tokenAtom);
  const [detail, setDetail] = useState(null);      // 할 일 상세 조회 결과 (null: 응답 전)
  const [loadError, setLoadError] = useState(false);
  const [memo, setMemo] = useState('');            // 메모 입력칸
  const [memoState, setMemoState] = useState('');  // '', 'saving', 'saved', 'error'
  const checking = useRef(new Set());              // 체크 저장 중인 studyId (응답 전 다시 누르기 막음)
  const [reload, setReload] = useState(0);   // 1 늘리면 상세를 다시 조회
  const [toast, setToast] = useState('');    // 화면 아래에 잠깐 띄우는 실패 문구

  // 할 일 상세 조회 (주소의 studyId가 바뀌면 다시 부름: 오른쪽 목록에서 다른 할 일을 누를 때)
  useEffect(() => {
    if (!token) return;
    setDetail(null);
    setLoadError(false);
    setMemoState('');
    kaxios(token, setToken)
      .get(`${BASE}/study/detail`, { params: { studyId } })
      .then((res) => {
        setDetail(res.data);
        setMemo(res.data.memo ?? '');
      })
      .catch((err) => {
        console.log(err);
        setLoadError(true);
      });
  }, [token, studyId, reload]);

  // 토스트는 2.5초 뒤에 사라진다
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  if (loadError) {
    return (
      <div className={THEME}>
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate(`${BASE}/week`)}>← 주간 플랜</span>
        </div>
        <div className="cm-card">할 일을 불러오지 못했어요. 지워졌거나 볼 수 없는 할 일이에요.</div>
      </div>
    );
  }

  if (!detail) return null;

  const ended = detail.planStatus !== 'ACTIVE';    // 끝난 플랜: 보기만 함
  const info = SUBJECT_INFO[detail.subject] || {};
  const tags = parseList(detail.reasonTags);
  const steps = parseList(detail.steps);
  const isSuggest = detail.category === 'SUGGEST';
  const solve = !isSuggest && !ended ? taskAction(detail, AI_KEY) : null;   // 풀이 올리기·채점 (끝난 플랜은 서버가 받지 않는다)
  // 레벨테스트 기반 학습 여부
  const isLevelTest = isSuggest && detail.originType === 'LEVEL_TEST';
  const dayList = detail.dayStudyList || [];
  const dayDone = dayList.filter((s) => s.checked).length;
  const memoChanged = memo.trim() !== (detail.memo ?? '').trim();

  // 체크 값을 화면에 반영 (이 할 일과 오른쪽 목록 둘 다)
  const applyChecked = (id, checked) =>
    setDetail((prev) => prev && ({
      ...prev,
      checked: prev.studyId === id ? checked : prev.checked,
      dayStudyList: (prev.dayStudyList || []).map((s) => (s.studyId === id ? { ...s, checked } : s)),
    }));

  // 할 일 체크/해제: 화면을 먼저 바꾸고 서버에 저장, 실패하면 되돌린다 (주간 화면과 같은 방식)
  const toggleCheck = (id, current) => {
    if (ended || checking.current.has(id)) return;
    checking.current.add(id);
    const next = !current;
    applyChecked(id, next);
    kaxios(token, setToken)
      .post(`${BASE}/check`, null, { params: { studyId: id, checked: next } })
      .catch((err) => {
        console.log(err);
        applyChecked(id, current);
      })
      .finally(() => checking.current.delete(id));
  };

  // 메모 저장
  const saveMemo = () => {
    if (ended || memoState === 'saving' || !memoChanged) return;
    setMemoState('saving');
    kaxios(token, setToken)
      .post(`${BASE}/study/memo`, { studyId: detail.studyId, memo })
      .then((res) => {
        const saved = res.data.memo ?? '';
        setDetail((prev) => prev && ({ ...prev, memo: res.data.memo }));
        setMemo(saved);
        setMemoState('saved');
      })
      .catch((err) => {
        console.log(err);
        setMemoState('error');
      });
  };

  //날짜 변경
  const changeDay = (day) => {
    kaxios(token, setToken)
      .post('/plan/study/change/day', null, { params: { studyId, day } })
      .then(() => {
        setModal(null);
        setReload((n) => n + 1);
      })
      .catch((err) => {
        console.log(err);
        setToast('날짜를 바꾸지 못했어요. 다시 시도해 주세요.');
      });
  };

  //플랜에서 제거
  const deleteStudy = () => {
    kaxios(token, setToken).post("/plan/study/isActive/false", null ,{ params:{studyId}})
      .then(res=>{
        console.log(res)
        navigate(`${BASE}/week`)
      })
      .catch(err=>{
        console.log(err)
        setToast('플랜에서 빼지 못했어요. 다시 시도해 주세요.')
      })
  }

  return (
    <>
      <div className={THEME}>
        <div className="dt-back">
          <button
            type="button"
            className="cm-btn cm-sm cm-btn-outline"
            onClick={() => (ended ? navigate(-1) : navigate(`${BASE}/week`))}
          >
            ← {ended ? '돌아가기' : '주간 플랜'}
          </button>
        </div>
        <div className="dt-row">
          <div className="dt-main">
            <div className={`cm-card dt-head${isSuggest && SUGGEST_CLASS ? ` ${SUGGEST_CLASS}` : ''}`}>
              <div className="cm-flex-between">
                <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                  <span
                    className={`dt-chip${isSuggest && !isLevelTest ? suggestTagClass(detail.originType) : ''}${isSuggest && !isLevelTest && SUGGEST_CLASS ? ` ${SUGGEST_CLASS}` : ''}`}
                    style={
                        isLevelTest
                            ? LEVEL_TEST_TAG_STYLE
                            : undefined
                    }
                  >
                      {categoryLabel(detail.category, detail.originType)}
                  </span>
                  {ended && <span className="cm-badge">종료된 플랜</span>}
                </div>
                {!ended && (
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "8px"
                  }}>
                    <button
                      type="button"
                      className="cm-btn cm-sm cm-btn-outline"
                      onClick={() => setModal('DayModal')}
                    >
                      할 일 일정 변경
                    </button>

                    <button
                      type="button"
                      className="cm-btn cm-sm cm-btn-outline dt-remove-btn"
                      onClick={() => setModal('DayModal2')}
                    >
                      플랜에서 제거
                    </button>
                  </div>
                )}
              </div>
              <div className="dt-title">
                <span
                  className={`dt-box${detail.checked ? ' cm-on' : ''}`}
                  role="checkbox"
                  aria-checked={!!detail.checked}
                  style={{ cursor: ended ? 'default' : 'pointer' }}
                  onClick={() => toggleCheck(detail.studyId, detail.checked)}>
                  {detail.checked ? '✓' : ''}
                </span>
                <h2>
                  <span style={{ color: info.text }}>{info.name}</span>
                  {' '}· {detail.title}
                </h2>
              </div>
              <div className="dt-meta">
                예상 {fmtMin(detail.estMinutes)}{' '}
                <span>{mdw(detail.studyDate)}</span>
                <span>{detail.planName}</span>
              </div>
            </div>
            <div className="cm-card">
              <div className="cm-flex-between">
                <b className="dt-h">이 항목을 넣은 이유</b>
                <span className="ai-rep" data-ai-key={`reason-${AI_KEY}-${detail.studyId}`} onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
              </div>
              <div className="dt-p">{detail.reason || '아직 이유가 없어요.'}</div>
              {tags.length > 0 && (
                <div style={{ display: "flex", gap: "6px", marginTop: "10px", flexWrap: "wrap" }}>
                  {tags.map((t, i) => (
                    <span key={i} className="cm-badge">{t}</span>
                  ))}
                </div>
              )}
            </div>
            {steps.length > 0 && (
              <div className="cm-card">
                <b className="dt-h">이렇게 해요</b>
                {steps.map((s, i) => (
                  <div key={i} className="dt-step">
                    <span className="cm-n">{i + 1}</span>
                    <div style={{ flex: 1 }}>
                      <b>{s.title}</b>
                      <div className="cm-muted" style={{ fontSize: "12.5px" }}>{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {/* 문제풀이가 있는 할 일: 교재를 풀고 풀이를 올려 채점받는다 */}
            {solve && (
              <div className="cm-card">
                <div className="dt-go">
                  <span>문제를 풀었으면 풀이를 올려 채점받아요.</span>
                  <button className="cm-btn cm-primary" onClick={() => navigate(solve.path, { state: solve.state })}>{solve.label}</button>
                </div>
              </div>
            )}
            {/* 학습 화면은 앱이 문제를 만들어 주는 제안 할 일에만 있다. 나머지 내 학습(읽기·암기·인강)은 직접 하고 체크한다 */}
            {isSuggest && (
              <div className="cm-card">
                <div className="dt-go">
                  {/* 끝난 플랜에서 학습한 적이 없으면(canStudy: false) AI로 새로 만들지 않는다. 한 적 있으면 다시 볼 수 있다 */}
                  {detail.canStudy === false ? (
                    <span className="cm-muted">끝난 플랜이라 새로 학습할 수 없어요.</span>
                  ) : (
                    <>
                      <span>{ended ? '이 플랜에서 했던 학습을 다시 볼 수 있어요.' : detail.checked ? '오늘 학습을 마쳤어요. 다시 풀어 볼 수도 있어요.' : '개념 카드와 점검 문제로 학습해요.'}</span>
                      <button className="cm-btn cm-primary" onClick={() => navigate(`/study/concept/${detail.studyId}`, { state: { planType: 'NAESIN' } })}>
                        {ended ? '학습 다시 보기' : detail.checked ? '다시 학습하기' : '학습하기'}
                      </button>
                    </>
                  )}
                </div>
                {/* 개념 카드 + 예제 5문제가 한 세트: 시작하면 크레딧을 쓰는지 미리 알려 준다 (끝난 플랜은 새로 만들지 않는다) */}
                {!ended && detail.canStudy !== false && <SuggestCreditNote studyId={detail.studyId} />}
              </div>
            )}
          </div>
          <div className="dt-side">
            <div className="cm-card">
              <b className="dt-h">{mdw(detail.studyDate)} 할 일 · {dayDone}/{dayList.length}</b>
              {dayList.map((s) => {
                const si = SUBJECT_INFO[s.subject] || {};
                const cur = s.studyId === detail.studyId;
                return (
                  <div
                    key={s.studyId}
                    className={`dt-day${cur ? ' cm-cur' : ''}`}
                    style={cur ? { borderLeftColor: si.bg } : undefined}
                    onClick={() => !cur && navigate(`${BASE}/study/detail/${s.studyId}`)}>
                    <span
                      className={`pl-check${s.checked ? ' cm-on' : ''}`}
                      role="checkbox"
                      aria-checked={!!s.checked}
                      onClick={(e) => { e.stopPropagation(); toggleCheck(s.studyId, s.checked); }}>
                      {s.checked ? '✓' : ''}
                    </span>
                    <span style={{ flex: 1, ...(s.checked ? { color: "var(--muted)", textDecoration: "line-through" } : {}) }}>
                      <span style={{ color: si.text, fontWeight: 650 }}>{si.name}</span>
                      {' '}· {s.title}
                    </span>
                    <span className="cm-muted" style={{ fontSize: "12px" }}>{fmtMin(s.estMinutes)}</span>
                  </div>
                );
              })}
            </div>
            <div className="cm-card">
              <b className="dt-h">메모</b>
              <textarea
                className="cm-input"
                placeholder={ended ? '종료된 플랜이라 메모를 바꿀 수 없어요' : '헷갈린 점이나 다음에 할 일을 적어 두세요'}
                rows="4"
                maxLength={MEMO_MAX}
                readOnly={ended}
                style={{ marginTop: "8px" }}
                value={memo}
                onChange={(e) => { setMemo(e.target.value); if (memoState !== 'saving') setMemoState(''); }} />
              {!ended && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "8px" }}>
                  <span className="cm-muted" style={{ fontSize: "12px", flex: 1 }}>
                    {memoState === 'saved' && '저장했어요'}
                    {memoState === 'error' && <span style={{ color: 'var(--bad)' }}>저장하지 못했어요. 다시 눌러 주세요</span>}
                    {memoState === '' && memoChanged && '저장하지 않은 내용이 있어요'}
                  </span>
                  <span className="cm-muted" style={{ fontSize: "12px" }}>{memo.length}/{MEMO_MAX}</span>
                  <button
                    className="cm-btn cm-sm cm-primary"
                    disabled={!memoChanged || memoState === 'saving'}
                    style={!memoChanged || memoState === 'saving' ? { opacity: ".5" } : undefined}
                    onClick={saveMemo}>
                    {memoState === 'saving' ? '저장 중…' : '저장'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {modal === 'DayModal' && <DayModal detail={detail} onClose={() => setModal(null)} onChange={changeDay} />}
      {modal === 'DayModal2' && <DayModal2 detail={detail} onClose={() => setModal(null)} onChange={deleteStudy}/>}
      {modal === 'ReportModal' && <ReportModal detail={detail} onClose={() => setModal(null)} />}
      <div className={`pl-toast${toast ? ' cm-show' : ''}`} role="status">{toast}</div>
    </>
  );
}
