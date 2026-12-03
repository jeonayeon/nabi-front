import { useState } from 'react';
import Modal from '../../../components/common/Modal';

/**
 * 정시 플랜 만들기 4단계 · 초안 확인·확정 (13번)
 * URL: /jeongsiPlaner/make/draft
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const STAT_BOX_LIST = [
  { desc: "플랜 기간", number: "129일", desc2: "11.16 (월) ~ 03.24 (수)" },
  { desc: "시험", number: "3과목", desc2: "국어·영어·수학" },
  { desc: "총 공부 시간", number: "약 475시간", desc2: "주 25시간 기준" },
  { desc: "할 일 수", number: "463개", desc2: "내 학습 417 · 약점 제안 46" },
];
const CARD_LIST = [
  { background: "#d98fa8", title: "국어", width: "35%", desc: "35%" },
  { background: "#a99bd6", title: "영어", width: "20%", desc: "20%" },
  { background: "#8aa3d9", title: "수학", width: "45%", desc: "45%" },
];
const TR_LIST = [
  { badge: "1주차", text: "11.16~11.22", text2: "수특 문학 p.60~110 · 비문학 추론", text3: "EBS 3~5강 · 단어 매일", text4: "수특 수학Ⅰ 1강 · 로그함수 시작" },
  { badge: "2주차", text: "11.23~11.29", text2: "수특 문학 p.111~160 · 문학 갈래 비교", text3: "EBS 6~8강 · 모의고사 기출 1회", text4: "수특 수학Ⅰ 2강 · 삼각함수" },
  { badge: "3주차", text: "11.30~12.31", text2: "수특 문학 마무리 (12/31까지)", text3: "EBS 9강~ 마무리 (2/10까지)", text4: "수특 수학Ⅰ 마무리 (1/31까지)" },
  { badge: "4주차", text: "01.01~03.24", text2: "3월 학평 대비 · 실전 연습", text3: "2월 모의고사 대비 · 실전 연습", text4: "3월 학평 대비 · 실전 연습" },
];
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
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show">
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
            <div className="cm-section-title" style={{ margin: "0" }}>주차별 흐름</div>
            <span className="cm-muted">총 19주</span>
          </div>
          <table>
            <tbody>
              <tr>
                <th>주차</th>
                <th>기간</th>
                <th>국어</th>
                <th>영어</th>
                <th>수학</th>
              </tr>
              {TR_LIST.map((it, i) => (
                <tr key={i}>
                  <td>
                    <span className="cm-badge">{it.badge}</span>
                  </td>
                  <td>{it.text}</td>
                  <td>{it.text2}</td>
                  <td>{it.text3}</td>
                  <td>{it.text4}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="cm-small-link" style={{ marginTop: "8px", display: "inline-block" }}>나머지 15주 더 보기</div>
        </div>
        <div className="cm-card">
          <div className="cm-section-title">확인해 볼 점 2</div>
          <div className="cm-row" style={{ marginBottom: "10px" }}>
            <span className="cm-badge" style={{ background: "var(--bad-bg)", borderColor: "var(--bad)", color: "var(--bad)" }}>시험 일정</span>
            <div className="cm-col">
              <b>영어 목표 시험이 다른 과목보다 한 달 빨라요</b>
              <div className="cm-muted">영어는 2/26 모의고사 뒤에 시간을 국어·수학으로 돌려요. 월요일 점검 때 다시 맞출 수 있어요.</div>
            </div>
          </div>
          <div className="cm-row">
            <span className="cm-badge" style={{ background: "var(--info-bg)" }}>점검</span>
            <div className="cm-col">
              <b>월요일마다 점검해요</b>
              <div className="cm-muted">매주 월요일에 지난 주 진도를 확인하고 이번 주 계획을 다시 맞춰요.</div>
            </div>
          </div>
        </div>
        <div style={{ background: "var(--info-bg)", borderRadius: "12px", padding: "12px 14px", fontSize: "12.5px", color: "var(--muted)", marginBottom: "14px" }}>
          확인하면 오늘부터 시작돼요. 할 일은 플랜의 [수정하기]에서 고칠 수 있어요.
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button className="cm-btn cm-btn-outline">이전</button>
          <button className="cm-btn cm-primary">확인</button>
        </div>
      </div>
      {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
    </>
  );
}
