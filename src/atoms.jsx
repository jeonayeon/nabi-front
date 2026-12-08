import { atomWithStorage, createJSONStorage } from 'jotai/utils'

export const tokenAtom = atomWithStorage(
    'token',
    null,
    createJSONStorage(()=>sessionStorage)
);

export const memberAtom = atomWithStorage(
    'member',
    null,
    createJSONStorage(()=>sessionStorage)
);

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