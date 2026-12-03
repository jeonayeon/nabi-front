import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * 학습 2단계 · 문제 풀기 (20번) · ?mode=retry 이면 틀린 문제 다시 풀기
 * URL: /study/practice/:studyDayId
 * 정의서: 준수_학습 진행_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const OPT_LIST = [
  { text: "1", opt: "직유를 써서 안개를 이불에 빗대었다." },
  { text: "2", opt: "같은 시어를 되풀이해 리듬을 만들었다." },
  { text: "3", opt: "대조를 통해 두 계절을 비교했다." },
  { text: "4", opt: "청각적 심상이 중심을 이룬다." },
  { text: "5", opt: "설의적 표현으로 의문을 드러냈다." },
  { text: "?", opt: "모르겠어요 (찍지 않고 모르는 문제로 표시해요)" },
];
const OPT_LIST_RETRY = [
  { text: "1", opt: "직유를 써서 안개를 이불에 빗대었다." },
  { text: "2", opt: "같은 시어를 되풀이해 리듬을 만들었다." },
  { text: "3", opt: "대조를 통해 두 계절을 비교했다." },
  { text: "4", opt: "청각적 심상이 중심을 이룬다." },
  { text: "5", opt: "설의적 표현으로 의문을 드러냈다." },
];
const CHIP_LIST = [
  { chip: "어디서부터 시작하면 돼요?" },
  { chip: "이 문제 핵심 개념이 뭐예요?" },
  { chip: "비슷한 예시로 설명해 줘" },
];
const CHIP_LIST_M = [
  { on: false, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: true, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: false, chip: "기타" },
];

/* 팝업: ✕ AI 오류 신고 국어 · 1번 문제 어떤 점이 틀렸나요? 하나만 골라 */
function ReportModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">국어 · 1번 문제</p>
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
          <textarea className="cm-input" placeholder="예) 2번과 4번이 둘 다 맞는 것 같아요" rows="3" />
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

/* 팝업: ✕ 아직 안 푼 문제가 5개 있어요 1번 · 2번 · 3번 · 4번 ·  */
function PopupModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>아직 안 푼 문제가 5개 있어요</h3>
          <p className="cm-sub">1번 · 2번 · 3번 · 4번 · 5번 · 이대로 제출하면 모르는 문제로 채점돼요.</p>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>1번 풀러 가기</button>
            <button className="cm-btn cm-primary" onClick={onClose}>그대로 제출하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 화면 상태: retry */
