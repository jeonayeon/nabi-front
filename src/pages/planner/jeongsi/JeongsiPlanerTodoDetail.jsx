import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAtom } from 'jotai';
import Modal from '../../../components/common/Modal';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';

/**
 * 정시 할 일 상세 (4번)
 * URL: /jeongsiPlaner/study/detail/:studyId
 * 정의서: 준수_통합 플래너_v16 탭
 * 조회 GET /jeongsiPlaner/study/detail?studyId=, 체크 POST /jeongsiPlaner/check?studyId=&checked=,
 * 메모 POST /jeongsiPlaner/study/memo {studyId, memo}
 * 내신 화면(NaesinPlanerTodoDetail.jsx)에서 맨 위 상수만 다른 복사본이에요. 고치면 같이 고쳐 주세요.
 */

/* ---------- 내신/정시가 다른 값 ---------- */
const BASE = '/jeongsiPlaner';
const THEME = 'cm-theme-jeongsi';
const MODAL_THEME = 'cm-theme-jeongsi';               // 팝업 배경에 붙일 테마 클래스
const SUGGEST_LABEL = '학습 제안';
const SUGGEST_CLASS = 'cm-weak';             // 제안 칩·머리 카드에 더 붙일 클래스
const AI_KEY = 'jeongsi';

/* ---------- 상수 ---------- */
const SUBJECT_INFO = {
  KOR: { name: '국어', bg: '#d98fa8', text: '#b5577a' },
  ENG: { name: '영어', bg: '#a99bd6', text: '#7a68b8' },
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
const categoryLabel = (c) => (c === 'SUGGEST' ? SUGGEST_LABEL : c && c.startsWith('USER_') ? '직접 추가' : '내 학습');

/* 팝업: 할 일 일정 변경 (저장 API는 아직 없음) */
function DayModal({ detail, onClose }) {
  return (
    <Modal>
      <div className={`cm-dialog-bg ${MODAL_THEME} cm-show cm-modal-view`}>
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>할 일 일정 변경</h3>
          <div style={{ fontWeight: 650, fontSize: "14px", marginTop: "6px" }}>언제로 옮길까요? (지금은 {mdw(detail.studyDate)})</div>
          <div style={{ fontSize: "13px", margin: "10px 0" }}>이 할 일 하나만 다른 날로 옮겨요. 달력에서 원하는 날을 고르세요.</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input className="cm-input" max={detail.planEndDate} style={{ width: "190px" }} type="date" defaultValue={detail.studyDate} />
            <span className="cm-muted">{mdw(detail.studyDate)}</span>
          </div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "4px" }}>오늘부터 플랜 마지막 날({mdw(detail.planEndDate)})까지 고를 수 있어요</div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "10px" }}>이 할 일의 날짜만 바뀌어요. 플랜 기간과 다른 할 일은 그대로예요.</div>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary" disabled style={{ opacity: ".5" }}>변경 저장</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: 이 할 일을 플랜에서 뺄까요? (제거 API는 아직 없음) */
function DayModal2({ detail, onClose }) {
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
            <br />
            · AI 제안 항목은 학습 제안에서 다시 넣을 수 있어요
            <br />
            · 직접 넣은 항목은 다시 만들어야 해요
          </div>
          <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "10px" }}>플랜 전체나 다른 할 일에는 영향이 없어요.</div>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary">플랜에서 제거</button>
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

export default function JeongsiPlanerTodoDetail() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null);        // 열린 팝업 이름
  const { studyId } = useParams();
  const [token, setToken] = useAtom(tokenAtom);
  const [detail, setDetail] = useState(null);      // 할 일 상세 조회 결과 (null: 응답 전)
  const [loadError, setLoadError] = useState(false);
  const [memo, setMemo] = useState('');            // 메모 입력칸
  const [memoState, setMemoState] = useState('');  // '', 'saving', 'saved', 'error'
  const checking = useRef(new Set());              // 체크 저장 중인 studyId (응답 전 다시 누르기 막음)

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
  }, [token, studyId]);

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

  return (
    <>
      <div className={THEME}>
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => (ended ? navigate(-1) : navigate(`${BASE}/week`))}>
            ← {ended ? '돌아가기' : '주간 플랜'}
          </span>
        </div>
        <div className="dt-row">
          <div className="dt-main">
            <div className={`cm-card dt-head${isSuggest && SUGGEST_CLASS ? ` ${SUGGEST_CLASS}` : ''}`}>
              <div className="cm-flex-between">
                <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                  <span className={`dt-chip${isSuggest && SUGGEST_CLASS ? ` ${SUGGEST_CLASS}` : ''}`}>{categoryLabel(detail.category)}</span>
                  {ended && <span className="cm-badge">종료된 플랜</span>}
                </div>
                {!ended && (
                  <div style={{ display: "flex", gap: "12px" }}>
                    <span className="dt-txt" onClick={() => setModal('DayModal')}>할 일 일정 변경</span>
                    <span className="dt-txt" onClick={() => setModal('DayModal2')}>플랜에서 제거</span>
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
            {/* 학습 화면은 앱이 문제를 만들어 주는 제안 할 일에만 있다. 내 학습(교재·인강)은 직접 하고 체크한다 */}
            {isSuggest && (
              <div className="cm-card">
                <div className="dt-go">
                  <span>{detail.checked ? '오늘 학습을 마쳤어요. 다시 풀어 볼 수도 있어요.' : '개념 카드와 점검 문제로 학습해요.'}</span>
                  <button className="cm-btn cm-primary" onClick={() => navigate(`/study/concept/${detail.studyId}`)}>
                    {detail.checked ? '다시 학습하기' : '학습하기'}
                  </button>
                </div>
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
      {modal === 'DayModal' && <DayModal detail={detail} onClose={() => setModal(null)} />}
      {modal === 'DayModal2' && <DayModal2 detail={detail} onClose={() => setModal(null)} />}
      {modal === 'ReportModal' && <ReportModal detail={detail} onClose={() => setModal(null)} />}
    </>
  );
}
