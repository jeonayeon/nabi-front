// useState  - 화면에 보여 줄 값을 담아 두는 상자 (답변, 로딩 중인지 등)
// useEffect - 화면이 처음 열릴 때 한 번 실행할 일 (답변 불러오기)
// useRef    - 화면이 다시 그려져도 값이 유지되는 메모장 (요청을 이미 보냈는지 기억)

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; // useParams - 주소창의 /consult/3 에서 3(상담 번호)을 꺼내는 도구
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import PremiumLock from '../../components/common/PremiumLock';

/**
 * 입시 상담 채팅 (상담 목록·AI 대화)
 * URL: /consult/:consultNum
 * 정의서: 아연_입시컨설팅 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
// 첫 화면 추천 질문 - 첫 답변(report)은 suggest를 안 주니까 상담 종류별로 기본값을 둠
const DEFAULT_SUGGEST = {
  SUSI: ['교과랑 종합 중 뭐가 더 유리해?', '비슷한 학과 더 찾아줘', '수능최저 맞출 수 있을까?'],
  JEONGSI: ['가·나·다군 어떻게 나누는 게 좋아?', '비슷한 학과 더 찾아줘', '어떤 과목을 올리면 제일 유리해?'],
};
const LI_LIST = [
  { no: "1", title: "상담 고르기", desc: "왼쪽 목록에서 지난 상담을 골라 이어서 물어봐요." },
  { no: "2", title: "목표로 등록", desc: "답변 표에서 마음에 드는 학교를 목표로 바로 등록해요." },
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
            <p className="cm-hint-box">신고한 답변과 그때 쓴 기준 성적이 함께 전송돼요 · 확인되면 알림으로 알려 드려요</p>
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
function EndPlanModal({ onClose, onEnd, ending, endErr }) {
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
function SummaryModal({ summary, endedAt, turnCnt, baseChips, goalChips, onRoadmap, onClose }) {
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
                <p className="cm-small">{summary.scoreAnalysis}</p>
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
                        <th>전형</th>
                        <th>판정</th>
                        <th>수능 최저</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.univVerdict.map((it, i) => (
                        <tr key={i}>
                          <td style={{ whiteSpace: "nowrap" }}><b>{it.univ} {it.major}</b></td>
                          <td className="cm-small" style={{ whiteSpace: "nowrap" }}>
                            {it.method}</td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <span className={`cm-verdict ${VERDICT_CLASS[it.verdict] ?? ''}`}>{it.verdict}</span>
                          </td>
                          <td className="cm-small">{it.minRule || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 5. 세특 방향 · 노력 방향 - 두 칸 나란히 */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div className="cm-hint-box">
                <b>세특 방향</b>
                <ul style={{ margin: "6px 0px 0px", paddingLeft: "18px" }}>
                  {(summary.seteukDirection ?? []).map((line, i) => <li key={i} className="cm-small">{line}</li>)}
                </ul>
              </div>
              <div className="cm-hint-box">
                <b>노력 방향</b>
                <ul style={{ margin: "6px 0px 0px", paddingLeft: "18px" }}>
                  {(summary.effortDirection ?? []).map((line, i) => <li key={i} className="cm-small">{line}</li>)}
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
const VERDICT_CLASS = { '안정': 'cm-v-safe', '적정': 'cm-v-fit', '소신': 'cm-v-try', '상향': 'cm-v-up' };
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
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {gyogwa.rows.map((it, i) => (
                  <tr key={i}>
                    {/* 1. 학교 + 학과, 아래 전형 이름 */}
                    <td>
                      <b>{it.univ}</b>{' '}{it.major}
                      <div className="cm-tiny cm-muted">{it.method}</div>
                    </td>
                    {/* 2. 판정 */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className={`cm-verdict ${VERDICT_CLASS[it.verdict] ?? ''}`}>{it.verdict}</span>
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
                    {/* 6. 목표로 등록 */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button className="cm-btn cm-xs" type="button">목표로 등록</button>
                    </td>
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
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {jonghap.rows.map((it, i) => (
                  <tr key={i}>
                    {/* 1. 학교 + 학과, 아래 전형 이름 */}
                    <td>
                      <b>{it.univ}</b>{' '}{it.major}
                      <div className="cm-tiny cm-muted">{it.method}</div>
                    </td>
                    {/* 2. 판정 - 다른 표들이랑 같은 자리 */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className={`cm-verdict ${VERDICT_CLASS[it.verdict] ?? ''}`}>{it.verdict}</span>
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
                    {/* 6. 목표로 등록 */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button className="cm-btn cm-xs" type="button">목표로 등록</button>
                    </td>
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
            <small>모의고사 점수 기준 · 실제 수능 점수로 다시 확인해 주세요</small>
          </h4>
          <div className="cm-tablebox" style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th>대학 · 학과</th>
                  <th>판정</th>
                  <th>반영 비율</th>
                  <th>내 점수 / 컷</th>
                  <th>차이</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {jeongsi.rows.map((it, i) => (
                  <tr key={i}>
                    {/* 1. 학교 + 학과, 군 */}
                    <td>
                      <b>{it.univ}</b>{' '}{it.major}
                      <div className="cm-tiny cm-muted">{it.gun}군</div>
                    </td>
                    {/* 2. 판정 */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className={`cm-verdict ${VERDICT_CLASS[it.verdict] ?? ''}`}>{it.verdict}</span>
                    </td>
                    {/* 3. 수능 반영 비율 */}
                    <td className="cm-small" style={{ whiteSpace: "nowrap" }}>
                      {it.reflect}</td>
                    {/* 4. 내 점수 / 아래 작년 컷 */}
                    <td className="cm-small" style={{ whiteSpace: "nowrap" }}>
                      {it.myScore}
                      <div className="cm-tiny cm-muted">컷 {it.cutInfo}</div>
                    </td>
                    {/* 5. 차이 */}
                    <td className="cm-small" style={{ whiteSpace: "nowrap" }}>
                      {it.gapText}</td>
                    {/* 6. 목표로 등록 */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button className="cm-btn cm-xs" type="button">목표로 등록</button>
                    </td>
                  </tr>
                ))}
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
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {nonsul.rows.map((it, i) => (
                  <tr key={i}>
                    <td>
                      <b>{it.univ}</b>{' '}{it.major}
                      <div className='cm-tiny cm-muted'>{it.method}</div>
                    </td>
                    {/* 등급 범위 */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className={`cm-verdict ${VERDICT_CLASS[it.verdict] ?? ''}`}>{it.verdict}</span>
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
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button className="cm-btn cm-xs" type="button">목표로 등록</button>
                    </td>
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
  const ChatMsg = ({m}) =>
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
        </div>                      
      </div>
    )



// 더미 — 헤더 정보 API의 membership으로 바꾸세요
const IS_PREMIUM = true; 

export default function ConsultChat() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const navigate = useNavigate();

  const { consultNum } = useParams();;

  const [token, setToken] = useAtom(tokenAtom);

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
      setChatErr('답변을 받지 못했어요 · 다시 보내 주세요');
    }).finally(() => setSending(false));
  };


  // 왼쪽 목록
  // [{consultId, title, type, createdAt, endedAt}]
  const [list, setList] = useState([]);
  const [tab, setTab] = useState('ALL'); // 전체 SUSI JEONGSI

  // 탭이 바뀔 때마다 목록 다시 받기
  useEffect(() => {
    if(!token) return;
    kaxios(token, setToken).get('/consult/list', {
      params: tab === 'ALL' ? {} : {type: tab},
    }).then((res) => setList(res.data ?? []))
    .catch((err) => console.log('상담 목록 오류', err));
  }, [token, tab]);


  // 상담 끝내기
  const [ending, setEnding] = useState(false); // 요약 만드는 중
  const [endErr, setEndErr] = useState('');
  const ended = !!detail?.endedAt; // 끝난 상담인지

  const endConsult = () => {
    if(ending) return;
    setEnding(true);
    setEndErr('');

    // 요약 만드는 데 오래 걸림
    kaxios(token, setToken).post(`/consult/end/${consultNum}`, null, {
      timeout: 180000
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
      setEndErr(err.response?.status === 409
          ? '요약을 만드는 중이에요 · 잠시 기다려 주세요'
          : '요약을 만들지 못했어요 · 다시 시도해 주세요');
    }).finally(() => setEnding(false));
  };


  // 상담 상세 불러오기
  useEffect(() => {
    if(!token) return;
    kaxios(token, setToken).get(`/consult/detail/${consultNum}`)
      .then((res) => {
        setDetail(res.data);
        setMessages(res.data?.messages ?? []);
        // 상담 종류(SUSI/JEONGSI)에 맞는 기본 추천 질문, 혹시 type이 없으면 수시 것
        setSuggest(DEFAULT_SUGGEST[res.data.type] ?? DEFAULT_SUGGEST.SUSI);
      }).catch((err) => console.log("상담 상세 오류", err));
  }, [token, consultNum]);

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
    if(called.current === consultNum) return; // 이미 보냈으면 또 안보냄
    called.current = consultNum;

    // 다른 상담으로 바뀌었으니 이전 답변 지우고 로딩부터
    setReport(null);
    setErr('');
    setLoading(true);

    // tries - 몇 번째 다시 묻는 중인지 - 409일때 늘어남
    const load = (tries) => {
      // 답변 만드는데 오래걸림, 이 요청만 3분까지 기다림
      kaxios(token, setToken).post(`/consult/report/${consultNum}`, null, { timeout: 180000 })
        .then((res) => { // 받은 {answer, tables} 저장
          setReport(res.data); 
          if(res.data?.title) {
            setList((prev) => prev.map((it) =>
            String(it.consultId) === consultNum ? {...it, title: res.data.title } : it));
          }
          setLoading(false);
        }).catch((err) => {
          // 409 - 다른 요청이 이미 만드는 중 → 5초 뒤에 다시 물어봄.
          if(err.response?.status === 409 && tries < 36) {
            setTimeout(() => load(tries + 1), 5000);
            return; // 로딩 문구는 그대로 둠
          }          
          console.log('상담 답변 오류', err);
          setErr('답변을 만들지 못했어요 · 새로고침해서 다시 시도해 주세요');
          setLoading(false);
        });
      };
      load(0);
    }, [token, consultNum]);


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

  return (
    <PremiumLock locked={!IS_PREMIUM} title="입시 컨설팅">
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
                <div className="cs-chat-goal">
                  {/* 묶음마다 같은 형식: 작은 이름표 + 태그 */}

                  {/* 상담 종류 */}
                  {topBadge && (
                    <>
                      <span className="cm-tiny cm-muted">상담</span>
                      <span className="cm-tag">{topBadge}</span>
                    </>
                  )}

                  {/* 고교 유형 - 값이 있을 때만 (없으면 AI는 일반고로 판단) */}
                  {detail?.schoolType && (
                    <>
                      <span className="cm-tiny cm-muted" style={{ marginLeft: "12px" }}>고교</span>
                      <span className="cm-tag">{detail.schoolType}</span>
                    </>
                  )}

                  {/* 내신 - 수시이고 값 있을 때만 */}
                  {detail?.type === 'SUSI' && detail?.naesinAvg != null && (
                    <>
                      <span className="cm-tiny cm-muted" style={{ marginLeft: "12px" }}>내신</span>
                      <span className="cm-tag">{Number(detail.naesinAvg).toFixed(2)}등급</span>
                    </>
                  )}

                  {/* 희망 계열 */}
                  {(target.fields ?? []).length > 0 && (
                    <>
                      <span className="cm-tiny cm-muted" style={{ marginLeft: "12px" }}>희망 계열</span>
                      {target.fields.map((code) => (
                        <span key={code} className="cm-tag">{FIELD_LABEL[code] ?? code}</span>
                      ))}
                    </>
                  )}

                  {/* 목표 학교 */}
                  {goalUniv.length > 0 && (
                    <>
                      <span className="cm-tiny cm-muted" style={{ marginLeft: "12px" }}>목표 학교</span>
                      {goalUniv.map((u, i) => (
                        <span key={i} className="cm-tag">
                          {u.univ && <b>{u.univ}</b>}
                          {u.major && (
                            <span style={{ marginLeft: u.univ ? "5px" : 0 }}>{u.major}</span>
                          )}
                        </span>
                      ))}
                    </>
                  )}

                  {/* 계열도 학교도 없으면 - 같은 형식으로 */}
                  {detail && (target.fields ?? []).length === 0 && goalUniv.length === 0 && (
                    <>
                      <span className="cm-tiny cm-muted" style={{ marginLeft: "12px" }}>목표</span>
                      <span className="cm-tag">없이 상담</span>
                    </>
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
                    <div className="cs-ai-msg">
                      {loading ? (
                        // 1. 불러오는 중 - 1분 넘게 걸림, 기다리라고 안내
                        <p className="cm-muted">학생부와 성적을 분석하는 중이에요 · 1분 정도 걸려요</p>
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

                          {/* 맨 아래 한 줄: 왼쪽 안내 문구, 오른쪽 오류 신고 */}
                          <div className="cm-row" style={{ justifyContent: "space-between", borderTop: "1px dashed var(--cm-line)", paddingTop: "8px" }}>
                            <span className="cm-tiny cm-muted">입결·수능최저는 AI 추정치예요 · 최신 모집요강을 꼭 확인해 주세요</span>
                            <button className="cm-ulink cm-tiny" type="button"
                            onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</button>
                          </div>                         
                        </>
                      )}
                    </div>
                  </div>

                    {/* 이어지는 대화 - 전부, 대화 영역 안에서 스크롤 */}
                    {messages.map((m, i) => <ChatMsg key={i} m={m} />)}       
                    {/* 답 기다리는 동안 */}
                    {sending && (
                      <div className="cs-ai-row">
                        <span className="cs-ai-av">AI</span>
                        <div className="cs-ai-msg">
                          <p className='cm-muted'>답변을 쓰는 중이에요...</p>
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

                      <div className="cm-row" style={{ justifyContent: "flex-end" }}>
                        <button className="cm-btn cm-sm cm-primary" type="button"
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
              baseChips={summaryBase} goalChips={summaryGoal}
              onRoadmap={() => navigate('/consult/roadmap')}
              onClose={() => setModal(null)} />}
        </div>
        {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
        {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
        {modal === 'EndPlanModal' &&
          <EndPlanModal onClose={() => !ending && setModal(null)}
            onEnd={endConsult} ending={ending} endErr={endErr} />}
    </PremiumLock>
  );
}