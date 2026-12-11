import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';

/**
 * 정시 월간 플랜 (3번)
 * URL: /jeongsiPlaner/month
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CHIP_LIST = [
  { background: "#d98fa8", chip: "국어" },
  { background: "#a99bd6", chip: "영어" },
  { background: "#8aa3d9", chip: "수학" },
];
const GRID_LIST = [
  {
    opacity: ".35",
    color: null,
    background: null,
    cursor: null,
    hasTitle: false,
    hasDiv: false,
    hasDiv2: false,
    hasSub: false,
    hasSub2: false,
    hasSub3: false,
    opacity5: ".35",
    color2: null,
    background2: null,
    cursor2: null,
    hasTitle2: false,
    hasDiv3: false,
    hasDiv4: false,
    hasSub4: false,
    today: false,
    opacity7: ".35",
    color3: null,
    background3: null,
    cursor3: null,
    hasTitle3: false,
    hasDiv5: false,
    hasDiv6: false,
    hasSub5: false,
    hasSub6: false,
    hasSub7: false,
    opacity11: ".35",
    color4: null,
    background4: null,
    cursor4: null,
    hasTitle4: false,
    hasDiv7: false,
    hasDiv8: false,
    hasSub8: false,
    hasSub9: false,
    opacity13: ".35",
    color5: null,
    background5: null,
    cursor5: null,
    hasTitle5: false,
    hasDiv9: false,
    hasDiv10: false,
    hasSub10: false,
    opacity15: ".35",
    color6: null,
    background6: null,
    cursor6: null,
    hasTitle6: false,
    hasDiv11: false,
    hasDiv12: false,
    hasSub11: false,
    hasSub12: false,
    hasSub13: false,
    color7: "var(--muted)",
    background7: "transparent",
    cursor7: null,
    opacity19: null,
    hasTitle7: true,
    title7: "1",
    hasDiv13: true,
    hasDiv14: false,
    hasSub14: false,
    hasSub15: false,
    hasSub16: false,
  },
  {
    opacity: null,
    color: "var(--muted)",
    background: "transparent",
    cursor: null,
    hasTitle: true,
    hasDiv: true,
    hasDiv2: false,
    hasSub: false,
    hasSub2: false,
    hasSub3: false,
    opacity5: null,
    color2: "var(--muted)",
    background2: "transparent",
    cursor2: null,
    hasTitle2: true,
    hasDiv3: true,
    hasDiv4: false,
    hasSub4: false,
    today: false,
    opacity7: null,
    color3: "var(--muted)",
    background3: "transparent",
    cursor3: null,
    hasTitle3: true,
    hasDiv5: true,
    hasDiv6: false,
    hasSub5: false,
    hasSub6: false,
    hasSub7: false,
    opacity11: null,
    color4: "var(--muted)",
    background4: "transparent",
    cursor4: null,
    hasTitle4: true,
    hasDiv7: true,
    hasDiv8: false,
    hasSub8: false,
    hasSub9: false,
    opacity13: null,
    color5: "var(--muted)",
    background5: "transparent",
    cursor5: null,
    hasTitle5: true,
    hasDiv9: true,
    hasDiv10: false,
    hasSub10: false,
    opacity15: null,
    color6: "var(--muted)",
    background6: "transparent",
    cursor6: null,
    hasTitle6: true,
    hasDiv11: true,
    hasDiv12: false,
    hasSub11: false,
    hasSub12: false,
    hasSub13: false,
    color7: "var(--muted)",
    background7: "transparent",
    cursor7: null,
    opacity19: null,
    hasTitle7: true,
    title7: "8",
    hasDiv13: true,
    hasDiv14: false,
    hasSub14: false,
    hasSub15: false,
    hasSub16: false,
  },
  {
    opacity: null,
    color: null,
    background: null,
    cursor: "pointer",
    hasTitle: false,
    hasDiv: false,
    hasDiv2: true,
    title: "9",
    desc: "3/3",
    hasSub: true,
    opacity2: ".55",
    hasSub2: true,
    opacity3: ".55",
    hasSub3: true,
    opacity4: ".55",
    opacity5: null,
    color2: null,
    background2: null,
    cursor2: "pointer",
    hasTitle2: false,
    hasDiv3: false,
    hasDiv4: true,
    title2: "10",
    desc2: "0/1",
    hasSub4: true,
    opacity6: null,
    today: false,
    opacity7: null,
    color3: null,
    background3: null,
    cursor3: "pointer",
    hasTitle3: false,
    hasDiv5: false,
    hasDiv6: true,
    title3: "11",
    hasSpan: false,
    desc3: "3/3",
    hasSub5: true,
    opacity8: ".55",
    hasSub6: true,
    opacity9: ".55",
    hasSub7: true,
    opacity10: ".55",
    opacity11: null,
    color4: null,
    background4: null,
    cursor4: "pointer",
    hasTitle4: false,
    hasDiv7: false,
    hasDiv8: true,
    title4: "12",
    desc4: "1/2",
    hasSub8: true,
    opacity12: ".55",
    hasSub9: true,
    opacity13: null,
    color5: null,
    background5: null,
    cursor5: "pointer",
    hasTitle5: false,
    hasDiv9: false,
    hasDiv10: true,
    title5: "13",
    desc5: "1/1",
    hasSub10: true,
    opacity14: ".55",
    opacity15: null,
    color6: null,
    background6: null,
    cursor6: "pointer",
    hasTitle6: false,
    hasDiv11: false,
    hasDiv12: true,
    title6: "14",
    desc6: "3/3",
    hasSub11: true,
    opacity16: ".55",
    hasSub12: true,
    opacity17: ".55",
    hasSub13: true,
    opacity18: ".55",
    color7: null,
    background7: null,
    cursor7: "pointer",
    opacity19: null,
    hasTitle7: false,
    hasDiv13: false,
    hasDiv14: true,
    title8: "15",
    desc7: "2/3",
    hasSub14: true,
    hasSub15: true,
    opacity20: ".55",
    hasSub16: true,
    opacity21: ".55",
  },
  {
    opacity: null,
    color: null,
    background: null,
    cursor: "pointer",
    hasTitle: false,
    hasDiv: false,
    hasDiv2: true,
    title: "16",
    desc: "3/3",
    hasSub: true,
    opacity2: ".55",
    hasSub2: true,
    opacity3: ".55",
    hasSub3: true,
    opacity4: ".55",
    opacity5: null,
    color2: null,
    background2: null,
    cursor2: "pointer",
    hasTitle2: false,
    hasDiv3: false,
    hasDiv4: true,
    title2: "17",
    desc2: "1/1",
    hasSub4: true,
    opacity6: ".55",
    today: true,
    opacity7: null,
    color3: null,
    background3: null,
    cursor3: "pointer",
    hasTitle3: false,
    hasDiv5: false,
    hasDiv6: true,
    title3: "18",
    hasSpan: true,
    desc3: "0/3",
    hasSub5: true,
    opacity8: null,
    hasSub6: true,
    opacity9: null,
    hasSub7: true,
    opacity10: null,
    opacity11: null,
    color4: null,
    background4: null,
    cursor4: "pointer",
    hasTitle4: false,
    hasDiv7: false,
    hasDiv8: true,
    title4: "19",
    desc4: "2개",
    hasSub8: true,
    opacity12: null,
    hasSub9: true,
    opacity13: null,
    color5: null,
    background5: null,
    cursor5: "pointer",
    hasTitle5: false,
    hasDiv9: false,
    hasDiv10: true,
    title5: "20",
    desc5: "1개",
    hasSub10: true,
    opacity14: null,
    opacity15: null,
    color6: null,
    background6: null,
    cursor6: "pointer",
    hasTitle6: false,
    hasDiv11: false,
    hasDiv12: true,
    title6: "21",
    desc6: "3개",
    hasSub11: true,
    opacity16: null,
    hasSub12: true,
    opacity17: null,
    hasSub13: true,
    opacity18: null,
    color7: null,
    background7: null,
    cursor7: "pointer",
    opacity19: null,
    hasTitle7: false,
    hasDiv13: false,
    hasDiv14: true,
    title8: "22",
    desc7: "3개",
    hasSub14: true,
    hasSub15: true,
    opacity20: null,
    hasSub16: true,
    opacity21: null,
  },
  {
    opacity: null,
    color: null,
    background: null,
    cursor: "pointer",
    hasTitle: false,
    hasDiv: false,
    hasDiv2: true,
    title: "23",
    desc: "3개",
    hasSub: true,
    opacity2: null,
    hasSub2: true,
    opacity3: null,
    hasSub3: true,
    opacity4: null,
    opacity5: null,
    color2: null,
    background2: null,
    cursor2: "pointer",
    hasTitle2: false,
    hasDiv3: false,
    hasDiv4: true,
    title2: "24",
    desc2: "1개",
    hasSub4: true,
    opacity6: null,
    today: false,
    opacity7: null,
    color3: null,
    background3: null,
    cursor3: "pointer",
    hasTitle3: false,
    hasDiv5: false,
    hasDiv6: true,
    title3: "25",
    hasSpan: false,
    desc3: "3개",
    hasSub5: true,
    opacity8: null,
    hasSub6: true,
    opacity9: null,
    hasSub7: true,
    opacity10: null,
    opacity11: null,
    color4: null,
    background4: null,
    cursor4: "pointer",
    hasTitle4: false,
    hasDiv7: false,
    hasDiv8: true,
    title4: "26",
    desc4: "2개",
    hasSub8: true,
    opacity12: null,
    hasSub9: true,
    opacity13: null,
    color5: null,
    background5: null,
    cursor5: "pointer",
    hasTitle5: false,
    hasDiv9: false,
    hasDiv10: true,
    title5: "27",
    desc5: "1개",
    hasSub10: true,
    opacity14: null,
    opacity15: null,
    color6: null,
    background6: null,
    cursor6: "pointer",
    hasTitle6: false,
    hasDiv11: false,
    hasDiv12: true,
    title6: "28",
    desc6: "3개",
    hasSub11: true,
    opacity16: null,
    hasSub12: true,
    opacity17: null,
    hasSub13: true,
    opacity18: null,
    color7: null,
    background7: null,
    cursor7: "pointer",
    opacity19: null,
    hasTitle7: false,
    hasDiv13: false,
    hasDiv14: true,
    title8: "29",
    desc7: "3개",
    hasSub14: true,
    hasSub15: true,
    opacity20: null,
    hasSub16: true,
    opacity21: null,
  },
  {
    opacity: null,
    color: null,
    background: null,
    cursor: "pointer",
    hasTitle: false,
    hasDiv: false,
    hasDiv2: true,
    title: "30",
    desc: "3개",
    hasSub: true,
    opacity2: null,
    hasSub2: true,
    opacity3: null,
    hasSub3: true,
    opacity4: null,
    opacity5: ".35",
    color2: null,
    background2: null,
    cursor2: null,
    hasTitle2: false,
    hasDiv3: false,
    hasDiv4: false,
    hasSub4: false,
    today: false,
    opacity7: ".35",
    color3: null,
    background3: null,
    cursor3: null,
    hasTitle3: false,
    hasDiv5: false,
    hasDiv6: false,
    hasSub5: false,
    hasSub6: false,
    hasSub7: false,
    opacity11: ".35",
    color4: null,
    background4: null,
    cursor4: null,
    hasTitle4: false,
    hasDiv7: false,
    hasDiv8: false,
    hasSub8: false,
    hasSub9: false,
    opacity13: ".35",
    color5: null,
    background5: null,
    cursor5: null,
    hasTitle5: false,
    hasDiv9: false,
    hasDiv10: false,
    hasSub10: false,
    opacity15: ".35",
    color6: null,
    background6: null,
    cursor6: null,
    hasTitle6: false,
    hasDiv11: false,
    hasDiv12: false,
    hasSub11: false,
    hasSub12: false,
    hasSub13: false,
    color7: null,
    background7: null,
    cursor7: null,
    opacity19: ".35",
    hasTitle7: false,
    hasDiv13: false,
    hasDiv14: false,
    hasSub14: false,
    hasSub15: false,
    hasSub16: false,
  },
];
const STEPS_LIST = [
  { no: "1", title: "주 · 월 넘겨 보기", desc: "위 박스에서 주를 넘기거나 주간/월간을 바꿔 봐요." },
  { no: "2", title: "할 일 체크", desc: "네모를 누르면 체크, 할 일을 누르면 상세가 열려요." },
  { no: "3", title: "수정 · 끝내기", desc: "지난 플랜을 보거나 플랜을 고치고 끝낼 수 있어요." },
];
const LINK_LIST = [
  { hasWeak: false, color: "#b5577a", text: "국어", text2: "· 수특 문학 p.60~85", desc: "45분 ›" },
  { hasWeak: false, color: "#7a68b8", text: "영어", text2: "· 영단어 50개 암기", desc: "20분 ›" },
  { hasWeak: true, color: "#b5577a", text: "국어", text2: "· 비문학 추론 개념 + 점검 (1/3)", desc: "40분 ›" },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 정시플랜, 이렇게 써요 이 화면에서  */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">정시플랜, 이렇게 써요</h2>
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

