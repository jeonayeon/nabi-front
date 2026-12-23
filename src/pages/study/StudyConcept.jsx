import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import AiWaiting from '../../components/common/AiWaiting';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { selectAtom } from 'jotai/utils';
import MarkedText from '../../components/common/MarkedText';
import { creditShortText } from '../../components/planner/planCredit';

/**
 * 학습 1단계 · 개념 설명 (19번)
 * URL: /study/concept/:studyId
 * 정의서: 준수_학습 진행_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const STEP_LIST = [
  { n: "1", title: "선택지의 표현 방법 이름에 표시해요", desc: "직유, 반복, 대조, 시각적 심상처럼 용어를 먼저 표시해요" },
  { n: "2", title: "작품에서 그 표현을 찾아요", desc: "선택지가 말한 표현이 실제로 몇 행에 있는지 짚어 봐요" },
  { n: "3", title: "효과 설명이 맞는지 확인해요", desc: "표현은 맞는데 효과가 틀린 선택지를 지워요" },
];
const TRAPS_LIST = [
  { title: "효과가 틀림", text: "표현은 있는데 효과 설명이 작품과 달라요" },
  { title: "없는 표현", text: "작품에 없는 방법을 있다고 해요" },
  { title: "용어 혼동", text: "'~처럼'이 있으면 직유, 없으면 은유예요" },
];
const CHIP_LIST = [
  { chip: "직유랑 은유는 어떻게 달라요?" },
  { chip: "효과는 어떻게 확인해요?" },
  { chip: "다른 예시도 보여 줘" },
];
const STEP_LIST_SIMILAR = [
  { n: "1", title: "밑줄 친 말의 역할을 정해요", desc: "동사 자리인지, 준동사 자리인지 먼저 봐요" },
  { n: "2", title: "진짜 주어와 수를 맞춰요", desc: "수식어를 괄호로 묶고 주어를 찾아요" },
  { n: "3", title: "능동·수동, 시제를 확인해요", desc: "주어가 하는지, 당하는지 봐요" },
];
const CHIP_LIST_SIMILAR = [
  { chip: "진짜 주어는 어떻게 찾아요?" },
  { chip: "수동태는 언제 써요?" },
  { chip: "다른 예시도 보여 줘" },
];
const STEP_LIST_JOKBO = [
  { n: "1", title: "이차함수와 직선은 연립해요", desc: "두 식을 연립한 이차방정식의 판별식으로 만나는 점의 수를 정해요" },
  { n: "2", title: "구간이 있으면 꼭짓점 위치부터 봐요", desc: "꼭짓점이 구간 안인지 확인한 뒤 끝점의 값과 비교해요" },
  { n: "3", title: "근과 계수의 관계로 바꿔요", desc: "두 근의 합과 곱을 구한 뒤 식을 합과 곱으로 바꿔요" },
];
const TRAPS_LIST_JOKBO = [
  { title: "판별식 조건 혼동", text: "접하면 D = 0, 서로 다른 두 점에서 만나면 D > 0이에요" },
  { title: "구간 끝점만 보기", text: "꼭짓점이 구간 안이면 꼭짓점도 최대·최소 후보예요" },
  { title: "2αβ 빠뜨림", text: "α² + β² = (α + β)² − 2αβ 예요" },
];
const CHIP_LIST_JOKBO = [
  { chip: "변형 문제는 어떻게 만들었어요?" },
  { chip: "4단원을 왜 먼저 넣었어요?" },
  { chip: "다른 예시도 보여 줘" },
];
const CHIP_LIST_M = [
  { on: false, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: true, chip: "해설 오류" },
  { on: false, chip: "기타" },
];

/* 팝업: ✕ AI 오류 신고 국어 · 표현상 특징은 '무엇을 써서 어떤 효과를 냈 */
function ReportModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">국어 · 표현상 특징은 '무엇을 써서 어떤 효과를 냈는지'로 읽어요</p>
          <div className="pl-lbl" style={{ marginTop: "4px" }}>
            어떤 점이 틀렸나요?{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>하나만 골라 주세요</span>
          </div>
          <div className="pl-chips">
            {CHIP_LIST_M.map((it, i) => (
              <span key={i} className={`pl-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</span>
            ))}
          </div>
          <div className="pl-lbl">
            자세히 알려 주세요{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>선택</span>
          </div>
          <textarea className="cm-input" placeholder="무엇이 어떻게 틀렸는지 적어 주면 더 빨리 고칠 수 있어요" rows="3" />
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

/* 화면 상태: similar */
function StudyConceptSimilar() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-theme-jeongsi">
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate('/jeongsiPlaner/study/detail/1')}>← 할 일 상세로</span>
        </div>
        <div className="cm-card st-head st-wideflow">
          <div className="cm-flex-between">
            <b>영어 · 어법 오답 2문제 유사 문제</b>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>11/18 (수)</span>
          </div>
          <div className="st-steps">
            <div className="st-step cm-cur">
              <span>1</span>
              <b>틀린 이유 보기</b>
            </div>
            <i></i>
            <div className="st-step">
              <span>2</span>
              <b>유사 문제 풀기</b>
            </div>
            <i></i>
            <div className="st-step">
              <span>3</span>
              <b>채점 확인</b>
            </div>
          </div>
        </div>
        <div className="dt-row">
          <div className="dt-main">
            <div className="cm-card">
              <div className="cm-flex-between">
                <div style={{ display: "flex", gap: "6px" }}>
                  <span className="dt-chip cm-rev">유사 문제</span>
                  <span className="dt-chip cm-line">영어 · 어법</span>
                </div>
                <span className="ai-rep" data-ai-key="why-jeongsi-어법오답2문제유사문제">⚑ AI 오류 신고</span>
              </div>
              <h2 className="st-h2">지난번에 틀린 2문제, 이 함정에 걸렸어요</h2>
              <div className="st-lead">주어와 동사를 먼저 찾으면 수 일치, 시제, 능동·수동이 맞는지 바로 보여요.</div>
            </div>
            <div className="cm-card">
              <div className="cm-flex-between">
                <b>틀린 문제 1 · 어법 · 수 일치</b>
                <span className="cm-badge" style={{ background: "var(--bad-bg)", color: "var(--bad)" }}>✕ 가까운 명사에 맞추기</span>
              </div>
              <div className="dt-p" style={{ marginTop: "6px" }}>수식어 안 명사에 동사를 맞춰요</div>
              <div className="st-tip">'The number of + 복수명사'는 단수, 'A number of + 복수명사'는 복수예요.</div>
            </div>
            <div className="cm-card">
              <div className="cm-flex-between">
                <b>틀린 문제 2 · 어법 · 수동태</b>
                <span className="cm-badge" style={{ background: "var(--bad-bg)", color: "var(--bad)" }}>✕ 능동·수동 혼동</span>
              </div>
              <div className="dt-p" style={{ marginTop: "6px" }}>주어가 행동을 당하는지 안 봐요</div>
              <div className="st-tip">'by + 사람'이 보이면 수동태를 먼저 떠올려요.</div>
            </div>
            <div className="cm-card">
              <b className="dt-h">이렇게 확인해요</b>
              {STEP_LIST_SIMILAR.map((it, i) => (
                <div key={i} className="dt-step">
                  <span className="cm-n">{it.n}</span>
                  <div>
                    <b>{it.title}</b>
                    <div className="cm-muted" style={{ fontSize: "12.5px" }}>{it.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="cm-card dt-go">
              <span>틀린 이유를 봤다면 같은 유형 2문제를 풀어요</span>
              <span style={{ display: "flex", gap: "8px" }}>
                <button className="cm-btn cm-btn-outline" onClick={() => navigate('/jeongsiPlaner/study/detail/1')}>← 상세로</button>
                <button className="cm-btn cm-primary" onClick={() => navigate('/study/practice/1')}>유사 문제 풀러 가기 →</button>
              </span>
            </div>
          </div>
          <div className="dt-side">
            <div className="cm-card">
              <b className="dt-h">이 문제를 넣은 이유</b>
              <div className="dt-p">지난 모의고사에서 틀린 2문제와 같은 유형이에요. 틀린 이유를 보고 바로 다시 풀어요.</div>
            </div>
            <div className="cm-card st-ask">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>AI에게 묻기</b>
                <span className="cm-muted" style={{ fontSize: "12px" }}>이 유형</span>
              </div>
              <div className="cm-muted" style={{ fontSize: "12px", margin: "2px 0 10px" }}>지금 읽는 개념을 보고 답해요</div>
              <div className="st-bub cm-ai">어려운 부분이 있으면 물어봐요. 점검 문제의 정답은 알려 주지 않지만, 개념은 얼마든지 설명해 줄게요.</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-start", margin: "8px 0" }}>
                {CHIP_LIST_SIMILAR.map((it, i) => (
                  <span key={i} className="pl-chip">{it.chip}</span>
                ))}
              </div>
              <div className="pl-quick">
                <input className="cm-input" placeholder="개념에 대해 질문하기" />
                <button className="cm-btn cm-sm cm-btn-outline">전송</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* 화면 상태: review */
function StudyConceptReview() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-theme-naesin">
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate('/naesinPlaner/study/detail/1')}>← 할 일 상세로</span>
        </div>
        <div className="cm-card st-head st-wideflow">
          <div className="cm-flex-between">
            <b>국어 · 문학 갈래 비교 복습</b>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>11/21 (토)</span>
          </div>
          <div className="st-steps">
            <div className="st-step cm-cur">
              <span>1</span>
              <b>정리 노트 훑기</b>
            </div>
            <i></i>
            <div className="st-step">
              <span>2</span>
              <b>복습 문제 풀기</b>
            </div>
            <i></i>
            <div className="st-step">
              <span>3</span>
              <b>결과·해설 확인</b>
            </div>
          </div>
        </div>
        <div className="dt-row">
          <div className="dt-main">
            <div className="cm-card">
              <div className="cm-flex-between">
                <div style={{ display: "flex", gap: "6px" }}>
                  <span className="dt-chip cm-rev">복습 제안</span>
                  <span className="dt-chip cm-line">국어 · 문학</span>
                </div>
                <span className="ai-rep" data-ai-key="note-naesin-문학갈래비교복습">⚑ AI 오류 신고</span>
              </div>
              <h2 className="st-h2">정리 노트 훑기</h2>
              <div className="st-lead">표현상 특징은 무엇을 써서 어떤 효과를 냈는지로 읽어요</div>
              <div className="dt-p" style={{ marginTop: "12px" }}>
                표현상 특징 문제는 작품에 쓰인 표현 방법(비유, 반복, 대조, 감각적 심상 등)을 찾고, 그 효과 설명까지 맞는지 확인하는 문제예요. 선택지는 보통 "표현 방법 + 효과" 두 부분으로 되어 있어요. 표현 방법이 작품에 실제로 있는지, 그 표현이 정말 그 효과를 내는지 두 번 확인해야 해요.
              </div>
            </div>
            <div className="cm-card">
              <b className="dt-h">핵심 3줄</b>
              {STEP_LIST.map((it, i) => (
                <div key={i} className="dt-step">
                  <span className="cm-n">{it.n}</span>
                  <div>
                    <b>{it.title}</b>
                    <div className="cm-muted" style={{ fontSize: "12.5px" }}>{it.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="cm-card">
              <b className="dt-h">지난번 틀린 이유</b>
              <div className="st-traps">
                {TRAPS_LIST.map((it, i) => (
                  <div key={i}>
                    <b>{it.title}</b>
                    <span>{it.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="cm-card dt-go">
              <span>틀렸던 3문제를 다시 풀고 제출해요</span>
              <span style={{ display: "flex", gap: "8px" }}>
                <button className="cm-btn cm-btn-outline" onClick={() => navigate('/naesinPlaner/study/detail/1')}>← 상세로</button>
                <button className="cm-btn cm-primary" onClick={() => navigate('/study/practice/1')}>다시 풀러 가기 →</button>
              </span>
            </div>
          </div>
          <div className="dt-side">
            <div className="cm-card">
              <b className="dt-h">이 복습을 넣은 이유</b>
              <div className="dt-p">지난주 국어에서 틀린 문제가 있었어요. 잊기 전에 3일 뒤 다시 풀도록 넣었어요.</div>
            </div>
            <div className="cm-card st-ask">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>AI에게 묻기</b>
                <span className="cm-muted" style={{ fontSize: "12px" }}>이 단원</span>
              </div>
              <div className="cm-muted" style={{ fontSize: "12px", margin: "2px 0 10px" }}>지금 읽는 개념을 보고 답해요</div>
              <div className="st-bub cm-ai">어려운 부분이 있으면 물어봐요. 점검 문제의 정답은 알려 주지 않지만, 개념은 얼마든지 설명해 줄게요.</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-start", margin: "8px 0" }}>
                {CHIP_LIST.map((it, i) => (
                  <span key={i} className="pl-chip">{it.chip}</span>
                ))}
              </div>
              <div className="pl-quick">
                <input className="cm-input" placeholder="개념에 대해 질문하기" />
                <button className="cm-btn cm-sm cm-btn-outline">전송</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* 화면 상태: jokbo */
function StudyConceptJokbo() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-theme-naesin">
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate('/naesinPlaner/study/detail/1')}>← 할 일 상세로</span>
        </div>
        <div className="cm-card st-head st-wideflow">
          <div className="cm-flex-between">
            <b>수학 · 4단원 변형 연습</b>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>11/17 (화)</span>
          </div>
          <div className="st-steps">
            <div className="st-step cm-cur">
              <span>1</span>
              <b>족보 경향 보기</b>
            </div>
            <i></i>
            <div className="st-step">
              <span>2</span>
              <b>변형 문제 풀기</b>
            </div>
            <i></i>
            <div className="st-step">
              <span>3</span>
              <b>채점 확인</b>
            </div>
          </div>
        </div>
        <div className="dt-row">
          <div className="dt-main">
            <div className="cm-card">
              <div className="cm-flex-between">
                <div style={{ display: "flex", gap: "6px" }}>
                  <span className="dt-chip cm-jk">족보 연계</span>
                  <span className="dt-chip cm-line">수학 · 족보 연계</span>
                </div>
                <span className="ai-rep" data-ai-key="jtrend-naesin-4단원변형연습">⚑ AI 오류 신고</span>
              </div>
              <h2 className="st-h2">족보에서 자주 나온 유형을 숫자만 바꿔 풀어요</h2>
              <div className="st-lead">시험 범위와 겹치는 단원 중 족보 비중이 큰 4단원을 중심으로, 3단원(일부)까지 변형 문제로 연습해요.</div>
              <div style={{ marginTop: "14px" }}>
                <div className="cm-flex-between" style={{ fontSize: "13px", padding: "6px 0 4px" }}>
                  <span>
                    3 이차방정식{' '}
                    <span className="cm-muted">· 일부 (p.80~99)</span>
                  </span>
                  <b>44%</b>
                </div>
                <div style={{ height: "6px", background: "var(--line)", borderRadius: "3px" }}>
                  <i style={{ display: "block", height: "6px", width: "44%", background: "#6b3fb0", borderRadius: "3px" }}></i>
                </div>
                <div className="cm-flex-between" style={{ fontSize: "13px", padding: "6px 0 4px" }}>
                  <span>4 이차방정식과 이차함수</span>
                  <b>56%</b>
                </div>
                <div style={{ height: "6px", background: "var(--line)", borderRadius: "3px" }}>
                  <i style={{ display: "block", height: "6px", width: "56%", background: "#6b3fb0", borderRadius: "3px" }}></i>
                </div>
              </div>
              <div className="cm-muted" style={{ fontSize: "12px", marginTop: "8px" }}>
                최근 3개년 족보 문항의 배점 기준이에요. 원래 족보 문제와 같은 유형이지만 숫자와 조건을 바꿔 만든 연습 문제예요. 실제 시험 문제와는 달라요.
              </div>
            </div>
            <div className="cm-card">
              <b className="dt-h">이 유형은 이렇게 풀어요</b>
              {STEP_LIST_JOKBO.map((it, i) => (
                <div key={i} className="dt-step">
                  <span className="cm-n">{it.n}</span>
                  <div>
                    <b>{it.title}</b>
                    <div className="cm-muted" style={{ fontSize: "12.5px" }}>{it.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="cm-card">
              <b className="dt-h">자주 틀리는 함정 3가지</b>
              <div className="st-traps">
                {TRAPS_LIST_JOKBO.map((it, i) => (
                  <div key={i}>
                    <b>{it.title}</b>
                    <span>{it.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="cm-card dt-go">
              <span>경향을 봤다면 변형 문제 3개를 풀어요</span>
              <span style={{ display: "flex", gap: "8px" }}>
                <button className="cm-btn cm-btn-outline" onClick={() => navigate('/naesinPlaner/study/detail/1')}>← 상세로</button>
                <button className="cm-btn cm-primary" onClick={() => navigate('/study/practice/1')}>변형 문제 풀기 →</button>
              </span>
            </div>
          </div>
          <div className="dt-side">
            <div className="cm-card">
              <b className="dt-h">이 연습을 넣은 이유</b>
              <div className="dt-p">최근 3개년 족보에서 4단원 비중이 56%로 가장 커요. 시험 범위와 겹치는 단원이라 변형 연습을 넣었어요.</div>
            </div>
            <div className="cm-card st-ask">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>AI에게 묻기</b>
                <span className="cm-muted" style={{ fontSize: "12px" }}>족보 경향</span>
              </div>
              <div className="cm-muted" style={{ fontSize: "12px", margin: "2px 0 10px" }}>지금 읽는 개념을 보고 답해요</div>
              <div className="st-bub cm-ai">어려운 부분이 있으면 물어봐요. 점검 문제의 정답은 알려 주지 않지만, 개념은 얼마든지 설명해 줄게요.</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-start", margin: "8px 0" }}>
                {CHIP_LIST_JOKBO.map((it, i) => (
                  <span key={i} className="pl-chip">{it.chip}</span>
                ))}
              </div>
              <div className="pl-quick">
                <input className="cm-input" placeholder="개념에 대해 질문하기" />
                <button className="cm-btn cm-sm cm-btn-outline">전송</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토'];
// "2026-12-09" → "12/9 (수)"
function shortDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return `${m}/${d} (${WEEKDAY[new Date(y, m - 1, d).getDay()]})`;
}

export default function StudyConcept() {
  const navigate = useNavigate();
  const { studyId } = useParams();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [token, setToken] = useAtom(tokenAtom);
  const [data, setData] = useState(null);   // { title, studyDate, area, reason, concept, ... }
  const [loadError, setLoadError] = useState(false);
  const [failed, setFailed] = useState(false);   // 만들지 못해 크레딧을 돌려준 세트
  const [shortText, setShortText] = useState('');   // 크레딧이 모자라서 만들지 못했을 때
  // 카드가 오기 전에도 내신·정시 색을 쓰려고 먼저 정해 둔다: 할 일 상세가 넘겨 준 값, 없으면(새로고침 등) 서버에 묻는다
  const passedPlanType = useLocation().state?.planType ?? null;
  const [planType, setPlanType] = useState(passedPlanType);
  const [setState, setSetState] = useState(null);   // 세트 상태: 새로 만들어야 할 때만 AI 로딩창을 띄운다
  // 대화 [{ q, a, err }] — a가 null이면 답을 기다리는 중. 질문 칩(답이 미리 만들어져 있음)도 여기에 넣는다. 저장하지 않는다
  const [chat, setChat] = useState([]);
  const logRef = useRef(null);              // 대화창: 정해진 높이 안에서 스크롤, 새 말이 오면 맨 아래로
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat]);

  // 칩에 없는 질문은 AI가 개념 카드를 보고 답한다. 화면의 최근 대화 4쌍을 같이 보내 "저기서", "그럼 이건?"을 알아듣게 한다
  const sendQuestion = () => {
    const q = question.trim();
    if (!q || asking) return;
    const idx = chat.length;
    const history = chat.filter((m) => m.a && !m.err).slice(-4).map(({ q: hq, a }) => ({ q: hq, a }));
    setChat([...chat, { q, a: null }]);
    setQuestion('');
    setAsking(true);
    const fill = (a, err = false) => setChat((prev) => prev.map((m, i) => (i === idx ? { ...m, a, err } : m)));
    kaxios(token, setToken)
      .post('/plan/study/concept/ask', { question: q, history }, { params: { studyId } })
      .then((res) => fill(res.data.answer))
      .catch((err) => {
        console.log(err);
        fill('지금은 답하기 어려워요. 잠시 뒤에 다시 물어봐 주세요.', true);
      })
      .finally(() => setAsking(false));
  };

  useEffect(() => {
    if (!token) return;
    setData(null);
    setLoadError(false);
    setShortText('');
    setChat([]);
    setSetState(null);
    let alive = true;
    kaxios(token, setToken)
      .get('/plan/study/concept/state', { params: { studyId } })
      .then((res) => {
        if (!alive) return;
        setPlanType(res.data.planType);
        setSetState(res.data);
      })
      .catch((err) => console.log(err));
    openCard();
    return () => { alive = false; };
  }, [token, studyId]);

  // 들어오면 바로 시작: 처음이면 크레딧을 쓰고 AI가 개념 카드와 예제 5문제를 모두 만든 뒤에 카드를 준다(50초쯤)
  // 크레딧 안내는 할 일 상세의 [학습하기] 아래에서 한다. 두 번째부터는 저장된 카드를 바로 준다
  const openCard = () => {
    setFailed(false);
    kaxios(token, setToken)
      .post('/plan/study/concept', null, { params: { studyId } })
      .then((res) => setData(res.data))
      .catch((err) => {
        console.log(err);
        // 만들지 못해 크레딧을 돌려준 세트: 안내하고 다시 만들게 한다
        if (err.response?.data?.error === 'SET_FAILED') {
          setFailed(true);
          return;
        }
        setShortText(creditShortText(err) ?? '');
        setLoadError(true);
      });
  };

  // 내신·정시 공통 화면: 응답의 planType으로 테마와 뒤로 가기 주소를 고른다 (불러오기 전에는 내신 테마)
  const isJeongsi = (data?.planType ?? planType) === 'JEONGSI';
  const theme = isJeongsi ? 'cm-theme-jeongsi st-jeongsi' : 'cm-theme-naesin';   // st-jeongsi: /study는 레이아웃이 늘 초록이라 정시는 파랑으로 덮는다 (study.css)
  const detailUrl = `/${isJeongsi ? 'jeongsiPlaner' : 'naesinPlaner'}/study/detail/${studyId}`;

  if (failed) {
    return (
      <div className={theme}>
        <div className="cm-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ fontWeight: 650, marginBottom: '6px' }}>학습을 만들지 못했어요</div>
          <div className="cm-muted" style={{ marginBottom: '14px' }}>쓴 크레딧은 모두 돌려드렸어요. 다시 만들면 크레딧을 다시 써요.</div>
          <span style={{ display: 'inline-flex', gap: '8px' }}>
            <button className="cm-btn cm-btn-outline" onClick={() => navigate(detailUrl)}>← 할 일 상세로</button>
            <button className="cm-btn cm-primary" onClick={openCard}>다시 만들기</button>
          </span>
        </div>
      </div>
    );
  }
  if (loadError) {
    return (
      <div className={theme}>
        <div className="cm-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ marginBottom: '12px' }}>{shortText || '개념 카드를 불러오지 못했어요.'}</div>
          <button className="cm-btn cm-btn-outline" onClick={() => navigate(detailUrl)}>← 할 일 상세로</button>
        </div>
      </div>
    );
  }
  if (!data) {
    // 이미 만든 세트는 DB에서 읽기만 해서 AI 로딩창을 띄우지 않는다. 카드나 문제를 만들 때만 띄운다
    if (!setState || (setState.made && setState.problemsMade)) return null;
    return (
      <div className={isJeongsi ? 'st-jeongsi' : ''}>
      <AiWaiting variant="page" jeongsi={isJeongsi} delayMs={600} title="개념 카드와 예제 문제를 만들고 있어요" desc="처음 열 때만 AI가 만들고, 다음부터는 바로 열려요"
        steps={['시험 범위와 단원 살피기', '개념 카드 만들기', '예제 문제 5개 만들기', '정답을 다시 풀어 확인하기']} estSec={50} />
      </div>
    );
  }

  const c = data.concept;
  const sources = Array.isArray(c.sources) ? c.sources : [];   // 유사 문제: 다시 볼 틀린 문제 (오답노트에서 옮긴 것)
  const similar = sources.length > 0;
  const view = 'main'; // 더미 — 할 일 종류에 따라 — 'main'(범위·약점 제안: 개념) | 'similar'(유사 문제: 틀린 이유) | 'review'(복습 제안: 정리 노트) | 'jokbo'(족보 연계: 족보 경향)
  if (view === 'similar') return <StudyConceptSimilar />;
  if (view === 'review') return <StudyConceptReview />;
  if (view === 'jokbo') return <StudyConceptJokbo />;
  return (
    <>
      <div className={theme}>
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate(detailUrl)}>← 할 일 상세로</span>
        </div>
        <div className="cm-card st-head st-wideflow">
          <div className="cm-flex-between">
            <b>{data.title}</b>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>{shortDate(data.studyDate)}</span>
          </div>
          <div className="st-steps">
            <div className="st-step cm-cur">
              <span>1</span>
              <b>개념 정리</b>
            </div>
            <i></i>
            <div className="st-step">
              <span>2</span>
              <b>{similar ? '유사 문제 풀기' : '예제 풀기'}</b>
            </div>
            <i></i>
            <div className="st-step">
              <span>3</span>
              <b>틀린 문제 확인</b>
            </div>
          </div>
        </div>
        <div className="dt-row">
          <div className="dt-main">
            <div className="cm-card">
              <div className="cm-flex-between">
                <div style={{ display: "flex", gap: "6px" }}>
                  <span className="dt-chip">개념 · 1단계</span>
                  <span className="dt-chip cm-line">{data.area}</span>
                </div>
                <span className="ai-rep" data-ai-key={`concept-${data.suggestId}`} onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
              </div>
              <h2 className="st-h2">{c.title}</h2>
              <div className="st-lead">{c.lead}</div>
              <div className="dt-p" style={{ marginTop: "12px" }}>{c.body}</div>
            </div>
            {similar && (
              <div className="cm-card">
                <b className="dt-h">지난번에 틀린 문제 {sources.length}개</b>
                {sources.map((p, i) => (
                  <div key={p.wrongNoteId ?? i} className="st-src">
                    <div className="cm-flex-between">
                      <b>틀린 문제 {i + 1}{p.unitName ? ` · ${p.unitName}` : ''}</b>
                      {p.trap && <span className="cm-badge st-src-trap">✕ {p.trap}</span>}
                    </div>
                    {p.passage && (
                      <details className="st-src-psg">
                        <summary>지문 보기</summary>
                        <div><MarkedText text={p.passage} /></div>
                      </details>
                    )}
                    <div className="st-src-q">{p.q}</div>
                    <div className="st-src-ans">
                      <span className="cm-bad">내 답 · {p.studentPick ?? '없음'}</span>
                      <span className="cm-good">정답 · {p.ans}</span>
                    </div>
                    {p.analysis && <div className="st-tip">{p.analysis}</div>}
                  </div>
                ))}
              </div>
            )}
            <div className="cm-card">
              <b className="dt-h">{c.stepsTitle}</b>
              {c.steps.map(([title, desc], i) => (
                <div key={i} className="dt-step">
                  <span className="cm-n">{i + 1}</span>
                  <div>
                    <b>{title}</b>
                    <div className="cm-muted" style={{ fontSize: "12.5px" }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="cm-card">
              <b className="dt-h">예시로 보기</b>
              <div className="st-passage">
                <span className="cm-muted" style={{ fontSize: "11.5px" }}>{data.subject === 'MATH' ? '조건' : '지문'}</span>
                <div><MarkedText text={c.example.passage} /></div>
              </div>
              <div style={{ fontWeight: 600, margin: "12px 0 8px" }}>{c.example.q}</div>
              <div className="st-ex">
                <div className="cm-good">
                  <b>✓ 적절해요</b>
                  <div>{c.example.good[0]}</div>
                  <span>{c.example.good[1]}</span>
                </div>
                <div className="cm-bad">
                  <b>✕ 함정이에요</b>
                  <div>{c.example.bad[0]}</div>
                  <span>{c.example.bad[1]}</span>
                </div>
              </div>
            </div>
            <div className="cm-card">
              <b className="dt-h">자주 틀리는 함정 3가지</b>
              <div className="st-traps">
                {c.traps.map(([name, text], i) => (
                  <div key={i}>
                    <b>{name}</b>
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="cm-card dt-go">
              {/* 끝난 플랜에서 예제를 만든 적이 없으면 새로 만들지 않는다 (canPractice: false) */}
              <span>{data.canPractice === false ? '끝난 플랜이라 새 예제는 만들 수 없어요'
                : similar ? '틀린 문제와 같은 유형 5문제를 새로 풀어요' : '개념을 읽었다면 예제 5개로 확인해요'}</span>
              <span style={{ display: "flex", gap: "8px" }}>
                <button className="cm-btn cm-btn-outline" onClick={() => navigate(detailUrl)}>← 상세로</button>
                {data.canPractice !== false && (
                  <button className="cm-btn cm-primary" onClick={() => navigate(`/study/practice/${studyId}`, { state: { planType: data.planType } })}>{similar ? '유사 문제 풀러 가기 →' : '예제 풀러 가기 →'}</button>
                )}
              </span>
            </div>
          </div>
          <div className="dt-side">
            <div className="cm-card">
              <b className="dt-h">이 개념을 넣은 이유</b>
              <div className="dt-p">{data.reason}</div>
            </div>
            <div className="cm-card st-ask">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>AI에게 묻기</b>
                <span className="cm-muted" style={{ fontSize: "12px" }}>이 개념</span>
              </div>
              <div className="cm-muted" style={{ fontSize: "12px", margin: "2px 0 10px" }}>지금 읽는 개념을 보고 답해요</div>
              <div className="st-chatlog" ref={logRef}>
                <div className="st-bub cm-ai">어려운 부분이 있으면 물어봐요. 점검 문제의 정답은 알려 주지 않지만, 개념은 얼마든지 설명해 줄게요.</div>
                {chat.map((m, i) => (
                  <div key={i}>
                    <div className="st-bub cm-mine">{m.q}</div>
                    <div className="st-bub cm-ai">{m.a ?? <span className="aiw-dots" aria-label="답을 쓰고 있어요"><i></i><i></i><i></i></span>}</div>
                  </div>
                ))}
                {/* 추천 질문: 카드를 만들 때 답까지 만들어 둔 것이라 누르면 바로 보여 준다. 대화가 시작되면 숨긴다 */}
                {chat.length === 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-start", margin: "8px 0" }}>
                    {c.ask.map(([q, a], i) => (
                      <span key={i} className="pl-chip" style={{ cursor: 'pointer' }} onClick={() => setChat([{ q, a }])}>{q}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="pl-quick">
                <input className="cm-input" placeholder="개념에 대해 질문하기" maxLength={200}
                  value={question} onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) sendQuestion(); }} />
                <button className="cm-btn cm-sm cm-btn-outline" disabled={asking || !question.trim()} onClick={sendQuestion}>전송</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
    </>
  );
}
