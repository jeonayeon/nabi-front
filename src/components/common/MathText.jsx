import katex from 'katex';
import 'katex/dist/katex.min.css';

export default function MathText({ text, compact = false }) {

  if (text == null) {
    return null;
  }

  // 일반 문자열과 LaTeX 수식 분리
  const parts = String(text).split(
    /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g
  );

  return (
    <span style={{
      whiteSpace: compact ? 'normal' : 'pre-wrap',
      overflowWrap: 'anywhere'
    }}>

      {parts.map((part, index) => {

        // 수식 여부 확인
        const isMath =
          part.startsWith('$')
          && part.endsWith('$');

        // 일반 문자열 출력
        if (!isMath) {
          return (
            <span key={index}>
              {part}
            </span>
          );
        }

        // 블록 수식 여부
        const isDisplay = part.startsWith('$$');

        // 수식 구분 기호 제거
        const formula = isDisplay
          ? part.slice(2, -2)
          : part.slice(1, -1);

        try {

          // LaTeX 수식 변환
          const html = katex.renderToString(
            formula,
            {
              throwOnError: false,
              displayMode: isDisplay && !compact,
              trust: false,
              maxExpand: 1000,
              maxSize: 20
            }
          );

          return (
            <span
              key={index}
              dangerouslySetInnerHTML={{
                __html: html
              }}
            />
          );

        } catch {

          // 수식 변환 실패 시 원본 출력
          return (
            <span key={index}>
              {part}
            </span>
          );
        }

      })}

    </span>
  );
}