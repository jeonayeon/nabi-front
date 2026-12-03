import { useNavigate } from 'react-router-dom';

/**
 * 틀린 문제 보기 + 전체 문제 보기 · 해설 (22번)
 * URL: /study/review/:studyDayId
 * 정의서: 준수_학습 진행_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const OPT_LIST = [
  { text: "3", text2: "대조를 통해 두 계절을 비교했다." },
  { text: "4", text2: "청각적 심상이 중심을 이룬다." },
  { text: "5", text2: "설의적 표현으로 의문을 드러냈다." },
];
const WLIST_LIST = [
  { cur: true, title: "1번 · 표현", text: "보는 중" },
  { cur: false, title: "3번 · 표현", text: "아직" },
  { cur: false, title: "5번 · 표현", text: "아직" },
];
const CHIP_LIST = [
  { chip: "왜 이 답이 정답이에요?" },
  { chip: "내 답은 왜 틀렸어요?" },
  { chip: "비슷한 문제를 더 풀고 싶어요" },
];

export default function StudyReview() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-theme-naesin">
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate('/study/result/1')}>← 결과로</span>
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
            <div className="st-step cm-cur">
              <span>3</span>
              <b>틀린 문제 확인</b>
            </div>
          </div>
        </div>
        <div className="st-wide st-g2">
          <div className="cm-card st-qcard">
            <div className="cm-flex-between">
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                <span className="dt-chip">예제 1</span>
                <span className="dt-chip cm-line">문학 · 표현</span>
                <span className="cm-badge" style={{ background: "var(--bad-bg)", color: "var(--bad)" }}>✕ 틀렸어요</span>
              </div>
              <span className="cm-muted" style={{ fontSize: "12px" }}>틀린 문제 1 / 3</span>
            </div>
            <div className="st-solo">
              <div className="st-pbox">
                <div className="st-pq-h">
                  <span>지문</span>
                </div>
                <div className="st-pbox-body">새벽 강가에 / 안개가 흰 이불처럼 깔린다 / 강물은 이불 속에서 / 아직 잠을 깨지 않았다</div>
              </div>
              <div className="st-q" style={{ marginTop: "18px" }}>윗글에 대한 설명으로 적절한 것은?</div>
              <div className="st-optlist">
                <div className="st-opt cm-ans">
                  <span>1</span>
                  <div style={{ flex: 1 }}>직유를 써서 안개를 이불에 빗대었다.</div>
                  <em className="cm-ok">정답</em>
                </div>
                <div className="st-opt cm-mine">
                  <span>2</span>
                  <div style={{ flex: 1 }}>같은 시어를 되풀이해 리듬을 만들었다.</div>
                  <em className="cm-no">내 답</em>
                </div>
                {OPT_LIST.map((it, i) => (
                  <div key={i} className="st-opt">
                    <span>{it.text}</span>
                    <div style={{ flex: 1 }}>{it.text2}</div>
                  </div>
                ))}
              </div>
              <div className="st-notebox" style={{ margin: "12px 0", display: "flex", alignItems: "center", gap: "12px" }}>
                <button className="cm-btn cm-btn-outline">해설 보기</button>
                <span className="cm-muted" style={{ fontSize: "12.5px" }}>먼저 내 답과 정답을 비교해 보고, 필요할 때 해설을 열어요</span>
              </div>
              <div className="st-notebox">
                <label style={{ display: "flex", gap: "10px", alignItems: "center", cursor: "pointer" }}>
                  <input defaultChecked type="checkbox" />
                  <div>
                    <b>오답노트에 담았어요</b>
                    <div className="cm-muted" style={{ fontSize: "12px" }}>복습 문제는 3일 뒤에 다시 제안해 줘요.</div>
                  </div>
                </label>
              </div>
              <div className="st-cardbar">
                <div style={{ display: "flex", gap: "6px" }}>
                  <button className="cm-btn cm-btn-outline" disabled>← 이전 틀린 문제</button>
                  <button className="cm-btn cm-btn-outline">다음 틀린 문제 →</button>
                </div>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <button className="cm-btn cm-btn-outline" onClick={() => navigate('/study/practice/1?mode=retry')}>틀린 문제 다시 풀기 →</button>
                  <button className="cm-btn cm-primary" onClick={() => navigate('/study/done/1')}>오늘 학습 마치기</button>
                </div>
              </div>
            </div>
          </div>
          <div>
            <div className="cm-card">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>문제 목록</b>
                <span style={{ fontSize: "12.5px", fontWeight: 650, color: "var(--accent-text)" }}>틀린 문제 1 / 3</span>
              </div>
              <div className="st-tabs">
                <span onClick={() => navigate('/study/review/1')}>전체 문제 5</span>
                <span className="cm-on" onClick={() => navigate('/study/review/1')}>틀린 문제 3</span>
              </div>
              <div className="st-wlist">
                {WLIST_LIST.map((it, i) => (
                  <div key={i} className={`${it.cur ? ' cm-cur' : ''}`}>
                    <b>{it.title}</b>
                    <span>{it.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="cm-card st-ask">
              <div className="cm-flex-between">
                <b className="dt-h" style={{ margin: "0" }}>AI에게 묻기</b>
                <span className="cm-muted" style={{ fontSize: "12px" }}>1번 문제</span>
              </div>
              <div className="cm-muted" style={{ fontSize: "12px", margin: "2px 0 10px" }}>이제 정답을 알려 줘도 돼요 · 이 문제를 보고 답해요</div>
              <div className="st-bub cm-ai">틀린 이유부터 같이 볼까요? 궁금한 걸 눌러 보세요.</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-start", margin: "8px 0" }}>
                {CHIP_LIST.map((it, i) => (
                  <span key={i} className="pl-chip">{it.chip}</span>
                ))}
              </div>
              <div className="pl-quick">
                <input className="cm-input" placeholder="현재 문제에 대해 질문하기" />
                <button className="cm-btn cm-sm cm-btn-outline">전송</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
