import { useNavigate } from 'react-router-dom';

/**
 * 오늘 학습 완료 (23번)
 * URL: /study/done/:studyDayId
 * 정의서: 준수_학습 진행_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const SUM_LIST = [
  { hasSpan: true, title: "완료", hasSpan2: false },
  { hasSpan: false, title: "2 / 5", hasSpan2: true, text: "점검 정답" },
  { hasSpan: false, title: "3개", hasSpan2: true, text: "오답노트에 담음" },
];

export default function StudyDone() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-theme-naesin">
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate('/naesinPlaner/study/detail/1')}>← 할 일 상세로</span>
        </div>
        <div className="cm-card st-head st-wideflow">
          <div className="cm-flex-between">
            <b>국어 · 문학 표현상 특징 개념·점검 (1/3)</b>
            <span className="cm-muted" style={{ fontSize: "12.5px" }}>11/16 (월)</span>
          </div>
          <div className="st-steps">
            <div className="st-step cm-done">
              <span>✓</span>
              <b>개념 정리</b>
            </div>
            <i className="cm-done"></i>
            <div className="st-step cm-done">
              <span>✓</span>
              <b>예제 풀기</b>
            </div>
            <i className="cm-done"></i>
            <div className="st-step cm-done">
              <span>✓</span>
              <b>틀린 문제 확인</b>
            </div>
          </div>
        </div>
        <div className="cm-card stf-done">
          <div className="stf-big">✓</div>
          <h2 className="st-h2" style={{ textAlign: "center" }}>오늘 학습을 마쳤어요</h2>
          <div className="cm-muted" style={{ textAlign: "center" }}>'국어 · 문학 표현상 특징 개념·점검 (1/3)'이(가) 체크됐어요. 이 주 진행률에 들어갔어요.</div>
          <div className="stf-sum">
            {SUM_LIST.map((it, i) => (
              <div key={i}>
                {it.hasSpan && (
                  <span>개념 정리</span>
                )}
                <b>{it.title}</b>
                {it.hasSpan2 && (
                  <span>{it.text}</span>
                )}
              </div>
            ))}
          </div>
          <div className="stf-next">
            <span className="dt-chip">다음 · 11/18 (수)</span>
            {' '}다음에는 오늘 틀린 문제 3개를 다시 풀어 봐요
          </div>
          <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginTop: "18px" }}>
            <button className="cm-btn cm-btn-outline" onClick={() => navigate('/records/history')}>풀이 내역 보기</button>
            <button className="cm-btn cm-primary" onClick={() => navigate('/naesinPlaner/week')}>오늘의 할 일로 돌아가기</button>
          </div>
        </div>
      </div>
    </>
  );
}
