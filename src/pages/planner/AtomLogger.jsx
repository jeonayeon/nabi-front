import { useEffect } from 'react';
import { useAtomValue } from 'jotai';
import { naesinMake1Atom, naesinMake2Atom, naesinMake3Atom, naesinMake4Atom } from '../../atoms';

const DEBUG = true;   // 확인이 끝나면 false로 바꾸거나 이 파일과 App의 두 줄을 지운다

function useLogOnChange(name, value) {
  useEffect(() => {
    if (!DEBUG) return;
    console.log(`[atom] ${name}`, value);
  }, [name, value]);
}

export default function AtomLogger() {
  useLogOnChange('naesinMake1', useAtomValue(naesinMake1Atom));
  useLogOnChange('naesinMake2', useAtomValue(naesinMake2Atom));
  useLogOnChange('naesinMake3', useAtomValue(naesinMake3Atom));
  useLogOnChange('naesinMake4', useAtomValue(naesinMake4Atom));
  return null;
}