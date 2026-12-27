import { useEffect, useState } from 'react';
import { useAtom } from 'jotai/react';
import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../config';
import { tokenAtom } from '../../atoms';

/**
 * 만들기 1단계 "입시 로드맵 목표 반영" 아래에 붙는 목표 카드 (내신·정시 같이 씀)
 * - 로드맵의 기준 학교를 먼저 고르고, 학교는 바꿀 수 있다. 목표(내신 평균 등급 또는 백분위)는 고칠 수 있다
 * - 과목별 목표: 로드맵 안내(수능 최저에서 읽은 등급)가 있으면 채워 두고, 없으면 비워 둔다. 어느 쪽이든 직접 넣거나 고칠 수 있다
 * - 로드맵이 없으면 과목별 목표만 직접 넣는다
 * value(=form.roadmapGoal): { roadmapId, targetIdx, gradeTarget, subjects: { KOREAN: 2 }, from: { KOREAN: 'guide'|'edit' }, now: { KOREAN: 2.6 } }
 * 확정 때 roadmapId, gradeTarget, subjects를 보내고, 비율 제안에는 now와 subjects를 보낸다
 */
const SUBJECTS = [
  { code: 'KOREAN', name: '국어', background: '#d98fa8' },
  { code: 'ENGLISH', name: '영어', background: '#a99bd6' },
  { code: 'MATH', name: '수학', background: '#8aa3d9' },
];

const fmt = (v) => (v === null || v === undefined || v === '' ? '' : Number(v).toFixed(1));

/** 학교를 고르면 그 학교의 목표와 과목별 안내로 채운다 */
const fromTarget = (info, idx) => {
  const t = info.targets?.[idx];
  const subjects = {}, from = {};
  Object.entries(t?.subjects ?? {}).forEach(([code, g]) => { subjects[code] = g; from[code] = 'guide'; });
  return { roadmapId: info.roadmapId, targetIdx: t ? idx : null, gradeTarget: t?.goal ?? null, subjects, from };
};

const nowOf = (info) => Object.fromEntries(Object.entries(info.now ?? {}).map(([c, n]) => [c, n.grade]));

