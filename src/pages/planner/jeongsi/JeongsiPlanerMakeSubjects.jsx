import { useState } from 'react';
import AiWaiting from '../../../components/common/AiWaiting';
import { useAtom } from 'jotai';
import Modal from '../../../components/common/Modal';
import { useNavigate } from 'react-router-dom';
import { jeongsiMake1Atom, jeongsiMake2Atom, jeongsiMake3Atom, jeongsiMake4Atom, jeongsiMake5Atom, tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';

/**
 * 정시 플랜 만들기 3단계 · 과목별 플랜 확인 (11번)
 * URL: /jeongsiPlaner/make/subjects
 * 정의서: 준수_통합 플래너_v16 탭
 * [다음 · 초안 확인]에서 /jeongsiPlaner/draft를 한 번 불러 초안(날짜별 할 일·확인할 점)을 만들고 jeongsiMake5Atom에 저장한다.
 */

/* ---------- 상수·헬퍼 ---------- */
const SUBJECT_META = {
  KOR: { name: '국어', color: '#d98fa8' },
  ENG: { name: '영어', color: '#a99bd6' },
  MATH: { name: '수학', color: '#8aa3d9' },
};
// 정시 시험(모의고사·수능)은 시험 범위가 따로 없어서 EXAM_RANGE를 '목표 시험 기준'으로 보여 준다
const BASIS_LABEL = { EXAM_RANGE: '목표 시험 기준', TEXTBOOK_PROGRESS: '교재 진도 기준' };
const fmtHours = (n) => Math.round(n * 10) / 10;
const fmtMD = (s) => `${Number(s.slice(5, 7))}/${Number(s.slice(8, 10))}`;
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const STEPS_LIST = [
  { no: "1", title: "기간 · 범위 넣기", desc: "시험 날짜와 범위, 공부할 교재를 넣어요." },
  { no: "2", title: "AI 정리 확인", desc: "AI가 나눈 할 일을 확인하고 고쳐요." },
  { no: "3", title: "저장", desc: "저장하면 주간 플랜으로 바로 시작해요." },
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

const normTitle = (t) => (t ?? '').replace(/\s+/g, '').toLowerCase()   // 2단계와 같은 규칙

export default function JeongsiPlanerMakeSubjects() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const navigate = useNavigate();
  const [jeongsiMake1] = useAtom(jeongsiMake1Atom);
  const [jeongsiMake2] = useAtom(jeongsiMake2Atom);
  const [jeongsiMake3] = useAtom(jeongsiMake3Atom);
  const [jeongsiMake4] = useAtom(jeongsiMake4Atom);
  const [jeongsiMake5, setJeongsiMake5] = useAtom(jeongsiMake5Atom);
  const [token, setToken] = useAtom(tokenAtom);
  const [draftLoading, setDraftLoading] = useState(false);
  const [draftError, setDraftError] = useState('');

  // 3단계 [다음]에서 만들어 둔 과목별 결과를 비율 제안 순서대로 카드로 만든다
  const codes = (jeongsiMake2?.ratio?.ratios ?? []).map(r => r.subject).filter(c => jeongsiMake4?.subjects?.[c]?.result);
  const cards = codes.map(code => {
    const p = jeongsiMake4.subjects[code].result;
    const itemCount = new Set(p.sections.flatMap(sec => (sec.allocations ?? []).map(a => a.itemKey))).size;
    return {
      code,
      meta: SUBJECT_META[code] ?? { name: code, color: '#999' },
      viewed: !!jeongsiMake4?.viewed?.[code],
      weeklyMinutes: p.weeklyMinutes ?? 0,
      ratioPct: p.ratioPct ?? 0,
      tags: [
        BASIS_LABEL[p.planBasis] ?? p.planBasis,
        `${fmtMD(p.planStart)} ~ ${fmtMD(p.planEnd)}`,
        `내 학습 · 항목 ${itemCount}개`,
      ],
    };
  });
  const allStart = cards.length ? jeongsiMake4.subjects[cards[0].code].result.planStart : '';
  const allEnd = cards.reduce((m, c) => { const e = jeongsiMake4.subjects[c.code].result.planEnd; return e > m ? e : m; }, '');
  const totalMinutes = cards.reduce((a, c) => a + c.weeklyMinutes, 0);
  const unseen = cards.filter(c => !c.viewed).length;

  // draft 요청 본문: 3단계 값과 과목별 플랜 결과를 서버가 받는 모양으로 바꾼다. 이 값이 그대로 캐시 키가 된다
  const buildDraftBody = () => {
  const subjects = cards.map(({ code }) => {
    const p = jeongsiMake4.subjects[code].result;          // 과목별 플랜 결과
    const exam = (jeongsiMake1?.exam?.subjects ?? []).find(s => s.subjectCode === code);
    const interp = (jeongsiMake2?.interp?.subjects ?? []).find(s => s.subject === code);
    return {
      subject: code,
      examDate: exam?.examDate ?? p.examDate ?? null,
      planStart: p.planStart,
      planEnd: p.planEnd,
      ratioPct: jeongsiMake3?.pcts?.[code] ?? 0,
      sections: p.sections,
      // 항목이 어느 교재 줄에서 왔는지(srcTitle)로 그 줄의 목차를 찾아 붙임. 없으면 null → 서버는 제안을 만들지 않음
      items: (interp?.items ?? []).map((it, i) => {
        const row = (jeongsiMake2?.books?.[code]?.rows ?? []).find(r => it.srcTitle && normTitle(r.title) === it.srcTitle)
        return { ...it, itemKey: it.itemKey ?? `${code}-${i + 1}`, toc: row?.toc ?? null }
      }),
    };
  });
    return {
      today: todayStr(),
      dayMinutes: jeongsiMake3?.dayMinutes ?? {},
      offWeekdays: jeongsiMake3?.offWeekdays ?? [],
      offRanges: jeongsiMake3?.offRanges ?? [],
      subjects,

      // 레벨테스트 학습 제안 반영 여부
      appliedData: {
          levelTest: jeongsiMake1?.levelTest === true
      },

      // 반영할 과목별 학년 및 학습 범위
      levelTestSelection:
          jeongsiMake1?.levelTest === true
              ? jeongsiMake1?.levelTestSelection ?? {}
              : {}
    };
  };

  // [다음 · 초안 확인]: 6번 학습 제안 → 5-A → 코드 배분 → 5-B를 서버에서 한 번에 돌린다
  const goDraft = async () => {
    if (draftLoading) return;
    setDraftError('');
    const body = buildDraftBody();
    const key = JSON.stringify(body);
    if (jeongsiMake5?.key === key && jeongsiMake5?.result) {   // 입력이 지난번과 같으면 다시 만들지 않는다
      navigate('/jeongsiPlaner/make/draft');
      return;
    }
    setDraftLoading(true);
    try {
      const res = await kaxios(token, setToken).post('/jeongsiPlaner/draft', body);
      if (!res.data || !Array.isArray(res.data.days)) throw new Error('초안 응답 모양이 이상해요');
      setJeongsiMake5({ key, result: res.data });
      navigate('/jeongsiPlaner/make/draft');
    } catch (err) {
      console.log(err);
      setDraftError('초안을 만들지 못했어요. 다시 눌러 주세요.');
    } finally {
      setDraftLoading(false);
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
                과목별 플랜을 확인해요
              </h1>
              <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
                <span className="cm-qicon">?</span>
                이용 방법
              </button>
            </div>
            <p>과목마다 교재별 범위와 구간별 흐름을 확인해요 · 과목별 플랜은 만들 때만 보여요</p>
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
            <div className="cm-stepcircle cm-on">3</div>
            <div style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 650 }}>일정·시간배분</div>
          </div>
          <div style={{ width: "46px", height: "1.5px", background: "var(--line)", margin: "13px 2px 0" }}></div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "74px", whiteSpace: "nowrap" }}>
            <div className="cm-stepcircle">4</div>
            <div style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 500 }}>초안 확인</div>
          </div>
        </div>
        {cards.length === 0 && (
          <div className="cm-card cm-muted">만든 플랜이 없어요. 이전 단계에서 다시 진행해 주세요.</div>
        )}
        {cards.map(it => (
          <div key={it.code} className="cm-card">
            <div className="cm-flex-between">
              <div>
                <span className="cm-dot" style={{ background: it.meta.color }}></span>
                <b style={{ fontSize: "16px" }}>{it.meta.name}</b>
                <span className="cm-badge" style={{ marginLeft: "6px" }}>주 {fmtHours(it.weeklyMinutes / 60)}h · {it.ratioPct}%</span>
              </div>
              <span>
                <span className="cm-muted" style={{ fontSize: "12.5px" }}>{it.viewed ? "확인했어요 ✓" : "아직 안 봤어요"}</span>
              </span>
            </div>
            <div style={{ margin: "10px 0", display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {it.tags.map((t, ti) => (
                <span key={ti} className="cm-badge cm-badge-dark">{t}</span>
              ))}
            </div>
            <button className="cm-btn cm-sm cm-primary" onClick={() => navigate(`/jeongsiPlaner/make/subject/${it.code}`)}>{it.meta.name} 플랜 보기</button>
          </div>
        ))}
        {cards.length > 0 && (
          <div style={{ background: "var(--info-bg)", borderRadius: "12px", padding: "12px 14px", fontSize: "12.5px", color: "var(--muted)", margin: "14px 0" }}>
            전체 플랜 기간 {fmtMD(allStart)} ~ {fmtMD(allEnd)} · 주 {fmtHours(totalMinutes / 60)}시간 · 아직 안 본 과목 {unseen}개 · 확인하면 이 내용으로 초안을 만들어요
          </div>
        )}
        {draftError && <div style={{ color: "#d64545", fontSize: "12.5px", marginBottom: "8px", textAlign: "right" }}>{draftError}</div>}
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button className="cm-btn cm-btn-outline" disabled={draftLoading} onClick={()=>{navigate("/jeongsiPlaner/make/time")}}>이전</button>
          <button className="cm-btn cm-primary" disabled={cards.length === 0 || draftLoading} onClick={goDraft}>다음 · 초안 확인</button>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {draftLoading && (
        <AiWaiting jeongsi title="초안을 만들고 있어요" desc="날짜별 할 일을 나누고 확인할 점을 정리하고 있어요"
          steps={['날짜별 할 일 나누기', '하루 시간에 맞추기', '확인할 점 정리하기']} estSec={20} />
      )}
    </>
  );
}