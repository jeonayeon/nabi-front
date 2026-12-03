import { atomWithStorage, createJSONStorage } from 'jotai/utils'

export const tokenAtom = atomWithStorage(
    'token',
    null,
    createJSONStorage(()=>sessionStorage)
);

export const userAtom = atomWithStorage(
    'member',
    null,
    createJSONStorage(()=>sessionStorage)
);