export default function RoadmapGoal({ apiBase, enabled, subjects, value, onChange }) {
  const navigate = useNavigate();
  const [token, setToken] = useAtom(tokenAtom);
  const [info, setInfo] = useState(null);
  const [status, setStatus] = useState('loading');   // 'loading' | 'ok' | 'fail'

  useEffect(() => {
    if (!token) return;
    kaxios(token, setToken).get(`${apiBase}/make/roadmap`)
      .then(res => {
        const data = res.data ?? {};
        setInfo(data);
        setStatus('ok');
        // [이전]으로 돌아왔을 때 같은 로드맵이면 고친 값을 그대로 둔다
        const keep = value && (value.roadmapId ?? null) === (data.roadmapId ?? null);
        onChange({ ...(keep ? value : data.hasRoadmap ? fromTarget(data, data.baseIdx) : { roadmapId: null, targetIdx: null, gradeTarget: null, subjects: {}, from: {} }), now: nowOf(data) });
      })
      .catch(err => { console.log(err); setStatus('fail'); });
  }, [token]);

  if (status === 'loading') return <div className="cm-muted" style={{ marginTop: '10px' }}>입시 로드맵을 불러오는 중이에요.</div>;
  if (status === 'fail') return <div className="cm-muted" style={{ marginTop: '10px' }}>입시 로드맵을 불러오지 못했어요. 새로고침해 주세요.</div>;
  if (!value) return null;

  const pct = info.goalKind === 'PCT';
  const t = info.hasRoadmap ? info.targets?.[value.targetIdx] : null;
  const rows = SUBJECTS.filter(s => (subjects ?? []).includes(s.code));
  const set = (patch) => onChange({ ...value, ...patch });

  const setSubject = (code, raw) => {
    const subjectsNext = { ...(value.subjects ?? {}) }, fromNext = { ...(value.from ?? {}) };
    if (raw === '') { delete subjectsNext[code]; delete fromNext[code]; }
    else { subjectsNext[code] = Math.min(9, Math.max(1, Number(raw))); fromNext[code] = 'edit'; }
    set({ subjects: subjectsNext, from: fromNext });
  };

  return (
    <div style={{ marginTop: '10px', opacity: enabled ? 1 : 0.45, pointerEvents: enabled ? 'auto' : 'none' }}>
      {info.hasRoadmap ? (
        <>
          <div className="cm-muted" style={{ marginBottom: '6px' }}>
            목표 학교 {value.targetIdx === info.baseIdx && <span className="cm-badge cm-badge-soft" style={{ marginLeft: '4px' }}>로드맵 기준 학교</span>}
          </div>
          <select className="cm-input" value={value.targetIdx ?? ''} onChange={e => onChange({ ...fromTarget(info, Number(e.target.value)), now: value.now })}>
            {info.targets.map(x => (
              <option key={x.idx} value={x.idx}>{x.univ} {x.major} · {x.method}{x.verdict ? ` (${x.verdict})` : ''}</option>
            ))}
          </select>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginTop: '10px', padding: '12px', borderRadius: '10px', background: 'var(--info-bg)' }}>
            <span className="cm-muted">{pct ? '목표 백분위' : '목표 내신 평균'}</span>
            <input className="cm-input" type="number" step="0.1" min={pct ? 0 : 1} max={pct ? 100 : 9}
              style={{ width: '90px', textAlign: 'right' }} placeholder="입력" value={value.gradeTarget ?? ''}
              onChange={e => set({ gradeTarget: e.target.value === '' ? null : Number(e.target.value) })} />
            {!pct && <span className="cm-muted">등급</span>}
            <span className="cm-badge">
              {t?.goal == null ? '로드맵에 목표 정보가 없어요'
                : Number(value.gradeTarget) === t.goal ? (t.goalText || (t.goalSrc === 'STATS' ? '합격 통계' : '상담 표'))
                : '직접 고침'}
            </span>
          </div>
          <div className="cm-muted" style={{ marginTop: '8px', fontSize: '12.5px' }}>
            {t?.guide
              ? <>로드맵 안내 · {t.guide}{Object.keys(t.subjects ?? {}).length > 0 && ' (읽을 수 있는 등급은 과목별 목표에 넣었어요)'}</>
              : '이 학교는 과목별 안내가 없어요. 필요하면 아래에 직접 넣어 주세요.'}
          </div>
        </>
      ) : (
        <div className="cm-muted">
          아직 만든 {pct ? '정시' : '수시'} 로드맵이 없어요. 과목별 목표 등급은 직접 넣을 수 있어요.{' '}
          <button
            type="button"
            className="cm-btn cm-sm cm-btn-outline"
            onClick={() => navigate('/consult/roadmap')}
          >
            로드맵 만들러 가기 ›
          </button>
        </div>
      )}

      <div style={{ marginTop: '12px' }}>
        {rows.length === 0
          ? <div className="cm-muted">위에서 과목을 고르면 과목별 목표 등급을 넣을 수 있어요.</div>
          : rows.map((s, i) => {
              const now = info.now?.[s.code];
              const goal = value.subjects?.[s.code];
              const from = value.from?.[s.code];
              return (
                <div key={s.code} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0',
                  borderTop: i === 0 ? 'none' : '1px solid var(--line)' }}>
                  <span className="cm-dot" style={{ background: s.background }}></span>
                  <b style={{ width: '40px' }}>{s.name}</b>
                  <span className="cm-muted" style={{ flex: 1 }}>
                    {now ? `지금 ${fmt(now.grade)}등급 (${now.from})` : '지금 성적 없음'}
                    {now && goal != null && (now.grade - goal > 0 ? ` → ${fmt(now.grade - goal)}등급 올리기` : ' → 지금 등급 유지')}
                  </span>
                  <input className="cm-input" type="number" step="0.1" min="1" max="9" placeholder="입력"
                    style={{ width: '80px', textAlign: 'right' }} value={goal ?? ''}
                    onChange={e => setSubject(s.code, e.target.value)} />
                  <span className="cm-muted" style={{ width: '26px' }}>등급</span>
                  <span className={`cm-badge ${from === 'guide' ? 'cm-badge-soft' : ''}`} style={{ minWidth: '64px', justifyContent: 'center' }}>
                    {from === 'guide' ? '로드맵 안내' : from === 'edit' ? '직접 입력' : '비어 있음'}
                  </span>
                </div>
              );
            })}
      </div>
    </div>
  );
}
