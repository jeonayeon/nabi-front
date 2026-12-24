import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSubjectHistory } from '../../api/levelTestApi';
import SubjectBadge from '../../components/common/SubjectBadge';

export const SUBJECTS = [
    { code: 'KOR', name: '국어', path: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14' },
    { code: 'ENG', name: '영어', path: 'M4 18 9 5l5 13M6 13h6M20 18v-7m0 3.5a3 3.5 0 1 0 0 .1' },
    { code: 'MATH', name: '수학', path: 'M3 7h7M6.5 3.5v7M14 7h7M4 15l5 5m0-5-5 5M14 16h7m-7 4h7' },
];

const SCOPES = {
    SEMESTER_1: '1학기',
    MID_SEMESTER_2: '2학기 중간',
    ALL: '전체 범위',
};

export function SubjectIcon({ subject }) {
    return (
        <span className="lth-icon" data-subject={subject.code}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
                stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                strokeLinejoin="round" aria-hidden="true">
                <path d={subject.path} />
            </svg>
        </span>
    );
}

function dateLabel(value) {
    return value?.slice(0, 10).replaceAll('-', '.') || '—';
}

function rate(value) {
    return value == null ? '—' : `${Number(value)}%`;
}

function level(entry) {
    if (entry.status === 'ANALYZING') return '분석 중';
    if (entry.status === 'SUBMITTED') return '분석 대기';
    return entry.level || '—';
}

function Change({ data }) {
    const current = data.entries[0]?.scoreRate;
    if (current == null || data.previousRate == null) {
        return <span className="lth-muted">비교 기록 없음</span>;
    }
    const diff = Number((current - data.previousRate).toFixed(2));
    return (
        <span className="lth-change" title={`${dateLabel(data.previousStartedAt)} 응시 대비`}>
            {diff > 0 ? '+' : ''}{diff}%p
        </span>
    );
}

// 한 과목의 다음 페이지를 불러와도 다른 과목과 추이는 재조회하지 않아요.
function useSubjectHistory(code) {
    const [data, setData] = useState({ entries: [], loading: true });
    const [request, setRequest] = useState({ page: 0 });

    useEffect(() => {
        const controller = new AbortController();
        const { page } = request;
        getSubjectHistory(code, page, controller.signal)
            .then(result => {
                if (controller.signal.aborted) return;
                if (result?.subjectCode !== code || !Array.isArray(result.entries)) {
                    throw new Error('응시 내역 형식 오류');
                }
                setData(prev => {
                    const entries = new Map(prev.entries.map(entry => [entry.sessionId, entry]));
                    result.entries.forEach(entry => entries.set(entry.sessionId, entry));
                    return {
                        ...(page === 0 ? result : prev),
                        entries: [...entries.values()],
                        hasMore: result.hasMore,
                        page, loading: false, error: false,
                    };
                });
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setData(prev => ({ ...prev, loading: false, error: true }));
                }
            });
        return () => controller.abort();
    }, [code, request]);

    const loadMore = () => {
        if (data.loading) return;
        setData(prev => ({ ...prev, loading: true, error: false }));
        setRequest({ page: (data.page ?? -1) + 1 });
    };
    return { ...data, loadMore };
}

const FILTERS = [{ code: 'ALL', name: '전체' }, ...SUBJECTS];

function Filters({ value, onChange, counts, label }) {
    return (
        <div className="lth-tabs" role="group" aria-label={label}>
            {FILTERS.map(({ code, name }) => (
                <button key={code} type="button" data-subject={code}
                    aria-pressed={value === code} onClick={() => onChange(code)}>
                    {name}{counts && <span>{counts[code] ?? '—'}</span>}
                </button>
            ))}
        </div>
    );
}

function newestFirst(a, b) {
    return b.startedAt.localeCompare(a.startedAt) || b.sessionId - a.sessionId;
}

