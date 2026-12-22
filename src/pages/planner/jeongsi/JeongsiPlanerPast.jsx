import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';
import { suggestKindName, suggestTagClass } from '../../../components/planner/suggestKind';
import SubjectBadge from '../../../components/common/SubjectBadge';

/**
 * 정시 지난 플랜 보기 (7번)
 * URL: /jeongsiPlaner/past/:planId
 * 정의서: 준수_통합 플래너_v16 탭
 * API (PlanEndController)
 *  GET /jeongsiPlaner/past?planId=                    요약(체크 비율, AI 학습 제안, 플랜 일수, 과목별) + 주차 목록 weeks
 *  GET /jeongsiPlaner/past/week?planId=&weekStart=     그 주 할 일 studyList, 플랜 기간인 날 firstDay~lastDay
 * 모든 값은 끝낸 날까지만이다. 일찍 끝냈으면 그 뒤 날짜는 "플랜 끝"으로 보인다
 */

// 주간 화면(JeongsiPlanerWeek)과 같은 과목 정보·요일·시간 표기
// 레벨테스트 학습 제안 배지 (주간 보기와 같게)
const LEVEL_TEST_TAG_STYLE = { background: '#EFE8F8', color: '#7953A4', borderColor: '#D9C8ED', whiteSpace: 'nowrap' };
const SUBJECT_INFO = {
  KOREAN: { name: '국어', bg: '#d98fa8', text: '#b5577a' },
  ENGLISH: { name: '영어', bg: '#a99bd6', text: '#7a68b8' },
  MATH: { name: '수학', bg: '#8aa3d9', text: '#4f71b8' },
};
const SUBJECT_COLOR = { KOREAN: SUBJECT_INFO.KOREAN.bg, ENGLISH: SUBJECT_INFO.ENGLISH.bg, MATH: SUBJECT_INFO.MATH.bg };
const DAY_NAMES = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const fmtMin = (m) => {
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r}분`;
  if (r === 0) return `${h}시간`;
  return `${h}시간 ${r}분`;
};
// "2026-12-11" → Date (시간대 영향 없이)
const parseDate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const md = (s) => { const d = parseDate(s); return `${d.getMonth() + 1}.${d.getDate()}`; };

export default function JeongsiPlanerPast() {
  const navigate = useNavigate();
  const { planId } = useParams();
  const [token, setToken] = useAtom(tokenAtom);
  const [data, setData] = useState(null);   // 요약 + weeks
  const [weekIdx, setWeekIdx] = useState(null);   // 보고 있는 주차(weeks 인덱스). 처음엔 마지막 주
  const [week, setWeek] = useState(null);   // 그 주 할 일
  const [error, setError] = useState(null);
  const [subjectFilter, setSubjectFilter] = useState('ALL');   // 과목 칩 (주간 화면과 같음)

  useEffect(() => {
    let alive = true;
    setData(null);
    setError(null);
    setWeekIdx(null);
    kaxios(token, setToken)
      .get('/jeongsiPlaner/past', { params: { planId } })
      .then((res) => {
        if (!alive) return;
        setData(res.data);
        setWeekIdx(res.data.weeks.length ? res.data.weeks.length - 1 : null);
      })
      .catch((err) => {
        console.log(err);
        if (alive) setError(err.response?.data?.message || '지난 플랜을 불러오지 못했어요');
      });
    return () => { alive = false; };
  }, [planId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!data || weekIdx == null) return;
    let alive = true;
    setWeek(null);
    kaxios(token, setToken)
      .get('/jeongsiPlaner/past/week', { params: { planId, weekStart: data.weeks[weekIdx].weekStart } })
      .then((res) => { if (alive) setWeek(res.data); })
      .catch((err) => {
        console.log(err);
        if (alive) setError(err.response?.data?.message || '이 주 할 일을 불러오지 못했어요');
      });
    return () => { alive = false; };
  }, [data, weekIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error || !data) {
    return (
      <div className="cm-theme-jeongsi">
        <div className="cm-card" style={{ textAlign: "center", padding: "40px 20px" }}>
          <div className="cm-muted" style={{ marginBottom: "14px" }}>{error || '지난 플랜을 불러오는 중이에요'}</div>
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

  // 요일 칸: 주간 화면의 days와 같은 모양. 플랜 기간(firstDay~lastDay) 밖은 흐리게(cm-out) "시작 전" / "플랜 끝"
  const weeks = data.weeks;
  const cur = weekIdx == null ? null : weeks[weekIdx];
  const isLast = weekIdx === weeks.length - 1;
  const weekList = week ? week.studyList : [];
  const visible = subjectFilter === 'ALL' ? weekList : weekList.filter((s) => s.subject === subjectFilter);
  const days = !week ? [] : Array.from({ length: 7 }, (_, i) => {
    const d = new Date(parseDate(week.weekStart));
    d.setDate(d.getDate() + i);
    const dateStr = ymd(d);
    const out = dateStr < week.firstDay || dateStr > week.lastDay;
    const tasks = visible.filter((s) => s.studyDate === dateStr);
    const doneCnt = tasks.filter((s) => s.checked).length;
    const totalMin = tasks.reduce((a, s) => a + s.estMinutes, 0);
    return {
      dateStr,
      out,
      dnum: String(d.getDate()),
      dname: DAY_NAMES[d.getDay()],
      tasks,
      allDone: tasks.length > 0 && doneCnt === tasks.length,
      footText: out ? (dateStr < week.firstDay ? '시작 전' : '플랜 끝') : tasks.length ? `${doneCnt}/${tasks.length} 끝` : '할 일 없음',
      footTitle: !out && tasks.length ? fmtMin(totalMin) : '',
    };
  });
  const weekRatio = cur && cur.total ? cur.checked / cur.total : 0;

  return (
    <>
      <div className="cm-theme-jeongsi">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">정시플랜</span>
              <span className="cm-small-link" onClick={() => navigate('/jeongsiPlaner/week')}>정시 플랜 ›</span>
            </div>
            <div className="ph-row">
              <h1 style={{ display: "inline", marginLeft: "8px" }}>{data.name}</h1>
            </div>
            <p>종료 · {md(data.startDate)} ~ {md(data.endDate)} · {data.earlyEnd ? `${md(data.endedDate)}에 일찍 끝낸 플랜` : '끝난 플랜'} · 읽기만 할 수 있어요</p>
          </div>
        </div>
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
        <div className="cm-card" style={{ marginBottom: "16px" }}>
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
        <div className="cm-card" style={{ marginBottom: "16px" }}>
          <div className="cm-section-title" style={{ marginBottom: "10px" }}>주차별 흐름 <span className="cm-muted" style={{ fontWeight: 400 }}>· {weeks.length}주 · 체크 {data.rate == null ? '-' : `${data.rate}%`}</span></div>
          {weeks.length === 0 && <div className="cm-muted">진행한 날이 없어요.</div>}
          <div className="pl-chips">
            {weeks.map((w, i) => (
              <span key={w.weekNo} className={`pl-chip${i === weekIdx ? ' cm-on' : ''}`} onClick={() => setWeekIdx(i)}>
                {w.weekNo}주차 · {w.rate == null ? '할 일 없음' : `${w.rate}%`}
              </span>
            ))}
          </div>
        </div>
        {cur && (
          <>
            <div className="pl-tbox">
              <div className="pl-weekhead">
                <button aria-label="이전 주" className="pl-arrow" disabled={weekIdx === 0} onClick={() => setWeekIdx(weekIdx - 1)}>‹</button>
                {/* 제목 칸은 주간 화면 CSS가 262px로 고정해 둬서 주차와 날짜만 넣고("마지막 주"는 오른쪽 안내로),
                    두 자리 주차처럼 길면 칸이 늘어나 › 와 겹치지 않게 한다 */}
                <h2 className="pl-weektitle" style={{ width: "auto", minWidth: "262px" }}>{cur.weekNo}주차 · {md(cur.weekStart)} ~ {md(cur.weekEnd)}</h2>
                <button aria-label="다음 주" className="pl-arrow" disabled={isLast} onClick={() => setWeekIdx(weekIdx + 1)}>›</button>
                <div className="pl-acts">
                  <span className="cm-muted">{isLast ? '마지막 주 · ' : ''}지난 플랜은 읽기만 할 수 있어요</span>
                </div>
              </div>
              <div className="pl-filterrow">
                <div aria-label="과목 고르기" className="pl-chips" role="group">
                  <span className={`pl-chip${subjectFilter === 'ALL' ? ' cm-on' : ''}`} onClick={() => setSubjectFilter('ALL')}>전체</span>
                  {data.subjects.map((sub) => (
                    <span key={sub.code} className={`pl-chip${subjectFilter === sub.code ? ' cm-on' : ''}`} onClick={() => setSubjectFilter(sub.code)}>
                      <span className="cm-dot" style={{ background: SUBJECT_INFO[sub.code].bg }}></span>
                      {sub.name}
                    </span>
                  ))}
                </div>
                <div className="pl-ring">
                  <svg aria-label={`이 주 할 일 ${Math.round(weekRatio * 100)}% 끝`} height="40" role="img" viewBox="0 0 46 46" width="40">
                    <circle cx="23" cy="23" fill="none" r="18" stroke="var(--ch-track)" strokeWidth="7" />
                    <circle cx="23" cy="23" fill="none" r="18" stroke="var(--ch-main)" strokeDasharray={`${(weekRatio * 113.1).toFixed(1)} 113.1`} strokeLinecap="round" strokeWidth="7" transform="rotate(-90 23 23)" />
                  </svg>
                  <div>
                    <div className="cm-lb">이 주 할 일</div>
                    <div className="cm-ct">
                      <b>{cur.checked}</b>
                      {' '}/ {cur.total}개
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {!week && <div className="cm-muted" style={{ padding: "20px 0" }}>이 주 할 일을 불러오는 중이에요</div>}
            {week && (
              <div className="pl-week">
                {days.map((it) => (
                  <div key={it.dateStr} className={`pl-day${it.out ? ' cm-out' : ''}`}>
                    <div className="pl-dayhead">
                      <b className="pl-dnum">{it.dnum}</b>
                      <span className="pl-dname">{it.dname}</span>
                      {it.allDone && (
                        <span className="pl-dstat">다 했어요</span>
                      )}
                    </div>
                    <div className="pl-daybody">
                      {it.tasks.map((x) => {
                        const info = SUBJECT_INFO[x.subject] || {};
                        return (
                          <div
                            key={x.studyId}
                            className={`pl-task cm-clickable${x.checked ? ' cm-done' : ''}`}
                            style={{ borderLeftColor: info.bg }}
                            onClick={() => navigate(`/jeongsiPlaner/study/detail/${x.studyId}`)}
                          >
                            <div className="pl-task-top">
                              {/* 지난 플랜은 읽기만: 체크 표시만 하고 누를 수 없다. 카드를 누르면 할 일 상세(끝난 플랜이면 읽기 전용) */}
                              <span className={`pl-check${x.checked ? ' cm-on' : ''}`} aria-checked={x.checked} role="checkbox" aria-readonly="true">{x.checked ? '✓' : ''}</span>
                              <div style={{ minWidth: "0", flex: 1 }}>
                                <div className="pl-task-title">{x.title}</div>
                                <div className="pl-task-meta">
                                  <SubjectBadge subject={info.name} />
                                  <span>· {fmtMin(x.estMinutes)}</span>
                                  {x.category === 'SUGGEST' && (
                                    <span className={`pl-tag${suggestTagClass(x.originType)}`} style={x.originType === 'LEVEL_TEST' ? LEVEL_TEST_TAG_STYLE : undefined}>{suggestKindName(x.originType)}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="pl-dayfoot">
                      <span>{it.footText}</span>
                      <b>{it.footTitle}</b>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
