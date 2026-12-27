import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { practiceWord } from '../../components/planner/suggestKind';

/**
 * 오늘 학습 완료 (23번)
 * URL: /study/done/:studyId
 * 정의서: 준수_학습 진행_v16 탭
 * 해설 화면의 [오늘 학습 마치기]로 들어온다.
 * 1) /plan/study/review로 제목·날짜·문제별 처음 결과와 마지막 결과를 받는다
 * 2) 받은 planType에 맞춰 /naesinPlaner/check 또는 /jeongsiPlaner/check로 할 일을 체크한다(이미 체크돼 있어도 그대로 둔다)
 * 틀린 문제는 오답노트에 담을 예정이라 안내 문구만 먼저 보여 준다(담는 기능은 아직 없음).
 * 다시 풀어 맞힌 문제는 '해결', 아직 못 맞힌 문제는 '미해결'로 센다.
 */

const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토'];
// 'YYYY-MM-DD' → "11/16 (월)"
function shortDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return `${m}/${d} (${WEEKDAY[new Date(y, m - 1, d).getDay()]})`;
}
const SUBJECT_NAME = { KOREAN: '국어', ENGLISH: '영어', MATH: '수학' };

export default function StudyDone() {
  const navigate = useNavigate();
  const { studyId } = useParams();
  const [token, setToken] = useAtom(tokenAtom);
  const [data, setData] = useState(null);         // /plan/study/review 응답
  const [loadError, setLoadError] = useState(false);
  const [check, setCheck] = useState('saving');   // 'saving' | 'done' | 'fail'
  const [retry, setRetry] = useState(0);          // 체크 다시 시도
  const [noteSave, setNoteSave] = useState('saving');   // 오답노트 넣기: 'saving' | 'done' | 'fail'
  const [noteRetry, setNoteRetry] = useState(0);         // 오답노트 넣기 다시 시도

  // 1) 결과 받기
  useEffect(() => {
    if (!token) return;
    let alive = true;
    setData(null);
    setLoadError(false);
    kaxios(token, setToken)
      .post('/plan/study/review', null, { params: { studyId } })
      .then((res) => {
        if (!alive) return;
        // 아직 예제를 내지 않았으면 문제 화면으로
        if (!res.data.submitted) { navigate(`/study/practice/${studyId}`, { replace: true }); return; }
        setData(res.data);
      })
      .catch((err) => { console.log(err); if (alive) setLoadError(true); });
    return () => { alive = false; };
  }, [token, studyId]);

  // 2) 할 일 체크 (플랜 종류를 알아야 해서 결과를 받은 뒤에 한다)
  const planType = data?.planType;
  useEffect(() => {
    if (!token || !planType) return;
    let alive = true;
    setCheck('saving');
    const base = planType === 'JEONGSI' ? '/jeongsiPlaner' : '/naesinPlaner';
    kaxios(token, setToken)
      .post(`${base}/check`, null, { params: { studyId, checked: true } })
      .then(() => { if (alive) setCheck('done'); })
      .catch((err) => { console.log(err); if (alive) setCheck('fail'); });
    return () => { alive = false; };
  }, [token, planType, studyId, retry]);

  // 3) 오답노트 넣기: 처음에 맞히지 못한 예제를 wrong_note에 넣는다 (이미 넣은 문제는 서버가 상태만 맞춘다)
  useEffect(() => {
    if (!token || !planType) return;
    let alive = true;
    setNoteSave('saving');
    kaxios(token, setToken)
      .post('/plan/study/wrongNote', null, { params: { studyId } })
      .then(() => { if (alive) setNoteSave('done'); })
      .catch((err) => { console.log(err); if (alive) setNoteSave('fail'); });
    return () => { alive = false; };
  }, [token, planType, studyId, noteRetry]);

  const jeongsi = planType === 'JEONGSI';
  const theme = jeongsi ? 'cm-theme-jeongsi st-jeongsi' : 'cm-theme-naesin';   // st-jeongsi: 정시는 파랑으로 덮는다 (study.css)
  const plannerBase = jeongsi ? '/jeongsiPlaner' : '/naesinPlaner';

  if (loadError) {
    return (
      <div className={theme}>
        <div className="cm-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ marginBottom: '12px' }}>학습 결과를 불러오지 못했어요.</div>
          <button className="cm-btn cm-btn-outline" onClick={() => navigate(`/study/result/${studyId}`)}>← 결과로 돌아가기</button>
        </div>
      </div>
    );
  }
  if (!data) return null;   // 저장된 값이라 바로 온다

  // 문제별 처음 결과와 마지막 결과로 센다
  const items = data.items ?? [];
  const total = items.length;
  const firstCorrect = items.filter((x) => x.firstStatus === 'CORRECT').length;
  const wrongs = items.filter((x) => x.firstStatus !== 'CORRECT');       // 처음에 틀렸거나 모르겠어요·안 푼 문제
  const resolved = wrongs.filter((x) => x.lastStatus === 'CORRECT').length;   // 다시 풀어 맞힘
  const unresolved = wrongs.length - resolved;
  const name = `${SUBJECT_NAME[data.subject] ?? ''} · ${data.title}`;

  return (
    <>
      <div className={theme}>
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate(`${plannerBase}/study/detail/${studyId}`)}>← 할 일 상세로</span>
        </div>
        <div className="cm-card st-head st-wideflow">
          <div className="cm-flex-between">
            <b>{name}</b>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>{shortDate(data.studyDate)}</span>
          </div>
          <div className="st-steps">
            <div className="st-step cm-done"><span>✓</span><b>개념 정리</b></div>
            <i className="cm-done"></i>
            <div className="st-step cm-done"><span>✓</span><b>{practiceWord(data.title)} 풀기</b></div>
            <i className="cm-done"></i>
            <div className="st-step cm-done"><span>✓</span><b>틀린 문제 확인</b></div>
          </div>
        </div>
        <div className="cm-card stf-done">
          <div className="stf-big">✓</div>
          <h2 className="st-h2" style={{ textAlign: "center" }}>오늘 학습을 마쳤어요</h2>

          {/* 할 일 체크 상태 */}
          <div className="cm-muted" style={{ textAlign: "center" }}>
            {check === 'saving' && '오늘의 할 일에 체크하는 중이에요…'}
            {check === 'done' && `'${data.title}'이(가) 오늘의 할 일에서 체크됐어요. 이번 주 진행률에 들어가요.`}
            {check === 'fail' && (
              <span style={{ color: "var(--bad)" }}>
                할 일 체크를 저장하지 못했어요.{' '}
                <span className="cm-small-link" style={{ cursor: "pointer" }} onClick={() => setRetry((n) => n + 1)}>다시 시도</span>
              </span>
            )}
          </div>

          <div className="stf-sum">
            <div>
              <span>개념 정리</span>
              <b>완료</b>
            </div>
            <div>
              <b>{firstCorrect} / {total}</b>
              <span>{practiceWord(data.title)} 처음 풀기 정답</span>
            </div>
            <div>
              <b>{wrongs.length}개</b>
              <span>{wrongs.length > 0 ? `해결 ${resolved} · 미해결 ${unresolved}` : '틀린 문제 없음'}</span>
            </div>
          </div>

          {/* 오답노트 안내 (담는 기능은 다음 작업) */}
          <div className="stf-next">
            {wrongs.length === 0 ? (
              <>
                {practiceWord(data.title)}를 모두 맞혀서 오답노트에 담을 문제가 없어요.
              </>
            ) : (
              <div style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "8px"
              }}>
                <span className="dt-chip" style={{ flexShrink: 0 }}>
                  오답노트
                </span>

                <div style={{
                  flex: 1,
                  minWidth: 0,
                  lineHeight: 1.7,
                  wordBreak: "keep-all"
                }}>
                  <div>
                    틀린 문제 {wrongs.length}개는 오답노트에 담겨요.
                  </div>

                  <div style={{ marginTop: "3px" }}>
                    {resolved > 0 &&
                      `다시 맞힌 ${resolved}개는 '해결'로 표시돼요. `}
                    {unresolved > 0
                      ? `아직 못 맞힌 ${unresolved}개는 '미해결'로 들어가 다시 풀 수 있어요.`
                      : '모든 오답을 해결했어요.'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {noteSave === 'fail' && (
            <div className="cm-muted" style={{ textAlign: "center", marginTop: "8px", color: "var(--bad)" }}>
              오답노트에 담지 못했어요.{' '}
              <span className="cm-small-link" style={{ cursor: "pointer" }} onClick={() => setNoteRetry((n) => n + 1)}>다시 시도</span>
            </div>
          )}

          <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginTop: "18px" }}>
            <button className="cm-btn cm-btn-outline" onClick={() => navigate('/records/history')}>풀이 내역 보기</button>
            {/* 오늘의 학습·주간·월간 어디서 들어왔든 오늘의 학습으로 돌아간다 */}
            <button className="cm-btn cm-primary" onClick={() => navigate('/today')}>오늘의 학습으로 돌아가기</button>
          </div>
        </div>
      </div>
    </>
  );
}
