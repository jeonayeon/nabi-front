import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAtom } from 'jotai';
import Modal from '../../../components/common/Modal';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';

/**
 * 내신 할 일 상세 (4번)
 * URL: /naesinPlaner/study/detail/:studyId
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */

const CHIP_LIST = [
  { on: false, chip: "채점 오류" },
  { on: false, chip: "문제 인식 오류" },
  { on: false, chip: "문제 오류" },
  { on: false, chip: "해설 오류" },
  { on: true, chip: "기타" },
];

/* 팝업: ✕ 할 일 일정 변경 언제로 옮길까요? (지금은 11/16 (월)) 이  */
function DayModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>할 일 일정 변경</h3>
          <div style={{ fontWeight: 650, fontSize: "14px", marginTop: "6px" }}>언제로 옮길까요? (지금은 11/16 (월))</div>
          <div style={{ fontSize: "13px", margin: "10px 0" }}>이 할 일 하나만 다른 날로 옮겨요. 달력에서 원하는 날을 고르세요.</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input className="cm-input" max="2026-12-04" min="2026-11-18" style={{ width: "190px" }} type="date" defaultValue="2026-11-16" />
            <span className="cm-muted">11/16 (월)</span>
          </div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "4px" }}>오늘부터 플랜 마지막 날(12/4)까지 고를 수 있어요</div>
          <div className="cm-muted" style={{ fontSize: "12px", marginTop: "10px" }}>이 할 일의 날짜만 바뀜어요. 플랜 기간과 다른 할 일은 그대로예요.</div>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary" disabled style={{ opacity: ".5" }}>변경 저장</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ 이 할 일을 플랜에서 뺄까요? 국어 · 문학 표현상 특징 개념·점검  */
function DayModal2({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show cm-modal-view">
        <div className="cm-dialog cm-modal-view-body">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>이 할 일을 플랜에서 뺄까요?</h3>
          <p className="cm-sub">
            <span style={{ color: "#b5577a", fontWeight: 650 }}>국어</span>
            {' '}· 문학 표현상 특징 개념·점검 · 11/16 (월)
          </p>
          <div className="pl-note" style={{ lineHeight: 1.8, color: "var(--ink)", margin: "0" }}>
            · 오늘의 할 일과 주간 보기에서 사라져요
            <br />
            · 이미 체크한 기록과 푼 문제는 풀이 내역에 그대로 남아요
            <br />
            · AI 제안 항목은 학습 제안에서 다시 넣을 수 있어요
            <br />
            · 직접 넣은 항목은 다시 만들어야 해요
          </div>
          <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "10px" }}>플랜 전체나 다른 할 일에는 영향이 없어요.</div>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary">플랜에서 제거</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 팝업: ✕ AI 오류 신고 국어 · 문학 표현상 특징 개념·점검 어떤 점이 틀렸 */
function ReportModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog">
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>AI 오류 신고</h3>
          <p className="cm-sub">국어 · 문학 표현상 특징 개념·점검</p>
          <div className="pl-lbl" style={{ marginTop: "4px" }}>
            어떤 점이 틀렸나요?{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>하나만 골라 주세요</span>
          </div>
          <div className="pl-chips">
            {CHIP_LIST.map((it, i) => (
              <span key={i} className={`pl-chip${it.on ? ' cm-on' : ''}`}>{it.chip}</span>
            ))}
          </div>
          <div className="pl-lbl">
            자세히 알려 주세요{' '}
            <span className="cm-muted" style={{ fontWeight: 400 }}>선택</span>
          </div>
          <textarea className="cm-input" placeholder="예) 이 단원은 이미 끝냈어요" rows="3" />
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

export default function NaesinPlanerTodoDetail() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const { studyId } = useParams();
  const [token, setToken] = useAtom(tokenAtom);
  const [detail, setDetail] = useState(null); // 할 일 상세 조회 결과


  // 할 일 상세 조회: 지금은 콘솔에만 찍음 (화면 연결 전)
  useEffect(() => {
    if (!token) return;
    kaxios(token, setToken)
      .get("/naesinPlaner/study/detail", { params: { studyId } })
      .then((res) => {
        console.log("todoDetail", res.data);
        setDetail(res.data);
      })
      .catch((err) => {
        console.log(err);
      });
  }, [token, studyId]);

  if (!detail) return null;

  const tags = detail.reasonTags ? JSON.parse(detail.reasonTags) : [];
  const steps = detail.steps ? JSON.parse(detail.steps) : [];

  return (
    <>
      <div className="cm-theme-naesin">
        <div className="dt-back">
          <span className="cm-small-link" onClick={() => navigate('/naesinPlaner/week')}>← 주간 플랜</span>
        </div>
        <div className="dt-row">
          <div className="dt-main">
            <div className="cm-card dt-head">
              <div className="cm-flex-between">
                <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                  <span className="dt-chip">범위 제안</span>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span className="dt-txt" onClick={() => setModal('DayModal')}>할 일 일정 변경</span>
                  <span className="dt-txt" onClick={() => setModal('DayModal2')}>플랜에서 제거</span>
                </div>
              </div>
              <div className="dt-title">
                <span className="dt-box cm-on">✓</span>
                <h2>
                  <span style={{ color: "#b5577a" }}>국어</span>
                  {' '}· {detail.title}
                </h2>
              </div>
              <div className="dt-meta">
                예상 {detail.estMinutes}분{' '}
                <span>11/16 (월)</span>
                <span>{detail.planName}</span>
              </div>
            </div>
            <div className="cm-card">
              <div className="cm-flex-between">
                <b className="dt-h">이 항목을 넣은 이유</b>
                <span className="ai-rep" data-ai-key="reason-naesin-국어문학표현상특징개념점검" onClick={() => setModal('ReportModal')}>⚑ AI 오류 신고</span>
              </div>
              <div className="dt-p">{detail.reason}</div>
              <div style={{ display: "flex", gap: "6px", marginTop: "10px" }}>
                {tags.map((r,i)=>(
                    <span key={i} className="cm-badge">{r}</span>
                    ))}
              </div>
            </div>
            <div className="cm-card">
              <b className="dt-h">이렇게 해요</b>
              {steps.map((s, i) => (
                <div key={i} className="dt-step">
                  <span className="cm-n">{i + 1}</span>
                  <div style={{ flex: 1 }}>
                    <b>{s.title}</b>
                    <div className="cm-muted" style={{ fontSize: "12.5px" }}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="cm-card">
              <div className="dt-go">
                <span>오늘 학습을 마쳤어요. 다시 풀어 볼 수도 있어요.</span>
                <button className="cm-btn cm-primary" onClick={() => navigate('/study/concept/1')}>다시 학습하기</button>
              </div>
            </div>
          </div>
          <div className="dt-side">
            <div className="cm-card">
              <b className="dt-h">11/16 (월) 할 일</b>
              <div className="dt-day" onClick={() => navigate('/naesinPlaner/study/detail/1')}>
                <span className="pl-check cm-on">✓</span>
                <span style={{ flex: 1, color: "var(--muted)", textDecoration: "line-through" }}>
                  <span style={{ color: "#b5577a", fontWeight: 650 }}>국어</span>
                  {' '}· 문학 표현상 특징 인강
                </span>
                <span className="cm-muted" style={{ fontSize: "12px" }}>60분</span>
              </div>
              <div className="dt-day cm-cur" style={{ borderLeftColor: "#d98fa8" }}>
                <span className="pl-check cm-on">✓</span>
                <span style={{ flex: 1, color: "var(--muted)", textDecoration: "line-through" }}>
                  <span style={{ color: "#b5577a", fontWeight: 650 }}>국어</span>
                  {' '}· 문학 표현상 특징 개념·점검
                </span>
                <span className="cm-muted" style={{ fontSize: "12px" }}>40분</span>
              </div>
            </div>
            <div className="cm-card">
              <b className="dt-h">메모</b>
              <textarea className="cm-input" placeholder="헷갈린 점이나 다음에 할 일을 적어 두세요" rows="4" style={{ marginTop: "8px" }}/>
              <div style={{ textAlign: "right", marginTop: "8px" }}>
                <button className="cm-btn cm-sm cm-primary">저장</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {modal === 'DayModal' && <DayModal onClose={() => setModal(null)} />}
      {modal === 'DayModal2' && <DayModal2 onClose={() => setModal(null)} />}
      {modal === 'ReportModal' && <ReportModal onClose={() => setModal(null)} />}
    </>
  );
}
