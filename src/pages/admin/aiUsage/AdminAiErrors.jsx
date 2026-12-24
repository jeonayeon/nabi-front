import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { kaxios } from '../../../config';
import Pager from '../../../components/common/admin_paging/Pager';
import usePagination from '../../../components/common/admin_paging/usePagination';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';



/**
 * AI 오류 관리
 * URL: /admin/aiUsage/errors
 */

const TAB_LIST = [
  { on: false, to: "/admin/aiUsage/usage", tab: "사용량 현황" },
  { on: true,  to: "/admin/aiUsage/errors", tab: "AI 오류 관리" },
];


// 오류 유형 한글 라벨 — 백엔드 ai_call_log.error_type 값을 관리자가 읽기 쉽게 변환
// 매핑 안 된 값은 그대로 표시 (영문 예외 이름) → 새 유형 생기면 여기에 추가
const ERROR_TYPE_LABEL = {
  ResourceAccessException: "AI 서버 접속 실패",
  TIMEOUT: "시간 초과",
  RECOGNITION_FAIL: "인식 실패",
  GRADING_MISMATCH: "채점 불일치",
  RATE_LIMIT: "요청 한도 초과",
  INVALID_RESPONSE: "응답 형식 오류",
  UNKNOWN: "알 수 없음",
};
const errorTypeLabel = (v) => ERROR_TYPE_LABEL[v] || v || "-";


const OVERLAY = {
  position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
  background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999,
};
const MODAL_BOX = {
  background: "#fff", borderRadius: 12, width: 480, maxWidth: "90vw", boxShadow: "0 8px 30px rgba(0,0,0,.18)",
};





