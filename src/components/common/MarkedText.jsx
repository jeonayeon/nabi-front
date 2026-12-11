/**
 * 문제 지문·보기에서 [[ ]]로 감싼 말을 밑줄로 보여 준다.
 * 예: "Jiwoo (a) [[felt nervous]] in ..." → (a) 뒤의 felt nervous에 밑줄
 * [[ ]]가 없는 예전 문제는 글자 그대로 나온다.
 */
export default function MarkedText({ text }) {
  if (!text) return null;
  const parts = String(text).split(/(\[\[[^\]]*\]\])/g);
  return (
    <>
      {parts.map((part, i) => (
        part.startsWith('[[') && part.endsWith(']]')
          ? <u key={i} style={{ textUnderlineOffset: '3px', textDecorationThickness: '1.5px' }}>{part.slice(2, -2)}</u>
          : <span key={i}>{part}</span>
      ))}
    </>
  );
}
