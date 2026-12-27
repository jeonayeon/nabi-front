import { useEffect, useRef, useState } from 'react';
import AiWaiting from '../../../components/common/AiWaiting';
import Modal from '../../../components/common/Modal';
import { jeongsiMake1Atom, jeongsiMake2Atom, tokenAtom } from '../../../atoms';
import { creditShortText } from '../../../components/planner/planCredit';
import { useAtom } from 'jotai/react';
import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../../config';


/**
 * 정시 플랜 만들기 2단계 · 내가 하는 학습 (9번)
 * URL: /jeongsiPlaner/make/study
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일']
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


const TOC_REASON = {
  BLURRY: '글자가 흐려서 읽지 못했어요. 더 또렷하게 찍어 주세요.',
  CUT_OFF: '목차가 잘려서 읽지 못했어요. 한 장에 다 보이게 찍어 주세요.',
  NOT_TOC: '목차로 보이지 않는 사진이에요. 목차 부분을 찍어 주세요.',
  OTHER: '사진을 읽지 못했어요. 다시 찍어서 올려 주세요.',
}

// 브라우저 기본 alert/confirm 대신 쓰는 안내·확인 팝업
// dialog = { title?, message, confirmLabel?, danger?, onConfirm? }  onConfirm이 있으면 [취소]/[확인] 두 버튼, 없으면 [확인] 하나
function AppDialog({ dialog, onClose }) {
  if (!dialog) return null
  const isConfirm = typeof dialog.onConfirm === 'function'
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show" style={{ zIndex: 3000 }} onClick={onClose}>
        <div className="cm-dialog" style={{ maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
          {dialog.title && <h3>{dialog.title}</h3>}
          <p className="cm-sub" style={{ whiteSpace: 'pre-line', margin: dialog.title ? undefined : 0 }}>{dialog.message}</p>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            {isConfirm && <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>}
            <button className="cm-btn cm-primary" autoFocus
              style={dialog.danger ? { background: 'var(--bad, #d9534f)', borderColor: 'var(--bad, #d9534f)' } : undefined}
              onClick={() => { onClose(); if (isConfirm) dialog.onConfirm() }}>
              {dialog.confirmLabel ?? '확인'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}

function PhotoModal({ onClose, target, row, onRead, onSave, loading, result, error }) {
  const isRow = !!target   // 줄에서 열었으면 그 줄의 교재 목차만 받음
  const [files, setFiles] = useState([])
  const [urls, setUrls] = useState([])   // 미리보기 주소 (files와 같은 순서)

  // 사진이 바뀔 때마다 미리보기 주소를 만들고, 정리할 때 메모리에서 풀어 줌
  useEffect(() => {
    const next = files.map(f => URL.createObjectURL(f))
    setUrls(next)
    return () => next.forEach(u => URL.revokeObjectURL(u))
  }, [files])

  const removeFile = (idx) => setFiles(prev => prev.filter((_, i) => i !== idx))

  // 고칠 수 있는 목차 초안. 이미 저장한 목차가 있으면 그것으로 시작하고, 없으면 null(아직 안 읽음)
  const [draft, setDraft] = useState(row?.toc?.units ?? null)
  const [editing, setEditing] = useState(false)   // false: 깔끔한 보기, true: 고치기
  const [dlg, setDlg] = useState(null)   // 안내·확인 팝업
  const [meta, setMeta] = useState({ unitKind: row?.toc?.unitKind ?? null, lectureCount: row?.toc?.lectureCount ?? null })

  // AI가 새로 읽어 오면 그 결과로 초안을 바꿈
  useEffect(() => {
    if (result?.readable) {
      setDraft((result.units ?? []).map(u => ({ ...u, level: u.level ?? 1 })))
      setMeta({ unitKind: result.unitKind ?? null, lectureCount: result.lectureCount ?? null })
      setEditing(false)
    }
  }, [result])

  const updateUnit = (i, field, value) =>
    setDraft(prev => prev.map((u, idx) => idx === i ? { ...u, [field]: value } : u))
  // 첫 줄은 속할 단원이 없으니 늘 단원(level 1)으로 둠
  const firstIsUnit = (units) => units[0]?.level === 2 ? [{ ...units[0], level: 1 }, ...units.slice(1)] : units
  const removeUnit = (i) => setDraft(prev => firstIsUnit(prev.filter((_, idx) => idx !== i)))
  // i번째 줄 바로 아래에 빈 줄을 끼워 넣음 (끝에 붙이기는 addUnit)
  const insertUnitAfter = (i) => {
    setDraft(prev => [...prev.slice(0, i + 1), { name: '', level: prev[i]?.level ?? 1, from: null, to: null, _fresh: true }, ...prev.slice(i + 1)])
    setFocusIdx(i + 1)
  }
  const addUnit = () => {
    setDraft(prev => [...(prev ?? []), { name: '', level: 1, from: null, to: null, _fresh: true }])
    setFocusIdx(draft?.length ?? 0)
  }
  const namedCount = (draft ?? []).filter(u => (u.name ?? '').trim() !== '').length   // 이름 빈 줄은 줄 수에서 뺌
  // 고치기를 끝낼 때 이름이 빈 줄은 버림
  const finishEditing = () => { setDraft(prev => firstIsUnit(prev.filter(u => (u.name ?? '').trim() !== ''))); setEditing(false) }

  // 엔터로 새 줄을 만들면 그 줄의 이름 칸으로 커서를 옮김 (줄 key가 순서라서 autoFocus는 못 씀)
  const inputRefs = useRef([])
  const pageRefs = useRef([])   // 쪽 칸
  const [focusIdx, setFocusIdx] = useState(null)
  useEffect(() => {
    if (focusIdx == null) return
    inputRefs.current[focusIdx]?.focus()
    setFocusIdx(null)
  }, [focusIdx, draft])
  return (
    <>
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog pl-wide cm-modal-view-body pl-toc-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>{isRow ? '교재 목차' : '진도 목록'}</h3>
          <p className="cm-sub">
            {isRow
              ? `${row?.title || '이 교재'}의 목차를 직접 적거나, 사진을 올려 AI가 읽게 할 수 있어요. 학습 제안은 이 목차의 단원 이름을 바탕으로 만들어져요. 목차가 없으면 플랜은 만들어지지만 학습 제안은 만들어지지 않아요.`
              : '교재 목차나 인강 강의 목록을 찍은 사진이면 돼요. AI가 과목별 항목 이름과 쪽수를 읽어 두면 플랜을 짤 때 참고해요. 안 올려도 플랜은 만들어져요.'}
          </p>
          <div className="pl-toc-layout">
  <div className="pl-toc-list">
    {!draft && (
            <div style={{ marginTop: '4px', border: '1px dashed var(--line, #ccc)', borderRadius: '10px', padding: '22px 14px', textAlign: 'center' }}>
              <div className="cm-muted" style={{ fontSize: '13px', marginBottom: '10px' }}>아직 목차가 없어요</div>
              <button className="cm-btn cm-primary"
                onClick={() => { setDraft([{ name: '', level: 1, from: null, to: null, _fresh: true }]); setEditing(true); setFocusIdx(0) }}>목차 직접 적기</button>
            </div>
          )}
          {draft && (
            <div style={{ marginTop: '4px' }}>
              <div className="cm-flex-between" style={{ marginBottom: '6px' }}>
                <div className="pl-lbl" style={{ margin: 0 }}>
                  {result?.readable ? '읽은 목차' : '목차'}{' '}
                  <span className="cm-muted" style={{ fontWeight: 500 }}>
                    {namedCount}줄{meta.lectureCount ? ` · 총 ${meta.lectureCount}강` : ''}
                  </span>
                </div>
                <span style={{ display: 'flex', gap: '14px' }}>
                  {draft.length > 0 && (
                    <button type="button" className="cm-btn cm-sm cm-btn-outline" style={{ color: 'var(--bad)', cursor: 'pointer' }}
                      onClick={() => setDlg({ title: '목차를 모두 지울까요?', message: '저장을 눌러야 반영돼요.', confirmLabel: '모두 지우기', danger: true,
                        onConfirm: () => { setDraft([]); setEditing(false) } })}>전체 삭제</button>
                  )}
                  <button type="button" className="cm-btn cm-sm cm-btn-outline" style={{ cursor: 'pointer' }} onClick={() => (editing ? finishEditing() : setEditing(true))}>{editing ? '고치기 끝' : '고치기'}</button>
                </span>
              </div>
              <div style={{ maxHeight: '340px', overflowY: 'auto', border: '1px solid var(--line, #ddd)', borderRadius: '10px', padding: '4px 14px' }}>
                {namedCount === 0 && !editing && (
                  <div className="cm-muted" style={{ padding: '14px 0', textAlign: 'center', fontSize: '13px' }}>목차가 비었어요</div>
                )}
                {draft.map((u, idx) => (
                  editing ? (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 6px', margin: '0 -6px', borderRadius: '8px',
                      background: u._fresh ? 'var(--accent-soft, #eaf4ee)' : 'transparent' }}>
                      <input className="cm-input" style={{ flex: 1, padding: '5px 9px', marginLeft: u.level === 2 ? '18px' : 0 }} autoFocus={!!u._fresh}
                        ref={el => { inputRefs.current[idx] = el }}
                        placeholder={u._fresh ? '이름 → 엔터 → 쪽 → 엔터 하면 다음 줄이 생겨요' : ''}
                        value={u.name ?? ''} onChange={e => updateUnit(idx, 'name', e.target.value)}
                        onKeyDown={e => {
                          if (e.key !== 'Enter' || e.nativeEvent.isComposing) return   // 한글 조합 중 엔터는 무시
                          e.preventDefault()
                          if ((u.name ?? '').trim() !== '') pageRefs.current[idx]?.focus()   // 이름 다음은 쪽 칸
                        }} />
                      <input className="cm-input" style={{ width: '68px', flex: 'none', padding: '5px 9px' }} type="number" placeholder="쪽"
                        ref={el => { pageRefs.current[idx] = el }}
                        value={u.from ?? ''} onChange={e => updateUnit(idx, 'from', e.target.value === '' ? null : Number(e.target.value))}
                        onKeyDown={e => {
                          if (e.key !== 'Enter') return
                          e.preventDefault()
                          if ((u.name ?? '').trim() !== '') insertUnitAfter(idx)   // 쪽까지 적고 엔터 → 아래에 새 줄
                        }} />
                      <button type="button" onClick={() => updateUnit(idx, 'level', u.level === 2 ? 1 : 2)} className="cm-btn cm-sm cm-btn-outline"
                        style={{ minWidth: '62px', flex: 'none', textAlign: 'center', whiteSpace: 'nowrap', fontSize: '12px', visibility: idx === 0 ? 'hidden' : 'visible' }}>
                        {u.level === 2 ? '단원으로' : '소단원으로'}</button>
                      <button type="button" onClick={() => insertUnitAfter(idx)} className="cm-btn cm-sm cm-btn-outline" style={{ whiteSpace: 'nowrap', fontSize: '12px' }}>↓ 아래에 줄 추가</button>
                      <button
                        type="button"
                        className="cm-btn cm-sm cm-btn-outline"
                        style={{
                          color: "var(--bad)",
                          textAlign: "center",
                          whiteSpace: "nowrap",
                          flexShrink: 0
                        }}
                        onClick={() => deleteRow(i)}
                      >
                        삭제
                      </button>
                    </div>
                  ) : (u.name ?? '').trim() === '' ? null : (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', padding: '7px 0', fontSize: '13.5px',
                      borderBottom: idx === draft.length - 1 ? 'none' : '1px solid var(--line, #eee)' }}>
                      <span style={{ fontWeight: u.from == null ? 700 : 400, paddingLeft: u.level === 2 ? '18px' : 0 }}>{u.name}</span>
                      <span className="cm-muted" style={{ flex: 'none', fontVariantNumeric: 'tabular-nums' }}>{u.from != null ? `p.${u.from}` : ''}</span>
                    </div>
                  )
                ))}
              </div>
              {editing && (
                <>
                  <span className="pl-chip" style={{ marginTop: '8px', display: 'inline-block' }} onClick={addUnit}>+ 맨 끝에 줄 추가</span>
                  <div className="cm-muted" style={{ fontSize: '12px', marginTop: '8px' }}>단원 안의 작은 제목은 [소단원으로]를 눌러 주세요. 쪽까지 적으면 날짜별 할 일에 그날 할 쪽수가 나와요.</div>
                </>
              )}
              {result?.uncertainNotes?.length > 0 && (
                <div className="cm-muted" style={{ fontSize: '12px', marginTop: '8px' }}>
                  AI가 확실하지 않다고 한 부분 · {result.uncertainNotes.join(' / ')}
                </div>
              )}
            </div>
          )}
          </div>
<div className="pl-toc-upload">
            <div className="pl-lbl">
              사진으로 불러오기 <span className="cm-muted" style={{ fontWeight: 500 }}>(선택) · {files.length}장 · 한 번에 최대 10장</span>
            </div>
          <label className="pl-drop" style={{ padding: '14px' }}>
            <input accept="image/*" multiple style={{ display: "none" }} type="file" 
                onChange={e => {
                  const picked = Array.from(e.target.files)
                  e.target.value = ''   // 같은 사진을 다시 골라도 onChange가 불리도록 비워 둠
                  if (files.length + picked.length > 10 || picked.some(f => f.size > 10 * 1024 * 1024)) {
                    setDlg({ message: '사진은 최대 10장, 장당 10MB까지 올릴 수 있어요' })
                    return
                  }
                  setFiles(prev => [...prev, ...picked])   // 덮어쓰지 않고 뒤에 붙임
                }}/>
            {' '}
            <b>사진을 끌어다 놓거나 [사진 고르기]를 눌러 주세요</b>
            <span className="cm-muted" style={{ fontSize: "12px" }}>JPG · PNG · 장당 10MB까지 · 휴대폰에서는 바로 찍을 수 있어요</span>
            {' '}
            <span className="cm-btn cm-sm cm-btn-outline" style={{ marginTop: "6px" }}>사진 고르기</span>
          </label>
<div className="pl-ok pl-toc-guide">사진을 올릴 때는 목차나 범위표가 한 장에 다 보이게, 글자가 흐리지 않게 찍어 주세요. 읽은 내용이 틀리면 [고치기]로 바로 고칠 수 있어요.</div>
          {files.length > 0 && (
            <div className="pl-toc-preview">
              {urls.map((u, idx) => (
                <div key={idx} className="pl-toc-preview-item">
                  <img src={u} alt={`${idx + 1}번째 사진`}  />
                  <span style={{ position: 'absolute', left: '4px', top: '4px', background: 'rgba(0,0,0,.6)', color: '#fff', fontSize: '11px', padding: '1px 6px', borderRadius: '10px' }}>{idx + 1}</span>
                  <span onClick={() => removeFile(idx)}
                    style={{ position: 'absolute', right: '4px', top: '4px', background: 'rgba(0,0,0,.6)', color: '#fff', fontSize: '11px', width: '18px', height: '18px', lineHeight: '18px', textAlign: 'center', borderRadius: '50%', cursor: 'pointer' }}>✕</span>
                </div>
              ))}
            </div>
          )}
          {files.length > 1 && (
            <div className="cm-muted" style={{ fontSize: '12px', marginTop: '6px' }}>번호 순서대로 한 권의 목차로 이어서 읽어요</div>
          )}
          {loading && <AiWaiting variant="inline" jeongsi title="AI가 목차를 읽고 있어요" steps={['사진 글자 읽기', '단원 번호와 이름 나누기', '목차 정리']} estSec={30} />}
          {error && <div className="pl-ok" style={{ marginTop: '12px', color: 'var(--bad)' }}>{error}</div>}
          {result && !result.readable && (
            <div className="pl-ok" style={{ marginTop: '12px', color: 'var(--bad)' }}>{TOC_REASON[result.reason] ?? TOC_REASON.OTHER}</div>
          )}
          </div>
          
          </div>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            {files.length > 0 && (
              <button className="cm-btn cm-btn-outline" disabled={loading}
                onClick={() => {
                  if (namedCount > 0) {
                    setDlg({ title: '사진으로 다시 읽을까요?', message: '지금 적힌 목차가 사진에서 읽은 내용으로 바뀌어요.', confirmLabel: '다시 읽기',
                      onConfirm: () => onRead(files) })
                    return
                  }
                  onRead(files)
                }}>{loading ? '읽는 중…' : '사진으로 읽기'}</button>
            )}
            {draft && (
              <button className="cm-btn cm-primary" disabled={loading}
                onClick={() => onSave(firstIsUnit(draft.filter(u => (u.name ?? '').trim() !== '')).map(({ _fresh, ...u }) => u), meta)}>저장</button>
            )}
          </div>
        </div>
      </div>
    </Modal>
    <AppDialog dialog={dlg} onClose={() => setDlg(null)} />
    </>
  );
}


/* 화면 상태: review — AI가 정리한 항목을 확인하는 화면 */
const TYPE_LABEL = { LECTURE: '인강', RANGE: '범위', BOOK: '교재', ETC: '기타' }
const fmtDate = (s) => { if (!s) return null; const [, m, d] = s.split('-'); return `${Number(m)}/${Number(d)}` }