/* 팝업: ✕ 지난 정시 플랜 끝난 플랜은 읽기만 할 수 있어요. 끝남 1학기 기말 */
function PastPlansModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>지난 정시 플랜</h3>
          <p className="cm-sub">끝난 플랜은 읽기만 할 수 있어요.</p>
          <div className="cm-ritem pl-pastrow" onClick={onClose}>
            <span>
              <span className="cm-badge">종료</span>
              {' '}
              <b>1학기 기말고사까지</b>
              <span className="cm-muted">{' '}· 8.19 ~ 10.17</span>
            </span>
            {' '}
            <span style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span className="cm-muted" style={{ fontSize: "12.5px" }}>체크율 81%</span>
              <button className="cm-btn cm-sm cm-btn-outline">보기</button>
            </span>
          </div>
          <div className="cm-ritem pl-pastrow" onClick={onClose}>
            <span>
              <span className="cm-badge">종료</span>
              {' '}
              <b>1학기 중간고사까지</b>
              <span className="cm-muted">{' '}· 6.1 ~ 7.19</span>
            </span>
            {' '}
            <span style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span className="cm-muted" style={{ fontSize: "12.5px" }}>체크율 74%</span>
              <button className="cm-btn cm-sm cm-btn-outline">보기</button>
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 이 플랜을 끝낼까요? "3월 학평까지" 플랜을 지금 끝내면 지난 플랜 */
function EndPlanModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>이 플랜을 끝낼까요?</h3>
          <p className="cm-sub">"3월 학평까지" 플랜을 지금 끝내면 지난 플랜으로 옮겨져요. 지난 플랜은 읽기만 할 수 있어요.</p>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none", margin: "14px 0" }}>
            <div style={{ padding: "4px 0" }}>· 국어·영어·수학 3과목이 함께 끝나요</div>
            <div style={{ padding: "4px 0" }}>· 지금까지 체크한 기록과 남은 할 일은 지난 플랜에 그대로 남아요</div>
            <div style={{ padding: "4px 0" }}>· 끝낸 플랜은 지난 플랜에서 읽기만 할 수 있어요</div>
            <div style={{ padding: "4px 0" }}>· 끝낸 뒤에 새 플랜을 만들 수 있어요</div>
          </div>
          <p className="cm-muted" style={{ marginBottom: "18px" }}>끝낸 플랜은 되돌릴 수 없어요.</p>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>계속 진행</button>
            <button className="cm-btn cm-primary">플랜 끝내기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 11월 9일 (월) 할 일 정시 플랜 · 3개 · 계획 1시간 45분 */
