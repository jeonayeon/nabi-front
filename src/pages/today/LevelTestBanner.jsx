import { useNavigate } from 'react-router-dom';

/**
 * TOD-01 · 레벨테스트 안내 배너
 * URL: /today
 * 정의서: 용택_오늘의 학습 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

export default function LevelTestBanner() {
  const navigate = useNavigate();
  return (
    <>
      <div className="cm-card lt-card">
        <span className="cm-line-item cm-lg">
          <svg aria-hidden="true" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
            <path className="cm-i-fill" d="M6 4h11l-2.5 4L17 12H6z" />
            <path d="M6 21V4h11l-2.5 4L17 12H6" />
          </svg>
        </span>
        <div style={{ flex: 1, minWidth: "0" }}>
          <b style={{ fontSize: "17px" }}>레벨테스트를 아직 안 봤어요</b>
          <div className="cm-muted" style={{ marginTop: "4px" }}>과목당 25~30분이면 끝나요 · 보고 나면 과목별 수준과 약점을 확인하고, 플랜과 약점 보완에 바로 반영돼요</div>
        </div>
        <button className="cm-btn cm-primary" onClick={() => navigate('/level-test')}>레벨테스트 보기</button>
      </div>
    </>
  );
}
