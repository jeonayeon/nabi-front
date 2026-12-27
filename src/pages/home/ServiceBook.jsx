import {
  useState,
  useEffect,
  useRef,
  useCallback,
  forwardRef
} from 'react';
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
    '학년, 과목, 학습 목표와 범위를 고르면 AI가 과목별 15문항을 만들어요. 문제를 풀고 채점하면 결과를 분석해 줘요.',
    '레벨테스트 이용 과정', ['시험 조건 고르기', 'AI가 만든 문제 풀기', '채점하고 결과 분석하기']],
  ['내신 플랜', '#4F9467', '시험일까지, 오늘 할 일이 또렷하게',
    '학교 시험 일정과 범위에 맞춰 과목별 할 일을 정리해요. 예상 시간과 진행률을 보며 차근차근 준비해요.',
    '내신 플랜 이용 과정', ['시험 일정과 범위 정하기', '학습 계획 세우기', '오늘 할 일 실천하기']],
  ['정시 플랜', '#4A82C3', '수능까지 흔들리지 않는 하루 계획',
    '모의고사·수능 일정에 맞춰 국어·수학·영어 학습을 계획해요. 매일 할 일과 진행률을 한눈에 확인해요.',
    '정시 플랜 이용 과정', ['목표와 시험 일정 정하기', '과목별 계획 세우기', '오늘 할 일 실천하기']],
  ['학습 기록', '#3D4C86', '푼 문제가 모두 기록으로 쌓여요',
    '문제풀이, 레벨테스트, 플랜의 AI 제안 문제까지 풀이한 내용을 모아 보고, 틀린 문제와 약한 부분을 확인해요.',
    '학습 기록 이용 과정', ['풀이내역 확인하기', '오답노트로 다시 풀기', '약점분석으로 보완하기']],
  ['족보', '#8B64AE', '우리 학교 시험을 미리 살펴봐요',
    '학생들이 올린 시험지를 포인트로 구매하고, 같은 학교의 자료로 분석한 출제·오답 경향을 확인해요.',
    '족보 이용 과정', ['필요한 시험지 찾기', '포인트로 구매하기', '출제·오답 경향 확인하기']],
  ['입시 컨설팅', '#3B3836', '내 성적으로 그리는 입시 방향',
    '성적, 학생부, 목표 학교를 바탕으로 AI와 상담하고, 합격 가능성과 앞으로 준비할 방향을 살펴봐요.',
    '입시 컨설팅 이용 과정', ['AI와 입시 상담하기', '입시 로드맵 만들기', '비슷한 성적대 결과 살펴보기']]
].map(([name, color, title, description, previewTitle, steps]) =>
  ({ name, color, title, description, previewTitle, steps }));


// 왼쪽 페이지 하단 요약
const FACTS = {
  '오늘의 학습': [['할 일', '내신·정시 플랜 연동'], ['D-day', '내신·모의고사·수능'], ['주간 기록', '과목별 학습량 비교']],
  'AI 문제풀이': [['3가지 입력', '이미지·PDF·텍스트'], ['AI 채점', '문제 인식부터 채점까지'], ['오답노트', '틀린 문제 자동 저장']],
  '레벨테스트': [['15문항', '과목별 AI 출제'], ['3과목', '국어·영어·수학'], ['오답노트', '틀린 문제 자동 저장']],
  '내신 플랜': [['D-day', '학교 시험 일정'], ['할 일', '과목·예상 시간'], ['진행률', '완료 여부 체크']],
  '정시 플랜': [['D-day', '모의고사·수능'], ['3과목', '국어·수학·영어'], ['진행률', '완료 여부 체크']],
  '학습 기록': [['풀이내역', '전체 풀이 한곳에'], ['오답노트', '해결·미해결 구분'], ['약점분석', '과목별 취약점']],
  '족보': [['시험지', '학생들이 직접 업로드'], ['경향 분석', '자주 나오고 틀리는 문제'], ['포인트', '공부하고 올리면 적립']],
  '입시 컨설팅': [['AI 상담', '기록 보고 다시 질문'], ['로드맵', '시기별 챙길 것'], ['합격 통계', '선배들의 익명 결과']]
};

