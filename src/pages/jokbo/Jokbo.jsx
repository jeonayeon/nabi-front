import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import JokboList from './JokboList';
import JokboOwned from './JokboOwned';
import JokboTrend from './JokboTrend';
import JokboMine from './JokboMine';

/**
 * 족보 (부모) — 머리 · 탭 · 시험지 올리기 팝업을 갖고, 탭에 맞는 화면을 끼워 넣어요
 * URL: /jokbo?tab=list | owned | trend | mine
 * 정의서: 아연_족보 <Jokbo.jsx> (목록·필터는 여기서 불러 props로 넘기는 구조 — 지금은 각 화면 안 더미)
 */
const TABS = ['list', 'owned', 'trend', 'mine'];
const TAB_INFO = {
  list: { label: '족보 목록', title: '족보 목록', desc: '학생들이 올린 시험지를 검색하고 필터로 찾아서 포인트로 구매해요' },
  owned: { label: '보유 중인 족보', title: '보유 중인 족보', desc: '포인트로 구매한 족보를 확인하고 다운로드할 수 있어요' },
  trend: { label: '오답·출제 경향', title: '오답·출제 경향', desc: '같은 학교 학생들이 올린 시험지로 만든 출제 · 오답 통계예요 (최근 3년)' },
  mine: { label: '내가 올린 자료', title: '내가 올린 자료', desc: '내가 올린 시험지의 반영 상태와 적립된 포인트를 확인해요' },
};

/* ---------- 더미 데이터 ---------- */
const CHIP_LIST = [
  { on: false, chip: "전체" },
  { on: false, chip: "국어" },
  { on: true, chip: "수학" },
  { on: false, chip: "영어" },
];
const CHIP_LIST_2 = [
  { on: false, chip: "전체" },
  { on: true, chip: "고1" },
  { on: false, chip: "고2" },
  { on: false, chip: "고3" },
];
const LI_LIST = [
  { no: "1", title: "족보 찾기", desc: "학교 · 과목 · 학년으로 시험지를 찾아요." },
  { no: "2", title: "포인트로 구매", desc: "구매한 족보는 보유 중인 족보에서 다시 볼 수 있어요." },
  { no: "3", title: "시험지 올리기", desc: "우리 학교 시험지를 올리면 50P를 받아요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 족보, 이렇게 써요 이 화면에서 할  */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>족보, 이렇게 써요</h2>
          <p className="cm-muted cm-small">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="cm-stack cm-s12" style={{ listStyle: "none", padding: "0px", margin: "14px 0px 0px" }}>
            {LI_LIST.map((it, i) => (
              <li key={i} className="cm-row cm-nowrap" style={{ alignItems: "flex-start" }}>
                <span className="cs-step-title" style={{ margin: "0px" }}>
                  <span className="cs-no">{it.no}</span>
                </span>
                <div>
                  <b>{it.title}</b>
                  <div className="cm-small cm-muted">{it.desc}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="cm-tiny cm-muted" style={{ marginTop: "12px" }}>안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.</p>
        </div>
        <div className="cm-modal-foot">
          <label className="cm-check cm-grow">
            <input type="checkbox" />
            다시 보지 않기
          </label>
          <button className="cm-btn cm-dark" type="button">시작하기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 시험지 올리기 우리 학교 시험지 정보를 입력해 주세요. 업로드하면 50P */
function UploadModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="시험지 올리기" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>시험지 올리기</h2>
            <p className="cm-desc">우리 학교 시험지 정보를 입력해 주세요. 업로드하면 50P를 받아요.</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack">
            <div className="cm-kv-box">
              <span className="cm-small cm-muted">학교</span>
              <span>
                <b>○○고등학교</b>
                {' '}
                <span className="cm-badge cm-b-mute">내 학교</span>
              </span>
            </div>
            <div className="cm-field">
              <span className="cm-label">과목</span>
              <div className="cm-chips">
                {CHIP_LIST.map((it, i) => (
                  <button key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
                ))}
              </div>
            </div>
            <div className="cm-field">
              <span className="cm-label">학년</span>
              <div className="cm-chips">
                {CHIP_LIST_2.map((it, i) => (
                  <button key={i} className={`cm-chip${it.on ? ' cm-on' : ''}`} type="button">{it.chip}</button>
                ))}
              </div>
            </div>
            <div className="cm-grid2">
              <div className="cm-field">
                <span className="cm-label">학기</span>
                <div className="cm-chips">
                  <button className="cm-chip" type="button">1학기</button>
                  <button className="cm-chip cm-on" type="button">2학기</button>
                </div>
              </div>
              <div className="cm-field">
                <span className="cm-label">시험</span>
                <div className="cm-chips">
                  <button className="cm-chip" type="button">중간고사</button>
                  <button className="cm-chip cm-on" type="button">기말고사</button>
                </div>
              </div>
            </div>
            <div className="cm-field" style={{ maxWidth: "160px" }}>
              <label htmlFor="up-year">연도</label>
              <select className="cm-input cm-sm">
                <option>2026</option>
                <option>2025</option>
                <option>2024</option>
              </select>
            </div>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn cm-dark cm-block" type="button">다음</button>
        </div>
      </section>
    </div>
    </>
  );
}

export default function Jokbo() {
  const [params] = useSearchParams();
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'list';
  const [modal, setModal] = useState(null);
  return (
    <>
    <div className="cm-root jb-area cm-screen">
      <div className="cm-container cm-mid cm-main">
        <div className="cm-page-head">
          <div className="cm-crumb">족보</div>
          <div className="cm-ph-row">
            <div>
              <div className="cm-ph-title">
                <span className="cm-ph-icon">
                  <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <path className="cm-i-fill" d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5z" />
                    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 0 1.5-1.5zM11 19h2" />
                  </svg>
                </span>
                <h1>{TAB_INFO[tab].title}</h1>
                <button className="cm-guide-btn" data-page="JOKBO" type="button" onClick={() => setModal('guide')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">{TAB_INFO[tab].desc}</p>
            </div>
            <button className="cm-btn cm-primary" type="button" onClick={() => setModal('upload')}>시험지 올리기</button>
          </div>
        </div>
        <div className="cm-panel">
          <div className="cm-ptabs" role="tablist">
            {TABS.map((t) => (
              <Link key={t} to={`/jokbo?tab=${t}`} aria-selected={tab === t} className={`cm-ptab${tab === t ? ' cm-on' : ''}`} role="tab">{TAB_INFO[t].label}</Link>
            ))}
          </div>
          {tab === 'list' && <JokboList />}
          {tab === 'owned' && <JokboOwned />}
          {tab === 'trend' && <JokboTrend />}
          {tab === 'mine' && <JokboMine />}
        </div>
      </div>
    </div>
      {modal === 'guide' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'upload' && <UploadModal onClose={() => setModal(null)} />}
    </>
  );
}
