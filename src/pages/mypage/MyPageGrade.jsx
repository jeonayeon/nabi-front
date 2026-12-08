import { useState, useEffect } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { Link } from 'react-router-dom';

/**
 * 성적 관리
 * URL: /mypage/grade
 * 정의서: 아연_마이페이지 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const LI_LIST = [
  { no: "1", title: "성적 한눈에", desc: "내신 평균과 최근 모의고사 등급을 봐요." },
  { no: "2", title: "성적 등록", desc: "내신 · 모의고사 성적을 직접 넣거나 성적표 사진으로 채워요." },
  { no: "3", title: "수정 · 삭제", desc: "등록한 성적을 눌러 고치거나 지워요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 성적 관리, 이렇게 써요 이 화면에서 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>성적 관리, 이렇게 써요</h2>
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

export default function MyPageGrade() {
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
                    <rect className="cm-i-fill" height="8" width="3" x="5" y="11" />
                    <rect className="cm-i-fill" height="12" width="3" x="14" y="7" />
                    <path d="M3 20h18M5 19v-8h3v8M9.5 19V4h3v15M14 19V7h3v12" />
                  </svg>
                </span>
                <h1>성적 관리</h1>
                <button className="cm-guide-btn" data-page="GRADE" type="button" onClick={() => setModal('GuideModal')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">내신과 모의고사 성적을 등록하고 관리해요</p>
            </div>
            <Link to="/mypage/grade/reg" className="cm-btn cm-primary">+ 성적 등록</Link>
          </div>
        </div>
        <div className="cm-stats cm-c3">
          <div className="cm-stat cm-pop">
            <span className="cm-k">내신 평균 (확정)</span>
            <span className="cm-v">
              1.9
              <small>등급</small>
            </span>
            <span className="cm-s">고1 1학기까지 · 5등급제</span>
          </div>
          <div className="cm-stat">
            <span className="cm-k">최근 모의고사</span>
            <span className="cm-v">국 3 · 수 2 · 영 2</span>
            <span className="cm-s">2026 9월 학력평가</span>
          </div>
          <div className="cm-stat">
            <span className="cm-k">등록된 성적</span>
            <span className="cm-v">내신 2 · 모의고사 2</span>
          </div>
        </div>
        <section className="cm-card cm-strong">
          <div className="cm-card-head">
            <h2>내신</h2>
            <a className="cm-btn cm-sm">+ 내신 등록</a>
          </div>
          <div className="cm-list">
            <div className="cm-li">
              <b style={{ width: "100px" }}>고1 1학기</b>
              <span className="cm-tag">학기 성적</span>
              <span className="cm-small cm-muted cm-grow">성적표 기준 · 9과목 · 평균 1.9등급</span>
              <a className="cm-btn cm-sm">보기 · 수정</a>
              <button className="cm-btn cm-sm cm-danger" type="button">삭제</button>
            </div>
            <div className="cm-li">
              <b style={{ width: "100px" }}>고1 2학기</b>
              <span className="cm-tag">중간고사</span>
              <span className="cm-small cm-muted cm-grow">원점수만 · 9과목 · 진행 중 학기 추정에 써요</span>
              <a className="cm-btn cm-sm">보기 · 수정</a>
              <button className="cm-btn cm-sm cm-danger" type="button">삭제</button>
            </div>
          </div>
        </section>
        <section className="cm-card cm-strong">
          <div className="cm-card-head">
            <h2>모의고사</h2>
            <a className="cm-btn cm-sm">+ 모의고사 등록</a>
          </div>
          <div className="cm-list">
            <div className="cm-li">
              <b style={{ width: "100px" }}>2026 9월</b>
              <span className="cm-tag">학력평가</span>
              <span className="cm-small cm-muted cm-grow">국 3 · 수 2 · 영 2 · 통사 2 · 통과 3</span>
              <a className="cm-btn cm-sm">보기 · 수정</a>
              <button className="cm-btn cm-sm cm-danger" type="button">삭제</button>
            </div>
            <div className="cm-li">
              <b style={{ width: "100px" }}>2026 6월</b>
              <span className="cm-tag">학력평가</span>
              <span className="cm-small cm-muted cm-grow">국 3 · 수 3 · 영 2 · 통사 2 · 통과 3</span>
              <a className="cm-btn cm-sm">보기 · 수정</a>
              <button className="cm-btn cm-sm cm-danger" type="button">삭제</button>
            </div>
          </div>
        </section>
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
