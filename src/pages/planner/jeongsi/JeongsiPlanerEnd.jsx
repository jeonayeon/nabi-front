import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';

/**
 * 정시 플랜 종료 요약 (6번)
 * URL: /jeongsiPlaner/end/:planId
 * 정의서: 준수_통합 플래너_v16 탭
 * API: GET /jeongsiPlaner/endSummary?planId= (PlanEndController). 요약은 저장하지 않고 할 일에서 계산한다
 *  응답: name, startDate, endDate, endedDate, earlyEnd, dayDone, dayTotal,
 *        checked, total, rate, suggestChecked, suggestTotal, subjects[{code, name, checked, total, rate}]
 * 비율은 진행한 날까지의 할 일로 센다 (일찍 끝내면 오지 않은 날의 할 일은 빠진다)
 */

const SUBJECT_COLOR = { KOREAN: "#d98fa8", ENGLISH: "#a99bd6", MATH: "#8aa3d9" };
const DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
// "2026-12-11" → "12월 11일(금)"
const mdw = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return `${m}월 ${d}일(${DAY_KO[date.getDay()]})`;
};

export default function JeongsiPlanerEnd() {
  const navigate = useNavigate();
  const { planId } = useParams();
  const [token, setToken] = useAtom(tokenAtom);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    kaxios(token, setToken)
      .get('/jeongsiPlaner/endSummary', { params: { planId } })
      .then((res) => { if (alive) setData(res.data); })
      .catch((err) => {
        console.log(err);
        if (alive) setError(err.response?.data?.message || '요약을 불러오지 못했어요');
      });
    return () => { alive = false; };
  }, [planId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error || !data) {
    return (
      <div className="cm-theme-jeongsi">
        <div className="cm-card" style={{ textAlign: "center", padding: "40px 20px" }}>
          <div className="cm-muted" style={{ marginBottom: "14px" }}>{error || '플랜을 돌아보는 중이에요'}</div>
          {error && <button className="cm-btn cm-primary" onClick={() => navigate('/jeongsiPlaner/week')}>확인</button>}
        </div>
      </div>
    );
  }

  // 과목별 막대: 아래 마크업이 쓰는 모양(background, title, width, desc)으로 바꾼다
  const CARD_LIST = data.subjects.map((it) => ({
    background: SUBJECT_COLOR[it.code],
    title: it.name,
    width: `${it.rate ?? 0}%`,
    desc: it.rate == null ? '할 일 없음' : `${it.rate}%`,
  }));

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
                {data.name}
              </h1>
            </div>
            <p>종료 · {mdw(data.startDate)} ~ {mdw(data.endDate)} · {data.earlyEnd ? `${mdw(data.endedDate)}에 일찍 끝냈어요` : '플랜이 끝났어요'}</p>
          </div>
        </div>
        <div className="cm-card">
          <div className="cm-section-title">수고했어요. 한 번 돌아볼까요?</div>
          <div className="cm-muted" style={{ marginBottom: "14px" }}>이번 플랜에서 해낸 것을 정리했어요.</div>
          <div className="cm-grid3" style={{ marginBottom: "16px" }}>
            <div className="cm-stat-box">
              <div className="cm-muted">전체 체크한 비율</div>
              <div className="cm-number">{data.rate == null ? '-' : `${data.rate}%`}</div>
              <div className="cm-muted">{data.checked} / {data.total}개</div>
            </div>
            <div className="cm-stat-box">
              <div className="cm-muted">AI 학습 제안</div>
              <div className="cm-number">{data.suggestChecked} / {data.suggestTotal}</div>
              <div className="cm-muted">완료</div>
            </div>
            <div className="cm-stat-hl">
              <div className="cm-muted">플랜 일수</div>
              <div className="cm-number">{data.dayDone} / {data.dayTotal}일</div>
              <div className="cm-muted">진행 일수 / 플랜 일수</div>
            </div>
          </div>
          <div className="cm-card" style={{ background: "var(--info-bg)", border: "none" }}>
            <div className="cm-section-title" style={{ marginBottom: "10px" }}>과목별로 체크한 비율</div>
            {CARD_LIST.map((it, i) => (
              <div key={i} className="cm-flex-between" style={{ margin: "8px 0" }}>
                <span className="cm-dot" style={{ background: it.background }}></span>
                <b style={{ flex: 1 }}>{it.title}</b>
                <div className="cm-bar-bg" style={{ flex: 3, margin: "0 10px" }}>
                  <div className="cm-bar-fill" style={{ width: it.width }}></div>
                </div>
                <span className="cm-muted">{it.desc}</span>
              </div>
            ))}
          </div>
          <div className="cm-card" style={{ background: "var(--accent-soft)", border: "none", marginTop: "14px" }}>
            새 플랜은 원할 때 만들어요. 쉬었다가 다음 시험에 맞춰 시작해도 돼요. 지금까지의 약점 분석은 그대로 이어져요.
          </div>
          <div style={{ textAlign: "right", marginTop: "14px" }}>
            <button className="cm-btn cm-primary" onClick={() => navigate('/jeongsiPlaner/week')}>확인</button>
          </div>
        </div>
      </div>
    </>
  );
}
