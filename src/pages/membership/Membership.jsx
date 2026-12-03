/**
 * 요금제 선택 (월간/연간, 기능 비교)
 * URL: /membership
 * 정의서: 아연_요금제 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const CMP_CELL_LIST = [
  {
    hasPath: true,
    d: "M15 4l5 5L9 20H4v-5z",
    hasRect: false,
    hasRect2: false,
    hasPath2: true,
    d2: "M15 4l5 5L9 20H4v-5zM13 6l5 5",
    hasCircle: false,
    hasCircle2: false,
    hasCircle3: false,
    hasCircle4: false,
    cmpCell: "문제 채점 · 해설",
  },
  {
    hasPath: true,
    d: "M4 5h16v11H9l-5 4z",
    hasRect: false,
    hasRect2: false,
    hasPath2: true,
    d2: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5",
    hasCircle: false,
    hasCircle2: false,
    hasCircle3: false,
    hasCircle4: false,
    cmpCell: "AI에게 더 물어보기",
  },
  {
    hasPath: false,
    hasRect: true,
    hasRect2: true,
    hasPath2: true,
    d2: "M3 20h18M5 19v-8h3v8M9.5 19V4h3v15M14 19V7h3v12",
    hasCircle: false,
    hasCircle2: false,
    hasCircle3: false,
    hasCircle4: false,
    cmpCell: "약점 분석",
  },
  {
    hasPath: false,
    hasRect: false,
    hasRect2: false,
    hasPath2: false,
    hasCircle: true,
    hasCircle2: true,
    hasCircle3: true,
    hasCircle4: true,
    cmpCell: "맞춤 문제",
  },
  {
    hasPath: true,
    d: "M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5z",
    hasRect: false,
    hasRect2: false,
    hasPath2: true,
    d2: "M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 0 1.5-1.5zM11 19h2",
    hasCircle: false,
    hasCircle2: false,
    hasCircle3: false,
    hasCircle4: false,
    cmpCell: "족보",
  },
  {
    hasPath: false,
    hasRect: true,
    hasRect2: true,
    hasPath2: true,
    d2: "M3 20h18M5 19v-8h3v8M9.5 19V4h3v15M14 19V7h3v12",
    hasCircle: false,
    hasCircle2: false,
    hasCircle3: false,
    hasCircle4: false,
    cmpCell: "오답 · 출제 경향",
  },
  {
    hasPath: true,
    d: "M2 9l10-5 10 5-10 5z",
    hasRect: false,
    hasRect2: false,
    hasPath2: true,
    d2: "M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6",
    hasCircle: false,
    hasCircle2: false,
    hasCircle3: false,
    hasCircle4: false,
    cmpCell: "입시 컨설팅",
  },
];
const CMP_CELL_LIST_2 = [
  { cmpCell: "하루 3회" },
  { cmpCell: "문제당 2번" },
  { cmpCell: "1~2위만" },
  { cmpCell: "주 1세트" },
  { cmpCell: "맛보기" },
  { cmpCell: "–" },
  { cmpCell: "–" },
];
const CMP_CELL_LIST_3 = [
  { title: "무제한" },
  { title: "무제한" },
  { title: "전체 + 학습 제안" },
  { title: "무제한 · 학교별 맞춤" },
  { title: "전체 · 학교 간 비교" },
  { title: "우리 학교 전체 · 프리미엄 전용" },
  { title: "상담 · 로드맵 · 통계 · 프리미엄 전용" },
];

export default function Membership() {
  return (
    <>
      <div className="cm-root cm-area cm-screen">
        <div className="cm-container cm-narrow cm-main">
          <div className="cm-page-head" style={{ textAlign: "center" }}>
            <div className="cm-crumb">마이페이지</div>
            <div className="cm-ph-title" style={{ justifyContent: "center" }}>
              <span className="cm-ph-icon">
                <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <path className="cm-i-fill" d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" />
                  <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" />
                </svg>
              </span>
              <h1>요금제 선택</h1>
            </div>
            <p className="cm-ph-desc">필요할 때 바꾸거나 해지할 수 있어요</p>
            <div style={{ marginTop: "14px" }}>
              <div className="cm-seg" role="tablist">
                <button aria-selected="false" role="tab" type="button">무료</button>
                <button aria-selected="true" className="cm-on" role="tab" type="button">1개월</button>
                <button aria-selected="false" role="tab" type="button">6개월</button>
                <button aria-selected="false" role="tab" type="button">12개월</button>
              </div>
            </div>
          </div>
          <section className="mb-compare">
            <div className="mb-cmp-grid">
              <div className="mb-cmp-col mb-cmp-feat">
                <div className="mb-cmp-head">
                  <span className="mb-feat-title">기능 비교</span>
                  <span className="cm-small cm-muted">요금제마다 쓸 수 있는 기능이에요</span>
                  <div className="mb-feat-legend">
                    <span>
                      <i className="mb-dot"></i>
                      무료 · 기본만
                    </span>
                    <span>
                      <i className="mb-dot mb-dot-p"></i>
                      프리미엄 · 제한 없이
                    </span>
                  </div>
                </div>
                {CMP_CELL_LIST.map((it, i) => (
                  <div key={i} className="mb-cmp-cell">
                    <span className="mb-feat-ico">
                      <svg className="cm-icon" aria-hidden="true" fill="none" height="15" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="15">
                        {it.hasPath && (
                          <path className="cm-i-fill" d={it.d}></path>
                        )}
                        {it.hasRect && (
                          <rect className="cm-i-fill" height="8" width="3" x="5" y="11"></rect>
                        )}
                        {it.hasRect2 && (
                          <rect className="cm-i-fill" height="12" width="3" x="14" y="7"></rect>
                        )}
                        {it.hasPath2 && (
                          <path d={it.d2}></path>
                        )}
                        {it.hasCircle && (
                          <circle className="cm-i-fill" cx="12" cy="12" r="5"></circle>
                        )}
                        {it.hasCircle2 && (
                          <circle cx="12" cy="12" r="9"></circle>
                        )}
                        {it.hasCircle3 && (
                          <circle cx="12" cy="12" r="5"></circle>
                        )}
                        {it.hasCircle4 && (
                          <circle cx="12" cy="12" r="1.5"></circle>
                        )}
                      </svg>
                    </span>
                    {it.cmpCell}
                  </div>
                ))}
              </div>
              <div className="mb-cmp-col mb-cmp-free">
                <div className="mb-cmp-head">
                  <span className="cm-eyebrow">무료</span>
                  <div className="mb-amount">0원</div>
                  <span className="cm-small cm-muted">기본 기능</span>
                  <button className="cm-btn cm-block" disabled type="button">지금 쓰는 중</button>
                </div>
                {CMP_CELL_LIST_2.map((it, i) => (
                  <div key={i} className="mb-cmp-cell">{it.cmpCell}</div>
                ))}
              </div>
              <div className="mb-cmp-col mb-cmp-prem">
                <span className="mb-cmp-ribbon">추천</span>
                <div className="mb-cmp-head">
                  <span className="cm-eyebrow">프리미엄</span>
                  <div className="mb-amount">월 ○,○○○원</div>
                  <span className="cm-small cm-muted">1개월마다 자동 결제</span>
                  <a className="cm-btn cm-primary cm-block">프리미엄 시작하기</a>
                </div>
                {CMP_CELL_LIST_3.map((it, i) => (
                  <div key={i} className="mb-cmp-cell">
                    <svg className="mb-cmp-check" aria-hidden="true" fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" viewBox="0 0 24 24" width="16">
                      <path d="M5 12.5l4.5 4.5L19 7.5"></path>
                    </svg>
                    <b>{it.title}</b>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <p className="cm-tiny cm-muted" style={{ marginTop: "14px" }}>해지해도 다음 결제일까지는 프리미엄을 그대로 쓸 수 있어요 · 포인트는 결제할 때 1P = 1원으로 써요</p>
        </div>
      </div>
    </>
  );
}
