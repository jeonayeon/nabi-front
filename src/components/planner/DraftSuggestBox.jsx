import { suggestKindName, suggestTagClass, jokboName } from './suggestKind';

/**
 * 초안 화면의 "AI 학습 제안 반영" 박스. 제안 종류(족보·범위·레벨테스트, 정시는 약점·유사 문제·레벨테스트)를 한곳에 짧게 보여 준다.
 * - suggestions : draft.suggestions (seedId, originType, subject, title, tags, estMinutes)
 * - days        : draft.days. slots[].seedId로 일정에 들어간 제안과 날짜를 찾는다
 * - kinds       : 보여 줄 종류 순서 (예: ['LEVEL_TEST', 'JOKBO', 'SCOPE'])
 * - jokbo       : draft.jokboResult (내신만). 반영한 족보 이름이나 못 쓴 이유를 한 줄로 쓴다
 * - jokboReason : jokbo.status별 문구
 * - subjectMeta : { 과목 코드: { name, color } }
 * - fmtDay      : 날짜 문구 함수 ("12.22 (화)")
 */
export default function DraftSuggestBox({ suggestions = [], days = [], kinds, jokbo, jokboReason = {}, subjectMeta = {}, fmtDay }) {
  // 제안마다 일정에 들어간 날짜와 분
  const placed = {};
  for (const d of days) {
    for (const s of d.slots ?? []) {
      if (!s.seedId) continue;
      (placed[s.seedId] ??= []).push({ date: d.date, minutes: Number(s.minutes ?? 0) });
    }
  }
  const list = suggestions.filter(sg => kinds.includes(sg.originType));
  if (list.length === 0 && !jokbo) return null;

  const rows = list.map(sg => ({ sg, at: placed[sg.seedId] ?? [] }));
  // 일정에 넣은 것은 날짜 순, 제안 칸에 둔 것은 그 뒤에 종류 순
  rows.sort((a, b) => {
    if (a.at.length && b.at.length) return a.at[0].date.localeCompare(b.at[0].date);
    if (a.at.length !== b.at.length) return a.at.length ? -1 : 1;
    return kinds.indexOf(a.sg.originType) - kinds.indexOf(b.sg.originType);
  });
  const inPlan = rows.filter(r => r.at.length).length;
  const waiting = rows.length - inPlan;
  const minutes = rows.reduce((a, r) => a + r.at.reduce((x, y) => x + y.minutes, 0), 0);

  return (
    <div className="cm-card">
      <div className="cm-flex-between">
        <div className="cm-section-title" style={{ margin: 0 }}>AI 학습 제안 반영</div>
        <span className="cm-muted" style={{ fontSize: '12.5px' }}>
          일정 {inPlan}개{minutes > 0 && ` · ${minutes}분`}{waiting > 0 && ` · 제안 칸 ${waiting}개`}
        </span>
      </div>

      {/* 종류별 반영 수 */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '10px 0 4px' }}>
        {kinds.map(k => {
          const mine = rows.filter(r => r.sg.originType === k);
          const n = mine.filter(r => r.at.length).length;
          return (
            <span key={k} className={`pl-tag${suggestTagClass(k)}`} style={{ margin: 0, fontSize: '11.5px', padding: '2px 8px', opacity: mine.length ? 1 : 0.5 }}>
              {suggestKindName(k)} {mine.length ? `${n}/${mine.length}` : '없음'}
            </span>
          );
        })}
      </div>
      {jokbo && (
        <div className="cm-muted" style={{ fontSize: '12px' }}>
          {jokbo.status === 'USED'
            ? `족보: ${jokbo.exams.map(x => jokboName(x)).join(', ')} 반영 (고른 ${jokbo.total}개 중 ${jokbo.exams.length}개)`
            : (jokboReason[jokbo.status] ?? jokboReason.FAIL)}
        </div>
      )}

      {/* 제안 한 줄씩 */}
      {rows.length > 0 && (
        <div style={{ marginTop: '10px', borderTop: '1px solid var(--line)' }}>
          {rows.map(({ sg, at }) => {
            const meta = subjectMeta[sg.subject] ?? { name: sg.subject, color: '#999' };
            const tags = (sg.tags ?? []).filter(t => t && t !== suggestKindName(sg.originType));
            return (
              <div key={sg.seedId} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid var(--line)', fontSize: '13px' }}>
                <span style={{ width: '84px', flexShrink: 0, color: at.length ? 'var(--ink)' : 'var(--muted)', fontWeight: at.length ? 600 : 400 }}>
                  {at.length ? fmtDay(at[0].date) : '제안 칸'}
                </span>
                <span className={`pl-tag${suggestTagClass(sg.originType)}`} style={{ margin: 0, flexShrink: 0 }}>{suggestKindName(sg.originType)}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ color: meta.color, fontWeight: 650 }}>{meta.name}</b> · {sg.title}
                  {tags.map(t => (
                    <span key={t} className="cm-muted" style={{ display: 'inline-block', whiteSpace: 'nowrap', fontSize: '11px', marginLeft: '6px', padding: '1px 6px', border: '1px solid var(--line)', borderRadius: '6px' }}>{t}</span>
                  ))}
                </span>
                <span className="cm-muted" style={{ flexShrink: 0, fontSize: '12px', textAlign: 'right' }}>
                  {at.length
                    ? `${at.reduce((x, y) => x + y.minutes, 0)}분${at.length > 1 ? ` · ${at.length}번` : ''}`
                    : <span className="cm-badge" style={{ background: 'var(--info-bg)', color: 'var(--muted)' }}>수정하기에서 넣기</span>}
                </span>
              </div>
            );
          })}
        </div>
      )}
      {waiting > 0 && (
        <div className="cm-muted" style={{ fontSize: '12px', marginTop: '8px' }}>
          제안 칸에 둔 {waiting}개는 저장한 뒤 플랜의 [수정하기]에서 원하는 날짜에 넣을 수 있어요.
        </div>
      )}
    </div>
  );
}
