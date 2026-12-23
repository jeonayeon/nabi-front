# 풀이 내역 통합 및 출처별 UI
- 원인: 직접 채점 결과만 조회하고 플랜 답안과 레벨테스트 답안을 제외했다.
- 완료: 회원별 통합 조회, 월 통계, 필터, 상세 표시, 출처 색상.
- 수정 파일: SolutionHistory.jsx·css(필터와 상세), SolutionHistorySql.java(통합 SQL), GradingResultRepository.java(조회), SolutionHistoryServiceImpl.java(집계·매핑), SolutionHistoryItemDto.java(origin).
- 검증 완료: 프론트 빌드, Java 컴파일, 백업 150건 필터·중복 검사, 2개 회원·월 집계 대조. 백업에 없는 출처 3개는 모의 검증.
- 브라우저 검증 완료: 390px·1440px Chrome에서 네 출처별 선택 필터와 배지의 배경·문자·테두리 색상 일치 확인.
- 진행 중 및 남은 구현: 없음. 다음 확인 위치는 /records/history 실제 로그인 신규 풀이 흐름(미검증).
- 주의: 실제 신규 채점 및 운영 DB 쓰기 없이 진행.

## 문제풀이 UI 통합 및 채점 절차
1. 대상 확인 완료 — problems의 업로드·인식·결과·상세, App 라우팅과 study 참고 화면. 다음은 공통 단계 및 번호 목록.
2. ProblemHead·problemFlow.css 및 세 단계 화면에 공통 단계 표시와 5열 목록 적용. 다음은 인식 비교 영역.
3. RecognitionReview에서 원본·인식 비교와 번호·통계·이동·크레딧 제어 패널 분리. 다음은 확인 후 채점.
4. RecognitionReview·RecognitionConfirmModal에서 검증된 최종 확인 성공 시 기존 채점 함수 호출, 중복 잠금 및 재시도 유지.
5. App의 기존 결과·상세 경로에서 GradingResult가 한 번 조회하고 QuestionDetail에 선택 문항을 전달. 다음은 재풀이.
6. WrongNoteRetryModal의 문제풀이 진입에만 2열 배치·문항 목록·이전/다음 적용. 기존 답안 제출 로직 사용. 다음은 빌드·모의 검증.
7. 검증 완료 — npm run build 성공(2.46초), 관련 diff 공백 검사 통과. 네트워크를 차단한 Chrome 390px·1440px에서 세 유형 결과 화면, 5·6·10·20·30문항 5열 고정 크기, 상세 URL과 문항 전환, 확인 연속 클릭 시 confirm→grading 각 1회, 객관식 재풀이 문항 전환과 제출 각 1회 확인.
남은 실환경 검증 — 실제 이미지/PDF 업로드, 원본 파일 렌더링, 수정·AI 재검사, 실제 채점·환불·학습 기록, 단답형·서술형 재풀이. 기존 API·백엔드·DB·플랜 참고 화면 변경 없음.
