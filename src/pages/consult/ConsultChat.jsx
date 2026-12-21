// useState  - 화면에 보여 줄 값을 담아 두는 상자 (답변, 로딩 중인지 등)
// useEffect - 화면이 처음 열릴 때 한 번 실행할 일 (답변 불러오기)
// useRef    - 화면이 다시 그려져도 값이 유지되는 메모장 (요청을 이미 보냈는지 기억)

import { useState, useEffect, useRef, createContext, useContext } from 'react'; // [목표 별] createContext · useContext 추가
import { useParams, useNavigate } from 'react-router-dom'; // useParams - 주소창의 /consult/3 에서 3(상담 번호)을 꺼내는 도구
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import PremiumLock from '../../components/common/PremiumLock';
import AiWaiting from '../../components/common/AiWaiting'; // [상담 로딩] 추가: AI 기다리는 동안 보여 주는 공통 로딩창
import usePremium from '../../components/consult/usePremium'; // [프리미엄 잠금] 추가: 서버(/premium/check)에서 멤버십 확인
import useConsultCredit from '../../components/consult/useConsultCredit'; // [입시 크레딧] 추가: 크레딧 금액 · 남은 크레딧
import ConsultCreditNotice from '../../components/consult/ConsultCreditNotice'; // [입시 크레딧] 추가: 크레딧 안내 카드 (레벨테스트와 같은 모양)

/**
 * 입시 상담 채팅 (상담 목록·AI 대화)
 * URL: /consult/:consultNum
 * 정의서: 아연_입시컨설팅 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* [목표 별] 추가: 판정 표 대학 이름 옆 별 버튼 - 누르면 마이페이지 목표 학교에 넣거나 뺌
   - 표가 여러 컴포넌트(요약 팝업, 표 묶음, 대화 말풍선)에 흩어져 있어서
     목표 목록과 누르는 함수를 props로 하나하나 넘기지 않고 Context(공용 상자)로 한 번에 나눠 줌
   - 값은 ConsultChat 맨 아래 return에서 <GoalStarCtx.Provider>로 넣어 줌 */
const GoalStarCtx = createContext(null);
// 같은 학교인지 - 띄어쓰기만 빼고 비교 (서버와 같은 방법)
const sameName = (a, b) => (a ?? '').replace(/ /g, '') === (b ?? '').replace(/ /g, '');
function GoalStar({ univ, major }) {
  const ctx = useContext(GoalStarCtx);
  if (!ctx || !univ) return null; // 목표를 아직 못 불러왔으면 안 그림
  const on = ctx.goals.some((g) => sameName(g.univ, univ) && sameName(g.major, major));
  const busy = ctx.busy === `${univ}|${major}`; // 이 학교를 저장하는 중
  const label = on ? '내 목표에서 빼기' : '내 목표에 담기';
  return (
    <button type="button" className={`cs-star${on ? ' cm-on' : ''}`} title={label} aria-label={`${univ} ${major ?? ''} ${label}`}
      aria-pressed={on} disabled={busy} onClick={() => ctx.toggle(univ, major)}>
      {on ? '★' : '☆'}
    </button>
  );
}

/* [상담 로딩] 추가: AI 답변을 기다리는 동안 말풍선 안에 보여 주는 "쓰는 중" 표시
   - 점 3개가 차례로 통통 튀는 애니메이션(타이핑 표시) + 지금 하고 있는 일 + 지난 시간
   - steps: 단계 문구. estSec 동안 고르게 넘어가고, 마지막 단계는 끝날 때까지 머묾
   - estSec: 보통 걸리는 시간(초) / timeText(sec): 시간 안내 문구를 만드는 함수 (없으면 "N초 지났어요"만)
   - 화면에 나타난 순간부터 초를 셈 */
// [상담 로딩 디자인] 수정: 글자 세 줄(지금 단계 · 설명 · 지난 시간) → 머리(점 3개 + 제목 + 0:10) · 진행 막대 · 단계 체크리스트 · 안내 한 줄
//   끝난 단계 ✓ · 지금 단계 강조 · 남은 단계 흐리게 → 몇 단계 중 어디쯤인지 한눈에
//   진행 막대는 보통 걸리는 시간(estSec) 기준, 다 차지 않게 95%에서 멈춤 (실제로 끝나야 사라짐)
function Thinking({ title, steps, estSec, hint }) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    const t0 = Date.now();
    const id = setInterval(() => setSec(Math.floor((Date.now() - t0) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);
  const cur = Math.min(steps.length - 1, Math.floor(sec / (estSec / steps.length))); // 지금 단계 번호
  const pct = Math.min(95, Math.round((sec / estSec) * 100));
  const clock = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  return (
    <div className="cs-think" role="status" aria-live="polite">
      <div className="cs-think-head">
        <span className="cs-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <b className="cs-think-title">{title}</b>
        <span className="cs-think-clock" aria-label={`${sec}초 지났어요`}>{clock}</span>
      </div>
      <div className="cs-think-bar" aria-hidden="true"><i style={{ width: `${pct}%` }}></i></div>
      <ol className="cs-think-steps">
        {steps.map((t, i) => (
          <li key={i} className={i < cur ? 'cs-done' : i === cur ? 'cs-now' : ''}>
            <span className="cs-think-mark" aria-hidden="true">{i < cur ? '✓' : ''}</span>
            {t}
          </li>
        ))}
      </ol>
      {hint && <p className="cs-think-hint">{typeof hint === 'function' ? hint(sec) : hint}</p>}
    </div>
  );
}

// [상담 로딩] 추가: 첫 답변 기다릴 때 단계 문구 - 실제 기록(AI 입시 호출) 평균 약 1분, 길면 2분 넘게 걸림
// [상담 로딩 디자인] 수정: 체크리스트로 보여서 문장 → 짧은 이름
const REPORT_STEPS = [
  '학생부 · 내신 · 모의고사 성적 불러오기',
  '희망 학과에 맞는 대학 · 전형 찾기',
  '합격 데이터와 비교해서 학교마다 판정',
  '판정 표와 상담 답변 정리',
];
// [상담 로딩 시간] 수정: 1분 → 넉넉히 1분 40초 기준 (학교가 많으면 더 걸림)
const reportTime = (sec) => (sec < 100
  ? '보통 1분 40초 정도 걸려요 · 학교가 많으면 조금 더 걸릴 수 있어요'
  : '학교가 많아서 조금 더 걸리고 있어요 · 곧 끝나요');

// [상담 로딩] 추가: 이어지는 질문에 답 기다릴 때 단계 문구
const SEND_STEPS = [
  '질문 읽기',
  '지금까지 상담 내용 · 성적 다시 보기',
  '답변 쓰기',
];

/* [정시 반영 비율] 추가 → 다시 수정: 칩 · 글자가 줄마다 섞여 어색하던 것 → 모든 줄을 같은 글자 형식으로
   - " · " 앞이 비율, 뒤와 괄호 안은 아래 작은 설명 줄
   - "국31 수38 탐31" → "국 31 · 수 38 · 탐 31" (과목 흐리게, 숫자 굵게)
   - "국수 우수순 … 또는 …"처럼 복잡하면 글자 그대로, "또는"에서 줄 나눔 */
const REFLECT_TOKEN = /^(국|수|영|탐|한)(\d+(?:\.\d+)?)%?$/;
function ReflectView({ text }) {
  if (!text) return null;
  const parts = String(text).split(/\s+·\s+/);
  let main = parts[0];
  const notes = parts.slice(1);
  main = main.replace(/\(([^)]*)\)/g, (_, inner) => { notes.unshift(inner); return ''; }).trim();
  const tokens = main.split(/\s+/).filter(Boolean);
  const simple = tokens.length > 0 && tokens.every((t) => REFLECT_TOKEN.test(t));
  return (
    <div className="cs-reflect">
      {simple ? (
        <div className="cs-reflect-main">
          {tokens.map((t, i) => {
            const [, subj, num] = t.match(REFLECT_TOKEN);
            return (
              <span key={i} className="cs-reflect-item">
                {i > 0 && <span className="cs-reflect-dot">·</span>}
                <span className="cs-reflect-subj">{subj}</span><b>{num}</b>
              </span>
            );
          })}
        </div>
      ) : (
        <div className="cs-reflect-main">
          {main.split(/\s+또는\s+/).map((seg, i) => (
            <div key={i}>{i > 0 && <span className="cs-reflect-subj">또는 </span>}{seg}</div>
          ))}
        </div>
      )}
      {notes.length > 0 && <div className="cs-reflect-note">{notes.join(' · ')}</div>}
    </div>
  );
}

