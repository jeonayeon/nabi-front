import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAtom, useSetAtom } from 'jotai';
import { tokenAtom, adminToastAtom } from '../../../atoms';
import { kaxios } from '../../../config';

/**
 * 학습 운영 설정 · 레벨테스트
 * URL: /admin/settings/levelTest
 */

const TAB_LIST = [
  { on: false, to: "/admin/settings/limits", tab: "이용 한도 설정" },
  { on: true, to: "/admin/settings/levelTest", tab: "레벨테스트 설정" },
];

export default function AdminSettingLevelTest() {
  const navigate = useNavigate();
  const [token, setToken] = useAtom(tokenAtom)
  const setToast = useSetAtom(adminToastAtom)   // 저장 성공 시 토스트 알림

  const [subjects, setSubjects] = useState([])
  const [retakeIntervalDays, setRetakeIntervalDays] = useState(30)
  const [levelStage, setLevelStage] = useState('3단계 (하/중/상)')
  const [firstLoginGuide, setFirstLoginGuide] = useState(true)

  const submit = () => {
    kaxios(token, setToken).post("/admin/setting/levelTestConfig")
      .then(res => {
        setSubjects(res.data.subjects)
        setRetakeIntervalDays(res.data.retakeIntervalDays)
        setLevelStage(res.data.levelStage)
        setFirstLoginGuide(res.data.firstLoginGuide)
      })
      .catch(err => console.log(err))
  }

  useEffect(() => { submit() }, [])

  const updateSubject = (idx, key, value) => {
    const next = [...subjects]
    next[idx] = { ...next[idx], [key]: value }
    setSubjects(next)
  }

  const save = () => {
    kaxios(token, setToken).post("/admin/setting/levelTestSave", {
      subjects, retakeIntervalDays, levelStage, firstLoginGuide
    }).then(() => {
      setToast({ type: 'success', message: '저장되었습니다.' })
      submit()
    }).catch(err => console.log(err))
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

      <div className="cm-card">
        <div className="cm-section-title">레벨테스트 설정</div>
        <table>
          <tbody>
            <tr>
              <th>과목</th>
              <th>문항 수</th>
              <th>제한 시간(분)</th>
              <th>활성화</th>
            </tr>
            {subjects.map((it, i) => (
              <tr key={it.subjectId}>
                <td>{it.subject}</td>
                <td>
                  <input className="cm-input" style={{ width: "80px" }} type="number"
                    value={it.questionCount}
                    onChange={(e) => updateSubject(i, 'questionCount', Number(e.target.value))} />
                </td>
                <td>
                  <input className="cm-input" style={{ width: "80px" }} type="number"
                    value={it.timeLimitMinutes}
                    onChange={(e) => updateSubject(i, 'timeLimitMinutes', Number(e.target.value))} />
                </td>
                <td>
                  <label>
                    <input type="checkbox" checked={it.enabled}
                      onChange={(e) => updateSubject(i, 'enabled', e.target.checked)} />
                    {' '}사용
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="cm-row" style={{ marginTop: "16px" }}>
          <div className="cm-col">
            <b>레벨 재응시 허용 간격</b>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" }}>
              <input className="cm-input" style={{ width: "100px" }} type="number"
                value={retakeIntervalDays} onChange={(e) => setRetakeIntervalDays(Number(e.target.value))} />
              <span>일</span>
            </div>
          </div>
          <div className="cm-col">
            <b>레벨 단계</b>
            <select className="cm-input" style={{ marginTop: "6px" }} value={levelStage}
              onChange={(e) => setLevelStage(e.target.value)}>
              <option>3단계 (하/중/상)</option>
              <option>5단계</option>
            </select>
          </div>
        </div>

        <div style={{ marginTop: "14px" }}>
          <label>
            <input type="checkbox" checked={firstLoginGuide}
              onChange={(e) => setFirstLoginGuide(e.target.checked)} />
            {' '}신규 가입 시 레벨테스트 필수 안내
          </label>
        </div>

        <div style={{ textAlign: "right", marginTop: "16px" }}>
          <button className="cm-btn cm-primary" onClick={save}>저장</button>
        </div>
      </div>
    </>
  );
}