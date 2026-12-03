import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';

/**
 * 정시 월요일 주간 점검 (5번)
 * URL: /jeongsiPlaner/weekCheck
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const STAT_BOX_LIST = [
  { desc: "체크한 할 일", number: "13 / 16", desc2: "81%" },
  { desc: "약점 제안", number: "2 / 3", desc2: "완료" },
  { desc: "유사 문제", number: "2 / 2", desc2: "완료" },
];
const CARD_LIST = [
  { background: "#d98fa8", title: "국어", width: "83%", background2: "#d98fa8", desc: "83%" },
  { background: "#a99bd6", title: "영어", width: "80%", background2: "#a99bd6", desc: "80%" },
  { background: "#8aa3d9", title: "수학", width: "80%", background2: "#8aa3d9", desc: "80%" },
];
const PROP_LIST = [
  { title: "과목 비율 바꾸기", hasSpan: false, text2: "국어 35% → 30%, 수학 45% → 50%", desc: "이유 · 수학 약점이 1위로 올라갔어요" },
  { title: "약점 제안 넣기", hasSpan: true, color: "#7a68b8", text: "영어", text2: "· 빈칸 추론 개념 + 점검 (11/19 · 11/21)", desc: "이유 · 새 약점으로 나타났어요" },
  { title: "약점 제안 빼기", hasSpan: true, color: "#b5577a", text: "국어", text2: "· 비문학 추론 개념 + 점검", desc: "이유 · 3위로 내려가서 충분해졌어요" },
  { title: "못 끝낸 할 일 옮기기", hasSpan: false, text2: "지난주 안 한 3개를 이번 주 남는 시간에 넣기", desc: "이유 · 밀린 할 일은 자동으로 사라지지 않아요" },
];
const CHIP_LIST = [
  { on: false, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: true, chip: "기타" },
];

/* 팝업: ✕ AI 오류 신고 약점이 이렇게 바뀌었어요 어떤 점이 틀렸나요? 하나만 */
function ReportModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">약점이 이렇게 바뀌었어요</p>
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

export default function JeongsiPlanerWeekCheck() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-theme-jeongsi">
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate('/jeongsiPlaner/week')}>← 정시 플랜</span>
        </div>
        <div className="cm-pagehead" style={{ marginTop: "4px" }}>
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">정시플랜</span>
            </div>
            <div className="ph-row">
              <h1 style={{ margin: "0" }}>
                <span className="cm-icon">
                  <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                    <rect height="16" rx="2" width="18" x="3" y="5" />
                    <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                  </svg>
                </span>
                주간 점검 · 11월 16일 (월)
              </h1>
            </div>
            <p>지난주 11.09~11.15 결과로 이번 주를 맞춰요</p>
          </div>
        </div>
        <div className="pl-note" style={{ margin: "0 0 16px" }}>점검은 매주 월요일에 열려요. 아래 제안을 골라 [적용하기]를 눌러야 플랜이 바뀌어요. 안 누르면 지금 플랜 그대로 이어져요.</div>
        <div className="dt-row">
          <div className="dt-main">
            <div className="cm-card">
              <b className="dt-h">지난주 결과</b>
              <div className="cm-grid3" style={{ margin: "10px 0 14px" }}>
                {STAT_BOX_LIST.map((it, i) => (
                  <div key={i} className="cm-stat-box">
                    <div className="cm-muted">{it.desc}</div>
                    <div className="cm-number">{it.number}</div>
                    <div className="cm-muted">{it.desc2}</div>
                  </div>
                ))}
              </div>
              <div className="cm-muted" style={{ fontSize: "12.5px", marginBottom: "6px" }}>과목별 체크한 비율</div>
              {CARD_LIST.map((it, i) => (
                <div key={i} className="cm-flex-between" style={{ margin: "8px 0" }}>
                  <span className="cm-dot" style={{ background: it.background }}></span>
                  <b style={{ width: "44px" }}>{it.title}</b>
                  <div className="cm-bar-bg" style={{ flex: 1, margin: "0 10px" }}>
                    <div className="cm-bar-fill" style={{ width: it.width, background: it.background2 }}></div>
                  </div>
                  <span className="cm-muted" style={{ width: "40px", textAlign: "right" }}>{it.desc}</span>
                </div>
              ))}
            </div>
            <div className="cm-card">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>약점이 이렇게 바뀌었어요</b>
                <span className="ai-rep" data-ai-key="check-jeongsi-change" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
              </div>
              <div className="cm-muted" style={{ fontSize: "12.5px", margin: "4px 0 8px" }}>지난주에 푼 문제와 오답으로 다시 분석했어요</div>
              <div className="pl-chg">
                <span className="cm-dot" style={{ background: "#d98fa8" }}></span>
                <b>국어</b>
                <span>비문학 추론 · 1위 → 3위</span>
                <span className="pl-chgb cm-done">좋아졌어요</span>
              </div>
              <div className="pl-chg">
                <span className="cm-dot" style={{ background: "#8aa3d9" }}></span>
                <b>수학</b>
                <span>삼각함수 그래프 · 2위 → 1위</span>
                <span className="pl-chgb cm-mid">그대로예요</span>
              </div>
              <div className="pl-chg">
                <span className="cm-dot" style={{ background: "#a99bd6" }}></span>
                <b>영어</b>
                <span>빈칸 추론 · 새로 나타났어요</span>
                <span className="pl-chgb cm-new">새 약점</span>
              </div>
            </div>
          </div>
          <div className="dt-side">
            <div className="cm-card pl-checkside">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>이번 주 조정 제안</b>
                <span className="ai-rep" data-ai-key="check-jeongsi-props" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
              </div>
              <div className="cm-muted" style={{ fontSize: "12.5px", margin: "4px 0 10px" }}>11.16~11.22 · 체크한 제안만 적용돼요</div>
              {PROP_LIST.map((it, i) => (
                <label key={i} className="pl-prop cm-on">
                  <span className="pl-pbox">✓</span>
                  <div>
                    <b>{it.title}</b>
                    <div style={{ fontSize: "13px", margin: "3px 0" }}>
                      {it.hasSpan && (
                        <span style={{ color: it.color, fontWeight: 650 }}>{it.text}</span>
                      )}
                      {it.text2}
                    </div>
                    <div className="cm-muted" style={{ fontSize: "12px" }}>{it.desc}</div>
                  </div>
                </label>
              ))}
              <div className="cm-muted" style={{ fontSize: "12.5px", margin: "12px 0 4px", paddingTop: "12px", borderTop: "1px solid var(--line)" }}>
                새로 생긴 학습 제안 1개는 [수정하기] › 학습 제안에 들어가요.
              </div>
              <div className="cm-muted" style={{ fontSize: "12.5px" }}>다음 점검은 11월 23일 (월)이에요.</div>
              <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                <button className="cm-btn cm-btn-outline">그대로 두기</button>
                <button className="cm-btn cm-primary" style={{ flex: 1 }}>선택한 4개 적용하기</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
    </>
  );
}