// 반영된 내용: 항목의 진행 · 끝낼 날 · 인강 요일/시간 · 주당 시간 값을 한 줄로 보여 줌 (읽기 전용. 값을 고치면 같이 바뀜)
const reflectedOf = (it) => [
  it.progressText && `진행: ${it.progressText}`,
  it.targetEndDate && `${fmtDate(it.targetEndDate)}까지`,
  it.lectureDays?.length > 0 && `${it.lectureDays.join('·')}${it.lectureMinutes ? ` ${it.lectureMinutes}분` : ''}`,
  !(it.lectureDays?.length > 0) && it.timeText,   // 인강 요일·시간이 있으면 주당 시간 말은 겹치므로 숨김
].filter(Boolean).join(' · ')

function JeongsiPlanerMakeStudyReview({ interp, setInterp, subList, onBack, onNext, nextLoading}) {
  const [editKey, setEditKey] = useState(null)   // 고치는 중인 항목의 itemKey

  // 직접 추가: 빈 항목을 만들고 바로 고치기 상태로 연다 (이름을 안 적고 완료하면 사라짐)
  const addItem = (code) => {
    const key = `${code}-u${Date.now()}`
    setInterp(prev => ({
      ...prev,
      subjects: prev.subjects.map(s => s.subject !== code ? s : {
        ...s,
        items: [...s.items, { itemKey: key, itemType: 'BOOK', name: '', scopeText: null, progressText: null, targetEndDate: null,
          lectureDays: [], lectureMinutes: null, timeText: null, note: null, origin: 'USER_ADDED', userFixed: true }],
      }),
    }))
    setEditKey(key)
  }
  const finishEdit = (code, it) => {
    if (it.origin === 'USER_ADDED' && !it.name.trim()) remove(code, it.itemKey)
    else setEditKey(null)
  }

  // 과목 code의 key 항목을 patch로 바꿈 (바꾼 항목은 userFixed 표시. 나중에 다시 정리할 때 AI가 건드리지 않게)
  const update = (code, key, patch) => setInterp(prev => ({
    ...prev,
    subjects: prev.subjects.map(s => s.subject !== code ? s : {
      ...s, items: s.items.map(it => it.itemKey === key ? { ...it, ...patch, userFixed: true } : it),
    }),
  }))
  const remove = (code, key) => {
    setInterp(prev => ({
      ...prev,
      subjects: prev.subjects.map(s => s.subject !== code ? s : { ...s, items: s.items.filter(it => it.itemKey !== key) }),
    }))
    setEditKey(null)
  }
  const field = (label, node) => (
    <label style={{ display: 'block', fontSize: '12px' }}>
      <span className="cm-muted">{label}</span>{node}
    </label>
  )

  return (
    <>
      <div className="cm-theme-jeongsi">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">정시플랜</span>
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
              바라는 점에 적은 끝낼 날·요일·시간도 항목에 담았어요. 다르면 [고치기]로 고치고, 빠진 것은 [+ 항목 직접 추가]로 더해 주세요 ·{' '}
              <span className="ai-rep" data-ai-key="fill-jeongsi-sum">⚑ AI 오류 신고</span>
            </p>
          </div>
        </div>
        <div className="pl-progress-banner" style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", marginBottom: "4px" }}>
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
        {interp.subjects.map(sub => {
          const m = subList.find(x => x.code === sub.subject)
          return (
            <div className="cm-card" key={sub.subject}>
              <div>
                <span className="cm-dot" style={{ background: m?.background }}></span>
                <b style={{ fontSize: "16px" }}>{m?.subtab ?? sub.subject}</b>
                <span className="cm-muted" style={{ marginLeft: "6px" }}>{sub.items.length}개</span>
              </div>

              {sub.items.length === 0 && (
                <div className="cm-muted" style={{ marginTop: "10px" }}>정리된 항목이 없어요. 이전 화면에서 교재나 바라는 점을 적어 보세요.</div>
              )}

              {sub.items.map(it => (
                <div key={it.itemKey} style={{ borderTop: "1px solid var(--line)", padding: "10px 0" }}>
                  {editKey !== it.itemKey ? (
                    <div className="cm-flex-between">
                      <div>
                        <span className="cm-badge">{TYPE_LABEL[it.itemType] ?? '기타'}</span>{' '}
                        <b>{it.name}</b>
                        {it.origin === 'USER_ADDED' ? <span className="cm-muted" style={{ fontSize: "11px", marginLeft: "6px" }}>직접 추가</span>
                          : it.userFixed && <span className="cm-muted" style={{ fontSize: "11px", marginLeft: "6px" }}>직접 고침</span>}
                        {it.scopeText && <div className="cm-muted" style={{ fontSize: "12px", marginTop: "4px" }}>범위 · {it.scopeText}</div>}
                        {reflectedOf(it) && <div className="cm-muted" style={{ fontSize: "12px", marginTop: "2px" }}>반영 · {reflectedOf(it)}</div>}
                        {it.note && <div style={{ fontSize: "12px", marginTop: "4px", color: "#b4561f" }}>⚑ {it.note}</div>}
                      </div>
                      <button type="button" className="cm-btn cm-sm cm-btn-outline" style={{  cursor: "pointer" }} onClick={() => setEditKey(it.itemKey)}>고치기</button>
                    </div>
                  ) : (
                    <div style={{ display: "grid", gap: "8px" }}>
                      {field('종류', <select className="cm-input" value={it.itemType} onChange={e => update(sub.subject, it.itemKey, { itemType: e.target.value })}>
                        {Object.entries(TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>)}
                      {field('이름', <input className="cm-input" value={it.name} onChange={e => update(sub.subject, it.itemKey, { name: e.target.value })} />)}
                      {field('범위', <input className="cm-input" value={it.scopeText ?? ''} onChange={e => update(sub.subject, it.itemKey, { scopeText: e.target.value || null })} />)}
                      {(
                        <>
                          {field(it.itemType === 'LECTURE' ? '인강 요일' : '하는 요일 (비우면 매일)', (
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
                              {WEEKDAYS.map(d => {
                                const days = it.lectureDays ?? []
                                const on = days.includes(d)
                                return (
                                  <span key={d} className={`pl-chip${on ? ' cm-on' : ''}`} style={{ cursor: 'pointer' }}
                                    onClick={() => {
                                      const next = on ? days.filter(x => x !== d) : [...days, d]
                                      update(sub.subject, it.itemKey, { lectureDays: WEEKDAYS.filter(x => next.includes(x)) })
                                    }}>{d}</span>
                                )
                              })}
                            </div>
                          ))}
                          {it.itemType === 'LECTURE' && field('한 번에 (분)', (
                            <input className="cm-input" type="number" min="0" step="5" value={it.lectureMinutes ?? ''}
                              onChange={e => update(sub.subject, it.itemKey, { lectureMinutes: e.target.value === '' ? null : Number(e.target.value) })} />
                          ))}
                        </>
                      )}  
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <button type="button" className="cm-btn cm-sm cm-btn-outline" style={{  cursor: "pointer" }} onClick={() => remove(sub.subject, it.itemKey)}>이 항목 삭제</button>
                        <button className="cm-btn cm-sm cm-primary" onClick={() => finishEdit(sub.subject, it)}>완료</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              <span className="pl-chip cm-dashed" style={{ marginTop: "10px", cursor: "pointer" }} onClick={() => addItem(sub.subject)}>+ 항목 직접 추가</span>

              {sub.laterNotes?.length > 0 && (
                <div className="pl-note" style={{ marginTop: "8px" }}>
                  <b>다음 단계에서 반영해요</b> · {sub.laterNotes.join(' · ')}
                </div>
              )}
            </div>
          )
        })}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "14px" }}>
          <button className="cm-btn cm-btn-outline" onClick={onBack}>이전</button>
          <button className="cm-btn cm-primary" onClick={onNext} disabled={nextLoading}>
            {nextLoading ? 'AI가 시간 비율을 정하는 중…' : '다음 · 일정·시간배분'}
          </button>
        </div>
      </div>
    </>
  );
}


const normTitle = (t) => (t ?? '').replace(/\s+/g, '').toLowerCase()

/**
 * '한 번에 적기' 응답(rows, leftovers)을 books에 합침. 화면 상태를 건드리지 않는 순수 함수라서
 * 같은 입력이면 같은 결과가 나옴.
 * - 이미 있는 교재(같은 이름)는 줄을 또 만들지 않고, 비어 있는 칸만 채움 (사용자가 적은 값은 그대로)
 * - leftovers는 말에 붙은 과목의 '바라는 점'으로, 과목이 없으면 지금 보는 과목으로
 */
function mergeFill(prevBooks, rows, leftovers, selected, currentSubject) {
  const next = { ...prevBooks }
  const stats = { added: {}, skipped: 0, wish: {}, ignored: 0 }

  Object.keys(prevBooks).forEach(code => {
    const incoming = rows.filter(r => r.subject === code)
    if (incoming.length === 0) return
    const result = prevBooks[code].rows.filter(r => r.title || r.range)   // 빈 줄은 치움
    let added = 0
    incoming.forEach(r => {
      const row = {
        bookKind: r.bookKind ?? '교과서·개념서',
        title: r.title ?? '',
        range: r.range ?? '',
        progress: r.progress ?? null,
        timesPerWeek: r.timesPerWeek ?? null,
        minutesPerTime: r.minutesPerTime ?? null,
      }
      const key = normTitle(row.title)
      // 이름이 있으면 이름으로, 이름이 없으면 이름 없는 줄 중 범위가 같은 것으로 같은 줄인지 판단
      const idx = key
        ? result.findIndex(x => normTitle(x.title) === key)
        : result.findIndex(x => !normTitle(x.title) && normTitle(x.range) === normTitle(row.range))
      if (idx === -1) {
        result.push(row)
        added++
      } else {
        stats.skipped++
        const old = result[idx]
        result[idx] = {   // 이미 적힌 값은 두고 빈 칸만 채움
          ...old,
          range: old.range || row.range,
          progress: old.progress ?? row.progress,
          timesPerWeek: old.timesPerWeek ?? row.timesPerWeek,
          minutesPerTime: old.minutesPerTime ?? row.minutesPerTime,
        }
      }
    })
    next[code] = { ...prevBooks[code], rows: result }
    stats.added[code] = added
  })

  // leftovers: 문자열(예전 응답)이든 { text, subject }든 받음
  leftovers
    .map(l => (typeof l === 'string' ? { text: l, subject: null } : { text: l?.text, subject: l?.subject ?? null }))
    .filter(l => l.text)
    .forEach(l => {
      const target = l.subject ?? currentSubject
      if (!next[target] || !selected.includes(target)) { stats.ignored++; return }   // 이번 플랜에 없는 과목
      const old = (next[target].wish ?? '').split(' · ').filter(Boolean)
      if (!old.includes(l.text)) {
        next[target] = { ...next[target], wish: [...old, l.text].join(' · ') }
        stats.wish[target] = (stats.wish[target] ?? 0) + 1
      }
    })

  return { next, stats }
}

export default function JeongsiPlanerMakeStudy() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [token, setToken] = useAtom(tokenAtom)
  const [jeongsiMake1, setJeongsiMake1] = useAtom(jeongsiMake1Atom)
  const [jeongsiMake2, setJeongsiMake2] = useAtom(jeongsiMake2Atom)
  const navigate = useNavigate()
  const [view, setView] = useState('main')   // 'main' 입력 화면 | 'review' 정리본 화면
  const [text, setText] = useState('')
  const [fillLoading, setFillLoading] = useState(false)
  const [fillMsg, setFillMsg] = useState(null)   // { error: boolean, text: string } 칸 채우기 결과 안내
  const [tocTarget, setTocTarget] = useState(null)   // { subject, index } 사진 올리기를 누른 줄
  const [tocLoading, setTocLoading] = useState(false)
  const [tocResult, setTocResult] = useState(null)   // 파이썬이 읽은 목차 결과
  const [tocError, setTocError] = useState('')
  const [ratioLoading, setRatioLoading] = useState(false)
  const [form, setForm] = useState({
    planType:'JEONGSI',
    subject:["KOREAN","ENGLISH","MATH"],
    text:'',
    selectedSubjects:''
  })

  const subList = [
    { code: "KOREAN", background: "#d98fa8", subtab: "국어" },
    { code: "ENGLISH", background: "#a99bd6", subtab: "영어" },
    { code: "MATH", background: "#8aa3d9", subtab: "수학" },
  ];
  
  const subtabList = subList.filter(s => (jeongsiMake1?.subjects ?? []).includes(s.code));
  const [currentSubject, setCurrentSubject] = useState(subtabList[0]?.code)
  const fill = () => {
    const payload = {
      planType: 'JEONGSI',
      selectedSubjects: jeongsiMake1.subjects,
      fallbackSubject: currentSubject,
      text,
    };

    setFillLoading(true)
    setFillMsg(null)
    kaxios(token,setToken).post('/jeongsiPlaner/fill', payload)
        .then(res=>{
          console.log(res)
          const { rows = [], leftovers = [], skippedSubjects = [] } = res.data ?? {}
          const selected = jeongsiMake1?.subjects ?? []
          const nameOf = (code) => subList.find(sub => sub.code === code)?.subtab ?? code

          // 화면에 알려 줄 결과 (지금 books 기준으로 미리 계산. 실제 반영은 아래 setBooks)
          const { stats } = mergeFill(booksRef.current, rows, leftovers, selected, currentSubject)
          const addedText = Object.entries(stats.added).filter(([, n]) => n > 0).map(([c, n]) => `${nameOf(c)} ${n}줄`).join(' · ')
          const wishText = Object.entries(stats.wish).map(([c, n]) => `${nameOf(c)} ${n}개`).join(' · ')
          const notes = []
          if (addedText) notes.push(`${addedText}을 추가했어요`)
          if (stats.skipped > 0) notes.push(`이미 있는 교재 ${stats.skipped}줄은 새로 만들지 않았어요`)
          if (wishText) notes.push(`칸에 못 넣은 말은 '바라는 점'에 적었어요 (${wishText})`)
          const outside = [...new Set(skippedSubjects.map(x => (typeof x === 'string' ? x : x?.subject ?? x?.code)).filter(Boolean))]
          if (outside.length > 0) notes.push(`${outside.map(nameOf).join('·')}은 이번 플랜 과목이 아니라 넣지 않았어요`)
          else if (stats.ignored > 0) notes.push(`이번 플랜에 없는 과목의 말 ${stats.ignored}개는 넣지 않았어요`)

          if (notes.length === 0) {
            setFillMsg({ error: true, text: '새로 넣을 내용이 없어요. 과목 · 교재 이름 · 범위 순서로 적어 보세요.' })
          } else {
            setFillMsg({ error: false, text: notes.join(' · ') })
          }
          setBooks(prev => mergeFill(prev, rows, leftovers, selected, currentSubject).next)
        })
        .catch(err=>{
          console.log(err)
          setFillMsg({ error: true, text: '칸을 채우지 못했어요. 잠시 뒤 다시 시도해 주세요.' })
        })
        .finally(() => setFillLoading(false))
  };


  // 처음 열 때 아톰에 저장된 값이 있으면 그것으로 시작 (이전 단계에서 돌아왔을 때 유지)
  const [books, setBooks] = useState(() => jeongsiMake2?.books ?? {
    KOREAN:  { rows: [{ bookKind: '교과서·개념서', title: '', range: '' }], wish: '' },
    ENGLISH:  { rows: [{ bookKind: '교과서·개념서', title: '', range: '' }], wish: '' },
    MATH: { rows: [{ bookKind: '교과서·개념서', title: '', range: '' }], wish: '' },
  })

  const booksRef = useRef(books)   // 응답이 올 때 가장 최근 books를 읽기 위해
  booksRef.current = books

  useEffect(() => {
    setJeongsiMake2(prev => ({ ...prev, books }))   // books가 바뀔 때마다 아톰에도 저장 (목차 toc 포함)
  }, [books]);

  // 정리본 (AI가 정리한 항목). 아톰에 저장해 두면 이전 단계에 갔다 와도 고친 내용이 남음
  const [interp, setInterp] = useState(() => jeongsiMake2?.interp ?? null)
  const [interpLoading, setInterpLoading] = useState(false)
  const [interpError, setInterpError] = useState('')

  useEffect(() => {
    if (interp) setJeongsiMake2(prev => ({ ...prev, interp }))
  }, [interp]);

  // 1단계에서 고른 과목이 없으면(주소로 바로 들어오거나 새로고침) 1단계로 돌려보낸다
  const noSubjects = subtabList.length === 0
  useEffect(() => {
    if (noSubjects) navigate('/jeongsiPlaner/make', { replace: true })
  }, [noSubjects]);

  const todayStr = () => {
    const d = new Date(), p = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
  }

  // 파이썬에 보낼 과목별 입력 (정리본 받기, 말로 고치기가 같이 씀)
  const buildSubjects = () => (jeongsiMake1?.subjects ?? []).map(code => ({
    subject: code,
    examDate: jeongsiMake1?.exam?.subjects?.find(s => s.subjectCode === code)?.examDate ?? null,
    rows: (books[code]?.rows ?? []).map(({ bookKind, title, range, progress, timesPerWeek, minutesPerTime }) =>
      ({ bookKind, title, range, progress, timesPerWeek, minutesPerTime })),   // 목차(toc)는 보내지 않음
    wish: books[code]?.wish ?? '',
  }))

  const interpret = () => {
    const subjects = buildSubjects()
    const hasAny = subjects.some(s => s.wish.trim() || s.rows.some(r => (r.title ?? '').trim() || (r.range ?? '').trim()))
    if (!hasAny) {
      setInterpError('교재나 바라는 점을 하나라도 적어야 정리할 수 있어요.')
      return
    }
    // 입력이 지난번과 똑같으면 AI를 다시 부르지 않고 그대로 보여 줌 (고친 내용 보존, 비용 절약)
    const key = JSON.stringify(subjects)
    if (interp && jeongsiMake2?.interpKey === key) { goView('review'); return }

    const payload = { planType: 'JEONGSI', today: todayStr(), planStart: jeongsiMake1?.planStart, planEnd: jeongsiMake1?.planEnd, subjects }
    console.log(payload)
    setInterpLoading(true)
    setInterpError('')
    kaxios(token, setToken).post('/jeongsiPlaner/interpret', payload)
      .then(res => {
        console.log(res)
        // 항목 이름이 교재 줄 이름과 같으면 어느 줄에서 왔는지(srcTitle) 적어 둠. 4단계에서 그 줄의 목차를 붙이는 데 씀
        const data = res.data
        const withSrc = { ...data, subjects: (data.subjects ?? []).map(sub => ({
          ...sub,
          items: (sub.items ?? []).map(it => {
            const row = (booksRef.current[sub.subject]?.rows ?? []).find(r => normTitle(r.title) && normTitle(r.title) === normTitle(it.name))
            return row ? { ...it, srcTitle: normTitle(row.title) } : it
          }),
        })) }
        setInterp(withSrc)
        setJeongsiMake2(prev => ({ ...prev, interpKey: key }))
        goView('review')
      })
      .catch(err => {
        console.log(err)
        setInterpError(creditShortText(err) ?? '정리하지 못했어요. 잠시 뒤 다시 시도해 주세요.')
      })
      .finally(() => setInterpLoading(false))
  }

  const cur = books[currentSubject] ?? { rows: [], wish: '' }  // 지금 펼친 공책
  const meta = subList.find(s => s.code === currentSubject)   // 이름, 색  

  const exam = jeongsiMake1?.exam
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

  const deleteRow = (i) => {
    setBooks(prev => {
      const left = prev[currentSubject].rows.filter((r, idx) => idx !== i)
      return {
        ...prev,
        [currentSubject]: {
          ...prev[currentSubject],
          rows: left.length === 0 ? [{ bookKind: '교과서·개념서', title: '', range: '' }] : left,
        },
      }
    })
  }

  const addRow = () => {
    setBooks(prev => ({
      ...prev,
      [currentSubject]: {
        ...prev[currentSubject],
        rows: [...prev[currentSubject].rows, { bookKind: '교과서·개념서', title: '', range: '' }],
      },
    }))
  }

  // 모달에서 [저장]을 누르면 그 줄에 목차를 넣고 닫음. 줄이 하나도 없으면 목차를 지움
  const saveToc = (units, meta) => {
    const t = tocTarget
    const toc = units.length === 0 ? null : { unitKind: meta.unitKind, lectureCount: meta.lectureCount, units }
    setBooks(prev => ({
      ...prev,
      [t.subject]: {
        ...prev[t.subject],
        rows: prev[t.subject].rows.map((r, idx) => idx === t.index ? { ...r, toc } : r),
      },
    }))
    setModal(null)
  }

  const photo = (files) => {
    const row = books[tocTarget.subject].rows[tocTarget.index]
    const fd = new FormData()
    files.forEach(f => fd.append('photos', f))   // 키 'photos'는 스프링 @RequestParam("photos")와 같아야 함
    fd.append('subject', tocTarget.subject)   // 부모에서는 target이 아니라 tocTarget
    fd.append('bookTitle', row.title)
    fd.append('bookType', row.bookKind)
    const t = tocTarget   // 응답이 올 때 모달 상태가 바뀌어도 쓰도록 지금 값을 잡아 둠
    setTocLoading(true)
    setTocResult(null)
    setTocError('')
    kaxios(token, setToken).post('/jeongsiPlaner/toc', fd)
      .then(res => {
        console.log(res)
        setTocResult(res.data)   // 저장은 모달의 [저장]을 눌러야 함 (읽기만 하고 닫으면 버려짐)
      })
      .catch(err => {
        console.log(err)
        setTocError(creditShortText(err) ?? '목차를 읽지 못했어요. 잠시 뒤 다시 시도해 주세요.')
      })
      .finally(() => setTocLoading(false))
  }

// 시험일까지 남은 일수 (로컬 날짜 기준, UTC 어긋남 방지)
const daysLeftOf = (examDate) => {
  if (!examDate) return null
  const [y, m, d] = examDate.split('-').map(Number)
  const [ty, tm, td] = todayStr().split('-').map(Number)
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86400000)
}

let examText = null
if (exam?.name && subjectExam) {
  const d = new Date(subjectExam.examDate)   // 요일과 월·일을 뽑는 용도 (UTC 메서드로 읽으면 어긋나지 않음)
  const diff = daysLeftOf(subjectExam.examDate)
  const day = ['일','월','화','수','목','금','토'][d.getUTCDay()]
  examText = `${exam.name} ${d.getUTCMonth() + 1}/${d.getUTCDate()} (${day}) · ${diff === 0 ? 'D-DAY' : diff > 0 ? `D-${diff}` : `D+${-diff}`}`
}
// 호출이 실패했을 때 쓰는 기본 비율 (과목 순서대로 앞 과목이 더 받음)
const fallbackRatios = (codes) => {
  const base = codes.length === 2 ? [50, 50] : [35, 35, 30]
  return codes.map((code, i) => ({ subject: code, pct: base[i], why: null }))
}

const saveRatio = (ratio, ratioKey) => {
  setJeongsiMake2(prev => ({ ...prev, ratio, ratioKey }))
  navigate('/jeongsiPlaner/make/time')
}

// 범위를 다 하는 데 필요한 시간(과목별, 대략)을 AI에게 받아 둔다. 3단계에서 고른 시간과 비교해 모자라면 안내한다.
// 화면 이동은 기다리지 않고, 실패하면 안내만 안 나온다
const fetchNeedTime = (codes) => {
  const payload = {
    subjects: codes.map(code => {
      const sub = interp?.subjects?.find(s => s.subject === code)
      const examDate = jeongsiMake1?.exam?.subjects?.find(s => s.subjectCode === code)?.examDate ?? null
      return {
        subject: code,
        daysLeft: daysLeftOf(examDate),
        items: (sub?.items ?? []).map(({ itemType, name, scopeText, progressText }) =>
          ({ itemType, name, scopeText, progressText })),
      }
    }),
  }
  const key = JSON.stringify(payload)
  if (jeongsiMake2?.needTime?.key === key) return   // 입력이 지난번과 같으면 다시 부르지 않음
  setJeongsiMake2(prev => ({ ...prev, needTime: null }))   // 예전 값으로 안내하지 않게 먼저 비움
  kaxios(token, setToken).post('/jeongsiPlaner/needTime', payload)
    .then(res => {
      const subjects = res.data?.subjects
      if (!Array.isArray(subjects)) throw new Error('필요 시간 응답 모양이 이상해요')
      setJeongsiMake2(prev => ({ ...prev, needTime: { key, subjects } }))
    })
    .catch(err => console.log(err))
}

const goNext = () => {
  const codes = subtabList.map(s => s.code)   // 고른 과목, 국영수 순
  fetchNeedTime(codes)

  // 1과목이면 호출 없이 100%
  if (codes.length === 1) {
    saveRatio({ ratios: [{ subject: codes[0], pct: 100, why: null }], wishNotes: [], aiFailed: false }, null)
    return
  }

  const payload = {
    planType: 'JEONGSI',
    useRoadmap: !!(jeongsiMake1?.roadMap && jeongsiMake1?.roadmapGoal),   // 1단계 로드맵 목표: 지금 등급과 목표 등급을 비율 근거로 쓴다
    subjects: codes.map(code => {
      const sub = interp?.subjects?.find(s => s.subject === code)
      const examDate = jeongsiMake1?.exam?.subjects?.find(s => s.subjectCode === code)?.examDate ?? null
      const goal = jeongsiMake1?.roadMap ? jeongsiMake1?.roadmapGoal : null
      return {
        subject: code,
        daysLeft: daysLeftOf(examDate),
        items: (sub?.items ?? []).map(({ itemType, name, scopeText, progressText }) =>
          ({ itemType, name, scopeText, progressText })),
        laterNotes: sub?.laterNotes ?? [],
        nowGrade: goal?.now?.[code] ?? null,
        targetGrade: goal?.subjects?.[code] ?? null,
      }
    }),
  }

  // 입력이 지난번과 같으면 AI를 다시 부르지 않음
  const key = JSON.stringify(payload)
  if (jeongsiMake2?.ratio && jeongsiMake2?.ratioKey === key) {
    navigate('/jeongsiPlaner/make/time')
    return
  }

  setRatioLoading(true)
  kaxios(token, setToken).post('/jeongsiPlaner/ratio', payload)
    .then(res => {
      const { ratios, wishNotes = [] } = res.data ?? {}
      if (!Array.isArray(ratios) || ratios.length !== codes.length) throw new Error('비율 응답 모양이 이상해요')
      saveRatio({ ratios, wishNotes, aiFailed: false }, key)
    })
    .catch(err => {
      console.log(err)
      // 실패해도 막지 않고 기본 비율로 이동. key를 null로 저장해 다음에 다시 시도하게 함
      saveRatio({ ratios: fallbackRatios(codes), wishNotes: [], aiFailed: true }, null)
    })
    .finally(() => setRatioLoading(false))
}





  const goView = (v) => { setView(v); window.scrollTo(0, 0) }
  if (view === 'review' && interp) return (
    <>
      <JeongsiPlanerMakeStudyReview interp={interp} setInterp={setInterp} subList={subList} onBack={() => goView('main')}
        onNext={goNext} nextLoading={ratioLoading} />
      {ratioLoading && <AiWaiting jeongsi title="과목별 시간 비율을 정하고 있어요"
        // 비율 AI에 실제로 넣는 것: 학습량 · 시험일까지 남은 날 · (로드맵 목표를 반영하면) 지금·목표 등급. 약점은 아직 넣지 않는다
        desc={jeongsiMake1?.roadMap && jeongsiMake1?.roadmapGoal ? '정리본의 학습량, 시험일, 목표 등급을 보고 과목마다 쓸 시간을 나눠요' : '정리본의 학습량과 시험일을 보고 과목마다 쓸 시간을 나눠요'}
        steps={['과목별 학습량 살피기', jeongsiMake1?.roadMap && jeongsiMake1?.roadmapGoal ? '지금 등급과 목표 등급 비교하기' : '시험일까지 남은 날 보기', '시간 비율 정하기']} estSec={20} />}
    </>
  );
  if (noSubjects) return null   // 돌려보내는 동안 아무것도 그리지 않는다 (meta가 없어 아래 화면이 깨지므로)

  return (
    <>
      <div className="cm-theme-jeongsi">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">정시플랜</span>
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
                내가 하는 학습
              </h1>
              <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
                <span className="cm-qicon">?</span>
                이용 방법
              </button>
            </div>
            <p>지금 쓰는 교재·인강과 이번 플랜에서 나갈 진도를 알려 주면 분량을 짤 때 참고해요</p>
          </div>
        </div>
        <div className="pl-progress-banner" style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", marginBottom: "4px" }}>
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
          <textarea className="cm-input" placeholder="예) 국어: 수능특강 문학 p.60~160, 비문학 인강 13~30강
영어: 수능완성 3~12강, 단어장
수학: 수능특강 수학Ⅰ 1~3강, 수학Ⅰ 인강" rows="3" style={{ marginTop: "10px" }} 
            value={text}
             onChange={(e) => setText(e.target.value)}/>
          <div className="cm-flex-between" style={{ marginTop: "8px" }}>
            <span className="cm-muted" style={{ fontSize: "12px" }}>과목 · 교재 이름 · 앞으로 할 범위(단원·쪽수) 순서로 적으면 잘 나눠요 · 요일·시간·마감은 아래 '바라는 점'에 적어요</span>
            <button className="cm-btn cm-sm cm-primary" onClick={fill}
              disabled={fillLoading || !text.trim()}
              style={{ opacity: (fillLoading || !text.trim()) ? '.5' : '1', cursor: (fillLoading || !text.trim()) ? 'default' : 'pointer' }}>
              {fillLoading ? '채우는 중…' : 'AI로 칸 채우기'}
            </button>
          </div>
          {fillLoading && <AiWaiting variant="inline" jeongsi title="AI가 과목별 칸으로 나누고 있어요" steps={['적은 내용 읽기', '과목별로 나누기', '교재·범위 칸 채우기']} estSec={20} />}
          {fillMsg && (
            <div className="pl-ok" style={{ marginTop: '10px', color: fillMsg.error ? 'var(--bad)' : undefined }}>{fillMsg.text}</div>
          )}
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
          <div className="pl-books" data-bk="jeongsi-국어">
            <div className="cm-muted" style={{ fontSize: "12.5px", marginBottom: "8px" }}>
              이번 플랜 진도에는{' '}
              <b>이미 끝낸 부분은 빼고, 앞으로 할 범위</b>
              만 적어요 · 모르면 비워 둬도 돼요
            </div>
            <div className="pl-bk pl-bk-head">
              <span>종류</span>
              <span>교재 · 자료 이름</span>
              <span>이번 플랜에서 할 진도</span>
              <span>목차</span>
              <span></span>
            </div>
            {cur.rows.map((row, i) => (
              <div className="pl-bk" key={i}>
                <select className="cm-input"
                onChange={e => updateRow(i, 'bookKind', e.target.value)}
                value={row.bookKind}>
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
                <input className="cm-input" placeholder="예) p.60~160 · 13~30강"
                  value={row.range ?? ''}
                  onChange={e => updateRow(i, 'range', e.target.value)}/>
                <button className="pl-tocbtn" 
                onClick={() => {
                  setTocTarget({ subject: currentSubject, index: i });
                  setTocResult(null)
                  setTocError('')
                  setModal('PhotoModal');
                }}>{row.toc ? `목차 ${row.toc.units.length}줄 보기` : '목차 넣기'}</button>
                <button type="button" className="cm-btn cm-sm cm-btn-outline" style={{ color: "var(--bad)", textAlign: "center" }}
                    onClick={()=> deleteRow(i)}>삭제</button>
              </div>
            ))}
            <datalist>
              <option value="수능특강 문학"></option>
              <option value="수능특강 독서"></option>
              <option value="마더텅 국어 기출"></option>
              <option value="비문학 인강"></option>
            </datalist>
            <div className="pl-bk-add">
              <span className="pl-chip" onClick={addRow}>+ 추가</span>
            </div>
          </div>
          <div className="pl-lbl" style={{ marginTop: "16px" }}>플랜에 바라는 점 · 요일 · 시간 · 그 밖에 하는 공부 (선택)</div>
          <textarea className="cm-input" placeholder="예) 한 번에 1시간쯤씩 · 12/1까지 문학은 한 번 다 돌리고 싶어요 · 인강은 화·목에 들어요 · 학교 숙제" rows="2"
            value={cur.wish ?? ''}
            onChange={e => setBooks(prev => ({ ...prev, [currentSubject]: { ...prev[currentSubject], wish: e.target.value } }))} />
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "6px" }}>
            하고 싶은 요일·시간, 한 번에 하는 양, 끝내고 싶은 시점, 고정된 인강 일정을 말로 적어 주세요. 비워 두면 AI가 시간 배분에 맞춰 알아서 나눠요.
          </div>
        </div>
            <br/>
        {interpError && <div style={{ color: "var(--danger, #d33)", fontSize: "13px", marginBottom: "8px", textAlign: "right" }}>{interpError}</div>}
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button className="cm-btn cm-btn-outline" onClick={() => navigate('/jeongsiPlaner/make')}>이전</button>
          <button className="cm-btn cm-primary" onClick={interpret} disabled={interpLoading}>{interpLoading ? 'AI가 정리하는 중…' : '정리본 받기'}</button>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {interpLoading && <AiWaiting jeongsi title="입력한 학습을 정리하고 있어요" desc="교재·인강·범위를 항목으로 나누고 할 양을 읽어요"
        steps={['입력한 내용 읽기', '교재·인강·범위로 나누기', '정리본 만들기']} estSec={30} />}
       {modal === 'PhotoModal' && (
        <PhotoModal
          target={tocTarget}
          row={books[tocTarget?.subject]?.rows[tocTarget?.index]}
          onRead={photo}
          onSave={saveToc}
          loading={tocLoading}
          result={tocResult}
          error={tocError}
          onClose={() => setModal(null)} />
      )}
    </>
  );
}
