import { useState } from 'react';
import Modal from '../../../components/common/Modal';

/**
 * 정시 한 과목 플랜 보기·말로 고치기 (12번)
 * URL: /jeongsiPlaner/make/subject/:subject
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const BADGE_DARK_LIST = [
  { badgeDark: "진도 반영 · 교재 2개" },
  { badgeDark: "약점 분석 반영 · 비문학 추론 1위" },
  { badgeDark: "성적 반영 · 최근 모의고사 3회" },
  { badgeDark: "로드맵 목표 · 상위 14% → 상위 8%" },
];
const TR_LIST = [
  { title: "수능특강 문학", desc: "교과서·개념서", text: "p.60~ (12/31까지)" },
  { title: "메가 비문학 추론 인강", desc: "인강", text: "월·수·금 1시간" },
];
const TR_LIST_2 = [
  {
    badge: "11.16~11.22",
    title: "수특 문학 p.60~110 · 비문학 추론",
    text: "수능특강 문학 p.60~110\n메가 비문학 추론 인강",
    sgcell: "약점 제안 · 비문학 추론 개념+점검 문제 (11/16~11/19)",
  },
  {
    badge: "11.23~11.29",
    title: "수특 문학 p.111~160 · 문학 갈래 비교",
    text: "수능특강 문학 p.111~160\n메가 비문학 추론 인강",
    sgcell: "약점 제안 · 문학 갈래 비교 개념+점검 문제 (11/23~11/27)",
  },
  { badge: "11.30~12.31", title: "수특 문학 마무리 (12/31까지)", text: "수능특강 문학 p.161~끝\n메가 비문학 추론 인강", sgcell: "유사 문제 · 비문학 추론 오답 (12/28~12/31)" },
  { badge: "01.01~03.24", title: "3월 학평 대비 · 실전 연습", text: "모의고사 기출 주 2회\n메가 비문학 추론 인강", sgcell: "복습 제안 · 시험 전 마지막 점검 (3/23)" },
];
const STEPS_LIST = [
  { no: "1", title: "기간 · 범위 넣기", desc: "시험 날짜와 범위, 공부할 교재를 넣어요." },
  { no: "2", title: "AI 정리 확인", desc: "AI가 나눈 할 일을 확인하고 고쳐요." },
  { no: "3", title: "저장", desc: "저장하면 주간 플랜으로 바로 시작해요." },
];
const CHIP_LIST = [
  { on: false, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: true, chip: "기타" },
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

/* 팝업: ✕ AI 오류 신고 국어 과목별 플랜 어떤 점이 틀렸나요? 하나만 골라  */
function ReportModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">국어 과목별 플랜</p>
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

export default function JeongsiPlanerMakeSubjectDetail() {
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
                국어 플랜을 확인해요
              </h1>
              <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
                <span className="cm-qicon">?</span>
                이용 방법
              </button>
            </div>
            <p>교재별 범위와 구간별 흐름이에요 · 맞으면 [확인], 바꿀 게 있으면 아래 "말로 고치기"에 적어 주세요</p>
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
          <div className="cm-flex-between">
            <div>
              <span className="cm-dot" style={{ background: "#d98fa8" }}></span>
              <b style={{ fontSize: "17px" }}>국어 플랜</b>
              {' '}
              <span className="cm-muted" style={{ marginLeft: "6px" }}>11.16 ~ 03.24 · 3월 학평 (3/24 (수))</span>
            </div>
          </div>
          <div style={{ margin: "10px 0", display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>반영한 데이터</span>
            {BADGE_DARK_LIST.map((it, i) => (
              <span key={i} className="cm-badge cm-badge-dark">{it.badgeDark}</span>
            ))}
          </div>
          <div className="pl-ai pl-okrow">
            <span>AI 설명 · 약점 1·2위(비문학 추론, 문학 갈래 비교)를 앞 구간에 먼저 넣고, 시험이 가까워지면 유사 문제로 복습하도록 짰어요.</span>
            <span className="ai-rep" data-ai-key="plan-jeongsi-국어-edit" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
          </div>
        </div>
        <div className="cm-card">
          <div className="cm-flex-between">
            <div className="cm-section-title" style={{ margin: "0" }}>교재 · 진도별</div>
            <span className="cm-muted">교재 2개 · 주 8시간 45분 (시간 배분 35%)</span>
          </div>
          <table className="pl-table" style={{ marginTop: "8px" }}>
            <tbody>
              <tr>
                <th>교재 · 자료</th>
                <th>진도</th>
                <th>목차</th>
              </tr>
              {TR_LIST.map((it, i) => (
                <tr key={i}>
                  <td>
                    <b>{it.title}</b>
                    <span className="cm-muted" style={{ fontSize: "12px" }}>{it.desc}</span>
                  </td>
                  <td>{it.text}</td>
                  <td>
                    <span className="cm-muted">없음</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="cm-card">
          <table className="pl-table">
            <tbody>
              <tr>
                <th style={{ width: "150px" }}>기간</th>
                <th>이번 구간 목표</th>
                <th>내가 하는 학습</th>
                <th style={{ width: "28%" }}>AI 학습 제안</th>
              </tr>
              {TR_LIST_2.map((it, i) => (
                <tr key={i}>
                  <td>
                    <span className="cm-badge">{it.badge}</span>
                  </td>
                  <td>
                    <b>{it.title}</b>
                  </td>
                  <td>
                    <span style={{ whiteSpace: "pre-line" }}>{it.text}</span>
                  </td>
                  <td className="pl-sgcell">{it.sgcell}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="cm-card">
          <b>말로 고치기</b>
          {' '}
          <span className="cm-muted" style={{ fontSize: "12.5px", marginLeft: "6px" }}>교재·범위, 내가 하는 학습, 구간의 기간·목표 모두 말로 적어 주세요</span>
          <div className="pl-quick" style={{ marginTop: "8px" }}>
            <input className="cm-input" placeholder="예) 비문학 부교재 p.20~80 추가 / 시험 2주 전부터는 문제풀이 비중을 늘려줘" defaultValue="" />
            <button className="cm-btn cm-sm cm-btn-outline">반영하기</button>
          </div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "6px" }}>플랜 전체 기간과 시험일은 여기서 바꿀 수 없어요(1단계에서 바꿔요)</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "14px" }}>
          <button className="cm-btn cm-btn-outline">이전</button>
          <div style={{ display: "flex", gap: "8px" }}>
            <button className="cm-btn cm-primary">확인</button>
          </div>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
    </>
  );
}