export default function AdminAiErrors() {

  const [token, setToken] = useAtom(tokenAtom);

  const [aiErrorList, setAiErrorList] = useState([]);

  const [modal, setModal] = useState(null);
  const [memo, setMemo] = useState("");
  const [confirmModal, setConfirmModal] = useState(false);

  const { page, setPage, allPage, pageBtn, applyPageInfo } = usePagination();

  const navigate = useNavigate();


  // 오류 목록 조회
  const submit = () => {
    kaxios(token, setToken).post("/admin/aiErrorList", null, {
      params: { page }
    })
      .then(res => res.data)
      .then(data => {
        setAiErrorList(data.aiErrorList);
        applyPageInfo(data.pageInfo);
      })
      .catch(err => {
        console.log(err);
      });
  };

  useEffect(() => {
    submit();
  }, [page]);


  
  const fmtDate = (str) => {
  if (!str) return '';
  const d = new Date(str);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };


  // 모달 열기
  const openModal = (item) => {
    setModal(item);
    setMemo(item.adminMemo || "");
    setConfirmModal(false);
  };

  // 처리 완료
  const handleResolve = () => {
    kaxios(token, setToken).post("/admin/aiErrorResolve", null, {
      params: { callId: modal.callId, adminMemo: memo }  // null=body, params를 config 객체로 전달
    })
      .then(() => {
        setAiErrorList(prev => prev.map(item =>
          item.callId === modal.callId
            ? { ...item, status: "RESOLVED", resolvedAt: new Date().toLocaleString(), adminMemo: memo }
            : item
        ));
        setConfirmModal(true);
      })
      .catch(err => {
        console.log(err);
      });
  };

  const closeAll = () => { setModal(null); setMemo(""); setConfirmModal(false); };




  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <rect className="cm-i-fill" height="12" rx="2" width="12" x="6" y="6" />
                  <rect height="12" rx="2" width="12" x="6" y="6" />
                  <path d="M9.5 9.5h5v5h-5zM9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3" />
                </svg>
              </span>
              AI 사용량·오류 관리
            </h1>
          </div>
          <p>AI 기능별 호출량·비용·오류를 모니터링하고 기능을 제어합니다.</p>
        </div>
      </div>

      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => navigate(it.to)}>{it.tab}</div>
        ))}
      </div>

      <div className="cm-card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>발생 시각</th>
              <th>기능</th>
              <th>회원</th>
              <th>오류 유형</th>
              <th>상태</th>
            </tr>
          </thead>
          <tbody>
            {aiErrorList.map(aiError => (
              <tr key={aiError.callId}>
                <td>{aiError.callId}</td>
                <td>{fmtDate(aiError.createdAt)}</td>
                <td>{aiError.aiFnName}</td>
                <td>{aiError.memberName || `#${aiError.memberId ?? '-'}`}</td>
                <td><span className="cm-badge" style={{ background: '#F1EEE8', color: '#6B675F', border: 'none' }}>{errorTypeLabel(aiError.errorType)}</span></td>
                <td>
                  {aiError.resolvedAt == null
                    ? <button className="cm-btn cm-btn-sm" style={{ padding: "2px 12px", fontSize: 12.5 }} onClick={() => openModal(aiError)}>검수</button>
                    : <span className="cm-badge cm-badge-good">처리 완료</span>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pager page={page} setPage={setPage} allPage={allPage} pageBtn={pageBtn} />


      {/* ===== 오류 상세 모달 ===== */}
      {modal && !confirmModal && (
        <div style={OVERLAY} onClick={() => setModal(null)}>
          <div style={MODAL_BOX} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid #eee" }}>
              <span style={{ fontSize: 16, fontWeight: 600 }}>오류 검수 #{modal.callId}</span>
              <span style={{ cursor: "pointer", fontSize: 18, color: "#999" }} onClick={() => setModal(null)}>✕</span>
            </div>

            <div style={{ padding: "20px" }}>
              {/* 기본 정보 */}
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                <span className="cm-badge" style={{ background: '#F1EEE8', color: '#6B675F', border: 'none' }}>{errorTypeLabel(modal.errorType)}</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 20px", fontSize: 14, color: "#333", marginBottom: 16 }}>
                <div><span style={{ color: "#888" }}>기능</span>　{modal.aiFnName}</div>
                <div><span style={{ color: "#888" }}>회원</span>　{modal.memberName || `#${modal.memberId ?? '-'}`}</div>
                <div><span style={{ color: "#888" }}>발생</span>　{modal.createdAt}</div>
              </div>

              {/* 오류 내용 */}
              <div style={{ padding: "14px 16px", background: "#f8f9fb", borderRadius: 8, fontSize: 14, color: "#333", lineHeight: 1.7, marginBottom: 16 }}>
                {modal.errorMessage}
              </div>

              {/* 관리자 메모 */}
              {modal.resolvedAt == null ? (
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#555", marginBottom: 6 }}>조치 내용</div>
                  <textarea
                    value={memo}
                    onChange={e => setMemo(e.target.value)}
                    placeholder="어떻게 조치할 예정인지 메모를 남겨주세요"
                    style={{
                      width: "100%", minHeight: 72, padding: "10px 12px", fontSize: 14,
                      border: "1px solid #ddd", borderRadius: 8, resize: "vertical",
                      fontFamily: "inherit", lineHeight: 1.5,
                    }}
                  />
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#555", marginBottom: 6 }}>조치 내용</div>
                  <div style={{ padding: "10px 12px", background: "#f1f3f5", borderRadius: 8, fontSize: 14, color: "#333" }}>
                    {modal.adminMemo || "-"}
                  </div>
                  <div style={{ marginTop: 10, fontSize: 13, color: "#888" }}>
                    처리: {modal.resolvedByName} · {fmtDate(modal.resolvedAt)}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "12px 20px", borderTop: "1px solid #eee" }}>
              <button className="cm-btn cm-btn-line" onClick={() => setModal(null)}>닫기</button>
              {modal.resolvedAt == null && (
                <button className="cm-btn cm-btn-primary" onClick={handleResolve}>처리 완료</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===== 처리 완료 확인 모달 ===== */}
      {confirmModal && (
        <div style={OVERLAY} onClick={closeAll}>
          <div style={{ ...MODAL_BOX, width: 320, textAlign: "center" }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: "32px 24px 16px" }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>✓</div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>처리 완료</div>
              <div style={{ fontSize: 13, color: "#888", marginTop: 6 }}>오류 #{modal?.callId} 처리가 완료되었습니다.</div>
            </div>
            <div style={{ padding: "12px 20px 20px", display: "flex", justifyContent: "center" }}>
              <button className="cm-btn cm-btn-primary" onClick={closeAll}>확인</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}