// 아직 받지 않은 과목 페이지가 있으면 해당 과목의 마지막 날짜까지만 순서를 확정해요.
function mergeHistory(sources) {
    const sessions = new Map();
    let next = null;
    for (const { subject, data } of sources) {
        const last = data.entries.at(-1);
        if (data.hasMore && last && (!next || newestFirst(last, next.last) < 0)) {
            next = { last, data };
        }
        for (const entry of data.entries) {
            if (!sessions.has(entry.sessionId)) {
                sessions.set(entry.sessionId, { ...entry, results: [] });
            }
            sessions.get(entry.sessionId).results.push({ ...entry, subject });
        }
    }
    const rows = [...sessions.values()]
        .filter(row => !next || newestFirst(row, next.last) <= 0)
        .sort(newestFirst);
    return { rows, next: next?.data };
}

function HistoryList({ sources, onAnalyze }) {
    const list = useRef(null);
    const { rows, next } = mergeHistory(sources);
    const loading = sources.some(({ data }) => data.loading);
    const errors = sources.filter(({ data }) => data.error);
    const firstPage = sources.some(({ data }) => data.page == null);

    // 복수 과목과 모바일 줄바꿈을 포함한 실제 네 행의 높이를 사용해요.
    useLayoutEffect(() => {
        const node = list.current;
        const items = node.querySelectorAll('.lth-entry:nth-child(-n+4)');
        if (items.length < 4) return;
        const measure = () => {
            const height = Array.from(items).reduce((sum, row) => sum + row.getBoundingClientRect().height, 0);
            node.style.maxHeight = Math.ceil(height) + 'px';
        };
        measure();
        const observer = new ResizeObserver(measure);
        items.forEach(row => observer.observe(row));
        return () => {
            observer.disconnect();
            node.style.removeProperty('max-height');
        };
    }, [firstPage, rows.length]);

    return (
        <div className="lth-list" ref={list} role="region" aria-label="응시 내역 목록"
            tabIndex={rows.length > 4 || next ? 0 : -1} aria-busy={loading}>
            {!firstPage && rows.map(row => (
                <article key={row.sessionId} className="lth-entry">
                    <div className="lth-date">
                        <time dateTime={row.startedAt}>{dateLabel(row.startedAt)}</time>
                        <span>{row.gradeName}</span>
                    </div>
                    <div className="lth-results">
                        {row.results.map(item => (
                            <div key={item.subject.code} className="lth-result" data-subject={item.subject.code}>
                                <b><SubjectBadge subject={item.subject.name} /></b>
                                <span>{SCOPES[item.scope] ?? item.scope ?? '범위 미등록'}</span>
                                <strong>{rate(item.scoreRate)}</strong>
                                <span>{level(item)}</span>
                            </div>
                        ))}
                    </div>
                    <div className="lth-links">
                        {row.status === 'SUBMITTED' && (
                            <button type="button" className="lt-nav-link"
                                onClick={() => onAnalyze(row.sessionId)}>AI 분석</button>
                        )}
                        <Link className="cm-btn cm-sm cm-btn-outline lt-next"
                            to={`/level-test/results/${row.sessionId}`}>결과 보기</Link>
                    </div>
                </article>
            ))}
            {!firstPage && !rows.length && <p className="lth-empty">아직 응시 기록이 없어요.</p>}
            {loading && <p className="lth-empty" role="status">내역을 불러오는 중이에요.</p>}
            {errors.map(({ subject, data }) => (
                <button key={subject.code} type="button" className="lth-more" onClick={data.loadMore}>
                    {subject.name} 내역 다시 불러오기
                </button>
            ))}
            {!loading && !errors.length && next && (
                <button type="button" className="lth-more" onClick={next.loadMore}>이전 응시 내역 더 보기</button>
            )}
        </div>
    );
}

// 과목마다 최근 시험과 학년·목표·범위가 모두 같은 점수만 연결해요.
function comparablePoints(data) {
    const latest = data.entries[0];
    if (latest?.scoreRate == null) return [];
    if (!latest.goal || !latest.gradeName || latest.gradeName === '학년 미분류' || !latest.scope) return [latest];
    const points = data.entries.filter(item =>
        item.scoreRate != null && item.gradeName === latest.gradeName &&
        item.goal === latest.goal && item.scope === latest.scope
    ).slice(0, 6);
    // 서버가 첫 페이지 밖에서 찾은 직전 비교 기록도 포함해요.
    if (points.length === 1 && data.previousRate != null && data.previousStartedAt) {
        points.push({ startedAt: data.previousStartedAt, scoreRate: data.previousRate });
    }
    return points.reverse();
}

