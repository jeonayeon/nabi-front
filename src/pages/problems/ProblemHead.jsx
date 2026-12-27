import './problemFlow.css';
import SubjectBadge from '../../components/common/SubjectBadge';
import { useNavigate } from 'react-router-dom';

/**
 * 문제풀이 공통 머리 — 내신 · 정시(수능) · 일반이 제목·설명만 달라요
 * kind: 'naesin' | 'jeongsi' | 'general'
 */
export const KIND_INFO = {
  naesin: { title: '학교 시험 문제풀이', desc: '내신 · 내신 시험 범위에 맞춰 풀어요', limitNote: '플랜에 연결된 문제는 횟수 제한 없이 풀 수 있어요' },
  jeongsi: { title: '수능·모의고사 문제풀이', desc: '기출 유형에 맞춰 풀어요', limitNote: '플랜에 연결된 문제는 횟수 제한 없이 풀 수 있어요' },
  general: { title: '일반 문제풀이', desc: '어떤 문제든 바로 올려요', limitNote: '채점을 시작하면 이번 달 사용 횟수 1개를 써요 · 이번 달 7/50개 사용' },
};

/** 문제풀이 주소 만들기 — sub: 'today' | 'upload' | '/recognition/1' | '/results/1' … (번호는 더미) */
export function problemUrl(kind, sub) {
  const base = `/problems/${kind}`;
  if (sub === 'today') return kind === 'general' ? base : `${base}/today`;
  if (sub === 'upload') return kind === 'general' ? `${base}/upload` : `${base}/upload/1`;
  return base + sub;
}

export default function ProblemHead({ kind = 'naesin', onGuide }) {
  const navigate = useNavigate();
  const info = KIND_INFO[kind];
  return (
    <div className="cm-pagehead">
      <div className="ph-main">
        <div className="ph-top">
          <span className="cm-badge ph-chip">문제풀이</span>
          {kind !== 'general' && (
            <div className="cm-back-link" onClick={() => navigate(problemUrl(kind, 'today'))}>← 오늘의 할 일로</div>
          )}
        </div>
        <div className="ph-row">
          <h1 style={{ marginTop: '8px' }}>
            <span className="cm-icon">
              <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M15 4l5 5L9 20H4v-5z" />
                <path d="M15 4l5 5L9 20H4v-5zM13 6l5 5" />
              </svg>
            </span>
            {info.title}
          </h1>
          <button className="cm-helpbtn" onClick={onGuide}>
            <span className="cm-qicon">?</span>
            이용 방법
          </button>
        </div>
        <p>{info.desc}</p>
      </div>
    </div>
  );
}

export function ProblemSteps({ step, kind, subject }) {
  return (
    <div className="problem-step-card">

      <ol
        className="cs-flow-line"
        data-kind={kind}
        aria-label="문제풀이 진행 단계"
        style={{
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          margin: "0"
        }}
      >
        {['문제 업로드', '인식 결과 확인', '채점 결과'].map((label, i) => (
          <li
            key={label}
            aria-current={step === i ? 'step' : undefined}
            data-done={step > i}
          >
            {i > 0 && (
              <span className="cs-flow-arrow" aria-hidden="true">
                →
              </span>
            )}

            <span className="cs-no">
              {step > i ? '✓' : i + 1}
            </span>

            {label}
          </li>
        ))}
      </ol>

    </div>
  );
}
