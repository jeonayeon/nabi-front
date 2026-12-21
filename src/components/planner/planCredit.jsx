import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAtom } from 'jotai';
import { kaxios } from '../../config';
import { tokenAtom } from '../../atoms';
import Modal from '../common/Modal';

/**
 * 플래너 크레딧 (내신·정시·제안 학습 공통)
 * - 플랜은 저장할 때, AI 제안은 개념 카드를 처음 만들 때 크레딧을 쓴다. 금액은 서버의 정책 값을 그대로 쓴다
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
