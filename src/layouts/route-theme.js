/**
 * 주소 → 화면 묶음(mod) · 포인트색(pt)
 * 포인트색: 내신플랜·문제풀이(내신) 초록 / 정시플랜·문제풀이(수능) 파랑 / 나머지 코랄
 */
const MOD_RULES = [
  ['/today', 'today'], ['/problems', 'solve'], ['/naesinPlaner', 'naesin'], ['/jeongsiPlaner', 'jeongsi'],
  ['/study', 'naesin'], ['/records', 'record'], ['/level-test', 'leveltest'], ['/jokbo', 'jokbo'],
  ['/consult', 'consult'], ['/mypage', 'mypage'], ['/membership', 'mypage'], ['/checkout', 'mypage'],
  ['/admin', 'admin'], ['/notice', 'support'], ['/faq', 'support'], ['/inquiry', 'support'], ['/terms', 'support'],
];

export function modOf(pathname) {
  if (pathname === '/') return 'landing';
  const hit = MOD_RULES.find(([p]) => pathname.startsWith(p));
  return hit ? hit[1] : 'today';
}

export function ptOf(pathname) {
  if (pathname.startsWith('/naesinPlaner') || pathname.startsWith('/problems/naesin')) return 'pt-green';
  if (pathname.startsWith('/jeongsiPlaner') || pathname.startsWith('/problems/jeongsi')) return 'pt-teal';
  // 학습 진행(/study)은 내신·정시 공통 화면 — 지금은 내신(초록) 기준, 플랜 종류를 받으면 바꾸세요
  if (pathname.startsWith('/study')) return 'pt-green';
  return 'pt-orange';
}
