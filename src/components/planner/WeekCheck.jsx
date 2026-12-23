import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import Modal from '../common/Modal';
import AiWaiting from '../common/AiWaiting';

/**
 * 월요일 주간 점검 화면 (내신·정시 공통, 정의서 CHK-01)
 * 페이지: NaesinPlanerWeekCheck(/naesinPlaner/weekCheck), JeongsiPlanerWeekCheck(/jeongsiPlaner/weekCheck)
 *
 * API (PlanWeekCheckController)
 *  GET  {base}/weekCheck/show          이번 주 점검. 처음 열면 서버가 AI로 만들어 저장한다(10초 안팎)
 *  POST {base}/weekCheck/apply         body {checkId, ids} 고른 제안만 적용 (RATIO, ADD, DROP, CARRY)
 *  POST {base}/weekCheck/keep?checkId= 그대로 두기
 */

const SUBJECT_INFO = {
  KOREAN: { name: '국어', bg: '#d98fa8', text: '#b5577a' },
  ENGLISH: { name: '영어', bg: '#a99bd6', text: '#7a68b8' },
  MATH: { name: '수학', bg: '#8aa3d9', text: '#4f71b8' },
};
const DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];

const TYPE_INFO = {
  NAESIN: {
    base: '/naesinPlaner', theme: 'cm-theme-naesin', label: '내신', suggest: '학습 제안',
    changeTitle: '시험 범위 진도가 이렇게 바뀌었어요', changeSub: '지난주 체크 결과와 남은 시험 범위로 다시 계산했어요',
    aiKey: 'naesin', newLabel: '새 범위',
  },
  JEONGSI: {
    base: '/jeongsiPlaner', theme: 'cm-theme-jeongsi', label: '정시', suggest: '학습 제안',
    changeTitle: '학습 진도가 이렇게 바뀌었어요', changeSub: '지난주 체크 결과로 다시 계산했어요',
    aiKey: 'jeongsi', newLabel: '새 항목',
  },
};

// 변화 줄의 라벨: 진도 꼴("· 진도 A% → B%", "· 지난주에 시작 · 진도 B%")과 약점 꼴("· 1위 → 3위", "· 새로 나타났어요")
// 진도 꼴의 new는 TYPE_INFO.newLabel(내신 '새 범위', 정시 '새 항목'). 동사처럼 읽히면 버튼으로 보여서 명사로 쓴다
const PROGRESS_LABEL = { done: '끝났어요', mid: '진행 중이에요' };
const WEAK_LABEL = { done: '좋아졌어요', mid: '그대로예요', new: '새 약점' };
const isWeakLine = (text) => /위\s*→|새로 나타났어요/.test(text || '');

const CHIP_LIST = ['채점 오류', '문제 인식 오류', '문제 오류', '해설 오류', '기타'];

const toDate = (s) => {
  const [y, m, d] = String(s).split('-').map(Number);
  return new Date(y, m - 1, d);
};
const md = (s) => { const d = toDate(s); return `${d.getMonth() + 1}/${d.getDate()}`; };
const mdDot = (s) => { const d = toDate(s); return `${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };
const longDay = (s) => { const d = toDate(s); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${DAY_KO[d.getDay()]})`; };