/* [정시 표 정리] 추가: "환산 백분위 94.1" · "백분위 99(추정)" → 숫자만 크게 (단위는 머리글에)
   숫자가 없으면 글자 그대로 */
function scoreParts(v) {
  const m = String(v ?? '').match(/^(.*?)(\d+(?:\.\d+)?)(.*)$/);
  return m ? { label: m[1].trim(), num: m[2], rest: m[3].trim() } : { label: '', num: String(v ?? ''), rest: '' };
}

/* ---------- 더미 데이터 ---------- */
// 첫 화면 추천 질문 - 첫 답변(report)은 suggest를 안 주니까 상담 종류별로 기본값을 둠
const DEFAULT_SUGGEST = {
  SUSI: ['교과랑 종합 중 뭐가 더 유리해?', '비슷한 학과 더 찾아줘', '수능최저 맞출 수 있을까?'],
  JEONGSI: ['가·나·다군 어떻게 나누는 게 좋아?', '비슷한 학과 더 찾아줘', '어떤 과목을 올리면 제일 유리해?'],
};
const LI_LIST = [
  { no: "1", title: "상담 고르기", desc: "왼쪽 목록에서 지난 상담을 골라 이어서 물어봐요." },
  { no: "2", title: "이어서 물어보기", desc: "아래 입력창이나 추천 질문으로 학교 · 전형을 더 물어봐요." },
  { no: "3", title: "상담 끝내기", desc: "끝내면 최종 요약이 만들어지고 로드맵에 쓸 수 있어요." },
];
const CHIP_LIST_M = [
  { on: true, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: false, chip: "기타" },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 상담 기록, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>상담 기록, 이렇게 써요</h2>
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

/* 팝업: AI 오류 신고 ✕ 어떤 점이 틀렸나요? 하나만 골라 주세요 채점 오류  */
function ReportModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="AI 오류 신고" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>AI 오류 신고</h2>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack">
            <div className="cm-field">
              <span className="cm-label">
                어떤 점이 틀렸나요?{' '}
                <span className="cm-tiny cm-muted">하나만 골라 주세요</span>
              </span>
              <div className="cm-chips">
                {CHIP_LIST_M.map((it, i) => (
                  <button key={i} className={`cm-chip cm-sm${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
                ))}
              </div>
            </div>
            <div className="cm-field">
              <label htmlFor="rp-detail">
                자세히 알려 주세요{' '}
                <span className="cm-tiny cm-muted">선택</span>
              </label>
              <textarea className="cm-input" placeholder="예: ◇◇대 수능 최저는 3개 합 7인데 6으로 나와요" />
            </div>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-dark" type="button">신고하기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 상담을 끝낼까요? - 끝내기 누르면 요약 만드는 동안 버튼 잠금 */
function EndPlanModal({ onClose, onEnd, ending, endErr, credit }) { // [입시 크레딧] credit: 크레딧 정보 (요약 금액 · 남은 크레딧)
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="상담을 끝낼까요?" aria-modal="true" className="cm-modal cm-sm" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>상담을 끝낼까요?</h2>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button"
           disabled={ending} onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <p className="cm-small">지금까지 대화를 모아 최종 요약을 만들어요.</p>
          <p className="cm-tiny cm-muted" style={{ marginTop: "6px" }}>끝낸 상담에는 더 질문할 수 없어요 · 요약은 이 상담에서 언제든 다시 볼 수 있고, 로드맵 만들 때 쓰여요.</p>
          {/* [입시 크레딧] 추가: 요약 크레딧 안내 */}
          <ConsultCreditNotice compact title="상담 요약" required={credit?.summary} credit={credit} />
          {/* 실패 문구 */}
          {endErr &&
            <p className="cm-tiny cm-red" style={{ marginTop: "6px" }}>{endErr}</p>}
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button"
            disabled={ending} onClick={onClose}>계속 상담하기</button>
          <button className="cm-btn cm-dark" type="button" disabled={ending} onClick={onEnd}>
            {ending ? '요약 만드는 중...' : '끝내고 요약 보기'}
          </button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 최종 상담 요약 - 기준 성적 · 목표 · 성적 분석 · 대학별 판정 · 세특/노력 방향 */
// [요약 읽기 편하게] 추가: 방향 한 줄 - "수학: …"처럼 앞에 영역 이름이 있으면 그 부분만 굵게
function DirLine({ line }) {
  const m = String(line).match(/^([^:：]{1,12})[:：]\s*(.*)$/);
  return (
    <li className="cs-sum-li">
      {m ? <><b>{m[1]}</b> {m[2]}</> : line}
    </li>
  );
}

function SummaryModal({ summary, endedAt, turnCnt, baseChips, goalChips, type, onRoadmap, onClose }) {
  // [요약 읽기 편하게] 추가
  //  - 성적 분석: 긴 한 문단 → 문장마다 한 줄
  //  - 판정 표: 정시면 "전형" → "군", 수능 최저가 전부 비어 있으면 그 칸을 뺌
  //  - 아래 두 칸: 정시는 세특이 없어서 "영역별 공부 방향" · "지원 전략"으로 이름을 바꿈
  const isJeongsi = type === 'JEONGSI';
  const analysisLines = String(summary.scoreAnalysis ?? '')
    .split(/(?<=[요다]\.)\s+/).map((t) => t.trim()).filter(Boolean);
  const verdicts = summary.univVerdict ?? [];
  const showMin = verdicts.some((it) => it.minRule && it.minRule !== '-');
  const methodLabel = isJeongsi || (verdicts.length > 0 && verdicts.every((it) => /^[가나다]군$/.test(it.method ?? ''))) ? '군' : '전형';
  // "2026-12-16T10:51:23" → "12월 16일 10:51"
  const d = endedAt ? new Date(endedAt) : null;
  const endText = d
    ? `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    : '';

  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="최종 상담 요약" aria-modal="true" className="cm-modal cm-lg" role="dialog"
        style={{ width: "min(800px, 94vw)", maxWidth: "none" }}>
        <div className="cm-modal-head">
          <div>
            <h2>최종 상담 요약</h2>
            <p className="cm-desc">대화 {turnCnt}번을 모두 요약했어요 · {endText}</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack">
            {/* 1. 기준 성적 - 상담 종류 · 내신 */}
            {baseChips.length > 0 && (
              <div>
                <h4 style={{ margin: "0px 0px 6px" }}>기준 성적</h4>
                <div className="cm-row" style={{ gap: "6px" }}>
                  {baseChips.map((c, i) => <span key={i} className="cm-tag">{c}</span>)}
                </div>
              </div>
            )}

            {/* 2. 목표 - 희망 계열 · 학교 · 학과 */}
            {goalChips.length > 0 && (
              <div>
                <h4 style={{ margin: "0px 0px 6px" }}>목표 · 희망 계열 · 학교 · 학과</h4>
                <div className="cm-row" style={{ gap: "6px" }}>
                  {goalChips.map((c, i) => <span key={i} className="cm-tag">{c}</span>)}
                </div>
              </div>
            )}

            {/* 3. 성적 분석 */}
            {summary.scoreAnalysis && (
              <div>
                <h4 style={{ margin: "0px 0px 6px" }}>성적 분석</h4>
                <ul className="cs-sum-list">
                  {analysisLines.map((t, i) => <li key={i} className="cs-sum-li">{t}</li>)}
                </ul>
              </div>
            )}

            {/* 4. 대학별 판정 - 대학 · 학과 / 전형 / 판정 / 수능 최저 */}
            {summary.univVerdict?.length > 0 && (
              <div>
                <h4 style={{ margin: "0px 0px 6px" }}>대학별 판정</h4>
                <div className="cm-tablebox" style={{ overflowX: "auto" }}>
                  <table>
                    <thead>
                      <tr>
                        <th>대학 · 학과</th>
                        <th>{methodLabel}</th>
                        <th>판정</th>
                        {showMin && <th>수능 최저</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {summary.univVerdict.map((it, i) => (
                        <tr key={i}>
                          <td style={{ whiteSpace: "nowrap" }}>
                            {/* [목표 별] 추가: 이름 앞 별 버튼 */}
                            <GoalStar univ={it.univ} major={it.major} />
                            <b>{it.univ} {it.major}</b></td>
                          <td className="cm-small" style={{ whiteSpace: "nowrap" }}>
                            {it.method}</td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <span className={`cm-verdict ${VERDICT_CLASS[it.verdict] ?? ''}`}>{verdictText(it.verdict)}</span>
                          </td>
                          {showMin && <td className="cm-small">{it.minRule || '-'}</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 5. 세특 방향 · 노력 방향 - 두 칸 나란히 */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div className="cm-hint-box cs-sum-box">
                <h4>{isJeongsi ? '영역별 공부 방향' : '세특 방향'}</h4>
                <ul className="cs-sum-list">
                  {(summary.seteukDirection ?? []).map((line, i) => <DirLine key={i} line={line} />)}
                </ul>
              </div>
              <div className="cm-hint-box cs-sum-box">
                <h4>{isJeongsi ? '지원 전략' : '노력 방향'}</h4>
                <ul className="cs-sum-list">
                  {(summary.effortDirection ?? []).map((line, i) => <DirLine key={i} line={line} />)}
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="cm-modal-foot">
          <span className="cm-grow"></span>
          <button className="cm-btn" type="button" onClick={onRoadmap}>로드맵 만들러 가기</button>
          <button className="cm-btn cm-primary" type="button" onClick={onClose}>닫기</button>
        </div>
      </section>
    </div>
    </>
  );
}

// 판정 글자 → 배지 색 class (표 그릴때 사용)
// [판정 3단계] 수정: 소신 삭제 → 안정 · 적정 · 상향. 예전 상담에 남은 "소신"은 상향으로 보여 줌
const VERDICT_CLASS = { '안정': 'cm-v-safe', '적정': 'cm-v-fit', '상향': 'cm-v-up', '소신': 'cm-v-up' };
const verdictText = (v) => (v === '소신' ? '상향' : v);
// 전형 code → 화면 글자
const TRACK_LABEL = { GYOGWA: '교과', JONGHAP: '종합', NONSUL: '논술' };
const FIELD_LABEL = {
  HUMANITIES: '인문 계열', SOCIAL: '사회 계열', NATURAL: '자연 계열', ENGINEERING: '공학 계열',
  MEDICAL: '의약 계열', EDUCATION: '교육 계열', ARTS: '예체능 계열',
};

// "2026-12-11T00:35:12" → "12월 11일"
const dayText = (s) => {
  if (!s) return '';
  const d = new Date(s); // 날짜로 바꾸기
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
};


// 한 줄 안의 **굵게** → 굵게 바꾸기, <b>로 바꿔 줌
// "**결론**이에요" → ["", "결론", "이에요"] 로 쪼개짐 → 홀수 번째(1)가 ** 안쪽 글자
const boldText = (line) =>
  line.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 === 1 ? <b key={i}>{part}</b> : part));

// 요약 글을 세 부분으로 나눔
// first: 첫 줄(결론) / body: 중간 줄들 / last: 마지막 마무리 인사("더 궁금한 ~")
const splitAnswer = (text) => {
  const lines = (text ?? '').split('\n').filter((line) => line.trim());
  const rest = lines.slice(1);
  // 마지막 줄이 "- " 목록이 아니면 마무리 인사로 봄
  const hasLast = rest.length > 0 && !rest[rest.length - 1].startsWith('- ');
  return {
    first: lines[0] ?? '',
    body: hasLast ? rest.slice(0, -1) : rest,
    last: hasLast ? rest[rest.length - 1] : '',
  };
};

// 한 줄 그리기 - "- "로 시작하면 들여쓴 목록, 아니면 문단
const AnswerLine = ({ line }) =>
  line.startsWith('- ')
    ? <p style={{ paddingLeft: "12px" }}>· {boldText(line.slice(2))}</p>
    : <p>{boldText(line)}</p>;


// 수능 최저 칸 - 교과 종합 논술 표가 같이 사용
// 기준 글자를 보여주고, 충족/미충족일때만 아래 근거 붙임
const MinCell = ({ row }) => (
  // width - 다른 칸이 길어도 이 칸이 좁아져서 글자가 세로로 쌓이지 않게 폭 고정
  <td className="cm-small" style={{ width: "170px", minWidth: "140px" }}>
    {row.minRule}
    {(row.minMet === '충족' || row.minMet === '미충족') && (
      <div className={row.minMet === '충족' ? 'cm-green' : 'cm-red'}>
        <b>{row.minMet}</b>{' '}{row.minDetail}
      </div>
    )}
  </td>
);

// 전형별 표 묶음 - 첫 답변(report)이랑 채팅 답변이 같이 씀
// tables: [{track, title, rows}, ...]  없는 전형은 안 그림
const TableBlock = ({ tables }) => {
  const tableOf = (track) => (tables ?? []).find((t) => t.track === track) ?? null;
  const gyogwa = tableOf('GYOGWA');
  const jonghap = tableOf('JONGHAP');
  const nonsul = tableOf('NONSUL');
  const jeongsi = tableOf('JEONGSI');
  // [정시 표 정리] 추가: 내 점수 단위 - 모든 줄이 같으면(예: "환산 백분위") 머리글에 한 번만, 다르면 줄마다
  const jsUnits = new Set((jeongsi?.rows ?? []).map((r) => scoreParts(r.myScore).label));
  const jsUnit = jsUnits.size === 1 ? [...jsUnits][0] : '';

  return (
    <>
      {/* 학생부교과 표 - 상담에서 교과 골랐을 때만 */}
      {gyogwa && (
        <>
          <h4 style={{ marginTop: "22px" }}>
            학생부교과{' '}
            <small>내신 중심 · 서류 평가가 있는 대학은 세특도 봐요</small>
          </h4>
          <div className="cm-tablebox" style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th>대학 · 학과</th>
                  <th>판정</th>
                  <th>평가 방식</th>
                  <th>내신 (70% 컷)</th>
                  <th>수능 최저</th>
                </tr>
              </thead>
              <tbody>
                {gyogwa.rows.map((it, i) => (
                  <tr key={i}>
                    {/* 1. 학교 + 학과, 아래 전형 이름 */}
                    <td>
                      {/* [목표 별] 추가: 이름 앞 별 버튼 */}
                      <GoalStar univ={it.univ} major={it.major} />
                      <b>{it.univ}</b>{' '}{it.major}
                      <div className="cm-tiny cm-muted">{it.method}</div>
                    </td>
                    {/* 2. 판정 */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className={`cm-verdict ${VERDICT_CLASS[it.verdict] ?? ''}`}>{verdictText(it.verdict)}</span>
                    </td>
                    {/* 3. 평가 방식 - 길면 줄바꿈, 너무 좁아지지 않게 최소 폭 */}
                    <td className="cm-small" style={{ minWidth: "110px" }}>{it.evalWay}</td>
                    {/* 4. 70% 컷 / 아래 여유·부족 - "약 2.2등급(추정)"이 안 꺾이게 */}
                    <td className="cm-small" style={{ whiteSpace: "nowrap" }}>
                      {it.naesinCut}
                      <div className="cm-tiny cm-muted">{it.naesinGapText}</div>
                    </td>
                    {/* 5. 수능 최저 */}
                    <MinCell row={it} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* 학생부 종합 표 */}
      {jonghap && (
        <>
          <h4 style={{ marginTop: "22px" }}>
            학생부종합{' '}
            <small>세특 · 창체 + 내신</small>
          </h4>
          <div className="cm-tablebox" style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th>대학 · 학과</th>
                  <th>판정</th>
                  <th>세특 연결도</th>
                  <th>내신 (합격자 범위)</th>
                  <th>수능 최저</th>
                </tr>
              </thead>
              <tbody>
                {jonghap.rows.map((it, i) => (
                  <tr key={i}>
                    {/* 1. 학교 + 학과, 아래 전형 이름 */}
                    <td>
                      {/* [목표 별] 추가: 이름 앞 별 버튼 */}
                      <GoalStar univ={it.univ} major={it.major} />
                      <b>{it.univ}</b>{' '}{it.major}
                      <div className="cm-tiny cm-muted">{it.method}</div>
                    </td>
                    {/* 2. 판정 - 다른 표들이랑 같은 자리 */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className={`cm-verdict ${VERDICT_CLASS[it.verdict] ?? ''}`}>{verdictText(it.verdict)}</span>
                    </td>
                    {/* 3. 세특 연결도 - 높음은 진한 배지, 보통·낮음은 점선 / 아래 근거 활동 */}
                    <td className="cm-small">
                      <span className={`cm-badge ${it.seteukLevel === '높음' ? 'cm-b-ok' : 'cm-b-dash'}`}>{it.seteukLevel}</span>
                      <div className="cm-tiny cm-muted">{it.seteukReason}</div>
                    </td>
                    {/* 4. 합격자 내신 범위 / 아래 내 위치 */}
                    <td className="cm-small">
                      {it.naesinRange}
                      <div className="cm-tiny cm-muted">{it.naesinPos}</div>
                    </td>
                    {/* 5. 수능 최저 */}
                    <MinCell row={it} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* 정시 표 */}
      {jeongsi && (
        <>
          <h4 style={{ marginTop: "22px" }}>
            정시{' '}
            <small>모의고사 점수 기준</small>
          </h4>
          {/* [정시 표 정리] 수정: 칸 너비 고정(colgroup) · 점수는 숫자만 크게 · 차이는 여유(초록)/부족(빨강) 색 */}
          <div className="cm-tablebox" style={{ overflowX: "auto" }}>
            <table className="cs-js-table">
              <colgroup>
                <col style={{ width: "26%" }} />
                <col style={{ width: "13%" }} />
                <col style={{ width: "31%" }} />
                <col style={{ width: "16%" }} />
                <col style={{ width: "14%" }} />
              </colgroup>
              <thead>
                <tr>
                  <th>대학 · 학과</th>
                  <th>판정</th>
                  <th>수능 반영 비율 (%)</th>
                  {/* 점수 단위(예: 환산 백분위)가 모든 줄에서 같으면 머리글에 한 번만 */}
                  <th>내 점수 / 컷{jsUnit && <div className="cs-score-sub" style={{ fontWeight: 400 }}>{jsUnit}</div>}</th>
                  <th>차이</th>
                </tr>
              </thead>
              <tbody>
                {jeongsi.rows.map((it, i) => {
                  const my = scoreParts(it.myScore);
                  const cut = scoreParts(it.cutInfo);
                  const gap = String(it.gapText ?? '');
                  return (
                  <tr key={i}>
                    {/* 1. 학교 이름 한 줄 · 아래 학과 + 군 배지 */}
                    <td className="cs-univ-cell">
                      <div className="cs-univ-name">
                        {/* [목표 별] 추가: 이름 앞 별 버튼 */}
                        <GoalStar univ={it.univ} major={it.major} />
                        <b>{it.univ}</b>
                      </div>
                      <div className="cs-univ-sub">
                        {it.major}
                        {it.gun && <span className="cs-gun">{it.gun}군</span>}
                      </div>
                    </td>
                    {/* 2. 판정 */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className={`cm-verdict ${VERDICT_CLASS[it.verdict] ?? ''}`}>{verdictText(it.verdict)}</span>
                    </td>
                    {/* 3. 수능 반영 비율 */}
                    <td><ReflectView text={it.reflect} /></td>
                    {/* 4. 내 점수 (굵게) / 아래 컷 - 단위(환산 백분위 등)는 작게 */}
                    <td className="cs-score-cell">
                      <div><b className="cs-score-num">{my.num}</b>{my.rest && <span className="cs-score-sub"> {my.rest}</span>}</div>
                      <div className="cs-score-sub">컷 {cut.num}{cut.rest}{!jsUnit && my.label && ` · ${my.label}`}</div>
                    </td>
                    {/* 5. 차이 - 여유 초록 · 부족 빨강 */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className={gap.includes('부족') ? 'cs-gap-minus' : gap.includes('여유') ? 'cs-gap-plus' : ''}>{gap}</span>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* 논술표 */}
      {nonsul && (
        <>
          <h4 style={{ marginTop: "22px" }}>
            논술{' '}
            <small>논술 실력은 알 수 없어서 수능 최저 · 수학 등급으로 판정했어요</small>
          </h4>
          <div className="cm-tablebox" style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th>대학 · 학과</th>
                  <th>판정</th>
                  <th>평가 방식</th>
                  <th>논술 유형 · 시험</th>
                  <th>수능 최저</th>
                </tr>
              </thead>
              <tbody>
                {nonsul.rows.map((it, i) => (
                  <tr key={i}>
                    <td>
                      {/* [목표 별] 추가: 이름 앞 별 버튼 */}
                      <GoalStar univ={it.univ} major={it.major} />
                      <b>{it.univ}</b>{' '}{it.major}
                      <div className='cm-tiny cm-muted'>{it.method}</div>
                    </td>
                    {/* 등급 범위 */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className={`cm-verdict ${VERDICT_CLASS[it.verdict] ?? ''}`}>{verdictText(it.verdict)}</span>
                    </td>
                    <td className='cm-small'>{it.evalWay}</td>
                    {/* "수리논술 · 수능 후", 아래 작게 경쟁률(알 때만) · 포인트 */}
                    <td className='cm-small'>
                      {it.examType} · {it.examTiming}
                      <div className='cm-tiny cm-muted'>
                        {it.compRate && it.compRate !== '확인 필요' ? `${it.compRate} · ` : ''}{it.point}
                      </div>
                    </td>
                    <MinCell row={it} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
};

  // 대화 말풍선 하나
  // onReport: 오류 신고 버튼을 눌렀을 때 실행할 함수
  const ChatMsg = ({m, onReport}) =>
    m.role === 'USER' ? (
      <div className="cs-bubble-me">{m.content}</div>
    ) : (
      <div className="cs-ai-row">
        <span className="cs-ai-av">AI</span>
        <div className="cs-ai-msg">
        {/*  답변 글 */}
        {(m.content ?? '').split('\n').filter((line) => line.trim())
          .map((line, j) => <AnswerLine key={j} line={line} />)}
        {/* 표가 있으면 표도 출력 */}
        {m.tables?.length > 0 && <TableBlock tables={m.tables} />}

        {/* AI 답변 아래 오류 신고 버튼 */}
        <div className="cm-row" style={{
          justifyContent: "flex-end",
          borderTop: "1px dashed var(--cm-line)",
          paddingTop: "8px"
        }}>
          <button className='cm-ulink cm-tiny' type='button' onClick={onReport}>
            ⚑ AI 오류 신고
          </button>
        </div>                      
      </div>
    </div>
  );



// 더미 — 헤더 정보 API의 membership으로 바꾸세요
// [프리미엄 잠금] 수정: 더미 `const IS_PREMIUM = true;` 삭제 → 컴포넌트 안에서 usePremium() 으로 서버 값을 받아 씀

export default function ConsultChat() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const navigate = useNavigate();

  const { consultNum } = useParams();;

  const [token, setToken] = useAtom(tokenAtom);
  const premium = usePremium(); // [프리미엄 잠금] 추가: null(확인 중) | true(프리미엄) | false(잠금)
  const { credit, reload: reloadCredit } = useConsultCredit(premium); // [입시 크레딧] 추가: 대화 · 요약 금액, 남은 크레딧

  // [목표 별] 추가: 내 목표 학교 목록 [{univ, major}] - 별을 채울지 정할 때 씀 (null = 아직 못 불러옴)
  const [goals, setGoals] = useState(null);
  const [goalBusy, setGoalBusy] = useState(''); // 저장 중인 학교 "학교|학과" - 두 번 눌리는 것 막기
  useEffect(() => {
    kaxios(token, setToken).get('/mypage/goal')
      .then((res) => {
        // univ는 JSON 글자로 옴 → 배열로 바꿈 (목표가 없으면 빈 배열)
        try { setGoals(JSON.parse(res.data?.univ || '[]')); } catch { setGoals([]); }
      })
      .catch(() => setGoals([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // 별 누름 - 서버가 넣었으면 true, 뺐으면 false 를 돌려줌 → 화면 목록도 똑같이 바꿈
  const toggleGoal = (univ, major) => {
    setGoalBusy(`${univ}|${major}`);
    kaxios(token, setToken).post('/mypage/goal/univ/toggle', { univ, major })
      .then((res) => {
        setGoals((prev) => {
          const rest = (prev ?? []).filter((g) => !(sameName(g.univ, univ) && sameName(g.major, major)));
          return res.data === true ? [...rest, { univ, major }] : rest;
        });
      })
      .catch(() => alert('목표 학교를 저장하지 못했어요 · 잠시 후 다시 눌러 주세요'))
      .finally(() => setGoalBusy(''));
  };

  // 답변 담아두는 상자 → 받은 답변 {answer, tables} - 처음엔 없음(null)
  const [report, setReport] = useState(null); 
  // 불러오는 중인지 - 들어오자마자 부르니까 처음부터 true
  const [loading, setLoading] = useState(true);
  // 에러 문구 - 없으면 빈 글자
  const [err, setErr] = useState('');

  // 상담 상세
  const [detail, setDetail] = useState(null);

  // 이어지는 대화 내용 [{turnNo, role, content, tables}, ...]
  const [messages, setMessages] = useState([]);

  // 채팅
  const [input, setInput] = useState(''); // 입력창 글자
  const [sending, setSending] = useState(false); // 답 기다리는 중
  const [chatErr, setChatErr] = useState(''); // 보내기 실패 문구
  const [suggest, setSuggest] = useState([]); // 추천 질문 - 상세 불러오면 상담 종류에 맞게 채움

  // 질문 보내기 - text가 있으면 그걸(추천 칩), 없으면 입력창 글자를
  const send = (text) => {
    const q = (text ?? input).trim();
    // 빈질문, 이미 보내는 중, 첫 답변 없으면 안보냄
    if(!q || sending || loading || err || ended) return;

    // 1. 내 말풍선 화면에 먼저 추가 (턴 번호 = 마지막 + 1)
    const nextTurn = (messages.length > 0 ? messages[messages.length - 1].turnNo : 1) + 1;
    setMessages((prev) => [...prev, {turnNo: nextTurn, role: 'USER', content: q, tables: [] }]);
    setInput('');
    setChatErr('');
    setSending(true);

    // 2. 백 호출
    kaxios(token, setToken).post(`/consult/chat/${consultNum}`,
      {question: q}, { timeout: 120000 })
      .then((res) => {
      // 3. AI 말풍선 추가
      setMessages((prev) => [...prev, {
        turnNo: res.data.turnNo,
        role: 'ASSISTANT', 
        content: res.data.answer,
        tables: res.data.tables ?? []
      }]);

        // AI가 추천 질문을 안 줬으면 지금 상담 종류의 기본 질문
        setSuggest(res.data.suggest?.length
          ? res.data.suggest
          : (DEFAULT_SUGGEST[detail?.type] ?? DEFAULT_SUGGEST.SUSI));}).catch((err) => {
      console.log("채팅 오류", err);
      // 실패하면 백이 저장도 취소, 화면에서도 말풍선 제거
      setMessages((prev) => prev.slice(0, -1));
      setInput(q);
      // [입시 크레딧] 크레딧 부족 · 사용 불가면 서버 문구 (다른 크레딧 화면과 같은 방식, 실패하면 백이 차감한 걸 돌려줌)
      setChatErr(err.response?.data?.message || '답변을 받지 못했어요 · 다시 보내 주세요');
    }).finally(() => { setSending(false); reloadCredit(); });
  };


  // 왼쪽 목록
  // [{consultId, title, type, createdAt, endedAt}]
  const [list, setList] = useState([]);
  const [tab, setTab] = useState('ALL'); // 전체 SUSI JEONGSI

  // 탭이 바뀔 때마다 목록 다시 받기
  useEffect(() => {
    if(!token) return;
    if(premium !== true) return; // [프리미엄 잠금] 추가: 프리미엄일 때만 불러옴 - 잠금(false) · 확인 중(null)이면 서버가 403으로 막아서 요청 안 보냄
    kaxios(token, setToken).get('/consult/list', {
      params: tab === 'ALL' ? {} : {type: tab},
    }).then((res) => setList(res.data ?? []))
    .catch((err) => console.log('상담 목록 오류', err));
  }, [token, tab, premium]); // [프리미엄 잠금] premium 추가


  // 상담 끝내기
  const [ending, setEnding] = useState(false); // 요약 만드는 중
  const [endErr, setEndErr] = useState('');
  const ended = !!detail?.endedAt; // 끝난 상담인지

  const endConsult = () => {
    if(ending || sending || loading) return; // [상담 끝내기 잠금] 답하는 중이면 안 끝냄
    setEnding(true);
    setEndErr('');

    // 요약 만드는 데 오래 걸림
    kaxios(token, setToken).post(`/consult/end/${consultNum}`, null, {
      timeout: 0
    }).then((res) => {
      // 화면 상세에 끝난 시간 요약 넣기 ended가 true 되면 입력창 바뀜
      setDetail((prev) => ({...prev, endedAt: res.data.endedAt, summary: res.data.summary}));
      // 왼쪽 목록에도 끝남 표시
      setList((prev) => prev.map((it) =>
        String(it.consultId) === consultNum ? {...it, endedAt: res.data.endedAt} : it));
      // 끝내기 팝업 닫고 바로 요약 팝업
      setModal('SummaryModal');
    }).catch((err) => {
      console.log('상담 끝내기 오류', err);
      // 409인데 문구가 없으면 "만드는 중", 문구가 있으면 크레딧 부족(서버 문구)
      setEndErr(err.response?.status === 409 && !err.response?.data?.message
          ? '요약을 만드는 중이에요 · 잠시 기다려 주세요'
          : err.response?.data?.message || '요약을 만들지 못했어요 · 다시 시도해 주세요'); // [입시 크레딧] 부족이면 서버 문구
    }).finally(() => { setEnding(false); reloadCredit(); });
  };


  // 상담 상세 불러오기
  // [내 말풍선 사라짐] 수정: 로그인 토큰이 새로 바뀌면(답 기다리는 1분 사이 자동 갱신) 이 effect가 다시 돌면서
  //   서버 목록으로 messages를 덮어씀 → 아직 저장 확정 전인 내 질문 말풍선이 지워지고 AI 답만 붙던 것
  //   → 상담 하나당 한 번만 불러옴 (다른 상담으로 바뀔 때만 다시)
  const detailFor = useRef(null);
  useEffect(() => {
    if(!token) return;
    if(premium !== true) return; // [프리미엄 잠금] 추가: 프리미엄일 때만 불러옴 - 잠금(false) · 확인 중(null)이면 서버가 403으로 막아서 요청 안 보냄
    if(detailFor.current === consultNum) return; // [내 말풍선 사라짐] 이미 불러온 상담이면 다시 안 부름
    detailFor.current = consultNum;
    kaxios(token, setToken).get(`/consult/detail/${consultNum}`)
      .then((res) => {
        setDetail(res.data);
        setMessages(res.data?.messages ?? []);
        // 상담 종류(SUSI/JEONGSI)에 맞는 기본 추천 질문, 혹시 type이 없으면 수시 것
        setSuggest(DEFAULT_SUGGEST[res.data.type] ?? DEFAULT_SUGGEST.SUSI);
      }).catch((err) => {
        console.log("상담 상세 오류", err);
        detailFor.current = null; // 실패하면 다음에 다시 불러오게
      });
  }, [token, consultNum, premium]); // [프리미엄 잠금] premium 추가

  // 마지막으로 답변 요청 보낸 상담 번호 - 같은 상담으로 두 번 보내는 거 막기 (돈 두 번 방지)
  const called = useRef(null);

  // 대화 영역 - 새 말풍선이 생기면 이 상자 안에서 맨 아래로 스크롤
  const bodyRef = useRef(null);
  useEffect(() => {
    const el = bodyRef.current;
    if(el) el.scrollTop = el.scrollHeight;
  },[messages.length, sending, report]);

  // 화면 들어오면 답변 불러오기
  useEffect(() => {
    if(!token) return;
    if(premium !== true) return; // [프리미엄 잠금] 추가: 프리미엄일 때만 불러옴 - 잠금(false) · 확인 중(null)이면 서버가 403으로 막아서 요청 안 보냄
    //   (called 기록보다 먼저 막아야, 프리미엄 확인이 끝난 뒤 다시 실행될 때 답변을 정상으로 부름)
    if(called.current === consultNum) return; // 이미 보냈으면 또 안보냄
    called.current = consultNum;

    // 다른 상담으로 바뀌었으니 이전 답변 지우고 로딩부터
    setReport(null);
    setErr('');
    setLoading(true);

    // tries - 몇 번째 다시 묻는 중인지 - 409일때 늘어남
    const load = (tries) => {
      // 답변 만드는데 오래걸림, 이 요청만 3분까지 기다림
      kaxios(token, setToken).post(`/consult/report/${consultNum}`, null, { timeout: 0 })
        .then((res) => { // 받은 {answer, tables} 저장
          setReport(res.data); 
          if(res.data?.title) {
            setList((prev) => prev.map((it) =>
            String(it.consultId) === consultNum ? {...it, title: res.data.title } : it));
          }
          setLoading(false);
          reloadCredit(); // [입시 크레딧] 시작 금액이 빠졌으니 남은 크레딧 새로
        }).catch((err) => {
          // 409 - 다른 요청이 이미 만드는 중 → 5초 뒤에 다시 물어봄.
          // [입시 크레딧] 크레딧 부족도 409라서, 문구(message)가 없는 409만 "만드는 중"
          if(err.response?.status === 409 && !err.response?.data?.message && tries < 36) {
            setTimeout(() => load(tries + 1), 5000);
            return; // 로딩 문구는 그대로 둠
          }          
          console.log('상담 답변 오류', err);
          // [입시 크레딧] 크레딧 부족 · 사용 불가면 서버 문구 + 다시 여는 안내 (실패라 차감은 안 됨)
          setErr(err.response?.data?.message
            ? `${err.response.data.message} · 크레딧이 충전되면 이 상담을 다시 열어 주세요`
            : '답변을 만들지 못했어요 · 새로고침해서 다시 시도해 주세요');
          setLoading(false);
        });
      };
      load(0);
    }, [token, consultNum, premium]); // [프리미엄 잠금] premium 추가


  // 요약 글 나누기 - 답변 없으면 null
  const ans = report ? splitAnswer(report.answer) : null; 
  
  // 상단 제목 - report에서 온 게 있으면 그거(AI 제목), 없으면 상세의 제목
  const title = report?.title || detail?.title || '';

  // 상단 부분
  // 배지 - 수시/정시, 전형
  const topBadge = !detail ? ''
    : detail.type === 'SUSI'
      ? ['수시', ...(detail.tracks ?? []).map((c) => TRACK_LABEL[c]).filter(Boolean)].join(' · ')
      : '정시';

  // 내신 등급
  const topInfo = !detail ? ''
    : detail.type === 'SUSI' && detail.naesinAvg != null
      ? `내신 ${Number(detail.naesinAvg).toFixed(2)}등급`
      : '';
  
  // 목표 줄
  const target = detail?.target ?? {};
  // 없이 상담이면 학교 안 보임
  const goalUniv = target.useGoal ? (target.univ ?? []) : [];

  // 요약 팝업 - 기준 성적 칩 ("수시 · 학생부교과 · 학생부종합", "내신 2.10")
  const TRACK_FULL = { GYOGWA: '학생부교과', JONGHAP: '학생부종합', NONSUL: '논술' };
  const summaryBase = !detail ? [] : [
    detail.type === 'SUSI'
      ? ['수시', ...(detail.tracks ?? []).map((c) => TRACK_FULL[c]).filter(Boolean)].join(' · ')
      : '정시',
    ...(detail.type === 'SUSI' && detail.naesinAvg != null ? [`내신 ${Number(detail.naesinAvg).toFixed(2)}`] : []),
  ];
  // 요약 팝업 - 목표 칩 (희망 계열 + 학교 학과)
  const summaryGoal = [
    ...(target.fields ?? []).map((code) => FIELD_LABEL[code] ?? code),
    ...goalUniv.map((u) => [u.univ, u.major].filter(Boolean).join(' ')),
  ];

  // [프리미엄 잠금] 추가: 멤버십 확인이 끝나기 전에는 아무것도 안 그림 (잠금 화면이 깜빡이지 않게)
  //   ※ 모든 훅(useState·useEffect 등) 뒤에 있어야 해서 여기(return 바로 위)에 둠
  if (premium === null) return null;

  // [프리미엄 잠금] 수정: locked={!IS_PREMIUM} → locked={!premium} (프리미엄이 아니면 잠금 카드가 뜸)
  return (
    // [프리미엄 잠금] 추가: 잠금 카드 색을 족보처럼 맞추려고 바깥을 화면 틀(cm-root cs-area cm-screen)로 감쌈
    //   잠금 카드는 감싼 틀의 포인트 색(--cm-pt)을 따라감 → 족보와 같은 코랄색 + 같은 카드 모양
    //   (감싸지 않으면 틀 바깥이라 앱 기본 주황색에 카드 글씨 크기 · 체크 표시 색이 달라짐)
    <div className="cm-root cs-area cm-screen">
    {/* [목표 별] 추가: 안쪽 모든 판정 표의 별 버튼이 목표 목록 · 누르는 함수를 여기서 받음 */}
    <GoalStarCtx.Provider value={goals ? { goals, busy: goalBusy, toggle: toggleGoal } : null}>
    <PremiumLock locked={!premium} title="입시 컨설팅">
        <div className="cm-root cs-area cm-screen">
          <div className="cm-container cm-mid cm-main">
            <div className="cm-page-head">
              <div className="cm-crumb">입시 컨설팅</div>
              <div className="cm-ph-title">
                <span className="cm-ph-icon">
                  <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <path className="cm-i-fill" d="M4 5h16v11H9l-5 4z" />
                    <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
                  </svg>
                </span>
                <h1>상담 기록</h1>
                <button className="cm-guide-btn" data-page="CONSULT_CHAT" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">지난 상담을 다시 보고 이어서 물어볼 수 있어요 · 상담을 끝내면 최종 요약이 만들어져요</p>
            </div>
            <div className="cs-chat-shell">
              <aside className="cs-chat-side">
                {/* 새 상담 */}
                <a className="cm-btn cm-dark cm-block"
                  onClick={() => navigate('/consult/setup')}>+ 새 상담</a>
                
                {/* 탭 - 누르면 tab 바뀌고 useEffect가 목록 다시 받음 */}
                <div className="cm-seg" role="tablist">
                  {[['ALL', '전체'], ['SUSI', '수시'], ['JEONGSI', '정시']]
                    .map(([code, label]) => (
                      <button key={code} aria-selected={tab === code} role="tab" type="button"
                         className={tab === code ? 'cm-on' : ''}
                         onClick={() => setTab(code)}>{label}</button>
                    ))}
                </div>
                {/* 상담 목록 */}
                <div style={{
                  maxHeight: "480px",
                  overflowY: "auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  scrollbarWidth: "none", // 스크롤바 숨기기 - 자리도 안 차지해서 항목이 안 밀림
                }}>
                  {list.length === 0 ? (
                    <div className="cm-empty-box cm-tiny" style={{ padding: "18px 8px" }}>
                      {tab === 'SUSI' ? '수시 ' : tab === 'JEONGSI' ? '정시 ' : ''}상담이 아직 없어요
                    </div>
                  ) : list.map((it) => (
                    <a key={it.consultId}
                      className={`cs-item${String(it.consultId) === consultNum ? ' cm-on' : ''}`}
                      style={{ textDecoration: "none", color: "inherit", cursor: "pointer"}}
                      onClick={() => navigate(`/consult/${it.consultId}`)}>
                      <span className="cm-tiny cm-muted">
                        {dayText(it.createdAt)} · {it.type === 'SUSI' ? '수시' : '정시'}
                        {it.endedAt && ' · 끝남'}</span>
                      <b style={{ fontSize: "13.5px" }}>{it.title}</b>
                    </a>
                  ))}
                </div>
              </aside>

              <section className="cs-chat-main">
                <div className="cs-chat-top">
                  {/* 상담 제목 */}
                  {title && <b style={{ fontSize: "16px" }}>{title}</b>}
                  {/* 끝난 상담이면 오른쪽에 배지 + 요약 팝업 버튼 */}
                  {ended && (
                    <div className="cm-row" style={{ gap: "8px", marginLeft: "auto" }}>
                      <span className="cm-badge cm-b-dash">끝난 상담</span>
                      {detail?.summary && (
                        <button className="cm-btn cm-sm cm-primary" type="button"
                          onClick={() => setModal('SummaryModal')}>최종 요약 보기</button>
                      )}
                    </div>
                  )}
                </div>
                {/* [상단 칩 디자인] 수정: 작은 이름표 + 테두리 태그가 따로 놀던 것 → 묶음마다 연한 칸 하나 [이름 | 값]
                      목표 학교가 여러 곳이면 한 칸 안에 "·"로 이어 붙임 (칸 수가 줄어 한 줄에 잘 들어감) */}
                <div className="cs-chat-goal">
                  {/* 상담 종류 */}
                  {topBadge && (
                    <span className="cs-ctx"><span className="cs-ctx-k">상담</span><span className="cs-ctx-v">{topBadge}</span></span>
                  )}

                  {/* 고교 유형 - 값이 있을 때만 (없으면 AI는 일반고로 판단) */}
                  {detail?.schoolType && (
                    <span className="cs-ctx"><span className="cs-ctx-k">고교</span><span className="cs-ctx-v">{detail.schoolType}</span></span>
                  )}

                  {/* 내신 - 수시이고 값 있을 때만 */}
                  {detail?.type === 'SUSI' && detail?.naesinAvg != null && (
                    <span className="cs-ctx"><span className="cs-ctx-k">내신</span><span className="cs-ctx-v">{Number(detail.naesinAvg).toFixed(2)}등급</span></span>
                  )}

                  {/* 희망 계열 */}
                  {(target.fields ?? []).length > 0 && (
                    <span className="cs-ctx">
                      <span className="cs-ctx-k">희망 계열</span>
                      <span className="cs-ctx-v">{target.fields.map((code) => FIELD_LABEL[code] ?? code).join(' · ')}</span>
                    </span>
                  )}

                  {/* 목표 학교 */}
                  {goalUniv.length > 0 && (
                    <span className="cs-ctx">
                      <span className="cs-ctx-k">목표 학교</span>
                      <span className="cs-ctx-v">
                        {goalUniv.map((u, i) => (
                          <span key={i} className="cs-ctx-univ">
                            {u.univ && <b>{u.univ}</b>}
                            {u.major && <span style={{ marginLeft: u.univ ? "4px" : 0 }}>{u.major}</span>}
                          </span>
                        ))}
                      </span>
                    </span>
                  )}

                  {/* 계열도 학교도 없으면 - 같은 형식으로 */}
                  {detail && (target.fields ?? []).length === 0 && goalUniv.length === 0 && (
                    <span className="cs-ctx"><span className="cs-ctx-k">목표</span><span className="cs-ctx-v">없이 상담</span></span>
                  )}
                </div>

                  {/* 내 질문 - 질문 없이 시작한 상담이면 말풍선 안 그림 */}
                  <div className="cs-chat-body" ref={bodyRef}
                    style={{
                      paddingTop: "20px",
                      maxHeight: "640px",
                      overflowY: "auto",
                      scrollbarWidth: "thin",                       // 스크롤바 얇게
                      scrollbarColor: "var(--cm-line) transparent", // 막대는 테두리 색, 바탕은 투명
                      scrollbarGutter: "stable",                    // 스크롤바 자리를 미리 비워 둠 → 생겨도 말풍선이 안 밀림
                    }}>
                  {detail?.question && (
                    <div className="cs-bubble-me">{detail.question}</div>
                  )}
                  {/* 첫답변 */}
                  <div className="cs-ai-row">
                    <span className="cs-ai-av">AI</span>
                    {/* [로딩 말풍선 너비] 수정: 기다리는 동안엔 말풍선을 꽉 채우지 않고 오른쪽 여유 (cs-ai-wait) */}
                    <div className={`cs-ai-msg${loading ? ' cs-ai-wait' : ''}`}>
                      {loading ? (
                        // 1. 불러오는 중 - 1분 넘게 걸림, 기다리라고 안내
                        // [상담 로딩] 수정: 한 줄 글자 → 점 3개 애니메이션 + 단계별 문구 + 지난 시간
                        <Thinking title="AI가 첫 상담 답변을 만들고 있어요" steps={REPORT_STEPS} estSec={100} hint={reportTime} />
                      ) : err ? (
                        // 2. 실패
                        <p className="cm-red">{err}</p>
                      ) : (
                        // 3. 성공 - 요약 표
                        <>
                          {/* 결론 - 박스로 맨 위에 */}
                          <div className="cm-hint-box" style={{ marginBottom: "10px" }}>{boldText(ans.first)}</div>
                          {/* 핵심 목록 */}
                          {ans.body.map((line, i) => <AnswerLine key={i} line={line} />)}

                          {/* 전형별 표 */}
                          <TableBlock tables={report.tables} />

                          {/* 마무리 인사 - 표를 다 본 다음에 */}
                          {ans.last && <p>{boldText(ans.last)}</p>}
                      
                        </>
                      )}
                    </div>
                  </div>

                    {/* 이어지는 대화 - 전부, 대화 영역 안에서 스크롤 */}
                    {messages.map((m, i) => <ChatMsg key={i} m={m} onReport={() => setModal('ReportModal')} />)}       
                    {/* 답 기다리는 동안 */}
                    {sending && (
                      <div className="cs-ai-row">
                        <span className="cs-ai-av">AI</span>
                        <div className="cs-ai-msg cs-ai-wait">{/* [로딩 말풍선 너비] 오른쪽 여유 */}
                          {/* [상담 로딩] 수정: "답변을 쓰는 중이에요..." → 점 3개 애니메이션 + 단계별 문구 + 지난 시간 */}
                          <Thinking title="답변을 쓰고 있어요" steps={SEND_STEPS} estSec={30} />
                        </div>
                      </div>                      
                    )}
                </div>

                <div className="cs-chat-input">
                  {ended ? (
                    // 끝난 상담
                    <p className="cm-small cm-muted">끝난 상담이에요 · 더 물어보려면 왼쪽 [+ 새 상담]으로 시작해 주세요</p>                    
                  ) : (
                    <>
                      {/* 추천 질문 누르면 바로 보내기 */}
                      <div className="cm-row" style={{ gap: "6px" }}>
                        <span className="cm-tiny cm-muted">추천 질문</span>
                        {suggest.map((q, i) => (
                          <button key={i} className="cm-chip cm-sm" type="button"
                            disabled={sending || loading}
                            onClick={() => send(q)}>{q}</button>
                        ))}
                      </div>
                      {/* 입력창 - 엔터로도 가능 */}
                      <div className="cm-row cm-nowrap">
                        <input className="cm-input" placeholder="성적, 학교, 전형에 대해 물어보세요"
                          value={input} onChange={(e) => setInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && send()}
                          disabled={sending || loading} />
                        <button className="cm-btn cm-dark" type="button"
                          disabled={sending || loading || !input.trim()} onClick={() => send()}>
                            {sending ? '보내는 중' : '보내기'}
                          </button>
                      </div>
                      {chatErr && <p className='cm-tiny cm-red'>{chatErr}</p>}
                      {/* [입시 크레딧] 추가: 대화 크레딧 안내 - 질문마다 보이는 자리라 카드 대신 한 줄
                            (시작 · 요약 · 로드맵은 레벨테스트와 같은 카드, 대화만 가볍게)
                            표가 나오면 학교별 검색까지 해서 더 듦 → 표 있는 금액으로 먼저 확인하고, 없으면 차이를 돌려줌 */}
                      {credit?.chat != null && (
                        <p className="cm-tiny cm-muted" style={{ margin: 0 }}>
                          질문 1번 <b className="lt-credit-amount">{credit.chat}C</b>
                          {' · '}판정 표가 나오면 <b className="lt-credit-amount">{credit.chatTable}C</b>
                          {' · '}보유 {credit.remaining?.toLocaleString('ko-KR')}C
                          {credit.remaining < credit.chatTable && (
                            <span className="cm-red">{' · '}크레딧이 부족해요. 이용권 및 크레딧 잔액을 확인해 주세요.</span>
                          )}
                        </p>
                      )}

                      {/* [상담 끝내기 잠금] 추가: AI가 답하는 중(첫 답변 loading · 이어지는 답 sending)에는 못 누르게
                            - 답이 오기 전에 끝내면 마지막 질문 · 답이 요약에 안 들어감 */}
                      <div className="cm-row" style={{ justifyContent: "flex-end", alignItems: "center" }}>
                        {(sending || loading) && (
                          <span className="cm-tiny cm-muted">답변이 끝나면 상담을 끝낼 수 있어요</span>
                        )}
                        <button className="cm-btn cm-sm cm-primary" type="button"
                        disabled={sending || loading}
                        onClick={() => setModal('EndPlanModal')}>상담 끝내기</button>
                      </div>                    
                    </>
                  )}
                </div>
              </section>
            </div>
          </div>
          {/* 요약 팝업 - 판정 색 CSS가 cs-area 안에서만 먹어서 root 안에서 그림 */}
          {modal === 'SummaryModal' && detail?.summary &&
            <SummaryModal summary={detail.summary} endedAt={detail.endedAt}
              turnCnt={(detail.question ? 1 : 0) + messages.filter((m) => m.role === 'USER').length}
              baseChips={summaryBase} goalChips={summaryGoal} type={detail.type}
              onRoadmap={() => navigate('/consult/roadmap')}
              onClose={() => setModal(null)} />}
        </div>
        {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
        {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
        {/* [요약 로딩 배경] 수정: 요약 만드는 동안(ending)엔 끝내기 팝업을 숨김 - 로딩창 뒤에 흐릿하게 비쳐 빛나 보이던 것
              실패하면 ending이 풀리면서 끝내기 팝업이 오류 문구와 함께 다시 보임 */}
        {modal === 'EndPlanModal' && !ending &&
          <EndPlanModal credit={credit} onClose={() => !ending && setModal(null)}
            onEnd={endConsult} ending={ending} endErr={endErr} />}
        {/* [상담 로딩] 추가: 상담을 끝내고 요약을 만드는 동안(ending) 화면 전체를 덮는 로딩창
              - 끝내기 팝업보다 위에 뜸 (로딩창 z-index 2000 > 팝업 100)
              - 40초 기준으로 단계 문구가 넘어가고, 마지막 단계는 끝날 때까지 머묾
              - 끝나면 원래대로 요약 팝업이 열리고, 실패하면 끝내기 팝업에 오류 문구가 보임 */}
        {ending && (
          <AiWaiting
            variant="overlay"
            title="AI가 상담 내용을 요약하고 있어요"
            desc="끝나면 요약을 바로 보여 드려요 · 창을 닫지 마세요"
            steps={["상담 대화 정리", "학생부 · 성적 다시 확인", "지원 가능 학교 · 판정 정리", "요약 만들기"]}
            estSec={40}
          />
        )}
    </PremiumLock>
    </GoalStarCtx.Provider>
    {/* [프리미엄 잠금] 추가: 아래 </div> = 위 화면 틀 닫기 */}
    </div>
  );
}