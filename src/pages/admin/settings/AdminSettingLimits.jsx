import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAtom, useSetAtom } from 'jotai';
import { tokenAtom, adminToastAtom } from '../../../atoms';
import { kaxios } from '../../../config';
import Modal from '../../../components/common/Modal';



/**
 * 학습 운영 설정 · 이용 한도
 * URL: /admin/settings/limits
 */



const TAB_LIST = [
  { on: true, to: "/admin/settings/limits", tab: "이용 한도 설정" },
  // { on: false, to: "/admin/settings/levelTest", tab: "레벨테스트 설정" },   // 시연 범위에서 제외 (페이지는 라우트에 그대로 남아있음)
];


/* limit_period / unit 코드 → 한글 라벨 (모르는 값은 원본 그대로) */
const PERIOD_LABEL = { DAILY: "하루", MONTH: "한 달", REQUEST: "1회 요청", QUESTION: "문항당", FILE: "파일당" };
const UNIT_LABEL   = { REQUEST: "회", QUESTION: "문제", CREDIT: "크레딧", COUNT: "회", IMAGE: "장", MB: "MB", PAGE: "페이지" };

const periodLabel = (v) => PERIOD_LABEL[v] ?? v ?? "-";
const unitLabel   = (v) => UNIT_LABEL[v] ?? v ?? "";

/* 한도 값 표시: 제공 안 하면 '미제공', 값이 없으면 '무제한' */
const limitText = (enabled, limit, unit) => {
  if (enabled === false) return null;              // 호출부에서 뱃지로 처리
  if (limit === null || limit === undefined) return "무제한";
  return `${limit.toLocaleString()}${unitLabel(unit)}`;
};

/* 숫자 입력칸: 빈칸이면 null(무제한)로 보냄 */
const toNumberOrNull = (v) => (v === "" || v === null ? null : Number(v));



