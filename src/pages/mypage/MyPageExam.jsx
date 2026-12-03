import { useState } from 'react';

/**
 * 시험 일정
 * URL: /mypage/exam
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const M_LIST = [
  { mn: "12월" },
  { mn: "1월" },
  { mn: "2월" },
];
const LI_LIST = [
  { no: "1", title: "올해 시험 한눈에", desc: "내신 · 모의고사 · 수능 일정을 달력 줄로 봐요." },
  { no: "2", title: "일정 관리", desc: "시험 기간과 과목별 날짜를 직접 넣고 고쳐요." },
  { no: "3", title: "D-day", desc: "다음 시험까지 남은 날이 위에 표시돼요." },
];
const DAY_LIST = [
  {
    date: "11/20 (금)",
    sub: "수학",
    ariaLabel: "수학 빼기",
    sub2: "통합과학",
    ariaLabel2: "통합과학 빼기",
    disabled: false,
    disabled2: true,
    disabled3: false,
    disabled4: false,
    disabled5: false,
    disabled6: true,
  },
  {
    date: "11/23 (월)",
    sub: "국어",
    ariaLabel: "국어 빼기",
    sub2: "한국사",
    ariaLabel2: "한국사 빼기",
    disabled: true,
    disabled2: false,
    disabled3: false,
    disabled4: true,
    disabled5: false,
    disabled6: false,
  },
  {
    date: "11/24 (화)",
    sub: "영어",
    ariaLabel: "영어 빼기",
    sub2: "통합사회",
    ariaLabel2: "통합사회 빼기",
    disabled: false,
    disabled2: false,
    disabled3: true,
    disabled4: false,
    disabled5: true,
    disabled6: false,
  },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 시험 일정, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>시험 일정, 이렇게 써요</h2>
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

/* 팝업: 일정 관리 앞으로 볼 시험의 기간과 과목별 날짜를 직접 넣어요 ✕ 2학기 */
function PopupModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="일정 관리" aria-modal="true" className="cm-modal cm-xl" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>일정 관리</h2>
            <p className="cm-desc">앞으로 볼 시험의 기간과 과목별 날짜를 직접 넣어요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="ex2-ed">
            <div className="ex2-card">
              <div className="ex2-card-h">
                <div className="ex2-name">
                  <b>2학기 기말고사</b>
                  <span className="ex2-type ex2-in">내신</span>
                </div>
                <div className="ex2-range">
                  <input aria-label="시작일" className="cm-input cm-sm" type="date" defaultValue="2026-11-20" />
                  <span className="cm-muted">~</span>
                  <input aria-label="종료일" className="cm-input cm-sm" min="2026-11-20" type="date" defaultValue="2026-11-24" />
                  <button aria-label="시험 삭제" className="ex2-x" type="button" onClick={onClose}>✕</button>
                </div>
              </div>
              <button className="ex2-toggle ex2-open" type="button">
                <span>과목별 일정</span>
                <span className="cm-muted">3일 · 6과목</span>
                <span className="ex2-chev">›</span>
              </button>
              <div className="ex2-days">
                <p className="ex2-rule">시험 기간 11/20 (금) ~ 11/24 (화) 안의 날짜를 고르고, 그날 보는 과목을 넣어요</p>
                {DAY_LIST.map((it, i) => (
                  <div key={i} className="ex2-day">
                    <span className="ex2-date">{it.date}</span>
                    <div className="ex2-subs">
                      <span className="ex2-sub">
                        {it.sub}
                        <button aria-label={it.ariaLabel} type="button" onClick={onClose}>✕</button>
                      </span>
                      <span className="ex2-sub">
                        {it.sub2}
                        <button aria-label={it.ariaLabel2} type="button" onClick={onClose}>✕</button>
                      </span>
                      <select className="ex2-add" aria-label="과목 추가">
                        <option disabled value="">+ 과목</option>
                        <option disabled={it.disabled}>국어</option>
                        <option disabled={it.disabled2}>수학</option>
                        <option disabled={it.disabled3}>영어</option>
                        <option disabled={it.disabled4}>한국사</option>
                        <option disabled={it.disabled5}>통합사회</option>
                        <option disabled={it.disabled6}>통합과학</option>
                        <option>탐구</option>
                        <option>기타</option>
                      </select>
                      <button className="ex2-x ex2-dayx" aria-label="이 날짜 빼기" type="button" onClick={onClose}>✕</button>
                    </div>
                  </div>
                ))}
                <button className="ex2-addday" type="button">+ 시험 날짜 추가</button>
              </div>
            </div>
            <div className="ex2-card ex2-need">
              <div className="ex2-card-h">
                <div className="ex2-name">
                  <b>3월 학력평가</b>
                  <span className="ex2-type ex2-mo">모의고사</span>
                  <span className="ex2-warn">날짜 필요</span>
                </div>
                <div className="ex2-range">
                  <input aria-label="시작일" className="cm-input cm-sm" type="date" defaultValue="" />
                  <span className="cm-muted">~</span>
                  <input aria-label="종료일" className="cm-input cm-sm" min="" type="date" defaultValue="" />
                  <button aria-label="시험 삭제" className="ex2-x" type="button" onClick={onClose}>✕</button>
                </div>
              </div>
              <button className="ex2-toggle" type="button">
                <span>과목별 일정</span>
                <span className="cm-muted">아직 없어요</span>
                <span className="ex2-chev">›</span>
              </button>
            </div>
            <div className="ex2-card ex2-need">
              <div className="ex2-card-h">
                <div className="ex2-name">
                  <b>1학기 중간고사</b>
                  <span className="ex2-type ex2-in">내신</span>
                  <span className="ex2-warn">날짜 필요</span>
                </div>
                <div className="ex2-range">
                  <input aria-label="시작일" className="cm-input cm-sm" type="date" defaultValue="" />
                  <span className="cm-muted">~</span>
                  <input aria-label="종료일" className="cm-input cm-sm" min="" type="date" defaultValue="" />
                  <button aria-label="시험 삭제" className="ex2-x" type="button" onClick={onClose}>✕</button>
                </div>
              </div>
              <button className="ex2-toggle" type="button">
                <span>과목별 일정</span>
                <span className="cm-muted">아직 없어요</span>
                <span className="ex2-chev">›</span>
              </button>
            </div>
            <div className="ex2-card ex2-new">
              <b className="cm-small">시험 추가</b>
              <span className="cm-tiny cm-muted">{' '}· 추가하면 위 목록에 카드가 생기고, 거기서 과목별 일정을 넣어요</span>
              <div className="ex2-new-row">
                <input className="cm-input cm-sm" placeholder="시험 이름 (예: 2학기 기말고사)" defaultValue="" />
                <select aria-label="시험 종류" className="cm-input cm-sm">
                  <option>내신</option>
                  <option>모의고사</option>
                  <option>수능</option>
                </select>
                <input aria-label="시작일" className="cm-input cm-sm" type="date" defaultValue="" />
                <input aria-label="종료일" className="cm-input cm-sm" min="" type="date" defaultValue="" />
                <button className="cm-btn cm-sm" disabled type="button">추가</button>
              </div>
            </div>
          </div>
          <p className="cm-tiny cm-muted" style={{ marginTop: "10px" }}>지난 시험은 성적 관리에서 고쳐요 · 하루만 보는 시험은 시작일과 종료일을 같은 날로 넣어요</p>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-primary" type="button">저장</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 1학기 기말고사 과목별 시험 일정 · 7월 7일 ✕ 아직 과목별 일정이  */
