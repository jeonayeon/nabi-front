import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';
import { useAtom, useSetAtom } from 'jotai';
import { naesinMake1Atom, naesinMake2Atom, naesinMake3Atom, naesinMake4Atom, naesinMake5Atom, tokenAtom } from '../../../atoms';
import { usePlanCredit, CreditLine } from '../../../components/planner/planCredit';
import { kaxios } from '../../../config';

/**
 * 내신 플랜 없음 빈 화면 + 지난 플랜 목록 (1번)
 * URL: (같은 URL 안에서 상태로 갈리는 화면)
 * 정의서: 준수_통합 플래너_v16 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const STEPS_LIST = [
  { no: "1", title: "플랜 만들기", desc: "[+ 새 플랜 만들기]로 시험이나 목표에 맞춘 플랜을 시작해요." },
  { no: "2", title: "내신 · 정시 따로", desc: "내신 플랜과 정시 플랜은 따로 하나씩 만들어요." },
  { no: "3", title: "지난 플랜", desc: "끝난 플랜은 지난 플랜에서 다시 볼 수 있어요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 플랜, 이렇게 써요 이 화면에서 할  */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">플랜, 이렇게 써요</h2>
          <p className="gd-sub">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="gd-steps">
            {STEPS_LIST.map((it, i) => (
              <li key={i}>
                <span className="gd-no">{it.no}</span>
                <div>
                  <b>{it.title}</b>
                  <div className="gd-desc">{it.desc}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="gd-note">안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.</p>
          <div className="gd-foot">
            <label className="gd-check">
              <input type="checkbox" />
              {' '}다시 보지 않기
            </label>
            <button className="cm-btn cm-primary" onClick={onClose}>시작하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

const PAST_LIMIT = 5; // 종료된 플랜은 5개까지만 보여주고 나머지는 더보기

export default function NaesinPlanerEmpty() {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름
  const [token, setToken] = useAtom(tokenAtom);
  const credit = usePlanCredit();   // 확인 중이거나 실패면 안내를 띄우지 않는다 (막는 것은 만들기 화면과 서버가 한다)
  const [pastPlanList, setPastPlanList] = useState([]);
  const [showAll, setShowAll] = useState(false); // 종료된 플랜을 전부 펼쳤는지
  const clearMake = [useSetAtom(naesinMake1Atom), useSetAtom(naesinMake2Atom), useSetAtom(naesinMake3Atom), useSetAtom(naesinMake4Atom), useSetAtom(naesinMake5Atom)];

  // 만들다가 나간 값이 남아 있으면 지우고 처음부터 시작한다 (만들기 안의 [이전]과 새로고침은 이 버튼을 거치지 않아 값이 남는다)
  const startMake = () => {
    clearMake.forEach(set => set(null));
    navigate('/naesinPlaner/make');
  };
  
  useEffect(()=>{
    if(token==null) return;
    kaxios(token, setToken).get("/naesinPlaner/pastPlan", {params:{type:"NAESIN"}})
      .then(res=>{
        console.log(res)
        setPastPlanList(res.data)
      })
      .catch(err=>{
        console.log(err)
      })
  },[token])
  return (
    <>
      <div className="cm-theme-naesin">
        <div className="cm-pagehead">
          <div className="ph-main">
            <div className="ph-top">
              <span className="cm-badge ph-chip">내신플랜</span>
            </div>
            <div className="ph-row">
              <h1 style={{ marginTop: "8px" }}>
                <span className="cm-icon">
                  <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <rect className="cm-i-fill" height="5" rx="1" width="18" x="3" y="5" />
                    <rect height="16" rx="2" width="18" x="3" y="5" />
                    <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
                  </svg>
                </span>
                내신 플랜
              </h1>
              <button className="cm-helpbtn" onClick={() => setModal('GuideModal')}>
                <span className="cm-qicon">?</span>
                이용 방법
              </button>
            </div>
            <p>내신 플랜과 정시 플랜은 따로 하나씩 진행할 수 있어요</p>
          </div>
        </div>
        <div className="cm-card" style={{ textAlign: "center", padding: "50px 24px" }}>
          <div style={{ fontWeight: 650, fontSize: "18px", marginBottom: "10px" }}>진행 중인 내신 플랜이 없어요</div>
          <div className="cm-muted" style={{ maxWidth: "520px", margin: "0 auto 4px" }}>
            국어·영어·수학을 한 번에 짜는 내신 플랜을 만들어 보세요. 플랜 기간·목표 시험과 지금 하는 공부만 알려 주면 AI가 초안을 만들어요.
          </div>
          <div className="cm-muted" style={{ marginBottom: "20px" }}>총 4단계 · 약 3분이면 돼요</div>
          <button className="cm-btn cm-primary" disabled={!!credit && credit.remaining < credit.planSaveCost} onClick={startMake}>+ 새 플랜 만들기</button>
          {credit && (
            <div style={{ marginTop: "12px" }}>
              <CreditLine text="플랜을 저장할 때" cost={credit.planSaveCost} remaining={credit.remaining} />
              {credit.remaining >= credit.planSaveCost && (
                <div className="cm-muted" style={{ fontSize: "12.5px", marginTop: "2px" }}>만들어 보기만 하고 저장하지 않으면 크레딧을 쓰지 않아요</div>
              )}
            </div>
          )}
        </div>
        <div className="cm-flex-between" style={{ marginTop: "22px" }}>
          <div className="cm-section-title" style={{ margin: "0" }}>
            종료된 플랜{' '}
            <span className="cm-muted" style={{ fontWeight: 500 }}>{pastPlanList?.length}개</span>
          </div>
          <span className="cm-muted" style={{ fontSize: "12.5px" }}>끝난 플랜은 읽기만 할 수 있어요</span>
        </div>
        <div className="cm-card" style={{ padding: "6px 22px", marginTop: "10px" }}>
          {pastPlanList.length === 0 && <div className="cm-muted" style={{ padding: "16px 0" }}>끝난 플랜이 아직 없어요.</div>}
          {(showAll ? pastPlanList : pastPlanList.slice(0, PAST_LIMIT)).map((p) => (
            <div key={p.planId} className="cm-ritem pl-pastrow" onClick={() => navigate(`/naesinPlaner/past/${p.planId}`)}>
              <span>
                <span className="cm-badge">종료</span>
                {' '}
                <b>{p.name}</b>
                <span className="cm-muted">{' '}· {p.startDate} ~ {p.endDate}</span>
              </span>
              {' '}
              <span style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <button className="cm-btn cm-sm cm-btn-outline">보기</button>
              </span>
            </div>
          ))}
        </div>
        {pastPlanList.length > PAST_LIMIT && (
          <button className="cm-btn cm-sm cm-ghost" style={{ width: "100%", marginTop: "8px" }} type="button"
            onClick={() => setShowAll(prev => !prev)}>
            {showAll ? '접기 ▲' : `더보기 (${pastPlanList.length - PAST_LIMIT}) ▼`}
          </button>
        )}
      </div>
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
    </>
  );
}
