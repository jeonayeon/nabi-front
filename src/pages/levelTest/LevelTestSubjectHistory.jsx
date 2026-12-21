import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSubjectHistory } from '../../api/levelTestApi';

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

function SubjectCard({ subject, data, onStart, active, onAnalyze }) {
    const latest = data.entries[0];
    const list = useRef(null);
    return (
        <section className="cm-card lth-card" data-subject={subject.code}>
            <div className="lth-line">
                <h3><SubjectIcon subject={subject} />{subject.name}</h3>
                <span className="lth-muted">총 {data.totalCount ?? '—'}회</span>
            </div>
            <div className="lth-summary">
                <div>
                    <small>최근 정답률</small>
                    <div><strong>{rate(latest?.scoreRate)}</strong> {latest && <Change data={data} />}</div>
                </div>
                <div>
                    <small>학습 수준</small>
                    <b>{latest ? level(latest) : '—'}</b>
                </div>
            </div>
            <div className="lth-list" ref={list} tabIndex={latest ? 0 : -1}
                role="region" aria-label={`${subject.name} 응시 내역`} aria-busy={data.loading}>
                {data.entries.map((entry, index) => (
                    <article key={entry.sessionId} className="lth-entry">
                        <div className="lth-line">
                            <div>
                                <time dateTime={entry.startedAt}>{dateLabel(entry.startedAt)}</time>
                                {index === 0 && <span className="lth-recent">최근</span>}
                            </div>
                            <b>{rate(entry.scoreRate)}</b>
                        </div>
                        <div className="lth-line lth-muted">
                            <span>{entry.gradeName} · {SCOPES[entry.scope] ?? entry.scope ?? '범위 미등록'}</span>
                            <span>{level(entry)}</span>
                        </div>
                        <div className="lth-links">
                            {entry.status === 'SUBMITTED' && (
                                <button type="button" onClick={() => onAnalyze(entry.sessionId)}>AI 분석</button>
                            )}
                            <Link to={`/level-test/results/${entry.sessionId}`}>결과 보기 →</Link>
                        </div>
                    </article>
                ))}
                {!latest && !data.loading && !data.error && (
                    <div className="lth-empty">
                        <p>아직 {subject.name} 응시 기록이 없어요.</p>
                        <button type="button" className="cm-btn cm-btn-outline cm-sm" onClick={onStart}>
                            {active ? '이어서 풀기' : '테스트 시작'}
                        </button>
                    </div>
                )}
                {data.loading && <p className="lth-empty" role="status">내역을 불러오는 중이에요.</p>}
                {data.error && <p role="alert">응시 내역을 불러오지 못했어요.</p>}
                {!data.loading && (data.error || data.hasMore) && (
                    <button type="button" className="lth-more" onClick={data.loadMore}>
                        {data.error ? '다시 시도' : '이전 응시 내역 더 보기'}
                    </button>
                )}
            </div>
        </section>
    );
}

function Trend({ subject, data }) {
    const entries = data.entries.slice(0, 6).filter(entry => entry.scoreRate != null).reverse();
    if (!entries.length) {
        return <p className="lth-empty">{data.loading ? '추이를 불러오는 중이에요.'
            : data.error ? '응시 내역을 다시 불러와 주세요.' : '채점된 응시 기록이 있으면 추이를 확인할 수 있어요.'}</p>;
    }

    return (
        <div data-subject={subject.code}>
            <div className="lth-trend-caption">
                <b>{subject.name} 최근 정답률 {rate(data.entries[0].scoreRate)}</b>
                <Change data={data} />
                <span className="lth-muted">같은 학년·목표·과목 범위 기준</span>
            </div>
            <div className="lth-chart-scroll">
                <div className="lth-chart" style={{ minWidth: entries.length * 86 }}>
                    {[0, 25, 50, 75, 100].map(tick => (
                        <div key={tick} className="lth-gridline" style={{ bottom: tick + '%' }}>{tick}%</div>
                    ))}
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                        <polyline fill="none" stroke="currentColor" strokeWidth="2.5"
                            vectorEffect="non-scaling-stroke" strokeLinejoin="round"
                            points={entries.map((item, i) =>
                                `${(i + 0.5) * 100 / entries.length},${100 - item.scoreRate}`
                            ).join(' ')} />
                    </svg>
                    {entries.map((entry, i) => (
                        <Link key={entry.sessionId} to={`/level-test/results/${entry.sessionId}`}
                            className="lth-point" style={{ left: (i + 0.5) * 100 / entries.length + '%' }}
                            aria-label={`${dateLabel(entry.startedAt)} ${subject.name} ${rate(entry.scoreRate)} 결과 보기`}>
                            <b style={{ bottom: entry.scoreRate + '%' }}>{rate(entry.scoreRate)}</b>
                            <time>{dateLabel(entry.startedAt).slice(2)}</time>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function LevelTestSubjectHistory(props) {
    const [selected, setSelected] = useState('KOR');
    const histories = {
        KOR: useSubjectHistory('KOR'),
        ENG: useSubjectHistory('ENG'),
        MATH: useSubjectHistory('MATH'),
    };

    return (
        <>
            <div className="lth-line lth-heading">
                <h2>과목별 응시 내역</h2>
                <Link className="cm-small-link" to="/level-test/history">전체 내역 및 비교 →</Link>
            </div>
            <div className="lth-cards">
                {SUBJECTS.map(subject => (
                    <SubjectCard key={subject.code} subject={subject} data={histories[subject.code]} {...props} />
                ))}
            </div>
            <section className="cm-card lth-growth">
                <div className="lth-line">
                    <h2>과목별 학습 성장</h2>
                    <div className="lth-tabs" role="group" aria-label="정답률 추이 과목">
                        {SUBJECTS.map(({ code, name }) => (
                            <button type="button" key={code} data-subject={code}
                                aria-pressed={selected === code} onClick={() => setSelected(code)}>
                                {name}
                            </button>
                        ))}
                    </div>
                </div>
                <Trend subject={SUBJECTS.find(item => item.code === selected)} data={histories[selected]} />
            </section>
        </>
    );
}