function EditModal({ item, onClose, onSaved }) {
  const [token, setToken] = useAtom(tokenAtom)
  const setToast = useSetAtom(adminToastAtom)   // 저장 실패 시 토스트 알림

  const isLimitType = item.limitPeriod != null;   // 사용 한도 정책 / AI 크레딧 차감 정책 구분

  const [isEnabled, setIsEnabled]           = useState(item.isEnabled !== false)
  const [freeEnabled, setFreeEnabled]       = useState(item.freeEnabled !== false)
  const [premiumEnabled, setPremiumEnabled] = useState(item.premiumEnabled !== false)
  const [freeLimit, setFreeLimit]           = useState(item.freeLimit ?? "")
  const [premiumLimit, setPremiumLimit]     = useState(item.premiumLimit ?? "")
  const [creditCost, setCreditCost]         = useState(item.creditCost ?? "")

  const save = () => {
    kaxios(token, setToken).post("/admin/setting/featureLimitUpdate", {
      featureCode: item.featureCode,
      isEnabled,
      freeEnabled,
      premiumEnabled,
      freeLimit: toNumberOrNull(freeLimit),
      premiumLimit: toNumberOrNull(premiumLimit),
      creditCost: toNumberOrNull(creditCost),
    }).then(() => {
      onSaved()
      onClose()
    }).catch(err => {
      console.log(err)
      setToast({ type: 'error', message: '저장에 실패했습니다.' })
    })
  }

  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "440px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>{item.name} 수정</h3>
          <p className="cm-sub">
            {isLimitType
              ? `${periodLabel(item.limitPeriod)} 기준 사용 한도입니다. 비워 두면 무제한입니다.`
              : "호출 1회당 차감되는 크레딧입니다."}
          </p>

          {isLimitType ? (
            <>
              <div style={{ marginBottom: "14px" }}>
                <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>무료</b>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px", fontSize: "13px" }}>
                  <input type="checkbox" checked={freeEnabled} onChange={(e) => setFreeEnabled(e.target.checked)} />
                  제공
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <input className="cm-input" type="number" min="0" style={{ width: "120px" }}
                    value={freeLimit} disabled={!freeEnabled}
                    onChange={(e) => setFreeLimit(e.target.value)} />
                  <span style={{ fontSize: "13px" }}>{unitLabel(item.unit)}</span>
                </div>
              </div>

              <div style={{ marginBottom: "14px" }}>
                <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>프리미엄</b>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px", fontSize: "13px" }}>
                  <input type="checkbox" checked={premiumEnabled} onChange={(e) => setPremiumEnabled(e.target.checked)} />
                  제공
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <input className="cm-input" type="number" min="0" style={{ width: "120px" }}
                    value={premiumLimit} disabled={!premiumEnabled}
                    onChange={(e) => setPremiumLimit(e.target.value)} />
                  <span style={{ fontSize: "13px" }}>{unitLabel(item.unit)}</span>
                </div>
              </div>
            </>
          ) : (
            <div style={{ marginBottom: "14px" }}>
              <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>크레딧 차감량</b>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <input className="cm-input" type="number" min="0" style={{ width: "120px" }}
                  value={creditCost}
                  onChange={(e) => setCreditCost(e.target.value)} />
                <span style={{ fontSize: "13px" }}>C</span>
              </div>
            </div>
          )}

          <div style={{ marginTop: "16px", paddingTop: "14px", borderTop: "1px solid var(--border)" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
              <input type="checkbox" checked={isEnabled} onChange={(e) => setIsEnabled(e.target.checked)} />
              이 기능 사용
            </label>
          </div>

          <div style={{ textAlign: "right", marginTop: "16px" }}>
            <button className="cm-btn cm-btn-outline cm-sm" style={{ marginRight: "6px" }} onClick={onClose}>취소</button>
            <button className="cm-btn cm-primary cm-sm" onClick={save}>저장</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}



export default function AdminSettingLimits() {
  const navigate = useNavigate();
  const [token, setToken] = useAtom(tokenAtom)
  const [limitList, setLimitList] = useState([])
  const [editItem, setEditItem] = useState(null)

  const submit = () => {
    kaxios(token, setToken).post("/admin/setting/featureLimitList")
      .then(res => setLimitList(res.data))
      .catch(err => console.log(err))
  }

  useEffect(() => { submit() }, [])

  // limit_period 유무로 두 종류를 나눈다 (서버 분기 기준과 동일)
  const usageLimits  = limitList.filter(it => it.limitPeriod != null)
  const creditCosts  = limitList.filter(it => it.limitPeriod == null)

  const statusBadge = (on) => on === false
    ? <span className="cm-badge cm-badge-bad">중지</span>
    : <span className="cm-badge cm-badge-good">사용중</span>

  const limitCell = (enabled, limit, unit) => {
    const text = limitText(enabled, limit, unit)
    return text === null
      ? <span className="cm-badge cm-badge-bad">미제공</span>
      : text
  }

  return (
    <>
      <div className="cm-pagehead">
        <div className="ph-main">
          <div className="ph-row">
            <h1>
              <span className="cm-icon">
                <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                  <circle className="cm-i-fill" cx="12" cy="12" r="3" />
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
                </svg>
              </span>
              학습 운영 설정
            </h1>
          </div>
          <p>무료·프리미엄 회원별 학습 한도와 AI 기능 제공 범위를 설정합니다.</p>
        </div>
      </div>

      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div key={i} className={`cm-tab${it.on ? ' cm-on' : ''}`} onClick={() => it.to && navigate(it.to)}>{it.tab}</div>
        ))}
      </div>


      {/* 1. 사용 한도 정책 */}
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: 0 }}>사용 한도</div>
          <span className="cm-badge">{usageLimits.length}건</span>
        </div>
        <table>
          <tbody>
            <tr>
              <th>기능명</th>
              <th style={{ width: "110px" }}>기준</th>
              <th style={{ width: "130px" }}>무료</th>
              <th style={{ width: "130px" }}>프리미엄</th>
              <th style={{ width: "90px" }}>상태</th>
              <th style={{ width: "80px" }}>관리</th>
            </tr>
            {usageLimits.length === 0 && (
              <tr><td className="cm-muted" colSpan="6" style={{ textAlign: "center", padding: "24px 0" }}>등록된 정책이 없습니다.</td></tr>
            )}
            {usageLimits.map(it => (
              <tr key={it.featureCode}>
                <td>
                  {it.name}
                  <span style={{ display: "block", fontSize: "10.5px", color: "#bbb", marginTop: "2px" }}>{it.featureCode}</span>
                </td>
                <td>{periodLabel(it.limitPeriod)}</td>
                <td>{limitCell(it.freeEnabled, it.freeLimit, it.unit)}</td>
                <td>{limitCell(it.premiumEnabled, it.premiumLimit, it.unit)}</td>
                <td>{statusBadge(it.isEnabled)}</td>
                <td>
                  <button className="cm-btn cm-sm cm-btn-outline" onClick={() => setEditItem(it)}>수정</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>


      {/* 2. AI 크레딧 차감 정책 */}
      <div className="cm-card">
        <div className="cm-flex-between" style={{ marginBottom: "14px" }}>
          <div className="cm-section-title" style={{ margin: 0 }}>AI 크레딧 차감</div>
          <span className="cm-badge">{creditCosts.length}건</span>
        </div>
        <table>
          <tbody>
            <tr>
              <th>기능명</th>
              <th style={{ width: "140px" }}>호출당 차감</th>
              <th style={{ width: "90px" }}>상태</th>
              <th style={{ width: "80px" }}>관리</th>
            </tr>
            {creditCosts.length === 0 && (
              <tr><td className="cm-muted" colSpan="4" style={{ textAlign: "center", padding: "24px 0" }}>등록된 정책이 없습니다.</td></tr>
            )}
            {creditCosts.map(it => (
              <tr key={it.featureCode}>
                <td>
                  {it.name}
                  <span style={{ display: "block", fontSize: "10.5px", color: "#bbb", marginTop: "2px" }}>{it.featureCode}</span>
                </td>
                <td>{it.creditCost == null ? "-" : `${it.creditCost.toLocaleString()}C`}</td>
                <td>{statusBadge(it.isEnabled)}</td>
                <td>
                  <button className="cm-btn cm-sm cm-btn-outline" onClick={() => setEditItem(it)}>수정</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>


      {editItem && (
        <EditModal item={editItem} onClose={() => setEditItem(null)} onSaved={submit} />
      )}
    </>
  );
}