function StudyPracticeRetry() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-theme-naesin">
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate('/study/review/1')}>← 틀린 문제 보기로</span>
        </div>
        <div className="cm-card st-head st-wideflow">
          <div className="cm-flex-between">
            <b>국어 · 문학 표현상 특징 개념·점검 (1/3)</b>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>11/16 (월)</span>
          </div>
          <div className="st-steps">
            <div className="st-step cm-done">
              <span>✓</span>
              <b>개념 정리</b>
            </div>
            <i className="cm-done"></i>
            <div className="st-step cm-done">
              <span>✓</span>
              <b>예제 풀기</b>
            </div>
            <i className="cm-done"></i>
            <div className="st-step cm-cur">
              <span>3</span>
              <b>틀린 문제 확인</b>
            </div>
          </div>
        </div>
        <div className="st-wide st-g2">
          <div className="cm-card st-qcard">
            <div className="cm-flex-between">
              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                <span className="dt-chip">다시 풀기 1 / 3</span>
                <span className="dt-chip cm-line">1번 · 문학 · 표현</span>
                <span className="st-lockchip">다시 제출하면 맞았는지 알려 줘요</span>
              </div>
              <span className="ai-rep" data-ai-key="q-naesin-윗글에대한설명으로적절한것은직유를써서안개를이불에빗대었다">⚑ AI 오류 신고</span>
            </div>
            <div className="st-solo">
              <div className="st-pbox">
                <div className="st-pq-h">
                  <span>지문</span>
                </div>
                <div className="st-pbox-body">새벽 강가에 / 안개가 흰 이불처럼 깔린다 / 강물은 이불 속에서 / 아직 잠을 깨지 않았다</div>
              </div>
              <div className="st-q" style={{ marginTop: "18px" }}>윗글에 대한 설명으로 적절한 것은?</div>
              <div className="st-optlist">
                {OPT_LIST_RETRY.map((it, i) => (
                  <div key={i} className="st-opt">
                    <span>{it.text}</span>
                    {it.opt}
                  </div>
                ))}
              </div>
              <div className="st-htog">
                <span>💡 막히면 힌트를 열어 보세요</span>
                <span className="st-htog-btn">힌트 1 보기 ▾</span>
              </div>
              {' '}
              <div className="st-cardbar">
                <div style={{ display: "flex", gap: "6px" }}>
                  <button className="cm-btn cm-btn-outline" disabled>← 이전</button>
                  <button className="cm-btn cm-btn-outline">다음 →</button>
                </div>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <span className="cm-muted" style={{ fontSize: "12.5px" }}>
                    <span className="st-barpick">아직 답을 안 골랐어요 ·{' '}</span>
                    0 / 3 답함
                  </span>
                  <button className="cm-btn cm-primary">다시 제출하기</button>
                </div>
              </div>
            </div>
          </div>
          <div>
            <div className="cm-card">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>틀린 문제</b>
                <span style={{ fontSize: "12.5px", fontWeight: 650, color: "var(--accent-text)" }}>0 / 3 답함</span>
              </div>
              <div className="st-nums">
                <span className="cm-cur">1</span>
                <span>3</span>
                <span>5</span>
              </div>
            </div>
            <div className="cm-card st-ask">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>AI에게 묻기</b>
                <span className="cm-muted" style={{ fontSize: "12px" }}>1번 문제</span>
              </div>
              <div className="cm-muted" style={{ fontSize: "12px", margin: "2px 0 10px" }}>스스로 풀 수 있게 도와요 · 이 문제를 보고 답해요</div>
              <div className="st-bub cm-ai">이 문제를 보고 답해요. 정답을 바로 말하기보다 막힌 부분을 같이 찾아 줄게요.</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-start", margin: "8px 0" }}>
                {CHIP_LIST.map((it, i) => (
                  <span key={i} className="pl-chip">{it.chip}</span>
                ))}
              </div>
              <div className="pl-quick">
                <input className="cm-input" placeholder="현재 문제에 대해 질문하기" />
                <button className="cm-btn cm-sm cm-btn-outline">전송</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function StudyPractice() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [params] = useSearchParams();
  const view = params.get('mode') === 'retry' ? 'retry' : 'main'; // ?mode=retry 이면 틀린 문제 다시 풀기
  if (view === 'retry') return <StudyPracticeRetry />;
  return (
    <>
      <div className="cm-theme-naesin">
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate('/study/concept/1')}>← 개념으로 돌아가기</span>
        </div>
        <div className="cm-card st-head st-wideflow">
          <div className="cm-flex-between">
            <b>국어 · 문학 표현상 특징 개념·점검 (1/3)</b>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>11/16 (월)</span>
          </div>
          <div className="st-steps">
            <div className="st-step cm-done">
              <span>✓</span>
              <b>개념 정리</b>
            </div>
            <i className="cm-done"></i>
            <div className="st-step cm-cur">
              <span>2</span>
              <b>예제 풀기</b>
            </div>
            <i></i>
            <div className="st-step">
              <span>3</span>
              <b>틀린 문제 확인</b>
            </div>
          </div>
        </div>
        <div className="st-wide st-g2">
          <div className="cm-card st-qcard">
            <div className="cm-flex-between">
              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                <span className="dt-chip">예제 1 / 5</span>
                <span className="dt-chip cm-line">문학 · 표현</span>
              </div>
              <span style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <span className="cm-muted" style={{ fontSize: "12px" }}>고른 답은 바로 저장돼요</span>
                <span className="ai-rep" data-ai-key="q-naesin-윗글에대한설명으로적절한것은직유를써서안개를이불에빗대었다" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
              </span>
            </div>
            <div className="st-solo">
              <div className="st-pbox">
                <div className="st-pq-h">
                  <span>지문</span>
                </div>
                <div className="st-pbox-body">새벽 강가에 / 안개가 흰 이불처럼 깔린다 / 강물은 이불 속에서 / 아직 잠을 깨지 않았다</div>
              </div>
              <div className="st-q" style={{ marginTop: "18px" }}>윗글에 대한 설명으로 적절한 것은?</div>
              <div className="st-optlist">
                {OPT_LIST.map((it, i) => (
                  <div key={i} className="st-opt">
                    <span>{it.text}</span>
                    {it.opt}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div>
            <div className="cm-card">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>문제 목록</b>
                <span style={{ fontSize: "12.5px", fontWeight: 650, color: "var(--accent-text)" }}>0 / 5 답함</span>
              </div>
              <div className="st-nums">
                <span className="cm-cur">1</span>
                <span>2</span>
                <span>3</span>
                <span>4</span>
                <span>5</span>
              </div>
              <div className="cm-muted" style={{ fontSize: "12px" }}>번호나 [이전 문제]·[다음 문제]로 옮겨 가며 답을 바꿀 수 있어요.</div>
              <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                <button className="cm-btn cm-btn-outline" disabled style={{ flex: 1 }}>← 이전 문제</button>
                <button className="cm-btn cm-btn-outline" style={{ flex: 1 }}>다음 문제 →</button>
              </div>
              <div style={{ fontSize: "12.5px", margin: "12px 0 8px" }}>5문제가 남았어요</div>
              <button className="cm-btn cm-primary" style={{ width: "100%" }} onClick={() => setModal('PopupModal')}>제출하고 채점하기</button>
            </div>
            <div className="cm-card">
              <b className="dt-h">점검 중에는 이렇게 해요</b>
              <div className="dt-p">AI 힌트는 쓰지 않아요. 채점이 끝난 뒤 틀린 문제에서 AI에게 물어볼 수 있어요.</div>
            </div>
          </div>
        </div>
      </div>
      {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
    </>
  );
}