/* 팝업: AI 오류 신고 (다른 화면과 같이 아직 보내기는 연결 전) */
function ReportModal({ onClose, sub, theme }) {
  const [pick, setPick] = useState('기타');
  return (
    <Modal>
      <div className={`cm-dialog-bg ${theme} cm-show`}>
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">{sub}</p>
          <div className="pl-lbl" style={{ marginTop: "4px" }}>
            어떤 점이 틀렸나요?{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>하나만 골라 주세요</span>
          </div>
          <div className="pl-chips">
            {CHIP_LIST.map((chip) => (
              <span key={chip} className={`pl-chip${pick === chip ? ' cm-on' : ''}`} onClick={() => setPick(chip)}>{chip}</span>
            ))}
          </div>
          <div className="pl-lbl">
            자세히 알려 주세요{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>선택</span>
          </div>
          <textarea className="cm-input" placeholder="예) 3단원은 시험 범위가 아닌데 들어가 있어요" rows="3" />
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

/** 제안 한 줄의 제목·내용 */
function proposalView(p, info) {
  const subj = SUBJECT_INFO[p.subject];
  switch (p.id) {
    case 'RATIO': {
      const parts = Object.keys(p.to || {})
        .filter((code) => p.to[code] !== p.from?.[code])
        .map((code) => `${SUBJECT_INFO[code]?.name || code} ${p.from?.[code]}% → ${p.to[code]}%`);
      return { title: '과목 비율 바꾸기', text: parts.join(', '), desc: p.why };
    }
    case 'ADD':
      return { title: `${info.suggest} 넣기`, subj, text: `· ${p.title} (${md(p.date)} · ${p.minutes}분)`, desc: p.why };
    case 'DROP':
      return { title: `${info.suggest} 빼기`, subj, text: `· ${p.title}`, desc: p.why };
    case 'CARRY':
      return { title: '못 끝낸 할 일 옮기기', text: `지난주 안 한 ${p.count}개를 원래 순서대로 이어서 넣기`, desc: p.why };
    default:
      return null;
  }
}

export default function WeekCheck({ type }) {
  const info = TYPE_INFO[type];
  const navigate = useNavigate();
  const [token, setToken] = useAtom(tokenAtom);
  const [data, setData] = useState(null);        // show 응답
  const [error, setError] = useState(null);
  const [loadKey, setLoadKey] = useState(0);     // 다시 시도
  const [selected, setSelected] = useState([]);  // 고른 제안 id
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);        // 적용·그대로 두기 결과
  const [modal, setModal] = useState(null);      // 열린 신고 팝업의 부제목

  useEffect(() => {
    if (!token) return;
    let alive = true;
    setError(null);
    setData(null);
    kaxios(token, setToken).get(`${info.base}/weekCheck/show`)
      .then((res) => {
        if (!alive) return;
        setData(res.data);
        // 처음에는 모든 제안을 고른 채로 보여 준다. 이미 끝난 점검이면 적용한 것만
        const ps = res.data.proposals || [];
        setSelected(res.data.status === 'PENDING' ? ps.map((p) => p.id) : (res.data.appliedIds || []));
      })
      .catch((err) => {
        console.log(err);
        if (alive) setError(err.response?.data?.message || '점검을 불러오지 못했어요');
      });
    return () => { alive = false; };
  }, [token, loadKey]);

  const goPlan = () => navigate(`${info.base}/week`);

  const toggle = (id) => {
    if (!data?.canApply || done) return;
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const apply = () => {
    if (saving || !selected.length) return;
    setSaving(true);
    kaxios(token, setToken).post(`${info.base}/weekCheck/apply`, { checkId: data.checkId, ids: selected })
      .then((res) => setDone({ ...res.data, kind: 'APPLIED' }))
      .catch((err) => { console.log(err); alert(err.response?.data?.message || '적용하지 못했어요. 잠시 뒤에 다시 해 주세요.'); })
      .finally(() => setSaving(false));
  };

  const keep = () => {
    if (saving) return;
    setSaving(true);
    kaxios(token, setToken).post(`${info.base}/weekCheck/keep`, null, { params: { checkId: data.checkId } })
      .then(() => goPlan())
      .catch((err) => { console.log(err); alert(err.response?.data?.message || '저장하지 못했어요. 잠시 뒤에 다시 해 주세요.'); })
      .finally(() => setSaving(false));
  };

  const back = (
    <div className="dt-back">
      <span className="cm-small-link" onClick={goPlan}>← {info.label} 플랜</span>
    </div>
  );

  /* ---------- 불러오는 중 / 오류 / 지난주 없음 ---------- */
  if (error) {
    return (
      <div className={info.theme}>
        {back}
        <div className="cm-card" style={{ marginTop: "12px" }}>
          <b className="dt-h">{error}</b>
          <div style={{ marginTop: "12px" }}>
            <button className="cm-btn cm-primary cm-sm" onClick={() => setLoadKey((k) => k + 1)}>다시 시도</button>
          </div>
        </div>
      </div>
    );
  }
  if (!data) {
    return (
      <div className={info.theme}>
        {back}
        <AiWaiting variant="page" jeongsi={type === 'JEONGSI'} delayMs={400} estSec={12}
          title="지난주 결과를 보고 있어요" desc="지난주 체크와 진도로 이번 주 조정 제안을 만들어요"
          steps={['지난주 체크 모으기', '진도 변화 계산', '조정 제안 만들기']} />
      </div>
    );
  }
  if (!data.available) {
    return (
      <div className={info.theme}>
        {back}
        <div className="cm-card" style={{ marginTop: "12px" }}>
          <b className="dt-h">아직 점검할 지난주가 없어요</b>
          <div className="cm-muted" style={{ fontSize: "13px", marginTop: "6px" }}>
            주간 점검은 지난주(월~일) 결과로 이번 주를 맞춰요.
            {data.firstCheckDate && <> 첫 점검은 {longDay(data.firstCheckDate)}에 열려요.</>}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- 점검 화면 ---------- */
  const stats = data.stats || {};
  const statBoxes = [
    { desc: '체크한 할 일', done: stats.checked, total: stats.total, pct: true },
    { desc: 'AI 학습 제안', done: stats.suggestChecked, total: stats.suggestTotal },
    { desc: '직접 넣은 할 일', done: stats.userChecked, total: stats.userTotal },
  ];
  const proposals = data.proposals || [];
  const finished = done || data.status !== 'PENDING';
  const canEdit = data.canApply && !done;

  return (
    <>
      <div className={info.theme}>
        {back}
        <div className="cm-pagehead" style={{ marginTop: "4px" }}>
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">{info.label}플랜</span>
            </div>
            <div className="ph-row">
              <h1 style={{ margin: "0" }}>
                <span className="cm-icon">
                  <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                    <rect height="16" rx="2" width="18" x="3" y="5" />
                    <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                  </svg>
                </span>
                주간 점검 · {longDay(data.weekStart)}
              </h1>
            </div>
            <p>지난주 {mdDot(data.lastWeekStart)}~{mdDot(data.lastWeekEnd)} 결과로 이번 주를 맞춰요</p>
          </div>
        </div>

        {done ? (
          <div className="pl-note" style={{ margin: "0 0 16px" }}>
            <b>적용했어요.</b>{' '}
            {done.carried > 0 && <>못 끝낸 할 일 {done.carried}개를 순서대로 다시 넣었어요. </>}
            {(done.notes || []).join(' · ')}
            <span className="cm-small-link" style={{ marginLeft: "8px" }} onClick={goPlan}>플랜 보기 →</span>
          </div>
        ) : data.status === 'APPLIED' ? (
          <div className="pl-note" style={{ margin: "0 0 16px" }}>이번 주 점검을 마쳤어요. 체크된 제안이 플랜에 적용됐어요.</div>
        ) : data.status === 'KEPT' ? (
          <div className="pl-note" style={{ margin: "0 0 16px" }}>이번 주 점검을 마쳤어요. 플랜을 그대로 두기로 했어요.</div>
        ) : !data.canApply ? (
          <div className="pl-note" style={{ margin: "0 0 16px" }}>지난 주 점검이라 지금은 적용할 수 없어요.</div>
        ) : (
          <div className="pl-note" style={{ margin: "0 0 16px" }}>점검은 매주 월요일에 열려요. 아래 제안을 골라 [적용하기]를 눌러야 플랜이 바뀌어요. 안 누르면 지금 플랜 그대로 이어져요.</div>
        )}

        <div className="dt-row">
          <div className="dt-main">
            <div className="cm-card">
              <b className="dt-h">지난주 결과</b>
              <div className="cm-grid3" style={{ margin: "10px 0 14px" }}>
                {statBoxes.map((it) => (
                  <div key={it.desc} className="cm-stat-box">
                    <div className="cm-muted">{it.desc}</div>
                    <div className="cm-number">{it.done ?? 0} / {it.total ?? 0}</div>
                    <div className="cm-muted">
                      {!it.total ? '없음' : it.pct ? `${Math.round((it.done * 100) / it.total)}%` : it.done >= it.total ? '완료' : `${it.total - it.done}개 남음`}
                    </div>
                  </div>
                ))}
              </div>
              <div className="cm-muted" style={{ fontSize: "12.5px", marginBottom: "6px" }}>과목별 체크한 비율</div>
              {(data.subjectRates || []).map((r) => {
                const s = SUBJECT_INFO[r.subject] || {};
                return (
                  <div key={r.subject} className="cm-flex-between" style={{ margin: "8px 0" }}>
                    <span className="cm-dot" style={{ background: s.bg }}></span>
                    <b style={{ width: "44px" }}>{s.name}</b>
                    <div className="cm-bar-bg" style={{ flex: 1, margin: "0 10px" }}>
                      <div className="cm-bar-fill" style={{ width: `${r.rate ?? 0}%`, background: s.bg }}></div>
                    </div>
                    <span className="cm-muted" style={{ width: "40px", textAlign: "right" }}>{r.rate == null ? '-' : `${r.rate}%`}</span>
                  </div>
                );
              })}
            </div>

            <div className="cm-card">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>{info.changeTitle}</b>
                <span className="ai-rep" data-ai-key={`check-${info.aiKey}-change`} onClick={() => setModal(info.changeTitle)}>⚑ AI 오류 신고</span>
              </div>
              <div className="cm-muted" style={{ fontSize: "12.5px", margin: "4px 0 8px" }}>{info.changeSub}</div>
              {(data.changes || []).length === 0 && (
                <div className="cm-muted" style={{ fontSize: "13px", padding: "12px 2px" }}>지난주에 진도가 바뀐 항목이 없어요.</div>
              )}
              {(data.changes || []).map((c) => {
                const s = SUBJECT_INFO[c.subject] || {};
                const label = isWeakLine(c.text) ? WEAK_LABEL[c.state]
                  : c.state === 'new' ? info.newLabel : PROGRESS_LABEL[c.state];
                return (
                  <div key={c.subject} className="pl-chg">
                    <span className="cm-dot" style={{ background: s.bg }}></span>
                    <b>{s.name}</b>
                    <span>{c.text}</span>
                    {label && <span className={`pl-chgb cm-${c.state}`}>{label}</span>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="dt-side">
            <div className="cm-card pl-checkside">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>이번 주 조정 제안</b>
                <span className="ai-rep" data-ai-key={`check-${info.aiKey}-props`} onClick={() => setModal('이번 주 조정 제안')}>⚑ AI 오류 신고</span>
              </div>
              <div className="cm-muted" style={{ fontSize: "12.5px", margin: "4px 0 10px" }}>
                {mdDot(data.weekStart)}~{mdDot(data.weekEnd)} · 체크한 제안만 적용돼요
              </div>
              {data.fallback && (
                <div className="cm-muted" style={{ fontSize: "12.5px", marginBottom: "8px" }}>AI 제안을 만들지 못했어요. 이번 주는 지금 플랜 그대로 이어가요.</div>
              )}
              {proposals.length === 0 && !data.fallback && (
                <div className="cm-muted" style={{ fontSize: "13px", marginBottom: "8px" }}>바꿀 점이 없어요. 이번 주는 지금 플랜 그대로 이어가요.</div>
              )}
              {proposals.map((p) => {
                const v = proposalView(p, info);
                if (!v) return null;
                const on = selected.includes(p.id);
                return (
                  <label key={p.id} className={`pl-prop${on ? ' cm-on' : ''}`} onClick={(e) => { e.preventDefault(); toggle(p.id); }}
                    style={canEdit ? undefined : { cursor: "default", opacity: on ? 1 : 0.6 }}>
                    <span className="pl-pbox">{on ? '✓' : ''}</span>
                    <div>
                      <b>{v.title}</b>
                      <div style={{ fontSize: "13px", margin: "3px 0" }}>
                        {v.subj && <span style={{ color: v.subj.text, fontWeight: 650 }}>{v.subj.name}</span>}
                        {v.subj ? ' ' : ''}{v.text}
                      </div>
                      {v.desc && <div className="cm-muted" style={{ fontSize: "12px" }}>{p.id === 'CARRY' ? '' : '이유 · '}{v.desc}</div>}
                    </div>
                  </label>
                );
              })}
              <div className="cm-muted" style={{ fontSize: "12.5px", margin: "12px 0 4px", paddingTop: "12px", borderTop: "1px solid var(--line)" }}>
                {data.nextCheckDate ? `다음 점검은 ${longDay(data.nextCheckDate)}이에요.` : '이번 주가 플랜의 마지막 주예요.'}
              </div>
              {finished ? (
                <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                  <button className="cm-btn cm-primary" style={{ flex: 1 }} onClick={goPlan}>플랜 보기</button>
                </div>
              ) : canEdit ? (
                <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                  <button className="cm-btn cm-btn-outline" onClick={keep} disabled={saving}>그대로 두기</button>
                  <button className="cm-btn cm-primary" style={{ flex: 1 }} onClick={apply} disabled={saving || !selected.length}>
                    {saving ? '적용하는 중…' : selected.length ? `선택한 ${selected.length}개 적용하기` : '고른 제안이 없어요'}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
      {modal && <ReportModal sub={modal} theme={info.theme} onClose={() => setModal(null)} />}
    </>
  );
}
