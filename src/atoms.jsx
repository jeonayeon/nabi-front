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

export const naesinMake1 = atomWithStorage(
    'naesinMake1',
    null,
    createJSONStorage(()=>sessionStorage)
);