import { useState } from 'react';
import AiWaiting from '../../../components/common/AiWaiting';
import { useAtom } from 'jotai';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';
import { jeongsiMake1Atom, jeongsiMake2Atom, jeongsiMake3Atom, jeongsiMake4Atom, jeongsiMake5Atom, tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';

/**
 * 정시 플랜 만들기 4단계 · 초안 확인·확정 (13번)
 * URL: /jeongsiPlaner/make/draft
 * 정의서: 준수_통합 플래너_v16 탭
 *
 * 값의 출처
 *  - 플랜 기간, 시험 과목        : jeongsiMake1 (planStart, planEnd)와 3단계 비율 순서(jeongsiMake2.ratio)
 *  - 과목별 시간 배분             : jeongsiMake2.ratio.ratios (과목, pct)
 *  - 총 공부 시간                 : jeongsiMake4 결과의 weeklyMinutes 합과 플랜 기간
 *  - 과목별 흐름                  : jeongsiMake4 결과의 sections (기간, 목표)
 *  - 할 일 수, 확인해 볼 점       : 5번 통합 배분 결과 자리. 아직 없어서 아래 DRAFT_PLACEHOLDER(더미)를 쓴다
 */

/* ---------- 상수·헬퍼 ---------- */
const SUBJECT_META = {
  KOR: { name: '국어', color: '#d98fa8' },
  ENG: { name: '영어', color: '#a99bd6' },
  MATH: { name: '수학', color: '#8aa3d9' },
};
const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토'];
const DAY_MS = 24 * 60 * 60 * 1000;
const fmtMD = (s) => `${Number(s.slice(5, 7))}/${Number(s.slice(8, 10))}`;
const toDate = (s) => new Date(`${s}T00:00:00`);
const fmtDotDay = (s) => `${String(Number(s.slice(5, 7))).padStart(2, '0')}.${s.slice(8, 10)} (${WEEKDAY[toDate(s).getDay()]})`;
const diffDays = (a, b) => Math.round((toDate(b) - toDate(a)) / DAY_MS);

/* "확인해 볼 점" 종류별 배지 (5-B 결과의 kind) */
const NOTE_KIND = {
  EXAM_SCHEDULE: { label: '시험 일정', style: { background: 'var(--bad-bg)', borderColor: 'var(--bad)', color: 'var(--bad)' } },
  OFF_DAYS: { label: '쉬는 날', style: {} },
  TIME_SHORT: { label: '시간 부족', style: { background: 'var(--bad-bg)', borderColor: 'var(--bad)', color: 'var(--bad)' } },
  OVERLAP: { label: '몰림', style: {} },
  UNBOUGHT: { label: '구입 전', style: {} },
  LECTURE_TIME: { label: '인강 시간', style: {} },
  CHECK: { label: '점검', style: { background: 'var(--info-bg)' } },
};
/* 점검 카드는 노션 설계상 코드가 쓰는 고정 문구다 */
const CHECK_NOTE = { kind: 'CHECK', title: '월요일마다 점검해요', desc: '매주 월요일에 지난 주 진도를 확인하고 이번 주 계획을 다시 맞춰요.' };

/*
 * 5번 통합 배분 결과 자리 (더미). 5번을 만들면 이 모양 그대로 응답을 받아 바꾼다.
 *  taskCount : { mine: 내 학습 할 일 수, suggest: 추천(일정에 넣은 제안) 할 일 수, suggestAdded: 추천 제안 수, suggestOffered: 제안 칸에만 둔 제안 수 }
 *  notes     : 5-B가 쓴 확인해 볼 점 [{ kind, title, desc }] (점검 카드는 코드가 뒤에 붙인다)
 */

const CHIP_LIST = [
  { on: false, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: true, chip: "기타" },
];

/* 팝업: ✕ AI 오류 신고 플랜 초안 어떤 점이 틀렸나요? 하나만 골라 주세요  */
function ReportModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">플랜 초안</p>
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

export default function JeongsiPlanerMakeDraft() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const navigate = useNavigate();
  const [jeongsiMake1, setJeongsiMake1] = useAtom(jeongsiMake1Atom);
  const [jeongsiMake2, setJeongsiMake2] = useAtom(jeongsiMake2Atom);
  const [jeongsiMake3, setJeongsiMake3] = useAtom(jeongsiMake3Atom);
  const [jeongsiMake4, setJeongsiMake4] = useAtom(jeongsiMake4Atom);
  const [jeongsiMake5, setJeongsiMake5] = useAtom(jeongsiMake5Atom);
  const [token, setToken] = useAtom(tokenAtom);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const draft = jeongsiMake5?.result;
  const taskCount = draft?.taskCount ?? { mine: 0, suggest: 0, suggestOffered: 0 };

  // 3단계 비율 제안 순서대로, 플랜이 만들어진 과목만 쓴다
  const ratios = jeongsiMake2?.ratio?.ratios ?? [];
  const codes = ratios.map(r => r.subject).filter(c => jeongsiMake4?.subjects?.[c]?.result);
  const planOf = (code) => jeongsiMake4.subjects[code].result;

  if (codes.length === 0 || !jeongsiMake1?.planStart || !jeongsiMake1?.planEnd) {
    return (
      <div className="cm-theme-jeongsi">
        <div className="cm-card cm-muted">만든 플랜이 없어요. 이전 단계에서 다시 진행해 주세요.</div>
        <button className="cm-btn cm-btn-outline" onClick={() => navigate('/jeongsiPlaner/make/subjects')}>이전</button>
      </div>
    );
  }

  /* ---------- 화면에 뿌릴 값 만들기 ---------- */
  const planStart = jeongsiMake1.planStart;
  const dayList = draft?.days ?? [];
  const planEnd = dayList.length ? dayList[dayList.length - 1].date : jeongsiMake1.planEnd;
  const days = diffDays(planStart, planEnd) + 1;
  const weeklyMinutes = codes.reduce((a, c) => a + (planOf(c).weeklyMinutes ?? 0), 0);
  const totalMinutes = Object.values(draft?.totals ?? {}).reduce((a, b) => a + b, 0);
  const totalHours = Math.round(totalMinutes / 60);
  const weekHours = Math.round(weeklyMinutes / 6) / 10;     // 분 → 시간, 소수 첫째 자리

  const STAT_BOX_LIST = [
    { desc: "플랜 기간", number: `${days}일`, desc2: `${fmtDotDay(planStart)} ~ ${fmtDotDay(planEnd)}` },
    { desc: "시험", number: `${codes.length}과목`, desc2: codes.map(c => SUBJECT_META[c]?.name ?? c).join('·') },
    { desc: "총 공부 시간", number: `약 ${totalHours}시간`, desc2: `주 ${weekHours}시간 기준` },
    { desc: "할 일 수", number: `${taskCount.mine + taskCount.suggest}개`, desc2: `내 학습 ${taskCount.mine} · 추천 ${taskCount.suggest}${taskCount.suggestOffered > 0 ? ` · 제안 칸 ${taskCount.suggestOffered}개 대기` : ''}` },
  ];
  const CARD_LIST = ratios.filter(r => codes.includes(r.subject)).map(r => ({
    background: SUBJECT_META[r.subject]?.color ?? '#999',
    title: SUBJECT_META[r.subject]?.name ?? r.subject,
    width: `${r.pct}%`,
    desc: `${r.pct}%`,
  }));
  // 과목별 구간 표: 구간 번호, 기간, 목표, 점검 구간 여부
  const FLOW_LIST = codes.map(code => {
    const p = planOf(code);
    return {
      code,
      meta: SUBJECT_META[code] ?? { name: code, color: '#999' },
      empty: !!p.empty,
      rows: (p.sections ?? []).map(sec => ({
        no: sec.sectionNo,
        period: `${fmtMD(sec.startDate)} ~ ${fmtMD(sec.endDate)}`,
        goal: sec.goal,
        finalCheck: sec.kind === 'FINAL_CHECK',
      })),
    };
  });
  const NOTE_LIST = [...(draft?.notes ?? []), CHECK_NOTE];

  // 레벨테스트 학습 제안 목록
  const levelTestSuggestions = (draft?.suggestions ?? [])
      .filter(sg => sg.originType === 'LEVEL_TEST');

  // 실제 캘린더에 배정된 학습 제안 확인
  const levelTestSlots = dayList.flatMap(day =>
      (day.slots ?? [])
          .filter(slot => slot.originType === 'LEVEL_TEST')
          .map(slot => ({
              ...slot,
              studyDate: day.date
          }))
  );

  // 일정에 배정된 제안 식별자
  const levelTestAddedSeeds = new Set(
      levelTestSlots.map(slot => slot.seedId)
  );

  // 일정에 배정된 레벨테스트 제안
  const levelTestAdded = levelTestSuggestions.filter(sg =>
      levelTestAddedSeeds.has(sg.seedId)
  );

  // 일정에 배정되지 않은 레벨테스트 제안
  const levelTestOffered = levelTestSuggestions.filter(sg =>
      !levelTestAddedSeeds.has(sg.seedId)
  );

  // 실제 배정된 레벨테스트 학습 시간
  const levelTestTotalMinutes = levelTestSlots.reduce(
      (sum, slot) => sum + Number(slot.minutes ?? 0),
      0
  );

  const goConfirm = async () => {
    if (saving || !draft || !jeongsiMake5?.key) return;
    setSaving(true);
    setSaveError('');
    try {
      const draftBody = JSON.parse(jeongsiMake5.key);

      await kaxios(token, setToken).post('/jeongsiPlaner/confirm', {
          body: draftBody,
          result: draft,
          endExamId: jeongsiMake1?.exam?.id ?? null,
          planName: (jeongsiMake1?.planName ?? '').trim(),

          appliedData: {
              roadmap: !!jeongsiMake1?.roadMap,
              weakness: !!jeongsiMake1?.weakness,
              goalGrade: jeongsiMake3?.goalGrade !== false,

              // 초안 생성 당시 레벨테스트 반영 여부 유지
              levelTest: draftBody.appliedData?.levelTest === true
          },

          aiRatioPct: jeongsiMake2?.ratio?.aiFailed
              ? null
              : Object.fromEntries(ratios.map(r => [r.subject, r.pct])),
      });
      navigate('/jeongsiPlaner/week');
      [setJeongsiMake1, setJeongsiMake2, setJeongsiMake3, setJeongsiMake4, setJeongsiMake5].forEach(set => set(null));
    } catch (err) {
      console.log(err);
      setSaveError(err.response?.status === 409 ? '이미 진행 중인 플랜이 있어요.' : '저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.');
      setSaving(false);
    }
  };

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
                초안을 확인해요
              </h1>
            </div>
            <p>
              확인하면 오늘부터 시작돼요. 할 일은 플랜의 [수정하기]에서 고칠 수 있어요. ·{' '}
              <span className="ai-rep" data-ai-key="draft-jeongsi" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
            </p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", marginBottom: "4px" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-done">✓</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 500 }}>기간·목표시험</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--accent)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-done">✓</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 500 }}>내가 하는 학습</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--accent)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-done">✓</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 500 }}>일정·시간배분</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--accent)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle cm-on">4</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 650 }}>초안 확인</div>
          </div>
        </div>
        <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: "16px" }}>
          {STAT_BOX_LIST.map((it, i) => (
            <div key={i} className="cm-stat-box">
              <div className="cm-muted">{it.desc}</div>
              <div className="cm-number">{it.number}</div>
              <div className="cm-muted">{it.desc2}</div>
            </div>
          ))}
        </div>
        <div className="cm-card">
          <div className="cm-section-title">과목별 시간 배분</div>
          {CARD_LIST.map((it, i) => (
            <div key={i} className="cm-flex-between" style={{ marginBottom: "10px" }}>
              <span className="cm-dot" style={{ background: it.background }}></span>
              <b style={{ flex: 1 }}>{it.title}</b>
              <div className="cm-bar-bg" style={{ flex: 3, margin: "0 10px" }}>
                <div className="cm-bar-fill" style={{ width: it.width }}></div>
              </div>
              <span className="cm-muted" style={{ width: "70px", textAlign: "right" }}>{it.desc}</span>
            </div>
          ))}
        </div>
        <div className="cm-card">
          <div className="cm-flex-between">
            <div className="cm-section-title" style={{ margin: "0" }}>과목별 흐름</div>
            <span className="cm-muted">플랜 {days}일</span>
          </div>
          {FLOW_LIST.map(flow => (
            <div key={flow.code} style={{ marginTop: "14px" }}>
              <div style={{ marginBottom: "4px" }}>
                <span className="cm-dot" style={{ background: flow.meta.color, marginRight: "8px" }}></span>
                <b>{flow.meta.name}</b>
              </div>
              {flow.empty ? (
                <div className="cm-muted">이 과목은 정리된 학습이 없어서 구간이 비어 있어요.</div>
              ) : (
                <table style={{ width: "100%", tableLayout: "fixed" }}>
                  <colgroup>
                    <col style={{ width: "48px" }} />
                    <col style={{ width: "200px" }} />
                    <col />
                  </colgroup>
                  <tbody>
                    <tr>
                      <th>구간</th>
                      <th>기간</th>
                      <th>목표</th>
                    </tr>
                    {flow.rows.map(row => (
                      <tr key={row.no}>
                        <td>
                          <span className="cm-badge">{row.no}</span>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {row.period}
                          {row.finalCheck && <span className="cm-badge" style={{ marginLeft: "6px" }}>시험 직전 점검</span>}
                        </td>
                        <td>{row.goal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ))}
        </div>
        {levelTestSuggestions.length > 0 && (
            <div className="cm-card">

                <div className="cm-flex-between">
                    <div
                        className="cm-section-title"
                        style={{ margin: 0 }}
                    >
                        레벨테스트 학습 반영 결과
                    </div>

                    <span
                        className="cm-badge"
                        style={{
                            background: "#EFE8F8",
                            color: "#7953A4"
                        }}
                    >
                        총 {levelTestSuggestions.length}개 제안
                    </span>
                </div>

                <div
                    className="cm-muted"
                    style={{
                        fontSize: "12.5px",
                        margin: "8px 0 14px"
                    }}
                >
                    선택한 레벨테스트 학습 제안을
                    기존 학습 가능 시간 내에서 배정했어요.
                </div>

                {/* 반영 결과 요약 */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, 1fr)",
                        gap: "10px",
                        marginBottom: "16px"
                    }}
                >
                    {[
                        {
                            label: "일정 반영",
                            value: `${levelTestAdded.length}개`
                        },
                        {
                            label: "학습 제안 대기",
                            value: `${levelTestOffered.length}개`
                        },
                        {
                            label: "반영 학습 시간",
                            value: `${levelTestTotalMinutes}분`
                        }
                    ].map(item => (
                        <div
                            key={item.label}
                            className="cm-stat-box"
                            style={{ background: "var(--info-bg)" }}
                        >
                            <div className="cm-muted">
                                {item.label}
                            </div>

                            <div
                                className="cm-number"
                                style={{ color: "#7953A4" }}
                            >
                                {item.value}
                            </div>
                        </div>
                    ))}
                </div>

                {/* 일정 반영 및 미배정 학습 제안 */}
                {levelTestSuggestions.map(sg => {

                    const meta =
                        SUBJECT_META[sg.subject] ?? {
                            name: sg.subject,
                            color: "#999"
                        };

                    const assignedSlots = levelTestSlots.filter(
                        slot => slot.seedId === sg.seedId
                    );

                    const isAdded = assignedSlots.length > 0;

                    return (
                        <div
                            key={sg.seedId}
                            style={{
                                border: "1px solid var(--line)",
                                borderLeft: `3px solid ${meta.color}`,
                                borderRadius: "10px",
                                padding: "12px",
                                marginTop: "8px"
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    flexWrap: "wrap",
                                    gap: "6px",
                                    marginBottom: "6px"
                                }}
                            >
                                <span
                                    className="cm-badge"
                                    style={{
                                        background: "#EFE8F8",
                                        color: "#7953A4"
                                    }}
                                >
                                    레벨테스트
                                </span>

                                <span
                                    className="cm-badge"
                                    style={{
                                        background: isAdded
                                            ? "#E5F3EB"
                                            : "var(--info-bg)",
                                        color: isAdded
                                            ? "#367B56"
                                            : "var(--muted)"
                                    }}
                                >
                                    {isAdded
                                        ? "일정 반영"
                                        : "학습 제안 대기"}
                                </span>
                            </div>

                            <div style={{ fontWeight: 650 }}>
                                <span style={{ color: meta.color }}>
                                    {meta.name}
                                </span>
                                {' · '}
                                {sg.title}
                            </div>

                            <div
                                className="cm-muted"
                                style={{
                                    fontSize: "12px",
                                    marginTop: "6px",
                                    lineHeight: 1.6
                                }}
                            >
                                {sg.reason}
                            </div>

                            <div
                                className="cm-muted"
                                style={{
                                    fontSize: "12px",
                                    marginTop: "8px"
                                }}
                            >
                                {isAdded
                                    ? assignedSlots.map(slot =>
                                        `${fmtDotDay(slot.studyDate)} · ${slot.minutes}분`
                                      ).join(' / ')
                                    : `예상 ${sg.estMinutes ?? 30}분 · 학습 제안 목록에 유지`}
                            </div>
                        </div>
                    );
                })}

                <div
                    className="cm-muted"
                    style={{
                        fontSize: "12px",
                        marginTop: "12px"
                    }}
                >
                    일정에 배정되지 않은 학습은 플랜 저장 후
                    학습 제안 데이터로 보관해요.
                </div>

            </div>
        )}

        <div className="cm-card">
          <div className="cm-section-title">확인해 볼 점 {NOTE_LIST.length}</div>
          {NOTE_LIST.map((n, i) => {
            const kind = NOTE_KIND[n.kind] ?? { label: n.kind, style: {} };
            return (
              <div key={i} className="cm-row" style={{ marginBottom: i < NOTE_LIST.length - 1 ? "10px" : 0 }}>
                <span className="cm-badge" style={kind.style}>{kind.label}</span>
                <div className="cm-col">
                  <b>{n.title}</b>
                  <div className="cm-muted">{n.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ background: "var(--info-bg)", borderRadius: "12px", padding: "12px 14px", fontSize: "12.5px", color: "var(--muted)", marginBottom: "14px" }}>
          확인하면 오늘부터 시작돼요. 할 일은 플랜의 [수정하기]에서 고칠 수 있어요.
        </div>
        {saveError && <div style={{ color: "#d64545", fontSize: "12.5px", marginBottom: "8px", textAlign: "right" }}>{saveError}</div>}
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button className="cm-btn cm-btn-outline" disabled={saving} onClick={() => navigate('/jeongsiPlaner/make/subjects')}>이전</button>
          <button className="cm-btn cm-primary" disabled={saving || !draft} onClick={goConfirm}>{saving ? '저장 중…' : '확인'}</button>
        </div>
      </div>
      {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
      {saving && <AiWaiting jeongsi title="플랜을 저장하고 있어요" desc="저장하면서 할 일마다 이유와 단계를 적고 학습 제안을 준비해요"
        steps={['플랜과 할 일 저장', '할 일마다 이유·단계 쓰기', '학습 제안 준비']} estSec={15} />}
    </>
  );
}
