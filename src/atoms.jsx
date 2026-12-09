import { atomWithStorage, createJSONStorage } from 'jotai/utils'
import { atom } from 'jotai'


export const tokenAtom = atomWithStorage(
    'token',
    null,
    createJSONStorage(()=>sessionStorage),
    { getOnInit: true }
);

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