function DayModal({ onClose }) {
  const navigate = useNavigate();
  return (
    <Modal>
      <div className="cm-dialog-bg cm-theme-jeongsi cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>11월 9일 (월) 할 일</h3>
          <p className="cm-sub">정시 플랜 · 3개 · 계획 1시간 45분 · 체크 3 / 3</p>
          {LINK_LIST.map((it, i) => (
            <div key={i} className="dt-day cm-link" onClick={() => navigate('/jeongsiPlaner/study/detail/1')}>
              <span className="pl-check cm-on">✓</span>
              {it.hasWeak && (
                <span className="pl-tag cm-weak" style={{ margin: "0" }}>약점 제안</span>
              )}
              <span style={{ flex: 1, textDecoration: "line-through", color: "var(--muted)" }}>
                <span style={{ color: it.color, fontWeight: 650 }}>{it.text}</span>
                {' '}{it.text2}
              </span>
              <span className="cm-muted" style={{ fontSize: "12px" }}>{it.desc}</span>
            </div>
          ))}
          <div style={{ textAlign: "right", marginTop: "14px" }}>
            <button className="cm-btn cm-primary" onClick={onClose}>확인</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function JeongsiPlanerMonth() {
  const navigate = useNavigate();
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
              <h1>
                <span className="cm-icon">
                  <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                    <rect height="16" rx="2" width="18" x="3" y="5" />
                    <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                  </svg>
                </span>
                3월 학평까지
                <span className="pl-dday">D-126</span>
              </h1>
              <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
                <span className="cm-qicon">?</span>
                이용 방법
              </button>
            </div>
          </div>
        </div>
        <div className="pl-checkbanner">
          <span className="cm-ic">📅</span>
          <div style={{ flex: 1 }}>
            <b>11/16(월) 주간 점검을 아직 안 했어요</b>
            <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "2px" }}>지난주(11.09~11.15) 결과로 이번 주 할 일을 맞춰 보세요. 점검하지 않으면 지금 플랜 그대로 이어져요.</div>
          </div>
          <button className="cm-btn cm-primary cm-sm" onClick={() => navigate('/jeongsiPlaner/weekCheck')}>점검하기</button>
          <span className="cm-x" title="닫기">✕</span>
        </div>
        <div className="pl-tbox">
          <div className="pl-weekhead">
            <button aria-label="이전 달" className="pl-arrow">‹</button>
            <h2 className="pl-weektitle">2026년 11월</h2>
            <button aria-label="다음 달" className="pl-arrow">›</button>
            <div className="cm-pill-toggle">
              <div className="cm-opt" onClick={() => navigate('/jeongsiPlaner/week')}>주간</div>
              <div className="cm-opt cm-on" onClick={() => navigate('/jeongsiPlaner/month')}>월간</div>
            </div>
            <div className="pl-acts">
              <button className="pl-pastbtn" title="끝난 정시 플랜을 읽기 전용으로 봐요" onClick={() => setModal('PastPlansModal')}>
                지난 플랜{' '}
                <b>2</b>
              </button>
              <i aria-hidden="true" className="pl-sep"></i>
              <span className="cm-small-link" onClick={() => navigate('/jeongsiPlaner/modify')}>수정하기</span>
              <i aria-hidden="true" className="pl-sep"></i>
              <span className="cm-small-link" title="이 플랜을 끝내고 지난 플랜으로 옮겨요" onClick={() => setModal('EndPlanModal')}>끝내기</span>
            </div>
          </div>
          <div className="pl-filterrow">
            <div aria-label="과목 고르기" className="pl-chips" role="group">
              <span className="pl-chip cm-on">전체</span>
              {CHIP_LIST.map((it, i) => (
                <span key={i} className="pl-chip">
                  <span className="cm-dot" style={{ background: it.background }}></span>
                  {it.chip}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="cm-card">
          <div className="cal-grid" style={{ marginBottom: "6px" }}>
            <div style={{ textAlign: "center", fontWeight: 600 }}>월</div>
            <div style={{ textAlign: "center", fontWeight: 600 }}>화</div>
            <div style={{ textAlign: "center", fontWeight: 600 }}>수</div>
            <div style={{ textAlign: "center", fontWeight: 600 }}>목</div>
            <div style={{ textAlign: "center", fontWeight: 600 }}>금</div>
            <div style={{ textAlign: "center", fontWeight: 600 }}>토</div>
            <div style={{ textAlign: "center", fontWeight: 600 }}>일</div>
          </div>
          {GRID_LIST.map((it, i) => (
            <div key={i} className="cal-grid" style={{ marginBottom: "6px" }}>
              <div className="cal-cell" style={{ minHeight: "112px", opacity: it.opacity, color: it.color, background: it.background, cursor: it.cursor }}>
                {it.hasTitle && (
                  <b style={{ opacity: ".5" }}>2</b>
                )}
                {it.hasDiv && (
                  <div style={{ fontSize: "11px", opacity: ".6", marginTop: "4px" }}>플랜 기간 아님</div>
                )}
                {it.hasDiv2 && (
                  <div className="cm-flex-between" style={{ marginBottom: "4px" }}>
                    <b>{it.title}</b>
                    <span className="cm-muted" style={{ fontSize: "11px" }}>{it.desc}</span>
                  </div>
                )}
                {it.hasSub && (
                  <div className="cm-sub" style={{ background: "#d98fa8", opacity: it.opacity2 }}>국어·수특 문학 p…</div>
                )}
                {it.hasSub2 && (
                  <div className="cm-sub" style={{ background: "#a99bd6", opacity: it.opacity3 }}>영어·영단어 50개…</div>
                )}
                {it.hasSub3 && (
                  <div className="cm-sub" style={{ background: "#d98fa8", opacity: it.opacity4 }}>국어·비문학 추론 …</div>
                )}
              </div>
              <div className="cal-cell" style={{ minHeight: "112px", opacity: it.opacity5, color: it.color2, background: it.background2, cursor: it.cursor2 }}>
                {it.hasTitle2 && (
                  <b style={{ opacity: ".5" }}>3</b>
                )}
                {it.hasDiv3 && (
                  <div style={{ fontSize: "11px", opacity: ".6", marginTop: "4px" }}>플랜 기간 아님</div>
                )}
                {it.hasDiv4 && (
                  <div className="cm-flex-between" style={{ marginBottom: "4px" }}>
                    <b>{it.title2}</b>
                    <span className="cm-muted" style={{ fontSize: "11px" }}>{it.desc2}</span>
                  </div>
                )}
                {it.hasSub4 && (
                  <div className="cm-sub" style={{ background: "#8aa3d9", opacity: it.opacity6 }}>수학·수학Ⅰ 로그함…</div>
                )}
              </div>
              <div className={`cal-cell${it.today ? ' cm-today' : ''}`} style={{ minHeight: "112px", opacity: it.opacity7, color: it.color3, background: it.background3, cursor: it.cursor3 }}>
                {it.hasTitle3 && (
                  <b style={{ opacity: ".5" }}>4</b>
                )}
                {it.hasDiv5 && (
                  <div style={{ fontSize: "11px", opacity: ".6", marginTop: "4px" }}>플랜 기간 아님</div>
                )}
                {it.hasDiv6 && (
                  <div className="cm-flex-between" style={{ marginBottom: "4px" }}>
                    <b>
                      {it.title3}
                      {it.hasSpan && (
                        <span style={{ color: "var(--accent-text)" }}>오늘</span>
                      )}
                    </b>
                    <span className="cm-muted" style={{ fontSize: "11px" }}>{it.desc3}</span>
                  </div>
                )}
                {it.hasSub5 && (
                  <div className="cm-sub" style={{ background: "#d98fa8", opacity: it.opacity8 }}>국어·비문학 추론 …</div>
                )}
                {it.hasSub6 && (
                  <div className="cm-sub" style={{ background: "#8aa3d9", opacity: it.opacity9 }}>수학·수학Ⅰ 삼각함…</div>
                )}
                {it.hasSub7 && (
                  <div className="cm-sub" style={{ background: "#a99bd6", opacity: it.opacity10 }}>영어·어법 오답 2…</div>
                )}
              </div>
              <div className="cal-cell" style={{ minHeight: "112px", opacity: it.opacity11, color: it.color4, background: it.background4, cursor: it.cursor4 }}>
                {it.hasTitle4 && (
                  <b style={{ opacity: ".5" }}>5</b>
                )}
                {it.hasDiv7 && (
                  <div style={{ fontSize: "11px", opacity: ".6", marginTop: "4px" }}>플랜 기간 아님</div>
                )}
                {it.hasDiv8 && (
                  <div className="cm-flex-between" style={{ marginBottom: "4px" }}>
                    <b>{it.title4}</b>
                    <span className="cm-muted" style={{ fontSize: "11px" }}>{it.desc4}</span>
                  </div>
                )}
                {it.hasSub8 && (
                  <div className="cm-sub" style={{ background: "#a99bd6", opacity: it.opacity12 }}>영어·모의고사 기출…</div>
                )}
                {it.hasSub9 && (
                  <div className="cm-sub" style={{ background: "#d98fa8" }}>국어·비문학 추론 …</div>
                )}
              </div>
              <div className="cal-cell" style={{ minHeight: "112px", opacity: it.opacity13, color: it.color5, background: it.background5, cursor: it.cursor5 }}>
                {it.hasTitle5 && (
                  <b style={{ opacity: ".5" }}>6</b>
                )}
                {it.hasDiv9 && (
                  <div style={{ fontSize: "11px", opacity: ".6", marginTop: "4px" }}>플랜 기간 아님</div>
                )}
                {it.hasDiv10 && (
                  <div className="cm-flex-between" style={{ marginBottom: "4px" }}>
                    <b>{it.title5}</b>
                    <span className="cm-muted" style={{ fontSize: "11px" }}>{it.desc5}</span>
                  </div>
                )}
                {it.hasSub10 && (
                  <div className="cm-sub" style={{ background: "#8aa3d9", opacity: it.opacity14 }}>수학·오답 4문제 …</div>
                )}
              </div>
              <div className="cal-cell" style={{ minHeight: "112px", opacity: it.opacity15, color: it.color6, background: it.background6, cursor: it.cursor6 }}>
                {it.hasTitle6 && (
                  <b style={{ opacity: ".5" }}>7</b>
                )}
                {it.hasDiv11 && (
                  <div style={{ fontSize: "11px", opacity: ".6", marginTop: "4px" }}>플랜 기간 아님</div>
                )}
                {it.hasDiv12 && (
                  <div className="cm-flex-between" style={{ marginBottom: "4px" }}>
                    <b>{it.title6}</b>
                    <span className="cm-muted" style={{ fontSize: "11px" }}>{it.desc6}</span>
                  </div>
                )}
                {it.hasSub11 && (
                  <div className="cm-sub" style={{ background: "#a99bd6", opacity: it.opacity16 }}>영어·모의고사 기출…</div>
                )}
                {it.hasSub12 && (
                  <div className="cm-sub" style={{ background: "#d98fa8", opacity: it.opacity17 }}>국어·수특 문학 p…</div>
                )}
                {it.hasSub13 && (
                  <div className="cm-sub" style={{ background: "#8aa3d9", opacity: it.opacity18 }}>수학·수특 수학Ⅰ …</div>
                )}
              </div>
              <div className="cal-cell" style={{ minHeight: "112px", color: it.color7, background: it.background7, cursor: it.cursor7, opacity: it.opacity19 }}>
                {it.hasTitle7 && (
                  <b style={{ opacity: ".5" }}>{it.title7}</b>
                )}
                {it.hasDiv13 && (
                  <div style={{ fontSize: "11px", opacity: ".6", marginTop: "4px" }}>플랜 기간 아님</div>
                )}
                {it.hasDiv14 && (
                  <div className="cm-flex-between" style={{ marginBottom: "4px" }}>
                    <b>{it.title8}</b>
                    <span className="cm-muted" style={{ fontSize: "11px" }}>{it.desc7}</span>
                  </div>
                )}
                {it.hasSub14 && (
                  <div className="cm-sub" style={{ background: "#a99bd6" }}>영어·모의고사 기출…</div>
                )}
                {it.hasSub15 && (
                  <div className="cm-sub" style={{ background: "#d98fa8", opacity: it.opacity20 }}>국어·메가 비문학 …</div>
                )}
                {it.hasSub16 && (
                  <div className="cm-sub" style={{ background: "#8aa3d9", opacity: it.opacity21 }}>수학·메가스터디 수…</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PastPlansModal' && <PastPlansModal onClose={() => setModal(null)} />}
      {modal === 'EndPlanModal' && <EndPlanModal onClose={() => setModal(null)} />}
      {modal === 'DayModal' && <DayModal onClose={() => setModal(null)} />}
    </>
  );
}