// 오른쪽 페이지: 단계별 설명과 하단 안내 (없는 기능은 표시되지 않아요)
const NOTES = {
  '내신 플랜': {
    steps: ['시험 날짜와 과목별 공부 범위를 정해요.', '범위를 과목별 할 일로 나눠 계획해요.', '끝낸 일을 체크하고 못 한 일도 다시 확인해요.'],
    tip: '세운 계획은 오늘의 학습에서도 바로 확인할 수 있어요.'
  },
  '정시 플랜': {
    steps: ['준비할 모의고사와 수능 일정을 확인해요.', '과목별로 공부할 내용을 나눠 계획해요.', '끝낸 일을 체크하며 진행률을 확인해요.'],
    tip: '내신 플랜과 따로 관리하고, 오늘의 학습에서 함께 볼 수 있어요.'
  },
  '입시 컨설팅': {
    steps: ['성적과 학생부, 목표 학교, 궁금한 점을 입력해요.', '상담 내용을 바탕으로 목표 성적과 할 일을 정리해요.', '성적이 비슷했던 졸업생이 어디에 합격했는지 봐요.'],
    tip: '분석과 통계는 참고용이며, 실제 입시 결과와 다를 수 있어요.'
  },
  '족보': {
    steps: ['학교, 과목, 학년, 시험별로 골라서 찾아요.', '구매한 족보는 보유 목록에서 다시 보고 내려받아요.', '우리 학교에서 자주 나오고 자주 틀리는 부분을 봐요.'],
    tip: '포인트는 학습 목표 달성, 문제 채점, 오답 다시 풀기, 시험지 업로드로 모을 수 있어요.'
  },
  '학습 기록': {
    steps: ['어떤 문제를 풀었고 맞혔는지 날짜별로 살펴봐요.', '틀린 문제를 모아 다시 풀고 해결 여부를 나눠요.', '과목별로 어느 단원이 약한지 확인해요.'],
    tip: '내신·수능·일반 문제풀이와 레벨테스트 기록이 한곳에 모여요.'
  },
  '레벨테스트': {
    steps: ['학년, 과목, 학습 목표, 범위를 선택해요.', '선택한 범위에 맞춰 나온 문제를 풀어요.', '틀린 문제는 오답노트에 저장돼 다시 풀 수 있어요.'],
    tip: '중1부터 고3까지, 목표를 아직 못 정했어도 지금 수준부터 진단할 수 있어요.'
  },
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

// 자동 책장 넘김 시간
const AUTO_FLIP_DELAY = 3000;

export default function ServiceBook() {
  const bookRef = useRef(null);
  const [chapter, setChapter] = useState(0);
  const [turning, setTurning] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [pageHidden, setPageHidden] = useState(() => document.hidden);
  const [simple, setSimple] = useState(() => window.matchMedia(QUERY).matches);

  useEffect(() => {
    const media = window.matchMedia(QUERY);
    const onChange = (e) => { setSimple(e.matches); setTurning(false); };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  // 동작 줄이기 설정 및 브라우저 탭 상태 확인
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e) => setReduceMotion(e.matches);
    const onVisibilityChange = () => setPageHidden(document.hidden);

    media.addEventListener('change', onMotionChange);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      media.removeEventListener('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const goTo = useCallback((index) => {
    if (turning || index === chapter || index < 0 || index >= SERVICES.length) return;
    if (simple) setChapter(index);
    else bookRef.current?.pageFlip()?.flip(index * 2, 'bottom');
  }, [turning, chapter, simple]);

  // 자동 페이지 전환
  useEffect(() => {
    if (turning || hovered || focused || !autoPlay || reduceMotion || pageHidden) return;

    const timer = window.setTimeout(() => {
      goTo((chapter + 1) % SERVICES.length);
    }, AUTO_FLIP_DELAY);

    return () => window.clearTimeout(timer);
  }, [chapter, turning, hovered, focused, autoPlay, reduceMotion, pageHidden, goTo]);

  return (
    <section className="nabi-book-section" aria-label="나비 주요 서비스 소개">
      <div
        className="nabi-stage"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={(e) => {
          if (e.target.matches(':focus-visible')) setFocused(true);
        }}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
        }}
      >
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
      <br />
      {/* 자동 넘김 제어 */}
      {!reduceMotion && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '12px' }}>
          <button
            type="button"
            className="cm-btn cm-sm cm-btn-outline"
            onClick={() => setAutoPlay((prev) => !prev)}
          >
            {autoPlay ? 'Ⅱ 자동 넘김 일시 정지' : '▶ 자동 넘김 재생'}
          </button>
        </div>
      )}
    </section>
  );
}
