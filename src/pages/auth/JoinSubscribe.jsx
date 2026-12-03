import { Navigate } from 'react-router-dom';

/**
 * 회원가입 요금제 선택 (/join/subscribe)
 * 프로토타입 12/2 수정에서 "구독 선택 단계 없이 학교 정보까지 입력하면 무료로 가입"으로 바뀌어서 화면이 없어요.
 * 정의서에는 남아 있어서 주소만 두고, 들어오면 가입 완료로 보내요. 단계를 되살리면 /membership 화면을 참고하세요.
 */
export default function JoinSubscribe() {
  return <Navigate to="/join/success" replace />;
}
