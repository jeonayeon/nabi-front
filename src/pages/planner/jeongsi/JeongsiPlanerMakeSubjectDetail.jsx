import { useState } from 'react';
import AiWaiting from '../../../components/common/AiWaiting';
import { useAtom } from 'jotai';
import { useNavigate, useParams } from 'react-router-dom';
import { jeongsiMake1Atom, jeongsiMake2Atom, jeongsiMake3Atom, jeongsiMake4Atom, tokenAtom } from '../../../atoms';
import { creditShortText } from '../../../components/planner/planCredit';
import { kaxios } from '../../../config';
import { SubjectDayList } from '../../../components/planner/PlanDayList';
import { buildDraftBody, fetchPlanDays } from '../../../components/planner/planDaysData';

/**
 * 정시 플랜 만들기 · 과목 상세 확인 (SUB-03c)
 * URL: /jeongsiPlaner/make/subject/:code   (code: KOREAN, ENGLISH, MATH)
 * 3단계 [다음]에서 만들어 둔 jeongsiMake4 결과를 보여 준다.
 * [다시 만들기]는 저장해 둔 요청 본문(body)에 학생의 수정 방향(feedback)을 붙여 그 과목만 다시 부른다.
 */

/* ---------- 상수·헬퍼 ---------- */
const SUBJECT_META = {
  KOREAN: { name: '국어', color: '#d98fa8' },
  ENGLISH: { name: '영어', color: '#a99bd6' },
  MATH: { name: '수학', color: '#8aa3d9' },
};
// 정시 시험(모의고사·수능)은 시험 범위가 따로 없어서 EXAM_RANGE를 '목표 시험 기준'으로 보여 준다
const BASIS_LABEL = { EXAM_RANGE: '목표 시험 기준', TEXTBOOK_PROGRESS: '교재 진도 기준' };
const ITEM_LABEL = { LECTURE: '인강', RANGE: '시험 범위', BOOK: '교재', ETC: '기타' };
const fmtHours = (n) => Math.round(n * 10) / 10;
const fmtMD = (s) => `${Number(s.slice(5, 7))}/${Number(s.slice(8, 10))}`;

// 요청 처리 상태 문구 (AI가 돌려준 wishNotes.status)
const WISH_STATUS = {
  APPLIED: { label: '반영했어요', color: '#2f7d5b' },
  LATER_STEP: { label: '다음 단계에서 정해요', color: '#8a6d1d' },
  NOT_POSSIBLE: { label: '이번엔 반영하지 못했어요', color: '#d64545' },
};

const thStyle = { textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid var(--line)', fontSize: '12.5px', color: 'var(--muted)', fontWeight: 500, whiteSpace: 'nowrap' };
const tdStyle = { padding: '10px', borderBottom: '1px solid var(--line)', fontSize: '13.5px', verticalAlign: 'top' };

function NoteList({ notes }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
      {notes.map((n, i) => {
        const st = WISH_STATUS[n.status] ?? { label: n.status, color: 'var(--muted)' };
        return (
          <div key={i} style={{ fontSize: "13.5px", lineHeight: 1.55 }}>
            <span style={{ color: st.color, fontWeight: 600, marginRight: "8px" }}>{st.label}</span>
            <span>“{n.wish}”</span>
            {n.note && <div className="cm-muted" style={{ marginTop: "2px" }}>{n.note}</div>}
          </div>
        );
      })}
    </div>
  );
}

