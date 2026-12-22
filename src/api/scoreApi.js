import { getDefaultStore } from 'jotai';
import { scoreRevisionAtom, tokenAtom } from '../atoms';
import { kaxios } from '../config';

const store = getDefaultStore();
let cache;

// 로그인 세션이 바뀌거나 성적 저장이 끝나면 이전 요청 결과를 재사용하지 않아요.
store.sub(tokenAtom, () => { cache = null; });
store.sub(scoreRevisionAtom, () => { cache = null; });

export function getScoreResults(token) {
  if (!token || token !== store.get(tokenAtom)) {
    return Promise.reject(new Error('로그인 정보가 변경되었습니다.'));
  }
  if (cache?.token === token && cache.expires > Date.now()) return cache.request;

  const api = kaxios(token, nextToken => {
    if (store.get(tokenAtom) === token) store.set(tokenAtom, nextToken);
  });
  const request = Promise.allSettled([
    api.get('/mypage/score/naesin/avg'),
    api.get('/mypage/score/mock/list'),
  ]).then(([school, mock]) => {
    if (cache?.request !== request) throw new Error('성적 정보가 변경되었습니다.');
    cache.expires = school.status === 'fulfilled' && mock.status === 'fulfilled' ? Date.now() + 60000 : 0;
    return { school, mock };
  }).catch(error => {
    if (cache?.request === request) cache = null;
    throw error;
  });

  cache = { token, request, expires: Infinity };
  return request;
}

// 기존 성적 관리와 입시 상담에서는 전체 조회 실패 처리를 유지한다.
export async function getScoreData(token) {
  const { school, mock } = await getScoreResults(token);
  if (school.status === 'rejected') throw school.reason;
  if (mock.status === 'rejected') throw mock.reason;
  return { school: school.value.data, mocks: mock.value.data ?? [] };
}

// 오늘의 학습과 동일하게 미래 시험과 수능은 제외하고 같은 날이면 큰 ID를 선택해요.
export function latestMockGrade(mocks, today) {
  let latest = null;
  for (const mock of mocks) {
    if (mock.examKind !== 'MOCK' || !mock.examDate || mock.examDate > today) continue;
    if (!latest || mock.examDate > latest.examDate ||
        (mock.examDate === latest.examDate && Number(mock.mockId) > Number(latest.mockId))) {
      latest = mock;
    }
  }
  return latest?.avgGrade;
}

export function formatGrade(value) {
  const grade = Number(value);
  return grade >= 1 && grade <= 9
    ? grade.toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '등급'
    : '-';
}
