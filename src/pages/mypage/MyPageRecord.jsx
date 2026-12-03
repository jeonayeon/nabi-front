import { useState } from 'react';

import { useSearchParams, useNavigate } from 'react-router-dom';

/**
 * 학생부 기록 (?tab=CREATIVE/SUBJECT/BEHAVIOR)
 * URL: /mypage/record
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

const RECORD_TABS = ['CREATIVE', 'SUBJECT', 'BEHAVIOR'];

/* ---------- 더미 데이터 ---------- */
const PTAB_LIST = [
  { on: true, ariaSelected: "true", ptab: "창의적 체험활동", n: "3" },
  { on: false, ariaSelected: "false", ptab: "교과 세특", n: "2" },
  { on: false, ariaSelected: "false", ptab: "행동특성 및 종합의견", n: "0" },
];
const CARD_LIST = [
  {
    tag: "자율·자치",
    title: "학급 자치회 서기",
    desc: "· 고1 · 2026.3 ~ 지금",
    hasSpan: true,
    hasDesc: true,
    desc2: "학급 회의록 정리를 맡아 회의 안건을 분류하고 결정 사항을 공유하는 방식을 개선함. [학생부 원문 예시]",
    hasField: false,
    hasField2: false,
    hasDiv: false,
  },
  {
    tag: "동아리",
    title: "코딩 동아리 · 부장",
    desc: "· 고1 · 34시간 · 수정 중",
    hasSpan: false,
    hasDesc: false,
    hasField: true,
    hasField2: true,
    hasDiv: true,
  },
  {
    tag: "진로",
    title: "진로 탐색 · 데이터 분석가 직업 인터뷰",
    desc: "· 고1 1학기",
    hasSpan: true,
    hasDesc: true,
    desc2: "데이터 분석가 인터뷰를 통해 통계적 사고와 중요성을 알게 되었다고 발표함. [학생부 원문 예시]",
    hasField: false,
    hasField2: false,
    hasDiv: false,
  },
];
const PTAB_LIST_SUBJECT = [
  { on: false, ariaSelected: "false", ptab: "창의적 체험활동", n: "3" },
  { on: true, ariaSelected: "true", ptab: "교과 세특", n: "2" },
  { on: false, ariaSelected: "false", ptab: "행동특성 및 종합의견", n: "0" },
];
const PTAB_LIST_BEHAVIOR = [
  { on: false, ariaSelected: "false", ptab: "창의적 체험활동", n: "3" },
  { on: false, ariaSelected: "false", ptab: "교과 세특", n: "2" },
  { on: true, ariaSelected: "true", ptab: "행동특성 및 종합의견", n: "0" },
];
const LI_LIST = [
  { no: "1", title: "학생부 PDF 올리기", desc: "정부24·나이스에서 받은 PDF를 올리면 항목이 채워져요." },
  { no: "2", title: "항목 고치기", desc: "원문을 고치거나 내 메모를 남겨요." },
  { no: "3", title: "상담에 쓰기", desc: "학생부종합 상담에서 이 기록을 읽어요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 학생부 기록, 이렇게 써요 이 화면에 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>학생부 기록, 이렇게 써요</h2>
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
          <button className="cm-btn cm-dark" type="button" onClick={onClose}>시작하기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 학생부 파일 바꾸기 새 파일을 올리면 아래 학생부 항목이 새 파일 기준으 */
function PopupModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="학생부 파일 바꾸기" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>학생부 파일 바꾸기</h2>
            <p className="cm-desc">새 파일을 올리면 아래 학생부 항목이 새 파일 기준으로 다시 채워져요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack cm-s12">
            <div className="cm-field">
              <span className="cm-label">지금 쓰는 파일</span>
              <div className="cm-kv-box">
                <span>
                  <b>학생부 PDF 2026년 8월 발급 (고1 1학기까지)</b>
                  <br />
                  <span className="cm-tiny cm-muted">교과 세특 2개 · 창체 3개 · 행동특성 0개로 읽었어요</span>
                </span>
              </div>
            </div>
            <div className="cm-field">
              <span className="cm-label">새 파일</span>
              <div>
                <div className="cm-dropzone" role="button" tabIndex="0">
                  <div>
                    <b>PDF 올리기 또는 끌어다 놓기</b>
                    <div className="cm-small cm-muted">학교 홈페이지·정부24에서 받은 학생부 PDF · 최대 20MB</div>
                  </div>
                </div>
                <input accept=".pdf" hidden type="file" />
              </div>
            </div>
            <p className="cm-tiny cm-muted">직접 넣은 항목은 그대로 두고, 파일에서 읽은 항목만 새로 채워요.</p>
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-dark" type="button">바꾸기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 학생부 기록을 모두 지울까요? ✕ 올린 학생부 파일과 모든 항목(고친 내 */
function PopupModal2({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="학생부 기록을 모두 지울까요?" aria-modal="true" className="cm-modal cm-sm" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>학생부 기록을 모두 지울까요?</h2>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <p className="cm-small">올린 학생부 파일과 모든 항목(고친 내용 · 메모 포함)이 지워지고 되돌릴 수 없어요.</p>
          <p className="cm-tiny cm-muted" style={{ marginTop: "6px" }}>지운 뒤에는 학생부종합 상담에서 학생부 기록을 쓸 수 없어요.</p>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-danger" type="button">모두 지우기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 화면 상태: subject */
function MyPageRecordSubject() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M14 3v5h5" />
                <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8 13h8M8 17h5" />
              </svg>
            </span>
            <h1>학생부 기록</h1>
            <button className="cm-guide-btn" data-page="RECORD" type="button">
              <b>?</b>
              {' '}이용 방법
            </button>
          </div>
          <p className="cm-ph-desc">2022 개정 학생부 항목별로 정리해 두면 학생부종합 상담에 쓰여요</p>
        </div>
        <section className="cm-card cm-shadow cm-between">
          <div className="cm-grow">
            <h2 className="cm-sec-title" style={{ marginBottom: "2px" }}>학생부 파일</h2>
            <p className="cm-small">학생부_2026.pdf · 2026년 8월 발급 · 고1 1학기까지</p>
            <p className="cm-tiny cm-muted">
              정부24나 나이스에서 받은 PDF를 그대로 올리면 아래 항목이 자동으로 채워져요 ·{' '}
              <button className="cm-ulink" type="button">학생부 PDF 받는 방법</button>
            </p>
          </div>
          <div className="cm-row">
            <button className="cm-btn cm-dark" type="button">새 파일로 바꾸기</button>
            <button className="cm-btn cm-danger" type="button">전체 삭제</button>
          </div>
        </section>
        <div>
          <div className="cm-ptabs" role="tablist">
            {PTAB_LIST_SUBJECT.map((it, i) => (
              <button key={i} onClick={() => navigate(`/mypage/record?tab=${RECORD_TABS[i]}`)} className={`cm-ptab${it.on ? ' cm-on' : ''}`} aria-selected={it.ariaSelected} role="tab" type="button">
                {it.ptab}
                <span className="cm-n">{it.n}</span>
              </button>
            ))}
          </div>
          <section className="cm-card cm-strong cm-flat">
            <div className="cm-between" style={{ padding: "12px 18px", borderBottom: "1px solid var(--cm-line)" }}>
              <b className="cm-hand" style={{ fontSize: "22px" }}>고1</b>
              <span className="cm-tiny cm-muted">자율·자치 · 동아리 · 진로</span>
            </div>
            {CARD_LIST.map((it, i) => (
              <div key={i} style={{ padding: "14px 18px", borderBottom: "1px dashed var(--cm-line)", display: "grid", gridTemplateColumns: "90px minmax(0px, 1fr)", gap: "12px" }}>
                <span>
                  <span className="cm-tag">{it.tag}</span>
                </span>
                <div className="cm-stack cm-s8">
                  <div className="cm-between">
                    <span>
                      <b>{it.title}</b>
                      <span className="cm-tiny cm-muted">{it.desc}</span>
                    </span>
                    {it.hasSpan && (
                      <span className="cm-row">
                        <button className="cm-btn cm-xs" type="button">수정</button>
                        <button className="cm-btn cm-xs cm-danger" type="button">삭제</button>
                      </span>
                    )}
                  </div>
                  {it.hasDesc && (
                    <p className="cm-small" style={{ background: "var(--cm-soft)", padding: "8px 12px", borderRadius: "4px" }}>{it.desc2}</p>
                  )}
                  {it.hasField && (
                    <div className="cm-field">
                      <label>학생부 원문</label>
                      <textarea className="cm-input" defaultValue="교내 데이터를 수집해 시각화하는 프로젝트를 이끌며 부원들의 역할을 조율함. [학생부 원문 예시]" />
                    </div>
                  )}
                  {it.hasField2 && (
                    <div className="cm-field">
                      <label>내 메모</label>
                      <textarea className="cm-input" style={{ minHeight: "64px" }} defaultValue="교내 급식 대기 시간 데이터를 모아 파이썬으로 시각화함. 부원 6명과 역할을 나눠 발표 자료를 만듦." />
                    </div>
                  )}
                  {it.hasDiv && (
                    <div className="cm-row" style={{ justifyContent: "flex-end" }}>
                      <button className="cm-btn cm-sm" type="button">취소</button>
                      <button className="cm-btn cm-sm cm-dark" type="button">저장</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div className="cm-between" style={{ padding: "12px 18px" }}>
              <span className="cm-tiny cm-muted">파일에서 빠진 항목이 있나요? 직접 넣을 수 있어요</span>
              <button className="cm-btn cm-sm" type="button">+ 직접 추가</button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

/* 화면 상태: behavior */
function MyPageRecordBehavior() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M14 3v5h5" />
                <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8 13h8M8 17h5" />
              </svg>
            </span>
            <h1>학생부 기록</h1>
            <button className="cm-guide-btn" data-page="RECORD" type="button">
              <b>?</b>
              {' '}이용 방법
            </button>
          </div>
          <p className="cm-ph-desc">2022 개정 학생부 항목별로 정리해 두면 학생부종합 상담에 쓰여요</p>
        </div>
        <section className="cm-card cm-shadow cm-between">
          <div className="cm-grow">
            <h2 className="cm-sec-title" style={{ marginBottom: "2px" }}>학생부 파일</h2>
            <p className="cm-small">학생부_2026.pdf · 2026년 8월 발급 · 고1 1학기까지</p>
            <p className="cm-tiny cm-muted">
              정부24나 나이스에서 받은 PDF를 그대로 올리면 아래 항목이 자동으로 채워져요 ·{' '}
              <button className="cm-ulink" type="button">학생부 PDF 받는 방법</button>
            </p>
          </div>
          <div className="cm-row">
            <button className="cm-btn cm-dark" type="button">새 파일로 바꾸기</button>
            <button className="cm-btn cm-danger" type="button">전체 삭제</button>
          </div>
        </section>
        <div>
          <div className="cm-ptabs" role="tablist">
            {PTAB_LIST_BEHAVIOR.map((it, i) => (
              <button key={i} onClick={() => navigate(`/mypage/record?tab=${RECORD_TABS[i]}`)} className={`cm-ptab${it.on ? ' cm-on' : ''}`} aria-selected={it.ariaSelected} role="tab" type="button">
                {it.ptab}
                <span className="cm-n">{it.n}</span>
              </button>
            ))}
          </div>
          <div className="cm-empty-box">아직 기록이 없어요 · 행동특성 및 종합의견은 보통 학년말에 채워져요</div>
        </div>
      </div>
    </>
  );
}

export default function MyPageRecord() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [params] = useSearchParams();
  const view = ({ SUBJECT: 'subject', BEHAVIOR: 'behavior' })[params.get('tab')] || 'main'; // ?tab=CREATIVE | SUBJECT | BEHAVIOR
  if (view === 'subject') return <MyPageRecordSubject />;
  if (view === 'behavior') return <MyPageRecordBehavior />;
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M14 3v5h5" />
                <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8 13h8M8 17h5" />
              </svg>
            </span>
            <h1>학생부 기록</h1>
            <button className="cm-guide-btn" data-page="RECORD" type="button" onClick={() => setModal('GuideModal')}>
              <b>?</b>
              {' '}이용 방법
            </button>
          </div>
          <p className="cm-ph-desc">2022 개정 학생부 항목별로 정리해 두면 학생부종합 상담에 쓰여요</p>
        </div>
        <section className="cm-card cm-shadow cm-between">
          <div className="cm-grow">
            <h2 className="cm-sec-title" style={{ marginBottom: "2px" }}>학생부 파일</h2>
            <p className="cm-small">학생부_2026.pdf · 2026년 8월 발급 · 고1 1학기까지</p>
            <p className="cm-tiny cm-muted">
              정부24나 나이스에서 받은 PDF를 그대로 올리면 아래 항목이 자동으로 채워져요 ·{' '}
              <button className="cm-ulink" type="button">학생부 PDF 받는 방법</button>
            </p>
          </div>
          <div className="cm-row">
            <button className="cm-btn cm-dark" type="button" onClick={() => setModal('PopupModal')}>새 파일로 바꾸기</button>
            <button className="cm-btn cm-danger" type="button" onClick={() => setModal('PopupModal2')}>전체 삭제</button>
          </div>
        </section>
        <div>
          <div className="cm-ptabs" role="tablist">
            {PTAB_LIST.map((it, i) => (
              <button key={i} onClick={() => navigate(`/mypage/record?tab=${RECORD_TABS[i]}`)} className={`cm-ptab${it.on ? ' cm-on' : ''}`} aria-selected={it.ariaSelected} role="tab" type="button">
                {it.ptab}
                <span className="cm-n">{it.n}</span>
              </button>
            ))}
          </div>
          <section className="cm-card cm-strong cm-flat">
            <div className="cm-between" style={{ padding: "12px 18px", borderBottom: "1px solid var(--cm-line)" }}>
              <b className="cm-hand" style={{ fontSize: "22px" }}>고1</b>
              <span className="cm-tiny cm-muted">자율·자치 · 동아리 · 진로</span>
            </div>
            {CARD_LIST.map((it, i) => (
              <div key={i} style={{ padding: "14px 18px", borderBottom: "1px dashed var(--cm-line)", display: "grid", gridTemplateColumns: "90px minmax(0px, 1fr)", gap: "12px" }}>
                <span>
                  <span className="cm-tag">{it.tag}</span>
                </span>
                <div className="cm-stack cm-s8">
                  <div className="cm-between">
                    <span>
                      <b>{it.title}</b>
                      <span className="cm-tiny cm-muted">{it.desc}</span>
                    </span>
                    {it.hasSpan && (
                      <span className="cm-row">
                        <button className="cm-btn cm-xs" type="button">수정</button>
                        <button className="cm-btn cm-xs cm-danger" type="button">삭제</button>
                      </span>
                    )}
                  </div>
                  {it.hasDesc && (
                    <p className="cm-small" style={{ background: "var(--cm-soft)", padding: "8px 12px", borderRadius: "4px" }}>{it.desc2}</p>
                  )}
                  {it.hasField && (
                    <div className="cm-field">
                      <label>학생부 원문</label>
                      <textarea className="cm-input" defaultValue="교내 데이터를 수집해 시각화하는 프로젝트를 이끌며 부원들의 역할을 조율함. [학생부 원문 예시]" />
                    </div>
                  )}
                  {it.hasField2 && (
                    <div className="cm-field">
                      <label>내 메모</label>
                      <textarea className="cm-input" style={{ minHeight: "64px" }} defaultValue="교내 급식 대기 시간 데이터를 모아 파이썬으로 시각화함. 부원 6명과 역할을 나눠 발표 자료를 만듦." />
                    </div>
                  )}
                  {it.hasDiv && (
                    <div className="cm-row" style={{ justifyContent: "flex-end" }}>
                      <button className="cm-btn cm-sm" type="button">취소</button>
                      <button className="cm-btn cm-sm cm-dark" type="button">저장</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div className="cm-between" style={{ padding: "12px 18px" }}>
              <span className="cm-tiny cm-muted">파일에서 빠진 항목이 있나요? 직접 넣을 수 있어요</span>
              <button className="cm-btn cm-sm" type="button">+ 직접 추가</button>
            </div>
          </section>
        </div>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal2' && <PopupModal2 onClose={() => setModal(null)} />}
    </>
  );
}
