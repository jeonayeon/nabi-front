import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAtom } from 'jotai';
import { kaxios } from '../../config';
import { tokenAtom } from '../../atoms';
import Modal from '../common/Modal';

/**
 * 플래너 크레딧 (내신·정시·제안 학습 공통)
 * - 플랜은 저장할 때, AI 제안은 [학습 시작]을 누를 때(개념 카드 + 예제 5문제 한 세트) 크레딧을 쓴다. 금액은 서버의 정책 값을 그대로 쓴다
 * - 화면은 미리 알려 주기만 하고, 실제로 막고 차감하는 것은 서버다 (모자라면 402)
 */

const num = (n) => Number(n ?? 0).toLocaleString();

/** key가 바뀌면 잔액을 다시 읽는다. 반환: null(확인 중) | false(확인 실패) | { remaining, planSaveCost, suggestCost } */
export function usePlanCredit(key) {
  const [token, setToken] = useAtom(tokenAtom);
  const [credit, setCredit] = useState(null);

  useEffect(() => {
    if (!token) return;
    setCredit(null);
    kaxios(token, setToken)
      .get('/plan/credit')
      .then((res) => setCredit(res.data || false))
      .catch((err) => {
        console.log(err);
        setCredit(false);
      });
  }, [token, key]);

  return credit;
}

/** 요청이 크레딧 부족으로 막혔으면 안내 글, 아니면 null */
export function creditShortText(err) {
  if (err?.response?.status !== 402) return null;
  const { required, remaining } = err.response.data || {};
  return `크레딧이 부족해요. 필요 ${num(required)} · 보유 ${num(remaining)}`;
}

/** 크레딧 쓰는 버튼 옆의 한 줄 안내 */
export function CreditLine({ text, cost, remaining }) {
  const short = remaining < cost;
  return (
    <span style={{ fontSize: '12.5px', color: short ? '#d64545' : 'var(--muted)' }}>
      {short
        ? <>크레딧이 부족해요. 필요 {num(cost)} · 보유 {num(remaining)} <Link to="/membership" style={{ textDecoration: 'underline' }}>이용권 보기</Link></>
        : <>{text} <b>{num(cost)} 크레딧</b>을 써요 · 보유 {num(remaining)}</>}
    </span>
  );
}

/**
 * 할 일 상세의 [학습하기] 아래 안내: 이 제안 학습을 시작하면 크레딧을 쓰는지.
 * 개념 카드 + 예제 5문제가 한 세트이고, 이미 낸 세트는 다시 볼 때 쓰지 않는다. 확인하지 못하면(멤버십 등) 아무것도 띄우지 않는다
 */
export function SuggestCreditNote({ studyId }) {
  const [token, setToken] = useAtom(tokenAtom);
  const [state, setState] = useState(null);   // /plan/study/concept/state 응답
  const credit = usePlanCredit(studyId);

  useEffect(() => {
    if (!token || !studyId) return;
    let alive = true;
    setState(null);
    kaxios(token, setToken)
      .get('/plan/study/concept/state', { params: { studyId } })
      .then((res) => alive && setState(res.data))
      .catch((err) => {
        console.log(err);
        if (alive) setState(false);
      });
    return () => { alive = false; };
  }, [token, studyId]);

  if (!state || !credit || !state.canMake) return null;
  const box = { marginTop: '8px', textAlign: 'right' };
  if (!state.needCredit) {
    if (!state.made) return null;   // 만드는 중
    return <div style={box}><span style={{ fontSize: '12.5px', color: 'var(--muted)' }}>이미 만든 학습이라 크레딧을 쓰지 않아요</span></div>;
  }
  return (
    <div style={box}>
      <CreditLine text={state.made ? '예제 문제를 다시 만들면' : '개념 카드와 예제 5문제를 만들면'} cost={credit.suggestCost} remaining={credit.remaining} />
    </div>
  );
}

/** 팝업: 크레딧이 모자라서 시작할 수 없음 */
export function CreditShortModal({ what, cost, remaining, onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ maxWidth: '400px' }}>
          <h3>크레딧이 부족해요</h3>
          <p className="cm-sub">{what} {num(cost)} 크레딧이 필요해요. 지금은 {num(remaining)} 크레딧이 있어요.</p>
          <div className="pl-mfoot">
            <span style={{ flex: 1 }}></span>
            <button className="cm-btn cm-btn-outline" onClick={onClose}>닫기</button>
            <Link className="cm-btn cm-primary" to="/membership">이용권 보기</Link>
          </div>
        </div>
      </div>
    </Modal>
  );
}
