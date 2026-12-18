import { useState, useEffect } from 'react';


// ========================================
// 1. 이미지 영역 데이터 파싱
// ========================================

function parseRegion(value) {

  if (!value) {
    return null;
  }

  if (typeof value !== 'string') {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}


// ========================================
// 2. 이미지 영역 좌표 검증
// ========================================

function isValidRegion(region) {

  if (!region) {
    return false;
  }

  const { x, y, width, height } = region;

  const values = [x, y, width, height];

  if (!values.every(
    value =>
      typeof value === 'number'
      && Number.isFinite(value)
  )) {
    return false;
  }

  return (
    x >= 0
    && y >= 0
    && width > 0
    && height > 0
    && x + width <= 1.000001
    && y + height <= 1.000001
  );
}


// ========================================
// 3. 원본 문항 이미지 컴포넌트
// ========================================

export default function QuestionImage({
  src,
  imageRegion,
  questionNo
}) {

  const [croppedUrl, setCroppedUrl] = useState('');

  const [showOriginal, setShowOriginal] = useState(false);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [hasCrop, setHasCrop] = useState(false);

  // 선택 문항 이미지 확대 여부
  const [isZoomed, setIsZoomed] = useState(true);


  // ========================================
  // 4. 문항 영역 이미지 추출
  // ========================================

  useEffect(() => {

    let cancelled = false;

    let objectUrl = null;

    setCroppedUrl('');
    setShowOriginal(false);
    setLoading(true);
    setError('');
    setHasCrop(false);
    setIsZoomed(true);


    // 원본 이미지가 없는 경우
    if (!src) {

      setLoading(false);

      return;
    }


    // 이미지 좌표 파싱
    const region = parseRegion(imageRegion);


    // 좌표가 없거나 잘못된 경우
    if (!isValidRegion(region)) {

      setLoading(false);

      return;
    }


    const image = new Image();


    image.onload = () => {

      if (cancelled) {
        return;
      }

      try {

        // 원본 이미지 실제 크기
        const originalWidth = image.naturalWidth;

        const originalHeight = image.naturalHeight;


        // 상대 좌표를 픽셀 좌표로 변환
        const sx = Math.floor(
          region.x * originalWidth
        );

        const sy = Math.floor(
          region.y * originalHeight
        );

        const ex = Math.min(
          originalWidth,
          Math.ceil(
            (region.x + region.width)
            * originalWidth
          )
        );

        const ey = Math.min(
          originalHeight,
          Math.ceil(
            (region.y + region.height)
            * originalHeight
          )
        );

        const sw = ex - sx;

        const sh = ey - sy;


        // 추출 영역 크기 검증
        if (sw <= 0 || sh <= 0) {

          throw new Error(
            '잘못된 이미지 영역입니다.'
          );
        }


        // Canvas 생성
        const canvas = document.createElement(
          'canvas'
        );


        canvas.width = sw;
        canvas.height = sh;


        const context = canvas.getContext('2d');

        if (!context) {

          throw new Error(
            'Canvas를 생성할 수 없습니다.'
          );
        }


        // 지정 문항 영역 추출
        context.drawImage(
          image,

          sx,
          sy,
          sw,
          sh,

          0,
          0,
          sw,
          sh
        );


        // 이미지 Blob 생성
        canvas.toBlob(blob => {

          if (cancelled) {
            return;
          }

          if (!blob) {

            setError(
              '문항 영역을 추출하지 못했어요.'
            );

            setLoading(false);

            return;
          }


          objectUrl = URL.createObjectURL(blob);

          setCroppedUrl(objectUrl);

          setHasCrop(true);

          setLoading(false);

        }, 'image/png');


      } catch (err) {

        console.error(
          '문항 이미지 추출 실패:',
          err
        );

        setError(
          '문항 영역을 추출하지 못했어요.'
        );

        setLoading(false);
      }

    };


    image.onerror = () => {

      if (cancelled) {
        return;
      }

      setError(
        '원본 이미지를 불러오지 못했어요.'
      );

      setLoading(false);
    };


    image.src = src;


    // 컴포넌트 종료 및 문항 변경
    return () => {

      cancelled = true;

      image.onload = null;
      image.onerror = null;

      if (objectUrl) {

        URL.revokeObjectURL(objectUrl);
      }
    };

  }, [src, imageRegion, questionNo]);


  // ========================================
  // 5. 화면 출력
  // ========================================

  if (!src) {

    return (
      <span className="cm-muted">
        원본 이미지가 없어요.
      </span>
    );
  }


  return (
    <div style={{
      width: '100%',
      minWidth: 0
    }}>

      {/* 문항 번호 */}
      <div style={{
        marginBottom: '12px',
        fontWeight: 700
      }}>
        문제 {questionNo} · 원본 사진
      </div>


      {/* 이미지 로딩 */}
      {loading && (
        <p className="cm-muted">
          문항 영역을 불러오고 있어요.
        </p>
      )}


      {/* 영역 추출 실패 안내 */}
      {!loading && error && (
        <p className="cm-muted">
          {error}
          <br />
          원본 전체를 표시합니다.
        </p>
      )}


      {/* 이미지 표시 */}
      {!loading && (

        <div style={{
          width: '100%',
          maxHeight: '650px',
          overflow: 'auto',
          background: '#FFFFFF',
          borderRadius: '10px',
          border: '1px solid var(--line)',
          boxSizing: 'border-box'
        }}>

          <img
            src={
              !showOriginal && hasCrop
                ? croppedUrl
                : src
            }

            alt={`문제 ${questionNo} 원본`}

            style={{
              display: 'block',

              width: !showOriginal && hasCrop && isZoomed
                ? '160%'
                : '100%',

              maxWidth: 'none',
              height: 'auto',
              objectFit: 'contain'
            }}
          />

        </div>

      )}


      {/* 문항 영역 좌표가 없는 경우 */}
      {!loading && !hasCrop && !error && (

        <p
          className="cm-muted"
          style={{
            marginTop: '10px',
            fontSize: '13px'
          }}
        >
          문항 위치 정보가 없어
          원본 전체를 표시합니다.
        </p>

      )}


      {/* 이미지 보기 버튼 */}
      {!loading && (

        <div style={{
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          marginTop: '14px'
        }}>

          {hasCrop && (
            <button
              type="button"
              className="cm-btn cm-btn-outline cm-sm"

              onClick={() =>
                setShowOriginal(prev => !prev)
              }
            >
              {showOriginal
                ? '선택 문항 보기'
                : '원본 전체 보기'}
            </button>
          )}

          {hasCrop && !showOriginal && (
            <button
              type="button"
              className="cm-btn cm-btn-outline cm-sm"

              onClick={() =>
                setIsZoomed(prev => !prev)
              }
            >
              {isZoomed ? '크기 맞춤' : '확대 보기'}
            </button>
          )}

        </div>

      )}

    </div>
  );
}