function Trend({ sources }) {
    const series = sources.map(source => ({ ...source, points: comparablePoints(source.data) }))
        .filter(item => item.points.length);
    const size = Math.max(0, ...series.map(item => item.points.length));
    if (!size) {
        const message = sources.some(({ data }) => data.loading) ? '추이를 불러오는 중이에요.'
            : sources.some(({ data }) => data.error) ? '응시 내역을 다시 불러와 주세요.'
            : '표시할 정답률 기록이 없어요.';
        return <p className="lth-empty">{message}</p>;
    }

    return (
        <>
            <div className="lth-legend">
                {series.map(({ subject, data }) => (
                    <div key={subject.code} data-subject={subject.code}>
                        <b>{subject.name} {rate(data.entries[0].scoreRate)}</b>
                        <Change data={data} />
                    </div>
                ))}
            </div>
            {size > 1 && (
                <>
                    <p className="lth-muted">과목별 최근 시험과 학년, 목표, 범위가 같은 기록을 최대 6회까지 비교해요.</p>
                    <div className="lth-chart-scroll">
                        <div className="lth-chart" style={{ minWidth: size * 70 }}>
                            {[0, 25, 50, 75, 100].map(tick => (
                                <div key={tick} className="lth-gridline" style={{ bottom: tick + '%' }}>{tick}%</div>
                            ))}
                            {Array.from({ length: size }, (_, i) => (
                                <span key={i} className="lth-axis-label" style={{ left: (i + 0.5) * 100 / size + '%' }}>
                                    {i === size - 1 ? '최근' : `${size - i - 1}회 전`}
                                </span>
                            ))}
                            {series.map(({ subject, points }, index) => {
                                const x = i => (size - points.length + i + 0.5) * 100 / size;
                                return (
                                    <div className="lth-series" key={subject.code} data-subject={subject.code}>
                                        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                                            <polyline fill="none" stroke="currentColor" strokeWidth="2.5"
                                                vectorEffect="non-scaling-stroke" strokeLinejoin="round"
                                                points={points.map((point, i) => `${x(i)},${100 - point.scoreRate}`).join(' ')} />
                                        </svg>
                                        {points.map((point, i) => {
                                            const label = `${subject.name} · ${dateLabel(point.startedAt)} · ${rate(point.scoreRate)}`;
                                            return (
                                                <span key={i} className="lth-point" tabIndex={0} role="img" aria-label={label}
                                                    style={{ left: x(i) + '%', bottom: point.scoreRate + '%',
                                                        '--dot-size': (15 - index * 4) + 'px' }}>
                                                    <span>{label}</span>
                                                </span>
                                            );
                                        })}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </>
            )}
        </>
    );
}

export default function LevelTestSubjectHistory({ totalCount, onAnalyze }) {
    const [filter, setFilter] = useState('ALL');
    const [trend, setTrend] = useState('ALL');
    const histories = {
        KOR: useSubjectHistory('KOR'),
        ENG: useSubjectHistory('ENG'),
        MATH: useSubjectHistory('MATH'),
    };
    const sources = SUBJECTS.map(subject => ({ subject, data: histories[subject.code] }));
    const select = code => sources.filter(item => code === 'ALL' || item.subject.code === code);
    const counts = { ALL: totalCount };
    sources.forEach(({ subject, data }) => { counts[subject.code] = data.totalCount; });

    return (
        <>
            <section className="cm-card lth-history">
                <div className="lth-line">
                    <h2>최근 응시 내역</h2>
                    <Link className="cm-btn cm-sm cm-btn-outline lt-next" to="/level-test/history">
                        전체 내역 및 비교
                    </Link>
                </div>
                <Filters label="응시 내역 과목" value={filter} onChange={setFilter} counts={counts} />
                <HistoryList key={filter} sources={select(filter)} onAnalyze={onAnalyze} />
            </section>
            <section className="cm-card lth-growth">
                <div className="lth-line">
                    <h2>과목별 학습 성장</h2>
                    <Filters label="정답률 추이 과목" value={trend} onChange={setTrend} />
                </div>
                <Trend sources={select(trend)} />
            </section>
        </>
    );
}
