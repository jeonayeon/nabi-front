import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';

/**
 * 문제 DB 목록 (문제 검수)
 * URL: /admin/problemDb/list
 * 정의서: 정회_관리자 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const INPUT_LIST = [
  { options: [{ text: "학교 전체" }, { text: "서울고등학교" }, { text: "한양중학교" }, { text: "대치중학교" }] },
  {
    options: [
      { text: "학년 전체" },
      { text: "중1" },
      { text: "중2" },
      { text: "중3" },
      { text: "고1" },
      { text: "고2" },
      { text: "고3" },
    ],
  },
  { options: [{ text: "과목 전체" }, { text: "국어" }, { text: "수학" }, { text: "영어" }] },
  { options: [{ text: "상태 전체" }, { text: "대기" }, { text: "승인" }, { text: "반려" }] },
];
const TR_LIST = [
  {
    desc: "Q-1033",
    text: "현재완료 시제 빈칸 추론",
    text2: "한국디지털미디어고등학교·고1",
    text3: "영어·문법",
    text4: "2026.11.11",
    hasBadgeSoft: true,
    hasBadgeGood: false,
    hasPrimary: true,
    text5: "",
  },
  {
    desc: "Q-1032",
    text: "소인수분해 활용",
    text2: "가산중학교·중2",
    text3: "수학·소인수분해",
    text4: "2026.11.10",
    hasBadgeSoft: true,
    hasBadgeGood: false,
    hasPrimary: true,
    text5: "",
  },
  {
    desc: "Q-1031",
    text: "이차방정식 근의 공식 활용",
    text2: "서울고등학교·고1",
    text3: "수학·이차방정식",
    text4: "2026.11.11",
    hasBadgeSoft: true,
    hasBadgeGood: false,
    hasPrimary: true,
    text5: "",
  },
  {
    desc: "Q-1030",
    text: "등차수열 일반항 구하기",
    text2: "대치중학교·중3",
    text3: "수학·수열",
    text4: "2026.11.10",
    hasBadgeSoft: true,
    hasBadgeGood: false,
    hasPrimary: true,
    text5: "",
  },
  {
    desc: "Q-1029",
    text: "관계대명사 that vs which",
    text2: "안산중학교·중3",
    text3: "영어·관계사",
    text4: "2026.11.09",
    hasBadgeSoft: true,
    hasBadgeGood: false,
    hasPrimary: true,
    text5: "",
  },
  {
    desc: "Q-1028",
    text: "엽록체 광합성 메커니즘",
    text2: "경기과학고등학교·고2",
    text3: "과학·광합성",
    text4: "2026.11.08",
    hasBadgeSoft: false,
    hasBadgeGood: true,
    hasPrimary: false,
    text5: "—",
  },
];

/* 팝업: ✕ 현재완료 시제 빈칸 추론 Q-1033 · 한국디지털미디어고등학교·고1 */
function PopupModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>현재완료 시제 빈칸 추론</h3>
          <div className="cm-sub">Q-1033 · 한국디지털미디어고등학교·고1 · 영어·문법</div>
          <div className="cm-card cm-placeholder-box" style={{ background: "var(--info-bg)", border: "none" }}>문제·보기·정답·해설 미리보기 (실제 데이터 연동 시 렌더링)</div>
          <input className="cm-input" placeholder="반려 사유 (반려 시 필수)" style={{ marginTop: "14px" }} />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }} onClick={onClose}>닫기</button>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px", color: "var(--bad)" }} onClick={onClose}>반려</button>
            <button className="cm-btn cm-primary" onClick={onClose}>승인</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function AdminProblemList() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5z" />
                  <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 0 1.5-1.5zM11 19h2" />
                </svg>
              </span>
              문제 DB 관리
            </h1>
          </div>
          <p>학교별 업로드 문제를 검수하고, 레벨테스트용 문제를 직접 작성해 등록합니다.</p>
        </div>
      </div>
      <div className="cm-tabbar">
        <div className="cm-tab cm-on" onClick={() => navigate('/admin/problemDb/list')}>문제 검수</div>
        <div className="cm-tab" onClick={() => navigate('/admin/problemDb/levelTest')}>레벨테스트 문제 등록</div>
      </div>
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>문제 목록</div>
          <div>
            <span className="cm-badge cm-badge-soft" style={{ marginRight: "8px" }}>검수 대기 5건</span>
            <span className="cm-badge">전체 6건</span>
          </div>
        </div>
        <div className="cm-f-panel ad-fp">
          <div className="cm-f-top">
            <div className="cm-search-box">
              <span className="cm-ic">
                <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="16">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <input className="cm-input" placeholder="문제 ID·제목 검색" style={{ paddingLeft: "36px" }} />
            </div>
          </div>
          <div className="cm-f-row">
            {INPUT_LIST.map((it, i) => (
              <select key={i} className="cm-input">
                {it.options.map((x, xi) => (
                  <option key={xi}>{x.text}</option>
                ))}
              </select>
            ))}
          </div>
        </div>
        <table>
          <tbody>
            <tr>
              <th>문제 ID·제목</th>
              <th>학교·학년</th>
              <th>과목·단원</th>
              <th>등록일</th>
              <th>상태</th>
              <th>검수</th>
            </tr>
            {TR_LIST.map((it, i) => (
              <tr key={i}>
                <td>
                  <span className="cm-muted">{it.desc}</span>
                  <div style={{ fontWeight: 600 }}>{it.text}</div>
                </td>
                <td>{it.text2}</td>
                <td>{it.text3}</td>
                <td>{it.text4}</td>
                <td>
                  {it.hasBadgeSoft && (
                    <span className="cm-badge cm-badge-soft">검수 대기</span>
                  )}
                  {it.hasBadgeGood && (
                    <span className="cm-badge cm-badge-good">승인</span>
                  )}
                </td>
                <td>
                  {it.hasPrimary && (
                    <button className="cm-btn cm-sm cm-primary" onClick={() => setModal('PopupModal')}>검수하기</button>
                  )}
                  {it.text5}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <nav aria-label="페이지" className="cm-pager ad-pager">
          <button aria-label="이전" disabled type="button">‹</button>
          <button className="cm-on" type="button">1</button>
          <button type="button">2</button>
          <button type="button">3</button>
          <button type="button">4</button>
          <button aria-label="다음" type="button">›</button>
        </nav>
      </div>
      <div className="cm-dialog-bg">
        <div className="cm-dialog">
          <span className="cm-modal-close">✕</span>
          <h3>현재완료 시제 빈칸 추론</h3>
          <div className="cm-sub">Q-1033 · 한국디지털미디어고등학교·고1 · 영어·문법</div>
          <div className="cm-card cm-placeholder-box" style={{ background: "var(--info-bg)", border: "none" }}>문제·보기·정답·해설 미리보기 (실제 데이터 연동 시 렌더링)</div>
          <input className="cm-input" placeholder="반려 사유 (반려 시 필수)" style={{ marginTop: "14px" }} />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }}>닫기</button>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px", color: "var(--bad)" }}>반려</button>
            <button className="cm-btn cm-primary">승인</button>
          </div>
        </div>
      </div>
      <div className="cm-dialog-bg">
        <div className="cm-dialog">
          <span className="cm-modal-close">✕</span>
          <h3>소인수분해 활용</h3>
          <div className="cm-sub">Q-1032 · 가산중학교·중2 · 수학·소인수분해</div>
          <div className="cm-card cm-placeholder-box" style={{ background: "var(--info-bg)", border: "none" }}>문제·보기·정답·해설 미리보기 (실제 데이터 연동 시 렌더링)</div>
          <input className="cm-input" placeholder="반려 사유 (반려 시 필수)" style={{ marginTop: "14px" }} />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }}>닫기</button>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px", color: "var(--bad)" }}>반려</button>
            <button className="cm-btn cm-primary">승인</button>
          </div>
        </div>
      </div>
      <div className="cm-dialog-bg">
        <div className="cm-dialog">
          <span className="cm-modal-close">✕</span>
          <h3>이차방정식 근의 공식 활용</h3>
          <div className="cm-sub">Q-1031 · 서울고등학교·고1 · 수학·이차방정식</div>
          <div className="cm-card cm-placeholder-box" style={{ background: "var(--info-bg)", border: "none" }}>문제·보기·정답·해설 미리보기 (실제 데이터 연동 시 렌더링)</div>
          <input className="cm-input" placeholder="반려 사유 (반려 시 필수)" style={{ marginTop: "14px" }} />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }}>닫기</button>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px", color: "var(--bad)" }}>반려</button>
            <button className="cm-btn cm-primary">승인</button>
          </div>
        </div>
      </div>
      <div className="cm-dialog-bg">
        <div className="cm-dialog">
          <span className="cm-modal-close">✕</span>
          <h3>등차수열 일반항 구하기</h3>
          <div className="cm-sub">Q-1030 · 대치중학교·중3 · 수학·수열</div>
          <div className="cm-card cm-placeholder-box" style={{ background: "var(--info-bg)", border: "none" }}>문제·보기·정답·해설 미리보기 (실제 데이터 연동 시 렌더링)</div>
          <input className="cm-input" placeholder="반려 사유 (반려 시 필수)" style={{ marginTop: "14px" }} />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }}>닫기</button>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px", color: "var(--bad)" }}>반려</button>
            <button className="cm-btn cm-primary">승인</button>
          </div>
        </div>
      </div>
      <div className="cm-dialog-bg">
        <div className="cm-dialog">
          <span className="cm-modal-close">✕</span>
          <h3>관계대명사 that vs which</h3>
          <div className="cm-sub">Q-1029 · 안산중학교·중3 · 영어·관계사</div>
          <div className="cm-card cm-placeholder-box" style={{ background: "var(--info-bg)", border: "none" }}>문제·보기·정답·해설 미리보기 (실제 데이터 연동 시 렌더링)</div>
          <input className="cm-input" placeholder="반려 사유 (반려 시 필수)" style={{ marginTop: "14px" }} />
          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px" }}>닫기</button>
            <button className="cm-btn cm-btn-outline" style={{ marginRight: "8px", color: "var(--bad)" }}>반려</button>
            <button className="cm-btn cm-primary">승인</button>
          </div>
        </div>
      </div>
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
    </>
  );
}
