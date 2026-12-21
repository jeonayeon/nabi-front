import { atomWithStorage, createJSONStorage } from 'jotai/utils'
import { atom } from 'jotai'


export const tokenAtom = atomWithStorage(
    'token',
    null,
    createJSONStorage(()=>sessionStorage),
    { getOnInit: true }
);

export const scoreRevisionAtom = atom(0);

export const memberAtom = atomWithStorage(
    'member',
    null,
    createJSONStorage(()=>sessionStorage),
    { getOnInit: true }
);

export const joinFormAtom = atom({
    name: '',
    loginId: '',
    email: '',
    passwordHash: '',
    profile: null
})

export const fcmMessageAtom = atom(null);

export const fcmTokenAtom = atom(null);


export const naesinMake1Atom = atomWithStorage(
    'naesinMake1',
    null,
    createJSONStorage(()=>sessionStorage),
    { getOnInit: true }
);

export const naesinMake2Atom = atomWithStorage(
    'naesinMake2',
    null,
    createJSONStorage(()=>sessionStorage),
    { getOnInit: true }
);

export const naesinMake3Atom = atomWithStorage(
    'naesinMake3',
    null,
    createJSONStorage(() => sessionStorage),
    { getOnInit: true }
);

export const naesinMake4Atom = atomWithStorage(
  'naesinMake4',
  null,
  createJSONStorage(() => sessionStorage),
  { getOnInit: true }
);

export const naesinMake5Atom = atomWithStorage(
  'naesinMake5',
  null,
  createJSONStorage(() => sessionStorage),
  { getOnInit: true }
);

// 정시 플랜 만들기 1~5단계 (내신과 저장 키가 겹치지 않게 따로 둔다)
export const jeongsiMake1Atom = atomWithStorage(
  'jeongsiMake1',
  null,
  createJSONStorage(() => sessionStorage),
  { getOnInit: true }
);

export const jeongsiMake2Atom = atomWithStorage(
  'jeongsiMake2',
  null,
  createJSONStorage(() => sessionStorage),
  { getOnInit: true }
);

export const jeongsiMake3Atom = atomWithStorage(
  'jeongsiMake3',
  null,
  createJSONStorage(() => sessionStorage),
  { getOnInit: true }
);

export const jeongsiMake4Atom = atomWithStorage(
  'jeongsiMake4',
  null,
  createJSONStorage(() => sessionStorage),
  { getOnInit: true }
);

export const jeongsiMake5Atom = atomWithStorage(
  'jeongsiMake5',
  null,
  createJSONStorage(() => sessionStorage),
  { getOnInit: true }
);

// 플랜 수정하기에서 확인 화면으로 넘길 값. 새로고침하면 사라진다
export const naesinEditAtom = atom(null);
export const jeongsiEditAtom = atom(null);

// 관리자 공통 토스트 — 어느 페이지에서든 setToast({type:'success'|'error'|'info', message:'...'}) 로 띄움
// null 이면 아무것도 안 보이고, AdminLayout에 마운트된 <AdminToast /> 가 값 변화를 구독해서 렌더링
export const adminToastAtom = atom(null);
