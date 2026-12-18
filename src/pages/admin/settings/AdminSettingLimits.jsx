import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAtom } from 'jotai';
import { tokenAtom } from '../../../atoms';
import { kaxios } from '../../../config';
import Modal from '../../../components/common/Modal';



/**
 * 학습 운영 설정 · 이용 한도
 * URL: /admin/settings/limits
 */





const TAB_LIST = [
  { on: true, to: "/admin/settings/limits", tab: "이용 한도 설정" },
  { on: false, to: "/admin/settings/levelTest", tab: "레벨테스트 설정" },
];

function EditModal({ item, onClose, onSaved }) {
  const [token, setToken] = useAtom(tokenAtom)
  const [freeValue, setFreeValue] = useState(item.freeValue)
  const [premiumValue, setPremiumValue] = useState(item.premiumValue)

  const save = () => {
    kaxios(token, setToken).post("/admin/setting/featureLimitUpdate", null, {
      params: { featureLimitId: item.featureLimitId, freeValue, premiumValue }
    }).then(() => {
      onSaved()
      onClose()
    }).catch(err => console.log(err))
  }

  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "440px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <h3>{item.featureName} 수정</h3>
          <p className="cm-sub">바꿀 값을 고친 뒤 저장해 주세요</p>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>무료</b>
            <input className="cm-input" value={freeValue} onChange={(e) => setFreeValue(e.target.value)} />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <b style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>프리미엄</b>
            <input className="cm-input" value={premiumValue} onChange={(e) => setPremiumValue(e.target.value)} />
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

  const categories = [...new Set(limitList.map(it => it.category))]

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

      {categories.map(category => (
        <div className="cm-card" key={category}>
          <div className="cm-section-title">{category}</div>
          <table>
            <tbody>
              <tr>
                <th>기능명</th>
                <th>무료</th>
                <th>프리미엄</th>
                <th>관리</th>
              </tr>
              {limitList.filter(it => it.category === category).map(it => (
                <tr key={it.featureLimitId}>
                  <td>{it.featureName}</td>
                  <td>
                    {it.freeValue === '미제공'
                      ? <span className="cm-badge cm-badge-bad">미제공</span>
                      : it.freeValue}
                  </td>
                  <td>
                    {it.premiumValue === '제공'
                      ? <span className="cm-badge cm-badge-good">제공</span>
                      : it.premiumValue}
                  </td>
                  <td>
                    <button className="cm-btn cm-sm cm-btn-outline" onClick={() => setEditItem(it)}>수정</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {editItem && (
        <EditModal item={editItem} onClose={() => setEditItem(null)} onSaved={submit} />
      )}
    </>
  );
}