function PopupModal2({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="1학기 기말고사" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>1학기 기말고사</h2>
            <p className="cm-desc">과목별 시험 일정 · 7월 7일</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <p className="cm-small cm-muted" style={{ padding: "12px 0px" }}>아직 과목별 일정이 없어요 · 학교 시험 시간표가 나오면 [일정 관리]에서 넣어요</p>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>닫기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 2학기 중간고사 과목별 시험 일정 · 10월 16일 ✕ 아직 과목별 일정 */
function PopupModal3({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="2학기 중간고사" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>2학기 중간고사</h2>
            <p className="cm-desc">과목별 시험 일정 · 10월 16일</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <p className="cm-small cm-muted" style={{ padding: "12px 0px" }}>아직 과목별 일정이 없어요 · 학교 시험 시간표가 나오면 [일정 관리]에서 넣어요</p>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onClose}>닫기</button>
        </div>
      </section>
    </div>
    </>
  );
}

export default function MyPageExam() {
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-row">
            <div>
              <div className="cm-ph-title">
                <span className="cm-ph-icon">
                  <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                    <rect height="16" rx="2" width="18" x="3" y="5" />
                    <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                  </svg>
                </span>
                <h1>시험 일정</h1>
                <button className="cm-guide-btn" data-page="EXAM" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">지난 시험과 앞으로의 시험 일정을 관리해요</p>
            </div>
            <button className="cm-btn cm-primary" type="button" onClick={() => setModal('PopupModal')}>일정 관리</button>
          </div>
        </div>
        <section className="cm-card cm-strong ex2-year">
          <div className="ex2-year-h">
            <div>
              <b className="ex2-year-t">2026학년도 1학년</b>
              <span className="cm-small cm-muted">올해 시험 7번 중 6번 지났어요</span>
            </div>
            <div className="ex2-next">
              <span className="cm-small cm-muted">다음 시험</span>
              <b>2학기 기말고사</b>
              <span className="ex2-dday">D-8</span>
            </div>
          </div>
          <div className="ex2-track">
            <div className="ex2-rail">
              <span className="ex2-fill" style={{ width: "70.8333%" }}></span>
            </div>
            <div className="ex2-m ex2-past">
              <span className="ex2-lab">
                <span className="ex2-ex">3월 학평</span>
              </span>
              <i className="ex2-dot ex2-mo"></i>
              <span className="ex2-mn">3월</span>
            </div>
            <div className="ex2-m ex2-past">
              <span className="ex2-lab">
                <span className="ex2-ex">1학기 중간</span>
              </span>
              <i className="ex2-dot ex2-in"></i>
              <span className="ex2-mn">4월</span>
            </div>
            <div className="ex2-m ex2-past">
              <span className="ex2-lab"></span>
              <i className="ex2-tick"></i>
              <span className="ex2-mn">5월</span>
            </div>
            <div className="ex2-m ex2-past">
              <span className="ex2-lab">
                <span className="ex2-ex">6월 학평</span>
              </span>
              <i className="ex2-dot ex2-mo"></i>
              <span className="ex2-mn">6월</span>
            </div>
            <div className="ex2-m ex2-past">
              <span className="ex2-lab">
                <span className="ex2-ex">1학기 기말</span>
              </span>
              <i className="ex2-dot ex2-in"></i>
              <span className="ex2-mn">7월</span>
            </div>
            <div className="ex2-m ex2-past">
              <span className="ex2-lab"></span>
              <i className="ex2-tick"></i>
              <span className="ex2-mn">8월</span>
            </div>
            <div className="ex2-m ex2-past">
              <span className="ex2-lab">
                <span className="ex2-ex">9월 학평</span>
              </span>
              <i className="ex2-dot ex2-mo"></i>
              <span className="ex2-mn">9월</span>
            </div>
            <div className="ex2-m ex2-past">
              <span className="ex2-lab">
                <span className="ex2-ex">2학기 중간</span>
              </span>
              <i className="ex2-dot ex2-in"></i>
              <span className="ex2-mn">10월</span>
            </div>
            <div className="ex2-m ex2-now">
              <span className="ex2-lab">
                <span className="ex2-ex ex2-ex-next">2학기 기말</span>
              </span>
              <i className="ex2-dot ex2-in"></i>
              <span className="ex2-mn">11월</span>
            </div>
            {M_LIST.map((it, i) => (
              <div key={i} className="ex2-m">
                <span className="ex2-lab"></span>
                <i className="ex2-tick"></i>
                <span className="ex2-mn">{it.mn}</span>
              </div>
            ))}
          </div>
          <div className="ex2-legend cm-tiny cm-muted">
            <span>
              <i className="ex2-dot ex2-in"></i>
              {' '}내신
            </span>
            <span>
              <i className="ex2-dot ex2-mo"></i>
              {' '}모의고사
            </span>
            <span>
              <i className="ex2-fillmark"></i>
              {' '}지난 기간
            </span>
          </div>
        </section>
        <section className="cm-card cm-strong">
          <div className="my-ex-group">
            <b className="cm-small cm-muted">지난 시험</b>
            <div>
              <div className="cm-row cm-small" style={{ marginBottom: "6px" }}>
                <button className="cm-ulink" type="button">지난 시험 6개 모두 보기 ▾</button>
              </div>
              <button className="my-ex-row my-ex-btn cm-muted" type="button" onClick={() => setModal('PopupModal2')}>
                <span>● 7월 7일</span>
                <span>
                  1학기 기말고사{' '}
                  <span className="cm-tiny">· 내신</span>
                </span>
                <span className="cm-small">과목 일정 ›</span>
              </button>
              <div className="my-ex-row cm-muted">
                <span>● 9월 3일</span>
                <span>
                  9월 학력평가{' '}
                  <span className="cm-tiny">· 모의고사</span>
                </span>
                <span></span>
              </div>
              <button className="my-ex-row my-ex-btn cm-muted" type="button" onClick={() => setModal('PopupModal3')}>
                <span>● 10월 16일</span>
                <span>
                  2학기 중간고사{' '}
                  <span className="cm-tiny">· 내신</span>
                </span>
                <span className="cm-small">과목 일정 ›</span>
              </button>
            </div>
          </div>
          <div className="my-ex-group">
            <b className="cm-small">지금</b>
            <button className="my-ex-now my-ex-btn" type="button">
              <span className="my-dday">D-8</span>
              <div className="cm-grow">
                <b style={{ fontSize: "17px" }}>2학기 기말고사</b>
                {' '}
                <span className="cm-tiny cm-muted">· 내신</span>
                <div className="cm-small cm-muted">11월 20일 (금) ~ 24일 (화)</div>
              </div>
              <span className="cm-small">과목 일정 ›</span>
            </button>
          </div>
          <div className="my-ex-group">
            <b className="cm-small cm-muted">앞으로</b>
            <div>
              <div className="my-ex-row">
                <span>○ 2027년 3월</span>
                <span>
                  3월 학력평가{' '}
                  <span className="cm-tiny cm-muted">· 모의고사</span>
                </span>
                <span className="cm-small cm-muted">D-112</span>
              </div>
              <button className="my-ex-row my-ex-btn" type="button" onClick={() => setModal('PopupModal3')}>
                <span>○ 2027년 4월</span>
                <span>
                  1학기 중간고사{' '}
                  <span className="cm-tiny cm-muted">· 내신</span>
                </span>
                <span className="cm-small cm-red">날짜 미정</span>
              </button>
            </div>
          </div>
        </section>
        <p className="cm-tiny cm-muted">날짜가 지나면 "앞으로 → 지금 → 지난 시험"으로 저절로 넘어가요 · 시험 날짜는 [일정 관리]에서 직접 넣어요</p>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal' && <PopupModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal2' && <PopupModal2 onClose={() => setModal(null)} />}
      {modal === 'PopupModal3' && <PopupModal3 onClose={() => setModal(null)} />}
    </>
  );
}
