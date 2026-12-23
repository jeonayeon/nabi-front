import { useNavigate } from 'react-router-dom';
import ServiceBook from './ServiceBook';

export default function MainHome() {
  const navigate = useNavigate();

  return (
    <main className="nabi-home">

      {/* 메인 소개 문구 */}
      <section className="nabi-home-heading">

        <h1>
          내신·수능 대비부터 입시 컨설팅까지,
          {' '}
          <span className="nabi-home-highlight">
            나비
          </span>
          와 함께
        </h1>

        <p>
          나를 이해하는 학습부터 목표를 향한 입시 준비까지
        </p>

      </section>

      {/* 책 형태의 서비스 소개 */}
      <ServiceBook />

      {/* 회원가입 및 로그인 */}
      <div className="nabi-home-actions">

        <button
          type="button"
          className="cm-btn cm-primary"
          onClick={() => navigate('/join')}
        >
          무료로 시작하기
        </button>

        <button
          type="button"
          className="cm-btn cm-btn-outline"
          onClick={() => navigate('/login')}
        >
          로그인
        </button>

      </div>

    </main>
  );
}
