// [입시 크레딧] 추가: 입시 상담 크레딧 금액 · 남은 크레딧 불러오기
//   서버 GET /consult/credit-policy → {start, chat, chatTable, summary, roadmap, remaining}
//   금액은 feature_policy(관리자가 바꿀 수 있음)에서 오고, 정책이 없으면 그 칸은 null → 화면은 금액 안내만 뺌
//   premium이 true일 때만 부름 (잠긴 화면에서는 요청 안 보냄)
//   reload(): AI를 쓴 뒤(시작 · 대화 · 요약 · 로드맵) 남은 크레딧을 다시 받아 옴
import { useState, useEffect, useCallback } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';

export default function useConsultCredit(premium) {
  const [token, setToken] = useAtom(tokenAtom);
  const [credit, setCredit] = useState(null);

  const reload = useCallback(() => {
    if(premium !== true) return;
    kaxios(token, setToken).get('/consult/credit-policy')
      .then((res) => setCredit(res.data))
      .catch((err) => console.log('크레딧 정보 오류', err)); // 못 불러와도 상담은 그대로 (안내만 빠짐)
  }, [token, premium]);

  useEffect(() => { reload(); }, [reload]);

  return { credit, reload };
}

// [팀 방식 맞춤] 크레딧 부족 · 사용 불가 문구는 다른 크레딧 화면처럼 err.response?.data?.message 로 바로 꺼냄
//   서버 응답: {status, error, message} - 부족 409 "AI 크레딧이 부족합니다. 남은 크레딧: 3C, 필요한 크레딧: 65C", 이용권 불가 403
