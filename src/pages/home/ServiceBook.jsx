import { forwardRef, useEffect, useRef, useState } from 'react';
import HTMLFlipBook from 'react-pageflip';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './ServiceBook.css';

// 서비스 소개 내용: [이름, 색, 제목, 설명, 오른쪽 제목, 단계]
const SERVICES = [
  ['오늘의 학습', '#D35D57', '오늘 할 공부를 한눈에',
    '내신·정시 플랜의 오늘 할 일부터 학교 시험·모의고사·수능까지 남은 날짜, 이번 주 학습량까지 한 화면에서 확인해요.',
    '오늘의 학습 이용 과정', ['오늘의 할 일 확인하고 체크하기', '다가오는 시험 일정 확인하기', '학습량을 살피고 남은 오답 다시 풀기']],
  ['AI 문제풀이', '#DF823F', '문제를 올리면 AI가 인식하고 채점해요',
    '이미지나 PDF를 올리거나 텍스트로 입력하면 AI가 문제와 답안을 인식해 채점해요. 틀린 문제는 오답노트에 자동으로 저장돼요.',
    'AI 문제풀이 이용 과정', ['문제와 내 답안 올리기', 'AI 인식 결과 확인하고 수정하기', '채점 결과와 해설 보고 다시 풀기']],
  ['레벨테스트', '#C99A16', '나의 현재 실력부터 정확하게',
    '학년과 과목, 학습 목표, 범위를 선택하면 나에게 맞는 레벨테스트를 진행할 수 있어요.',
    '레벨테스트 진행 과정', ['학년·과목·학습 범위 설정', '레벨테스트 응시 및 제출', '결과 분석 및 맞춤 학습 제안']],
  ['내신 플랜', '#4F9467', '학교 시험에 맞춘 학습 계획',
    '학교 시험 일정과 학습 범위를 바탕으로 시험일까지 체계적으로 학습 계획을 세워 보세요.',
    '내신 플랜 이용 과정', ['시험 일정과 범위 입력', '맞춤 학습 플랜 수립', '일별 학습 계획 실천']],
  ['정시 플랜', '#4A82C3', '수능까지 이어지는 나만의 계획',
    '학습 목표와 과목별 학습 계획을 설정하고 수능을 향한 준비 과정을 관리해 보세요.',
    '정시 플랜 이용 과정', ['학습 목표 설정', '과목별 학습 계획 수립', '학습 진행 및 일정 관리']],
  ['학습 기록', '#3D4C86', '나의 공부가 성장의 기록으로',
    '그동안 풀었던 문제와 학습 결과를 확인하고, 취약한 단원을 중심으로 부족한 부분을 보완해 보세요.',
    '학습 기록 활용하기', ['누적 문제풀이 기록 확인', '취약 단원 및 오답 원인 분석', '오답 복습과 성적 관리']],
  ['족보', '#8B64AE', '학교별 시험 자료로 준비해요',
    '학교와 과목에 맞는 시험 자료를 찾아보고 내신 시험 준비에 활용해 보세요.',
    '족보 활용하기', ['학교와 과목 선택', '필요한 족보 자료 검색', '시험 대비 학습에 활용']],
  ['입시 컨설팅', '#3B3836', '나에게 맞는 입시 방향 찾기',
    '현재 학습 상황과 목표를 바탕으로 필요한 입시 정보를 확인하고 나만의 입시 전략을 세워 보세요.',
    '입시 컨설팅 활용하기', ['학습 상황 및 목표 확인', '대학과 입시 정보 탐색', '나에게 맞는 입시 전략 수립']]
].map(([name, color, title, description, previewTitle, steps]) =>
  ({ name, color, title, description, previewTitle, steps }));


// 왼쪽 페이지 하단 요약
const FACTS = {
  '오늘의 학습': [['할 일', '내신·정시 플랜 연동'], ['D-day', '내신·모의고사·수능'], ['주간 기록', '과목별 학습량 비교']],
  'AI 문제풀이': [['3가지 입력', '이미지·PDF·텍스트'], ['AI 채점', '문제 인식부터 채점까지'], ['오답노트', '틀린 문제 자동 저장']],
  '레벨테스트': [['15문항', '선택 과목별 출제'], ['3단계', '기초·보통·심화'], ['AI 분석', '약점과 학습 제안']],
  '내신 플랜': [['시험', '일정·범위 설정'], ['AI', '맞춤 플랜'], ['주간·월간', '일정 관리']],
  '정시 플랜': [['과목별', '목표 설정'], ['맞춤', '수능 계획'], ['주간·월간', '확인·수정']],
  '학습 기록': [['내역', '문제풀이 조회'], ['오답', '노트·재풀이'], ['분석', '약점·성적']],
  '족보': [['검색', '학교·과목별'], ['공유', '업로드·구매'], ['분석', '시험 정보']],
  '입시 컨설팅': [['정보', '입시 확인'], ['대학', '목표 탐색'], ['전략', '상담·수립']]
};

