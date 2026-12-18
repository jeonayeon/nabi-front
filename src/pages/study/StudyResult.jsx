import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { practiceWord } from '../../components/planner/suggestKind';

/**
 * 학습 3단계 · 채점 결과 (21번)
 * URL: /study/result/:studyId
 * 정의서: 준수_학습 진행_v16 탭
 * /plan/study/result로 마지막으로 제출한 예제(처음 풀기)의 점수·문제별 결과·AI 한 줄 진단을 보여 준다.
 * 정답은 보여 주지 않는다(틀린 문제를 다시 풀 수 있게). 고른 답이 어떤 실수에서 나오는지만 확인된 것을 보여 준다.
 * 해설 화면(/study/review)은 아직 화면 틀이다.
 */

/* ---------- AI 오류 신고에서 고를 수 있는 종류 ---------- */
const REPORT_TYPES = ["채점 오류", "문제 인식 오류", "문제 오류", "해설 오류", "기타"];

/* 팝업: AI 오류 신고 (label 예: 수학 · 예제 결과 진단) */
function ReportModal({ label, onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">{label}</p>
          <div className="pl-lbl" style={{ marginTop: "4px" }}>
            어떤 점이 틀렸나요?{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>하나만 골라 주세요</span>
          </div>
          <div className="pl-chips">
            {REPORT_TYPES.map((t) => (
              <span key={t} className="pl-chip">{t}</span>
            ))}
          </div>
          <div className="pl-lbl">
            자세히 알려 주세요{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>선택</span>
          </div>
          <textarea className="cm-input" placeholder="무엇이 어떻게 틀렸는지 적어 주면 더 빨리 고칠 수 있어요" rows="3" />
          <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "10px" }}>신고한 AI 결과와 그때 입력한 내용이 함께 전송돼요 · 확인되면 알림으로 알려 드려요</div>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary">신고하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

const SUBJECT_NAME = { KOREAN: '국어', ENGLISH: '영어', MATH: '수학' };
const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토'];
// "2026-12-09" → "12/9 (수)"
function shortDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return `${m}/${d} (${WEEKDAY[new Date(y, m - 1, d).getDay()]})`;
}
// 걸린 시간: 초 → "12분 30초"
function duration(sec) {
  if (sec == null) return '';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}분 ${s}초` : `${s}초`;
}
// 문제별 결과 줄: 번호 옆에 정답 여부, 아래에 내 답 (번호는 0부터 오므로 +1)
const RESULT = {
  CORRECT: { text: '맞았어요', icon: '✓', cls: 'st-res-good' },
  WRONG: { text: '틀렸어요', icon: '✕', cls: 'st-res-bad' },
  UNKNOWN: { text: '모르겠어요', icon: '?', cls: 'st-res-unknown' },
  UNANSWERED: { text: '안 풀었어요', icon: '–', cls: 'st-res-unknown' },
};
function myAnswerText(it) {
  if (it.status === 'UNKNOWN') return '모르겠어요를 골랐어요';
  if (it.status === 'UNANSWERED') return '풀지 않았어요';
  const mine = `내 답 ${it.myChoice + 1}`;
  // 틀린 답이 어떤 실수에서 나오는지 확인된 경우만 덧붙인다
  return it.status === 'WRONG' && it.mistake ? `${mine} · ${it.mistake}에서 나오는 답이에요` : mine;
}

export default function StudyResult() {
  const navigate = useNavigate();
  const { studyId } = useParams();
  const [token, setToken] = useAtom(tokenAtom);
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [data, setData] = useState(null);   // { title, studyDate, area, planType, total, correct, diagnosis, elapsedSec, items: [...] }
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    setData(null);
    setLoadError(false);
    kaxios(token, setToken)
      .post('/plan/study/result', null, { params: { studyId } })
      .then((res) => {
        if (!alive) return;
        // 아직 제출 전이면 문제 화면으로
        if (!res.data.submitted) {
          navigate(`/study/practice/${studyId}`, { replace: true });
          return;
        }
        setData(res.data);
      })
      .catch((err) => {
        console.log(err);
        if (alive) setLoadError(true);
      });
    return () => { alive = false; };
  }, [token, studyId]);

  const theme = data?.planType === 'JEONGSI' ? 'cm-theme-jeongsi' : 'cm-theme-naesin';
  const reviewUrl = `/study/review/${studyId}`;

  if (loadError) {
    return (
      <div className={theme}>
        <div className="cm-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ marginBottom: '12px' }}>결과를 불러오지 못했어요.</div>
          <button className="cm-btn cm-btn-outline" onClick={() => navigate(`/study/concept/${studyId}`)}>← 개념으로 돌아가기</button>
        </div>
      </div>
    );
  }
  if (!data) {
    return (
      <div className={theme}>
        <div className="cm-card" style={{ textAlign: 'center', padding: '40px 20px' }}>결과를 불러오고 있어요.</div>
      </div>
    );
  }

  const items = data.items || [];
  const wrong = items.filter((it) => !it.isCorrect).length;   // 처음 풀기에서 틀린 문제
  const remaining = data.remaining ?? wrong;                   // 다시 풀기까지 보고도 아직 못 맞힌 문제
  const nowCorrect = data.nowCorrect ?? data.correct;
  // 문제 칸 표시: ○ 처음에 맞힘 / △ 다시 풀어서 맞힘 / ✕ 아직 못 맞힘
  const markOf = (it) => (it.isCorrect ? { cls: 'cm-o', mark: '○' } : it.nowStatus === 'CORRECT' ? { cls: 'cm-tri', mark: '△' } : { cls: 'cm-x', mark: '✕' });
  const rate = data.total ? Math.round((data.correct / data.total) * 100) : 0;

  return (
    <>
      <div className={theme}>
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate(`/study/concept/${studyId}`)}>← 개념으로</span>
        </div>
        <div className="cm-card st-head st-wideflow">
          <div className="cm-flex-between">
            <b>{SUBJECT_NAME[data.subject]} · {data.title}</b>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>{shortDate(data.studyDate)}</span>
          </div>
          <div className="st-steps">
            <div className="st-step cm-done">
              <span>✓</span>
              <b>개념 정리</b>
            </div>
            <i className="cm-done"></i>
            <div className="st-step cm-done">
              <span>✓</span>
              <b>{practiceWord(data.title)} 풀기</b>
            </div>
            <i className="cm-done"></i>
            <div className="st-step cm-cur">
              <span>3</span>
              <b>틀린 문제 확인</b>
            </div>
          </div>
        </div>
        <div className="st-wide st-g2">
          <div>
            <div className="cm-card st-score">
              <span className="dt-chip">{practiceWord(data.title)} 결과</span>
              {' '}
              <span className="dt-chip cm-line">{data.area}</span>
              <h2 className="st-h2">{data.total}문제 중 {data.correct}문제를 맞혔어요</h2>
              <div style={{ color: "var(--accent-text)", fontWeight: 650, fontSize: "13px" }}>
                정답률 {rate}%
                <span className="cm-muted" style={{ fontWeight: 500 }}> · 걸린 시간 {duration(data.elapsedSec)}</span>
                {nowCorrect > data.correct && <span className="cm-muted" style={{ fontWeight: 500 }}> · 다시 풀어서 지금 {nowCorrect} / {data.total}</span>}
              </div>
              <div className="st-ox">
                {items.map((it) => {
                  const m = markOf(it);
                  return (
                    <div key={it.no} className={m.cls} style={{ cursor: "pointer" }} onClick={() => navigate(`${reviewUrl}?no=${it.no}`)}>
                      <span>{it.no}번</span>
                      <b>{m.mark}</b>
                    </div>
                  );
                })}
              </div>
              {wrong > 0 && <div className="cm-muted" style={{ fontSize: "11.5px", marginTop: "8px" }}>○ 처음에 맞힘 · △ 다시 풀어서 맞힘 · ✕ 아직 못 맞힘</div>}
            </div>
            <div className="cm-card">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>문제별 결과</b>
                <span className="cm-muted" style={{ fontSize: "12px" }}>누르면 그 문제의 해설을 봐요</span>
              </div>
              {items.map((it) => {
                const r = RESULT[it.status] || RESULT.WRONG;
                return (
                  <div key={it.no} className="dt-step st-rowlink" onClick={() => navigate(`${reviewUrl}?no=${it.no}`)}>
                    <span className="cm-n">{it.no}</span>
                    <div style={{ flex: 1 }}>
                      <b className={`st-res ${r.cls}`}><span className="st-res-ic">{r.icon}</span>{r.text}</b>
                      {it.status !== 'UNKNOWN' && it.status !== 'UNANSWERED' && (
                        <div className="cm-muted" style={{ fontSize: "12px" }}>{myAnswerText(it)}</div>
                      )}
                      {!it.isCorrect && (
                        <div className={it.nowStatus === 'CORRECT' ? 'st-fixed' : 'cm-muted'} style={{ fontSize: "12px" }}>
                          {it.nowStatus === 'CORRECT' ? `△ 다시 풀기 ${it.fixedRetryNo}회째에 맞혔어요` : '아직 못 맞혔어요'}
                        </div>
                      )}
                    </div>
                    <span className="cm-muted" style={{ marginLeft: "8px" }}>해설 ›</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="st-side">
            {data.diagnosis && (
              <div className="cm-card">
                <div className="cm-flex-between">
                  <b className="dt-h">AI 한 줄 진단</b>
                  <span className="ai-rep" data-ai-key={`diag-${studyId}-${data.attemptId}`} onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
                </div>
                <div className="st-passage" style={{ marginTop: "8px" }}>{data.diagnosis}</div>
              </div>
            )}
            <div className="cm-card st-next">
              <b className="dt-h">{remaining > 0 ? `아직 못 맞힌 문제가 ${remaining}개 있어요` : wrong > 0 ? '틀린 문제를 모두 다시 풀어서 맞혔어요' : '모두 맞혔어요'}</b>
              <div className="cm-muted" style={{ fontSize: "12.5px", margin: "4px 0 12px" }}>
                {remaining > 0 ? '정답을 보기 전에 힌트를 보며 한 번 더 풀어 보세요' : '해설을 보고 오늘 학습을 마치면 돼요'}
              </div>
              {/* 문제 보기 두 개는 나란히, 그 아래에 다시 풀기를 크게 둬서 다시 풀기를 먼저 하게 이끈다 */}
              <div style={{ display: "flex", gap: "8px" }}>
                <button className="cm-btn cm-btn-outline" style={{ flex: 1 }} onClick={() => navigate(reviewUrl)}>전체 문제 보기</button>
                {remaining > 0 && (
                  <button className="cm-btn cm-btn-outline" style={{ flex: 1 }} onClick={() => navigate(`${reviewUrl}?filter=wrong`)}>틀린 문제 보기</button>
                )}
              </div>
              {remaining > 0 && (
                <button className="cm-btn cm-primary" style={{ width: "100%", marginTop: "8px" }}
                  onClick={() => navigate(`/study/practice/${studyId}?mode=retry`)}>틀린 문제 다시 풀기 →</button>
              )}
            </div>
            <div className="cm-card">
              <b className="dt-h">체크는 자동으로 돼요</b>
              <div className="dt-p">해설을 보고 [오늘 학습 마치기]를 누르면 오늘의 할 일이 체크돼요. 지금 나가도 결과는 풀이 내역에 저장돼 있어요.</div>
              {/* 처음 풀기를 낸 뒤에는 어느 화면에서든 학습을 마칠 수 있게 */}
              {/* 다시 풀 문제가 없으면 학습 마치기가 다음 할 일이라 강조 */}
              <button className={`cm-btn ${remaining > 0 ? 'cm-btn-outline' : 'cm-primary'}`} style={{ width: "100%", marginTop: "10px" }} onClick={() => navigate(`/study/done/${studyId}`)}>오늘 학습 마치기</button>
            </div>
          </div>
        </div>
      </div>
      {modal === 'ReportModal' && <ReportModal label={`${SUBJECT_NAME[data.subject]} · 예제 결과 진단`} onClose={() => setModal(null)} />}
    </>
  );
}
