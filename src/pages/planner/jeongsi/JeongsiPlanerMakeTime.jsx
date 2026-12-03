import { useState } from 'react';
import Modal from '../../../components/common/Modal';

/**
 * 정시 플랜 만들기 3단계 · 일정·시간 배분 (10번)
 * URL: /jeongsiPlaner/make/time
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const GRID3_LIST = [
  { title: "월", value: "3시간" },
  { title: "화", value: "2시간" },
  { title: "수", value: "3시간" },
  { title: "목", value: "2시간" },
  { title: "금", value: "3시간" },
  { title: "토", value: "6시간" },
  { title: "일", value: "6시간" },
];
const CHIP_LIST = [
  { chip: "월" },
  { chip: "화" },
  { chip: "수" },
  { chip: "목" },
  { chip: "금" },
  { chip: "토" },
  { chip: "일" },
];
const CHIP_LIST_M = [
  { on: false, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: true, chip: "기타" },
];

/* 팝업: ✕ AI 오류 신고 과목 간 시간 배분 제안 어떤 점이 틀렸나요? 하나만 */
function ReportModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">과목 간 시간 배분 제안</p>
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
          <textarea className="cm-input" placeholder="예) 영어가 약점인데 비율이 가장 낮아요" rows="3" />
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

export default function JeongsiPlanerMakeTime() {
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
                일정·시간 배분
              </h1>
            </div>
            <p>공부 가능 시간과 과목별 비중을 정해요</p>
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
        <div className="cm-card">
          <div className="cm-section-title">요일별 공부 가능 시간</div>
          <div className="cm-muted" style={{ marginBottom: "10px" }}>학교·학원이 있는 날은 적게, 쉬는 날은 많이 넣어요.</div>
          <div className="cm-grid3" style={{ gridTemplateColumns: "repeat(7,1fr)" }}>
            {GRID3_LIST.map((it, i) => (
              <div key={i}>
                <b>{it.title}</b>
                <input className="cm-input" style={{ marginTop: "6px" }} defaultValue={it.value} />
              </div>
            ))}
          </div>
          <div className="cm-muted" style={{ marginTop: "10px" }}>주 합계 25시간</div>
        </div>
        <div className="cm-card pl-offcard">
          <div className="cm-flex-between">
            <div className="cm-section-title" style={{ margin: "0" }}>
              공부 안 하는 날{' '}
              <span className="cm-muted" style={{ fontWeight: 500, fontSize: "12.5px" }}>(선택)</span>
            </div>
          </div>
          <div className="cm-muted" style={{ margin: "4px 0 12px" }}>여행·소풍처럼 공부하지 않는 날을 빼면, 그날에는 할 일을 넣지 않고 같은 주의 다른 날로 나눠 넣어요.</div>
          <div className="pl-lbl">매주 쉬는 요일</div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {CHIP_LIST.map((it, i) => (
              <span key={i} className="pl-chip">{it.chip}</span>
            ))}
          </div>
          <div className="pl-lbl" style={{ marginTop: "14px" }}>날짜로 빼기</div>
          <div className="pl-offrow">
            <input className="cm-input" max="2027-03-24" min="2026-11-18" type="date" defaultValue="" />
            {' '}
            <span className="cm-muted">~</span>
            {' '}
            <input className="cm-input" max="2027-03-24" min="2026-11-18" type="date" defaultValue="" />
            <button className="cm-btn cm-sm cm-primary">+ 빼기</button>
          </div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "6px" }}>하루만 빼려면 끝나는 날을 비워 두거나 같은 날로 둬요 · 한 번에 14일까지</div>
        </div>
        <div className="cm-card">
          <div className="cm-section-title">과목 간 시간 배분</div>
          <div style={{ background: "var(--info-bg)", borderRadius: "10px", padding: "12px 14px", fontSize: "12.5px", color: "var(--muted)", marginBottom: "12px" }}>
            <span className="pl-okrow" style={{ display: "flex" }}>
              <span>AI가 시험 범위·약점을 보고 먼저 제안했어요. 숫자를 바로 바꿀 수 있어요.</span>
              <span className="ai-rep" data-ai-key="pct-jeongsi-make" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
            </span>
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", marginBottom: "12px" }}>
            <input defaultChecked type="checkbox" />
            <span>목표 등급 반영</span>
          </label>
          <div className="cm-flex-between" style={{ marginBottom: "10px" }}>
            <span className="cm-dot" style={{ background: "#d98fa8" }}></span>
            <b style={{ flex: 1 }}>국어</b>
            <div className="cm-bar-bg" style={{ flex: 3, margin: "0 10px" }}>
              <div className="cm-bar-fill" style={{ width: "35%" }}></div>
            </div>
            <button className="cm-btn cm-sm cm-btn-outline">－</button>
            <span style={{ width: "42px", textAlign: "center", display: "inline-block" }}>35%</span>
            <button className="cm-btn cm-sm cm-btn-outline">＋</button>
            <span className="cm-muted" style={{ width: "70px", textAlign: "right" }}>주 8.8h</span>
          </div>
          <div className="cm-flex-between" style={{ marginBottom: "10px" }}>
            <span className="cm-dot" style={{ background: "#a99bd6" }}></span>
            <b style={{ flex: 1 }}>영어</b>
            <div className="cm-bar-bg" style={{ flex: 3, margin: "0 10px" }}>
              <div className="cm-bar-fill" style={{ width: "20%" }}></div>
            </div>
            <button className="cm-btn cm-sm cm-btn-outline">－</button>
            <span style={{ width: "42px", textAlign: "center", display: "inline-block" }}>20%</span>
            <button className="cm-btn cm-sm cm-btn-outline">＋</button>
            <span className="cm-muted" style={{ width: "70px", textAlign: "right" }}>주 5h</span>
          </div>
          <div className="cm-flex-between" style={{ marginBottom: "10px" }}>
            <span className="cm-dot" style={{ background: "#8aa3d9" }}></span>
            <b style={{ flex: 1 }}>수학</b>
            <div className="cm-bar-bg" style={{ flex: 3, margin: "0 10px" }}>
              <div className="cm-bar-fill" style={{ width: "45%" }}></div>
            </div>
            <button className="cm-btn cm-sm cm-btn-outline">－</button>
            <span style={{ width: "42px", textAlign: "center", display: "inline-block" }}>45%</span>
            <button className="cm-btn cm-sm cm-btn-outline">＋</button>
            <span className="cm-muted" style={{ width: "70px", textAlign: "right" }}>주 11.3h</span>
          </div>
          <div className="cm-flex-between">
            <span className="cm-small-link">제안대로 되돌리기</span>
            <b style={{ color: "var(--ink)" }}>내가 정한 값 합계 100% · 주 25시간</b>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button className="cm-btn cm-btn-outline">이전</button>
          <button className="cm-btn cm-primary">다음 · 과목별 플랜 확인</button>
        </div>
      </div>
      {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
    </>
  );
}