// 오른쪽 페이지: 단계별 설명과 하단 안내 (없는 기능은 표시되지 않아요)
const NOTES = {
  '오늘의 학습': {
    steps: ['플래너에 세운 계획을 과목과 예상 시간과 함께 보여줘요.', '시험까지 며칠 남았는지 바로 알 수 있어요.', '요일별·과목별로 푼 문제 수를 비교해요.'],
    tip: '중·고등학생의 하루 공부를 계획부터 복습까지 이어줘요.'
  },
  'AI 문제풀이': {
    steps: ['국어·수학·영어 중 과목을 고르고 올려요.', '잘못 읽은 부분은 채점 전에 고칠 수 있어요.', '틀린 문제는 오답노트에 모여 다시 풀 수 있어요.'],
    tip: '내신·학교 시험, 수능·모의고사, 일반 문제풀이를 골라 쓸 수 있어요.'
  }
};

const BookPage = forwardRef(function BookPage({ service, side, number }, ref) {
  return (
    <div ref={ref} className={`nabi-page nabi-page-${side}`}>
      <div className="nabi-paper" style={{ '--accent': service.color }}>
        {side === 'left' ? (
          <>
            <span className="nabi-category">{service.name}</span>
            <h2 className="nabi-title">{service.title}</h2>
            <p className="nabi-desc">{service.description}</p>
            <ul className="nabi-facts">
              {FACTS[service.name].map(([big, small]) => (
                <li key={small}><b>{big}</b><span>{small}</span></li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h3 className="nabi-preview">{service.previewTitle}</h3>
            <ol className="nabi-steps">
              {service.steps.map((step, i) => (
                <li key={step}>
                  <span>{i + 1}</span>
                  <div>
                    <b>{step}</b>
                    {NOTES[service.name] && <p>{NOTES[service.name].steps[i]}</p>}
                  </div>
                </li>
              ))}
            </ol>
            {NOTES[service.name] && <p className="nabi-tip">{NOTES[service.name].tip}</p>}
          </>
        )}
        <small className="nabi-number">{number}</small>
      </div>
    </div>
  );
});

const PAGES = SERVICES.flatMap((service, i) => [
  <BookPage key={`${i}l`} service={service} side="left" number={i * 2 + 1} />,
  <BookPage key={`${i}r`} service={service} side="right" number={i * 2 + 2} />
]);

// 책 바탕(표지 + 쌓인 종이)
function BookBase() {
  const sheet = (d) =>
    `M600 ${50 + d}C500 ${8 + d} 280 ${10 + d} ${42 - d / 3} ${34 + d}V${576 + d}C280 ${552 + d} 500 ${556 + d} 600 ${594 + d}Z`;
  return (
    <svg className="nabi-base" viewBox="0 0 1200 650" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#E8CDBD" d="M14 52Q14 36 32 36H1168Q1186 36 1186 52V600Q1186 620 1164 620H650Q625 620 600 638Q575 620 550 620H36Q14 620 14 600Z" />
      {[24, 18, 12, 6, 0].map((d, i) => (
        <g key={d} fill={i % 2 ? '#FDFAF4' : d ? '#EBE3D6' : '#FFFDF9'}>
          <path d={sheet(d)} />
          <path d={sheet(d)} transform="matrix(-1 0 0 1 1200 0)" />
        </g>
      ))}
    </svg>
  );
}

const QUERY = '(max-width: 900px), (prefers-reduced-motion: reduce)';

export default function ServiceBook() {
  const bookRef = useRef(null);
  const [chapter, setChapter] = useState(0);
  const [turning, setTurning] = useState(false);
  const [simple, setSimple] = useState(() => window.matchMedia(QUERY).matches);

  useEffect(() => {
    const media = window.matchMedia(QUERY);
    const onChange = (e) => { setSimple(e.matches); setTurning(false); };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const goTo = (index) => {
    if (turning || index === chapter || index < 0 || index >= SERVICES.length) return;
    if (simple) setChapter(index);
    else bookRef.current?.pageFlip()?.flip(index * 2, 'bottom');
  };

  return (
    <section className="nabi-book-section" aria-label="나비 주요 서비스 소개">
      <div className="nabi-stage">
        <div className="nabi-book">
          {!simple && <BookBase />}
          {simple ? (
            <div className="nabi-static" key={chapter}>
              {PAGES.slice(chapter * 2, chapter * 2 + 2)}
            </div>
          ) : (
            <div className="nabi-flip-area">
              <HTMLFlipBook
                ref={bookRef}
                width={558} height={586} size="stretch"
                minWidth={300} maxWidth={700} minHeight={315} maxHeight={735}
                startPage={chapter * 2}
                showCover={false} usePortrait={false}
                drawShadow maxShadowOpacity={0.35} flippingTime={900}
                showPageCorners={false} disableFlipByClick useMouseEvents={false} mobileScrollSupport={false}
                renderOnlyPageLengthChange
                onFlip={(e) => setChapter(Math.floor(e.data / 2))}
                onChangeState={(e) => setTurning(e.data !== 'read')}
              >
                {PAGES}
              </HTMLFlipBook>
            </div>
          )}
          <span className="nabi-ribbon" style={{ background: SERVICES[chapter].color }} aria-hidden="true" />
        </div>

        <nav className="nabi-tabs" aria-label="서비스 목차">
          {SERVICES.map((s, i) => (
            <button type="button" key={s.name} disabled={turning}
              className={chapter === i ? 'active' : ''}
              style={{ '--tab': s.color }} onClick={() => goTo(i)}>
              {s.name}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
