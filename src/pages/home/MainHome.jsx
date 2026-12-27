import { useNavigate } from 'react-router-dom';
import ServiceBook from './ServiceBook';

export default function MainHome() {
  const navigate = useNavigate();

  return (
    <main className="nabi-home">

      {/* 메인 소개 문구 */}
      <section className="nabi-home-heading">

        <h1>
          나만의 공부 비서,{' '}
          <span className="nabi-home-highlight">
            나비
          </span>
        </h1>

        <h2 style={{
          fontSize: "20px",
          fontWeight: 600,
          margin: "12px 0 6px"
        }}>
          내신·수능 대비부터 입시 컨설팅까지
        </h2>

        <p>
          나를 이해하는 학습부터 목표를 향한 입시 준비까지
        </p>

      </section>

      {/* 책 형태의 서비스 소개 */}
      <ServiceBook />

    </main>
  );
}