export default function JeongsiPlanerMakeSubjectDetail() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [jeongsiMake1] = useAtom(jeongsiMake1Atom);
  const [jeongsiMake2] = useAtom(jeongsiMake2Atom);
  const [jeongsiMake3] = useAtom(jeongsiMake3Atom);
  const [jeongsiMake4, setJeongsiMake4] = useAtom(jeongsiMake4Atom);
  const [token, setToken] = useAtom(tokenAtom);

  const entry = jeongsiMake4?.subjects?.[code];
  const plan = entry?.result;

  const [feedback, setFeedback] = useState(entry?.feedback ?? '');
  const [redoing, setRedoing] = useState(false);
  const [redoError, setRedoError] = useState('');
  const [redoMsg, setRedoMsg] = useState('');   // 다시 만든 직후 한 줄 결과

  const meta = SUBJECT_META[code] ?? { name: code, color: '#999' };
  // 항목은 플랜을 만들 때 보낸 것(itemKey가 정해진 것)을 우선 쓴다
  const items = entry?.body?.items
    ?? (jeongsiMake2?.interp?.subjects ?? []).find(s => s.subject === code)?.items
    ?? [];
  const nameOf = (key) => items.find(it => it.itemKey === key)?.name ?? key;
  // 구간에서 할 것: 항목 이름 + 범위 문구를 항목마다 하나씩
  const linesOf = (sec) => (sec.allocations ?? []).map(a => (a.rangeText ? `${nameOf(a.itemKey)} ${a.rangeText}` : nameOf(a.itemKey)));

  // 날짜별 할 일: 3단계에서 받아 둔 것. 지금 과목별 플랜에서 나온 것일 때만 쓴다
  const [daysLoading, setDaysLoading] = useState(false);
  const [daysError, setDaysError] = useState('');
  const daysBody = (make4) => buildDraftBody({ make1: jeongsiMake1, make2: jeongsiMake2, make3: jeongsiMake3, make4, useJokbo: false });
  const days = plan && jeongsiMake4?.days?.key === JSON.stringify(daysBody(jeongsiMake4)) ? jeongsiMake4.days.days : null;
  const loadDays = (make4) => fetchPlanDays(kaxios(token, setToken), '/jeongsiPlaner/plan/days', daysBody(make4), jeongsiMake4?.days);
  const reloadDays = async () => {
    if (daysLoading) return;
    setDaysError('');
    setDaysLoading(true);
    try {
      const next = await loadDays(jeongsiMake4);
      setJeongsiMake4(prev => ({ ...prev, days: next }));
    } catch (err) {
      console.log(err);
      setDaysError(creditShortText(err) ?? '날짜별 할 일을 불러오지 못했어요. 잠시 뒤에 다시 눌러 주세요.');
    } finally {
      setDaysLoading(false);
    }
  };
  const goList = () => navigate('/jeongsiPlaner/make/subjects');

  // [확인했어요]: 목록 화면에 "확인했어요 ✓"로 표시하고 돌아간다
  const confirm = () => {
    setJeongsiMake4(prev => ({ ...prev, viewed: { ...(prev?.viewed ?? {}), [code]: true } }));
    goList();
  };

  // [다시 만들기]: 저장해 둔 본문 + 수정 방향으로 이 과목만 다시 부른다
  const redo = async () => {
    if (redoing || !entry?.body) return;
    setRedoError('');
    setRedoMsg('');
    setRedoing(true);
    try {
      const text = feedback.trim();
      const res = await kaxios(token, setToken).post('/jeongsiPlaner/plan', { ...entry.body, feedback: text });
      const result = res.data;
      if (!result || !Array.isArray(result.sections)) throw new Error('플랜 응답 모양이 이상해요');
      // 바뀐 플랜으로 날짜별 할 일도 다시 나눈다. 실패하면 구간별 흐름만 보여 주고 다시 불러올 수 있게 한다
      const subjects = { ...(jeongsiMake4?.subjects ?? {}), [code]: { ...entry, result, feedback: text } };
      let nextDays = jeongsiMake4?.days;
      try {
        nextDays = await loadDays({ subjects });
      } catch (err) {
        console.log(err);
      }
      setJeongsiMake4(prev => ({
        ...prev,
        days: nextDays,
        // key와 body는 그대로 둔다. 3단계에서 입력이 안 바뀌었으면 다시 만든 결과가 유지된다
        subjects: { ...(prev?.subjects ?? {}), [code]: { ...prev.subjects[code], result, feedback: text } },
        viewed: { ...(prev?.viewed ?? {}), [code]: false },   // 바뀐 플랜은 다시 확인해야 한다
      }));
      // 방금 요청이 어떻게 됐는지 한 줄로 알려 주고, 처리된 요청문은 입력칸에서 비운다
      const notes = Array.isArray(result.feedbackNotes) ? result.feedbackNotes : [];
      const bad = notes.filter(n => n.status === 'NOT_POSSIBLE').length;
      const ok = notes.filter(n => n.status === 'APPLIED').length;
      if (text === '') setRedoMsg('같은 조건으로 다시 만들었어요.');
      else if (bad === 0) setRedoMsg('요청을 반영해서 다시 만들었어요.');
      else if (ok > 0) setRedoMsg('다시 만들었어요. 일부 요청은 반영하지 못했어요.');
      else setRedoMsg('다시 만들었지만 요청을 반영하지 못했어요.');
      setFeedback('');
      window.scrollTo(0, 0);
    } catch (err) {
      console.log(err);
      setRedoError(creditShortText(err) ?? '다시 만들지 못했어요. 잠시 뒤에 다시 눌러 주세요.');
    } finally {
      setRedoing(false);
    }
  };

  if (!plan) {
    return (
      <div className="cm-theme-jeongsi">
        <div className="cm-card cm-muted">만든 플랜이 없어요. 이전 단계에서 다시 진행해 주세요.</div>
        <button className="cm-btn cm-btn-outline" onClick={goList}>이전</button>
      </div>
    );
  }

  return (
    <div className="cm-theme-jeongsi">
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-top">
            <span className="cm-badge ph-chip">정시플랜</span>
          </div>
          <div className="ph-row">
            <h1 style={{ marginTop: "8px" }}>
              <span className="cm-dot" style={{ background: meta.color, marginRight: "8px" }}></span>
              {meta.name} 플랜을 확인해요
            </h1>
          </div>
          <p>언제 무엇을 할지 날짜별로 확인해요 · 과목별 플랜은 만들 때만 보여요</p>
        </div>
      </div>

      {/* 요약 */}
      <div className="cm-card">
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" }}>
          <span className="cm-badge">주 {fmtHours((plan.weeklyMinutes ?? 0) / 60)}h · {plan.ratioPct ?? 0}%</span>
          <span className="cm-badge cm-badge-dark">{BASIS_LABEL[plan.planBasis] ?? plan.planBasis}</span>
          <span className="cm-badge cm-badge-dark">플랜 {fmtMD(plan.planStart)} ~ {fmtMD(plan.planEnd)}</span>
          {plan.examDate && <span className="cm-badge cm-badge-dark">시험 {fmtMD(plan.examDate)}</span>}
        </div>
        <div className="cm-section-title">AI 설명</div>
        <div style={{ fontSize: "13.5px", lineHeight: 1.6 }}>
          {plan.aiSummary ?? '이 과목은 정리된 학습 항목이 없어서 AI 설명이 없어요.'}
        </div>
      </div>

      {/* 이번에 다시 요청한 내용의 처리 결과 (다시 만든 뒤에만 나온다) */}
      {Array.isArray(plan.feedbackNotes) && plan.feedbackNotes.length > 0 && (
        <div className="cm-card">
          <div className="cm-section-title">다시 요청한 내용은 이렇게 처리됐어요</div>
          {redoMsg && <div style={{ fontSize: "13px", margin: "4px 0 8px", fontWeight: 600 }}>{redoMsg}</div>}
          <NoteList notes={plan.feedbackNotes} />
        </div>
      )}

      {/* 교재·자료 (항목별 주당 시간은 5번 배치를 만든 뒤에 칸을 다시 넣는다) */}
      <div className="cm-card">
        <div className="cm-section-title">교재·자료</div>
        {items.length === 0 ? (
          <div className="cm-muted">정리된 교재·자료가 없어요.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={thStyle}>교재·자료</th>
                <th style={thStyle}>범위</th>
                <th style={thStyle}>진도</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={it.itemKey ?? i}>
                  <td style={tdStyle}>
                    <b>{it.name}</b>
                    <span className="cm-badge" style={{ marginLeft: "6px" }}>{ITEM_LABEL[it.itemType] ?? it.itemType}</span>
                  </td>
                  <td style={tdStyle}>{it.scopeText ?? '—'}</td>
                  <td style={tdStyle}>{it.progressText ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* 날짜별 할 일. 아직 못 받았으면 구간별 흐름만 보여 준다 */}
      {days ? (
        <SubjectDayList code={code} sections={plan.sections ?? []} days={days} lineOf={linesOf} />
      ) : (
      <div className="cm-card">
        <div className="cm-section-title">구간별 흐름</div>
        <div className="cm-flex-between" style={{ marginBottom: "10px" }}>
          <span className="cm-muted">{daysError || '날짜별 할 일을 아직 불러오지 못했어요.'}</span>
          <button className="cm-btn cm-btn-outline cm-sm" disabled={daysLoading || redoing} onClick={reloadDays}>{daysLoading ? '불러오는 중…' : '날짜별 할 일 불러오기'}</button>
        </div>
        {plan.empty ? (
          <div className="cm-muted">이 과목은 이 구간에 배정된 학습이 없어요.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={thStyle}>구간</th>
                <th style={thStyle}>기간</th>
                <th style={thStyle}>목표</th>
                <th style={thStyle}>내가 하는 학습</th>
              </tr>
            </thead>
            <tbody>
              {plan.sections.map(sec => {
                // 항목 이름 + 범위 문구를 항목마다 한 줄로
                const lines = linesOf(sec);
                return (
                  <tr key={sec.sectionNo}>
                    <td style={tdStyle}>{sec.sectionNo}</td>
                    <td style={{ ...tdStyle, whiteSpace: "nowrap" }}>
                      {fmtMD(sec.startDate)} ~ {fmtMD(sec.endDate)}
                      {sec.kind === 'FINAL_CHECK' && (
                        <span className="cm-badge" style={{ marginLeft: "6px" }}>시험 직전 점검</span>
                      )}
                    </td>
                    <td style={tdStyle}><b>{sec.goal}</b></td>
                    <td style={tdStyle}>
                      {lines.length > 0
                        ? lines.map((line, i) => <div key={i}>{line}</div>)
                        : <span className="cm-muted">이 과목은 이 구간에 배정된 학습이 없어요</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      )}

      {/* 다시 만들기 */}
      {!plan.empty && (
        <div className="cm-card">
          <div className="cm-section-title">플랜 진행 방식을 바꾸고 싶나요?</div>
          <div className="cm-muted" style={{ margin: "4px 0 10px" }}>
            구간별 분배나 순서처럼 진행 방식에 대한 요청을 적어 주세요. 구간 날짜와 시험 직전 점검 구간, 항목별 범위는 그대로 지켜져요. 다시 만들면 날짜별 할 일도 새로 나와요.
          </div>
          <textarea
            className="cm-input"
            rows="2"
            maxLength={200}
            placeholder="예) 수능특강 문학을 앞 구간에 더 몰아 줘요"
            value={feedback}
            disabled={redoing}
            onChange={e => setFeedback(e.target.value)}
          />
          {!entry?.body && (
            <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "6px" }}>
              이 플랜은 다시 만들 정보가 없어요. 이전 단계에서 [다음]을 다시 눌러 주세요.
            </div>
          )}
          {redoError && <div style={{ color: "#d64545", fontSize: "12.5px", marginTop: "6px" }}>{redoError}</div>}
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "10px" }}>
            <button className="cm-btn cm-sm cm-primary" disabled={redoing || !entry?.body} onClick={redo}>
              {redoing ? '다시 만드는 중…' : '다시 만들기'}
            </button>
          </div>
        </div>
      )}
      <br/>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <button className="cm-btn cm-btn-outline" disabled={redoing} onClick={goList}>이전</button>
        <button className="cm-btn cm-primary" disabled={redoing} onClick={confirm}>확인했어요</button>
      </div>
      {redoing && <AiWaiting jeongsi title="이 과목 플랜을 다시 만들고 있어요" desc="적어 준 방향을 반영해 구간과 날짜별 할 일을 다시 나눠요"
        steps={['수정 방향 읽기', '구간 다시 나누기', '날짜별 할 일 다시 나누기']} estSec={30} />}
    </div>
  );
}
