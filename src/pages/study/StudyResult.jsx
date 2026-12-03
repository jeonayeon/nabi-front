import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';

/**
 * 학습 3단계 · 채점 결과 (21번)
 * URL: /study/result/:studyDayId
 * 정의서: 준수_학습 진행_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const ROWLINK_LIST = [
  { n: "1", title: "문학 · 표현", desc: "내 답 2 · 정답 1", background: "var(--bad-bg)", color: "var(--bad)", badge: "틀렸어요" },
  { n: "2", title: "문학 · 표현", desc: "내 답 3 · 정답 3", background: null, color: null, badge: "맞았어요" },
  { n: "3", title: "문학 · 표현", desc: "내 답 1 · 정답 5", background: "var(--bad-bg)", color: "var(--bad)", badge: "틀렸어요" },
  { n: "4", title: "문학 · 소설", desc: "내 답 3 · 정답 3", background: null, color: null, badge: "맞았어요" },
  { n: "5", title: "문학 · 표현", desc: "내 답 3 · 정답 2", background: "var(--bad-bg)", color: "var(--bad)", badge: "틀렸어요" },
];
const CHIP_LIST = [
  { on: true, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: false, chip: "기타" },
];

/* 팝업: ✕ AI 오류 신고 국어 · 문학 표현상 특징 개념·점검 진단 어떤 점이 */
function ReportModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">국어 · 문학 표현상 특징 개념·점검 진단</p>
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

export default function StudyResult() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-theme-naesin">
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate('/study/practice/1')}>← 예제로</span>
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
          <div>
            <div className="cm-card st-score">
              <span className="dt-chip">예제 결과</span>
              {' '}
              <span className="dt-chip cm-line">문학 · 표현</span>
              <h2 className="st-h2">5문제 중 2문제를 맞혔어요</h2>
              <div style={{ color: "var(--accent-text)", fontWeight: 650, fontSize: "13px" }}>정답률 40%</div>
              <div className="st-ox">
                <div className="cm-x" style={{ cursor: "pointer" }} onClick={() => navigate('/study/review/1')}>
                  <span>1번</span>
                  <b>✕</b>
                </div>
                <div className="cm-o" style={{ cursor: "pointer" }} onClick={() => navigate('/study/review/1')}>
                  <span>2번</span>
                  <b>○</b>
                </div>
                <div className="cm-x" style={{ cursor: "pointer" }} onClick={() => navigate('/study/review/1')}>
                  <span>3번</span>
                  <b>✕</b>
                </div>
                <div className="cm-o" style={{ cursor: "pointer" }} onClick={() => navigate('/study/review/1')}>
                  <span>4번</span>
                  <b>○</b>
                </div>
                <div className="cm-x" style={{ cursor: "pointer" }} onClick={() => navigate('/study/review/1')}>
                  <span>5번</span>
                  <b>✕</b>
                </div>
              </div>
            </div>
            <div className="cm-card">
              <div className="cm-flex-between">
                <b className="dt-h">AI 한 줄 진단</b>
                <span className="ai-rep" data-ai-key="diag-naesin-문학표현상특징개념점검2" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
              </div>
              <div className="st-passage" style={{ marginTop: "8px" }}>틀린 문제는 표현은 맞는데 효과를 잘못 고르거나, 작품에 없는 표현을 골랐어요. 표현 → 효과 순서로 두 번 확인하면 줄일 수 있어요.</div>
            </div>
            <div className="cm-card">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>문제별 결과</b>
                <span className="cm-muted" style={{ fontSize: "12px" }}>누르면 그 문제의 해설을 봐요</span>
              </div>
              {ROWLINK_LIST.map((it, i) => (
                <div key={i} className="dt-step st-rowlink" onClick={() => navigate('/study/review/1')}>
                  <span className="cm-n">{it.n}</span>
                  <div style={{ flex: 1 }}>
                    <b>{it.title}</b>
                    <div className="cm-muted" style={{ fontSize: "12px" }}>{it.desc}</div>
                  </div>
                  <span className="cm-badge" style={{ background: it.background, color: it.color }}>{it.badge}</span>
                  <span className="cm-muted" style={{ marginLeft: "8px" }}>해설 ›</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="cm-card">
              <b className="dt-h">이번 예제로 달라진 것</b>
              <div className="cm-flex-between" style={{ fontSize: "13px", padding: "8px 0", borderTop: "1px solid var(--line)", marginTop: "8px" }}>
                <span className="cm-muted">이 단원 정답률</span>
                <b>40%</b>
              </div>
              <div className="cm-muted" style={{ fontSize: "12px" }}>약점 분석에는 풀이 내역과 함께 반영돼요.</div>
            </div>
            <div className="cm-card">
              <b className="dt-h">틀린 문제가 3개 있어요</b>
              <div className="cm-muted" style={{ fontSize: "12.5px", margin: "4px 0 12px" }}>정답과 해설을 보고, 틀린 문제는 힌트를 보며 다시 풀 수 있어요</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <button className="cm-btn cm-btn-outline" style={{ width: "100%" }} onClick={() => navigate('/study/review/1')}>전체 문제 보기</button>
                <button className="cm-btn cm-primary" style={{ width: "100%" }} onClick={() => navigate('/study/review/1')}>틀린 문제 보기 →</button>
              </div>
            </div>
            <div className="cm-card">
              <b className="dt-h">체크는 자동으로 돼요</b>
              <div className="dt-p">해설을 보고 [오늘 학습 마치기]를 누르면 오늘의 할 일이 체크돼요. 지금 나가도 결과는 풀이 내역에 저장돼 있어요.</div>
            </div>
          </div>
        </div>
      </div>
      {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
    </>
  );
}
