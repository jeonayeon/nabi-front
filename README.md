# 나비 프론트 틀 (React)

프로토타입 합본(나비_합본)의 최종 화면을 React 컴포넌트로 옮긴 **화면 틀**이에요.
데이터는 전부 더미이고, API·저장·검증 같은 기능은 없어요. 탭 전환과 팝업 열기/닫기, 화면 이동(Link·navigate)만 들어 있어요.

## 실행

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

React 18 · react-router-dom 6 · Vite 5

## 폴더

```
src/
├─ App.jsx                 라우트 전체 (정의서 「화면 목록 (front url)」 기준)
├─ layouts/                UserLayout(헤더+푸터) · AuthLayout(로그인·가입) · AdminLayout(관리자 왼쪽 메뉴) · route-theme.js(주소→포인트색)
├─ components/common/      Header · Footer · PremiumLock · Modal(팝업을 #cm-modal-root에 그림)
├─ styles/                 index.css → common.css(공통) + 기능별 css
└─ pages/<기능>/           기능별 폴더 — 그 기능에서만 쓰는 자식 컴포넌트도 같은 폴더
```

## 규칙

- **더미 데이터**: 각 파일 위쪽 `const XXX_LIST = [...]`. API 붙일 때 이 상수를 응답으로 바꾸면 돼요. 필드 이름은 자동으로 붙인 거라(text, title2 …) 정의서 response data 이름으로 바꿔 주세요.
- **화면 상태**: 한 URL에서 모양이 갈리는 화면은 `const view = 'main'`(더미)이나 주소 파라미터로 골라요.
  예) `/terms?type=PRIVACY`, `/study/practice/1?mode=retry`, `/mypage/record?tab=SUBJECT`, `/consult/roadmap?type=jeongsi`, `/mypage/gradeReg?type=MOCK`.
  더미 상수로 고르는 곳: FindId(found), StudyConcept(학습 종류 4가지), PlanerMakeStudy(정리본), PlanerEntry(`HAS_PLAN`), 잠금(`IS_PREMIUM`).
- **팝업**: `const [modal, setModal] = useState(null)` + 파일 안 `XxxModal` 컴포넌트. 프로토타입 팝업 160개를 버튼에 연결해 뒀어요.
- **내신/정시 플래너**: 정의서 메모대로 파일을 나눴어요 (`planner/naesin/NaesinPlanerWeek.jsx` / `planner/jeongsi/JeongsiPlanerWeek.jsx`).
- **문제풀이 공통 화면**(업로드·인식·결과·문항 상세)은 `kind`('naesin'|'jeongsi'|'general') prop 하나로 쓰고, 머리는 `problems/ProblemHead.jsx`.
- **오늘의 학습**은 정의서대로 TOD-01~07 자식 컴포넌트로 나눴어요 (`today/`).

## CSS

- 클래스 이름은 **공통 요소 = `cm-`**, 화면 전용 = 기능 접두어(`pl-` 플래너, `st-` 학습 진행, `jb-` 족보, `ad-` 관리자 …)로 통일했어요.
- 예전 HTML 화면의 `btn · card · chip · badge`도 `cm-btn · cm-card · cm-chip · cm-badge`로 바꿨어요.
- 프로토타입 모습을 그대로 내려고 규칙 순서를 지켰어요. common.css 안 규칙 순서를 바꾸면 모양이 달라질 수 있어요.
- `:where(.cm-screen *)` 표시가 붙은 규칙은 아연 화면(마이페이지·족보·컨설팅·요금제·고객센터, 루트에 `cm-screen`)에만 적용돼요. 같은 `cm-btn`이라도 두 디자인이 조금 달라서 나눠 둔 거예요.
- 인라인 style은 프로토타입 값 그대로예요. 정리하고 싶으면 기능별 css로 옮기면 돼요.

## URL ↔ 파일

| URL | 파일 | 화면 |
|---|---|---|
| `/` | `src/pages/home/MainHome.jsx` | 홈 (서비스 소개·캐러셀·주요 기능) |
| `/login` | `src/pages/auth/Login.jsx` | 로그인 (이메일·카카오·네이버) |
| `/findId` | `src/pages/auth/FindId.jsx` | 아이디 찾기 (이메일 인증) |
| `/findPassword` | `src/pages/auth/FindPassword.jsx` | 비밀번호 찾기 (이메일 인증) |
| `/findPassword/reset` | `src/pages/auth/FindPasswordReset.jsx` | 새 비밀번호 설정 |
| `/findPassword/done` | `src/pages/auth/FindPasswordDone.jsx` | 비밀번호 재설정 완료 |
| `/join` | `src/pages/auth/Join.jsx` | 회원가입 1단계 (이메일 인증) |
| `/join/school` | `src/pages/auth/JoinSchool.jsx` | 회원가입 학교 정보 입력 |
| `/join/success` | `src/pages/auth/JoinSuccess.jsx` | 회원가입 완료 |
| `/today` | `src/pages/today/TodayLearning.jsx` | 오늘의 학습 홈 (TOD-01~07을 모아 보여 줘요) |
| `/level-test` | `src/pages/levelTest/LevelTestHome.jsx` | 레벨테스트 첫 화면 (새 테스트 / 이전 내역) · 정의서에 없는 화면(12/2 추가) |
| `/level-test/setup` | `src/pages/levelTest/LevelTestSetup.jsx` | 레벨테스트 조건 입력 (LVT-01) |
| `/level-test/test/:sessionId` | `src/pages/levelTest/LevelTestSolve.jsx` | 레벨테스트 문제 풀기 (LVT-02) |
| `/level-test/results/:sessionId` | `src/pages/levelTest/LevelTestResult.jsx` | 레벨테스트 결과 (LVT-03) |
| `/level-test/history` | `src/pages/levelTest/LevelTestHistory.jsx` | 레벨테스트 이전 내역 · 정의서에 없는 화면(12/2 추가) |
| `/level-test/compare` | `src/pages/levelTest/LevelTestCompare.jsx` | 레벨테스트 결과 비교 · 정의서에 없는 화면(12/2 추가) |
| `/problems/jeongsi/today` | `src/pages/problems/RegularTodayLearning.jsx` | 정시 플랜 연계 오늘의 할 일 (PRB-01) |
| `/problems/naesin/today` | `src/pages/problems/SchoolTodayLearning.jsx` | 내신 플랜 연계 오늘의 할 일 (SCH-01) |
| `/problems/general` | `src/pages/problems/GeneralLearningHome.jsx` | 일반 문제풀이 홈 (GEN-01) |
| `/problems/jeongsi/upload/:studyDayId`<br>`/problems/naesin/upload/:studyDayId`<br>`/problems/general/upload` | `src/pages/problems/ProblemUpload.jsx` | 사진·PDF 업로드 / 직접 입력 (PRB-02 · SCH-02 · GEN-02) |
| `/problems/jeongsi/recognition/:submissionId`<br>`/problems/naesin/recognition/:submissionId`<br>`/problems/general/recognition/:submissionId` | `src/pages/problems/RecognitionReview.jsx` | OCR 인식 결과 확인·수정 (PRB-03 · SCH-03 · GEN-03) |
| `/problems/jeongsi/results/:attemptId`<br>`/problems/naesin/results/:attemptId`<br>`/problems/general/results/:attemptId` | `src/pages/problems/GradingResult.jsx` | 채점 통계·문항별 결과 (PRB-04 · SCH-04 · GEN-04) |
| `/problems/jeongsi/results/:attemptId/questions/:questionId`<br>`/problems/naesin/results/:attemptId/questions/:questionId`<br>`/problems/general/results/:attemptId/questions/:questionId`<br>`/problems/jeongsi/retry/:attemptId`<br>`/problems/naesin/retry/:attemptId`<br>`/problems/general/retry/:attemptId` | `src/pages/problems/QuestionDetail.jsx` | 채점 문항 상세 · 틀린 문제 다시 풀기 (PRB-05 · SCH-05 · GEN-05) |
| `/records/history` | `src/pages/records/SolutionHistory.jsx` | 풀이 내역 (REC-01) |
| `/records/wrong-notes` | `src/pages/records/WrongNote.jsx` | 오답노트 (REC-02~04) |
| `/records/weakness` | `src/pages/records/WeaknessAnalysis.jsx` | 과목별 약점 분석 (REC-05) |
| `/records/grades` | `src/pages/records/GradeAnalysis.jsx` | 내신·모의고사 성적 분석 (REC-06) |
| `/naesinPlaner/week` | `src/pages/planner/naesin/NaesinPlanerWeek.jsx` | 내신 주간 플랜 (2번) |
| (주간 URL에서 플랜 없을 때) | `src/pages/planner/naesin/NaesinPlanerEmpty.jsx` | 내신 플랜 없음 빈 화면 + 지난 플랜 목록 (1번) |
| `/naesinPlaner/month` | `src/pages/planner/naesin/NaesinPlanerMonth.jsx` | 내신 월간 플랜 (3번) |
| `/naesinPlaner/study/detail/:studyDayId` | `src/pages/planner/naesin/NaesinPlanerTodoDetail.jsx` | 내신 할 일 상세 (4번) |
| `/naesinPlaner/weekCheck` | `src/pages/planner/naesin/NaesinPlanerWeekCheck.jsx` | 내신 월요일 주간 점검 (5번) |
| `/naesinPlaner/end/:planId` | `src/pages/planner/naesin/NaesinPlanerEnd.jsx` | 내신 플랜 종료 요약 (6번) |
| `/naesinPlaner/past/:planId` | `src/pages/planner/naesin/NaesinPlanerPast.jsx` | 내신 지난 플랜 보기 (7번) |
| `/naesinPlaner/make` | `src/pages/planner/naesin/NaesinPlanerMake.jsx` | 내신 플랜 만들기 1단계 · 기간·목표 시험 (8번) |
| `/naesinPlaner/make/study` | `src/pages/planner/naesin/NaesinPlanerMakeStudy.jsx` | 내신 플랜 만들기 2단계 · 내가 하는 학습 (9번) |
| `/naesinPlaner/make/time` | `src/pages/planner/naesin/NaesinPlanerMakeTime.jsx` | 내신 플랜 만들기 3단계 · 일정·시간 배분 (10번) |
| `/naesinPlaner/make/subjects` | `src/pages/planner/naesin/NaesinPlanerMakeSubjects.jsx` | 내신 플랜 만들기 3단계 · 과목별 플랜 확인 (11번) |
| `/naesinPlaner/make/subject/:subject` | `src/pages/planner/naesin/NaesinPlanerMakeSubjectDetail.jsx` | 내신 한 과목 플랜 보기·말로 고치기 (12번) |
| `/naesinPlaner/make/draft` | `src/pages/planner/naesin/NaesinPlanerMakeDraft.jsx` | 내신 플랜 만들기 4단계 · 초안 확인·확정 (13번) |
| `/naesinPlaner/modify` | `src/pages/planner/naesin/NaesinPlanerEdit.jsx` | 내신 플랜 수정하기 (14번) |
| `/naesinPlaner/modify/confirm` | `src/pages/planner/naesin/NaesinPlanerEditConfirm.jsx` | 내신 수정 내용 확인 (15번) |
| `/jeongsiPlaner/week` | `src/pages/planner/jeongsi/JeongsiPlanerWeek.jsx` | 정시 주간 플랜 (2번) |
| (주간 URL에서 플랜 없을 때) | `src/pages/planner/jeongsi/JeongsiPlanerEmpty.jsx` | 정시 플랜 없음 빈 화면 + 지난 플랜 목록 (1번) |
| `/jeongsiPlaner/month` | `src/pages/planner/jeongsi/JeongsiPlanerMonth.jsx` | 정시 월간 플랜 (3번) |
| `/jeongsiPlaner/study/detail/:studyDayId` | `src/pages/planner/jeongsi/JeongsiPlanerTodoDetail.jsx` | 정시 할 일 상세 (4번) |
| `/jeongsiPlaner/weekCheck` | `src/pages/planner/jeongsi/JeongsiPlanerWeekCheck.jsx` | 정시 월요일 주간 점검 (5번) |
| `/jeongsiPlaner/end/:planId` | `src/pages/planner/jeongsi/JeongsiPlanerEnd.jsx` | 정시 플랜 종료 요약 (6번) |
| `/jeongsiPlaner/past/:planId` | `src/pages/planner/jeongsi/JeongsiPlanerPast.jsx` | 정시 지난 플랜 보기 (7번) |
| `/jeongsiPlaner/make` | `src/pages/planner/jeongsi/JeongsiPlanerMake.jsx` | 정시 플랜 만들기 1단계 · 기간·목표 시험 (8번) |
| `/jeongsiPlaner/make/study` | `src/pages/planner/jeongsi/JeongsiPlanerMakeStudy.jsx` | 정시 플랜 만들기 2단계 · 내가 하는 학습 (9번) |
| `/jeongsiPlaner/make/time` | `src/pages/planner/jeongsi/JeongsiPlanerMakeTime.jsx` | 정시 플랜 만들기 3단계 · 일정·시간 배분 (10번) |
| `/jeongsiPlaner/make/subjects` | `src/pages/planner/jeongsi/JeongsiPlanerMakeSubjects.jsx` | 정시 플랜 만들기 3단계 · 과목별 플랜 확인 (11번) |
| `/jeongsiPlaner/make/subject/:subject` | `src/pages/planner/jeongsi/JeongsiPlanerMakeSubjectDetail.jsx` | 정시 한 과목 플랜 보기·말로 고치기 (12번) |
| `/jeongsiPlaner/make/draft` | `src/pages/planner/jeongsi/JeongsiPlanerMakeDraft.jsx` | 정시 플랜 만들기 4단계 · 초안 확인·확정 (13번) |
| `/jeongsiPlaner/modify` | `src/pages/planner/jeongsi/JeongsiPlanerEdit.jsx` | 정시 플랜 수정하기 (14번) |
| `/jeongsiPlaner/modify/confirm` | `src/pages/planner/jeongsi/JeongsiPlanerEditConfirm.jsx` | 정시 수정 내용 확인 (15번) |
| `/study/concept/:studyDayId` | `src/pages/study/StudyConcept.jsx` | 학습 1단계 · 개념 설명 (19번) |
| `/study/practice/:studyDayId` | `src/pages/study/StudyPractice.jsx` | 학습 2단계 · 문제 풀기 (20번) · ?mode=retry 이면 틀린 문제 다시 풀기 |
| `/study/result/:studyDayId` | `src/pages/study/StudyResult.jsx` | 학습 3단계 · 채점 결과 (21번) |
| `/study/review/:studyDayId` | `src/pages/study/StudyReview.jsx` | 틀린 문제 보기 + 전체 문제 보기 · 해설 (22번) |
| `/study/done/:studyDayId` | `src/pages/study/StudyDone.jsx` | 오늘 학습 완료 (23번) |
| `/mypage/profile` | `src/pages/mypage/MyPageProfile.jsx` | 내 정보 수정 (프로필·학교 정보·비밀번호 변경) |
| `/mypage/grade` | `src/pages/mypage/MyPageGrade.jsx` | 성적 관리 |
| `/mypage/gradeReg` | `src/pages/mypage/MyPageGradeReg.jsx` | 성적 입력 (?type=SCHOOL/MOCK) |
| `/mypage/exam` | `src/pages/mypage/MyPageExam.jsx` | 시험 일정 |
| `/mypage/record` | `src/pages/mypage/MyPageRecord.jsx` | 학생부 기록 (?tab=CREATIVE/SUBJECT/BEHAVIOR) |
| `/mypage/goal` | `src/pages/mypage/MyPageGoal.jsx` | 목표·진로 |
| `/mypage/point` | `src/pages/mypage/MyPagePoint.jsx` | 포인트 |
| `/mypage/membership` | `src/pages/mypage/MyPageMembership.jsx` | 이용권 |
| `/mypage/payment` | `src/pages/mypage/MyPagePayment.jsx` | 결제 수단·내역 |
| `/mypage/notiList` | `src/pages/mypage/MyPageNotiList.jsx` | 알림 내역 |
| `/mypage/notiSetting` | `src/pages/mypage/MyPageNotiSetting.jsx` | 알림 설정 |
| `/mypage/inquiry` | `src/pages/mypage/MyPageInquiry.jsx` | 내 문의 (목록·답변 보기·추가 문의) |
| `/mypage/inquiry/:inquiryNum` | `src/pages/mypage/MyPageInquiryDetail.jsx` | 내 문의 상세 · 정의서에 없는 URL(아연 화면에 있음) |
| `/mypage/withdraw` | `src/pages/mypage/MyPageWithdraw.jsx` | 회원 탈퇴 |
| `/mypage/data` | `src/pages/mypage/MyPageData.jsx` | 내 데이터 관리 |
| `/membership` | `src/pages/membership/Membership.jsx` | 요금제 선택 (월간/연간, 기능 비교) |
| `/checkout` | `src/pages/membership/Checkout.jsx` | 결제 확인 + 프리미엄 시작 완료 |
| `/jokbo?tab=list` | `src/pages/jokbo/JokboList.jsx` | 족보 목록 (필터·검색·구매) |
| `/jokbo?tab=owned` | `src/pages/jokbo/JokboOwned.jsx` | 보유 중인 족보 |
| `/jokbo?tab=trend` | `src/pages/jokbo/JokboTrend.jsx` | 오답·출제 경향 |
| `/jokbo?tab=mine` | `src/pages/jokbo/JokboMine.jsx` | 내가 올린 자료 |
| `/consult` | `src/pages/consult/ConsultSetup.jsx` | 입시 상담 시작 |
| `/consult/:consultNum` | `src/pages/consult/ConsultChat.jsx` | 입시 상담 채팅 (상담 목록·AI 대화) |
| `/consult/stats` | `src/pages/consult/ConsultStats.jsx` | 비슷한 성적대 통계 |
| `/consult/roadmap` | `src/pages/consult/ConsultRoadMap.jsx` | 입시 로드맵 (?type=susi/jeongsi) |
| `/consult/result` | `src/pages/consult/ConsultResult.jsx` | 합격 결과 입력 |
| `/notice` | `src/pages/support/Notice.jsx` | 공지사항 목록 |
| `/faq` | `src/pages/support/Faq.jsx` | 자주 묻는 질문 |
| `/inquiry/write` | `src/pages/support/InquiryWrite.jsx` | 1:1 문의 작성 |
| `/terms` | `src/pages/support/Terms.jsx` | 이용약관 / 개인정보처리방침 (?type=TERMS/PRIVACY) |
| `/admin/dashboard` | `src/pages/admin/dashboard/AdminDashboard.jsx` | 관리자 대시보드 |
| `/admin/members/list` | `src/pages/admin/members/AdminMemberList.jsx` | 회원 목록 |
| `/admin/billing/subscribers` | `src/pages/admin/billing/AdminSubscriberList.jsx` | 구독자 목록 |
| `/admin/billing/payments` | `src/pages/admin/billing/AdminPaymentList.jsx` | 결제 내역 |
| `/admin/billing/membership` | `src/pages/admin/billing/AdminMembershipPlan.jsx` | 요금제 관리 |
| `/admin/billing/refunds` | `src/pages/admin/billing/AdminRefundList.jsx` | 환불 목록 |
| `/admin/points/list` | `src/pages/admin/points/AdminPointList.jsx` | 포인트 내역 |
| `/admin/points/earnRules` | `src/pages/admin/points/AdminPointEarnRules.jsx` | 포인트 적립 규칙 |
| `/admin/points/adjust` | `src/pages/admin/points/AdminPointAdjust.jsx` | 포인트 조정 |
| `/admin/certs/list` | `src/pages/admin/certs/AdminCertList.jsx` | 합격 인증 관리 · 정의서에 없는 URL(프로토타입에 있음) |
| `/admin/certs/detail` | `src/pages/admin/certs/AdminCertDetail.jsx` | 합격 인증 상세 · 정의서에 없는 URL(프로토타입에 있음) |
| `/admin/settings/policies` | `src/pages/admin/settings/AdminSettingPolicies.jsx` | 학습 운영 설정 · 정책(이용 한도) |
| `/admin/settings/wrongNote` | `src/pages/admin/settings/AdminSettingWrongNote.jsx` | 학습 운영 설정 · 오답노트 |
| `/admin/settings/jokbo` | `src/pages/admin/settings/AdminSettingJokbo.jsx` | 학습 운영 설정 · 족보 |
| `/admin/settings/consulting` | `src/pages/admin/settings/AdminSettingConsulting.jsx` | 학습 운영 설정 · 입시 컨설팅 |
| `/admin/settings/levelTest` | `src/pages/admin/settings/AdminSettingLevelTest.jsx` | 학습 운영 설정 · 레벨테스트 |
| `/admin/settings/aiFunctions` | `src/pages/admin/settings/AdminSettingAiFunctions.jsx` | 학습 운영 설정 · AI 기능 |
| `/admin/school/list` | `src/pages/admin/school/AdminSchoolList.jsx` | 학교 목록 |
| `/admin/school/list/regist` | `src/pages/admin/school/AdminSchoolRegist.jsx` | 학교 등록 |
| `/admin/jokbo/list` | `src/pages/admin/jokbo/AdminJokboList.jsx` | 족보 관리 목록 |
| `/admin/problemDb/list` | `src/pages/admin/problemDb/AdminProblemList.jsx` | 문제 DB 목록 (문제 검수) |
| `/admin/problemDb/levelTest` | `src/pages/admin/problemDb/AdminLevelTestProblem.jsx` | 레벨테스트 문제 등록 · 정의서에 없는 URL(프로토타입에 있음) |
| `/admin/notice/list` | `src/pages/admin/notice/AdminNoticeList.jsx` | 공지사항 목록 |
| `/admin/notice/write` | `src/pages/admin/notice/AdminNoticeWrite.jsx` | 공지사항 작성 |
| `/admin/inquiries/list` | `src/pages/admin/inquiries/AdminInquiryList.jsx` | 문의 목록 |
| `/admin/inquiries/detail` | `src/pages/admin/inquiries/AdminInquiryDetail.jsx` | 문의 상세 (답변) |
| `/admin/reports/list` | `src/pages/admin/reports/AdminReportList.jsx` | 오류 신고 목록 |
| `/admin/reports/detail` | `src/pages/admin/reports/AdminReportDetail.jsx` | 오류 신고 상세 (답변) |
| `/admin/aiUsage/usage` | `src/pages/admin/aiUsage/AdminAiUsage.jsx` | AI 사용량 (비용 상한) |
| `/admin/aiUsage/errors` | `src/pages/admin/aiUsage/AdminAiErrors.jsx` | AI 오류 관리 |
| `/admin/aiUsage/gradingCases` | `src/pages/admin/aiUsage/AdminAiGradingCases.jsx` | AI 채점 사례 |
| `/admin/aiUsage/status` | `src/pages/admin/aiUsage/AdminAiStatus.jsx` | AI 상태 (기능·비용 관리) |
| `/naesinPlaner/week · /jeongsiPlaner/week` | `src/pages/planner/*/…PlanerEntry.jsx` | 진행 중 플랜 있으면 주간, 없으면 빈 화면 |
| `/jokbo` | `src/pages/jokbo/Jokbo.jsx` | 족보 부모 (머리·탭·시험지 올리기 팝업) |
| `/mypage` | `src/pages/mypage/MyPage.jsx · MyPageSidebar.jsx` | 마이페이지 틀 + 왼쪽 메뉴 |
| `/join/subscribe` | `src/pages/auth/JoinSubscribe.jsx` | 프로토타입에서 빠진 단계 → 가입 완료로 보냄 |
| `/admin/members/member` | `src/pages/admin/members/AdminMemberDetail.jsx` | 회원 상세 ⚠ 프로토타입에 화면이 없어 같은 모양으로 새로 만든 기본 틀 |
| `/admin/billing/refunds/detail` | `src/pages/admin/billing/AdminRefundDetail.jsx` | 환불 상세 ⚠ 프로토타입에 화면이 없어 같은 모양으로 새로 만든 기본 틀 |
| `/admin/points/products` | `src/pages/admin/points/AdminPointProducts.jsx` | 포인트 교환 상품 ⚠ 프로토타입에 화면이 없어 같은 모양으로 새로 만든 기본 틀 |
| `/admin/points/exchanges` | `src/pages/admin/points/AdminPointExchanges.jsx` | 포인트 교환 내역 ⚠ 프로토타입에 화면이 없어 같은 모양으로 새로 만든 기본 틀 |
| `/admin/school/detail` | `src/pages/admin/school/AdminSchoolDetail.jsx` | 학교 상세 ⚠ 프로토타입에 화면이 없어 같은 모양으로 새로 만든 기본 틀 |
| `/admin/school/detail/modify` | `src/pages/admin/school/AdminSchoolModify.jsx` | 학교 수정 ⚠ 프로토타입에 화면이 없어 같은 모양으로 새로 만든 기본 틀 |
| `/admin/jokbo/detail` | `src/pages/admin/jokbo/AdminJokboDetail.jsx` | 족보 상세 ⚠ 프로토타입에 화면이 없어 같은 모양으로 새로 만든 기본 틀 |
| `/admin/jokbo/approve` | `src/pages/admin/jokbo/AdminJokboApprove.jsx` | 족보 승인 ⚠ 프로토타입에 화면이 없어 같은 모양으로 새로 만든 기본 틀 |
| `/admin/problemDb/problem` | `src/pages/admin/problemDb/AdminProblemDetail.jsx` | 문제 상세 ⚠ 프로토타입에 화면이 없어 같은 모양으로 새로 만든 기본 틀 |
| `/admin/notice/detail` | `src/pages/admin/notice/AdminNoticeDetail.jsx` | 공지 상세 ⚠ 프로토타입에 화면이 없어 같은 모양으로 새로 만든 기본 틀 |
| `/admin/notice/edit` | `src/pages/admin/notice/AdminNoticeEdit.jsx` | 공지 수정 ⚠ 프로토타입에 화면이 없어 같은 모양으로 새로 만든 기본 틀 |
| `/admin/notifications/list · write · detail` | `src/pages/admin/notifications/*.jsx` | 알림 관리 ⚠ 프로토타입에 화면이 없어 같은 모양으로 새로 만든 기본 틀 |

## 정의서와 다른 점

- **프로토타입에만 있는 화면**(라우트 추가): `/level-test`(첫 화면), `/level-test/setup`·`/history`·`/compare`, `/mypage/inquiry/:inquiryNum`, `/admin/certs/*`(합격 인증), `/admin/problemDb/levelTest`.
  레벨테스트는 정의서의 `/level-test` = 조건 입력이었는데, 12/2 프로토타입에 첫 화면이 생겨서 조건 입력을 `/level-test/setup`으로 옮겼어요.
- **프로토타입에 없는 화면**: 위 표에 ⚠ 표시한 관리자 상세 화면들과 알림 관리. 다른 관리자 화면과 같은 모양으로 기본 틀만 만들었어요. 관리자 왼쪽 메뉴에 「알림 관리」를 추가했어요.
- 프로토타입에서 관리자 족보·문제 상세는 **팝업**이에요. 팝업은 목록 화면에 그대로 있고, 정의서 URL용 상세 화면도 따로 있어요.
- `/join/subscribe`: 프로토타입에서 구독 선택 단계가 빠져서 가입 완료로 보내요.
- 마이페이지 탈퇴·내 데이터 관리는 예전 HTML 화면이라, 아연 마이페이지 틀(왼쪽 메뉴) 안에 넣고 머리 모양만 맞췄어요.
- 학습 진행(`/study/*`)은 내신·정시 공통이라 포인트색을 초록(내신)으로 뒀어요 → `layouts/route-theme.js`.

## 검증한 것

- `npm run build` 통과. 147개 주소를 개발 모드로 열어 콘솔 오류·React 경고 0건.
- 122개 화면을 프로토타입과 픽셀 비교: 109개는 차이 1% 이하. 1%를 넘는 화면은 관리자 메뉴 1줄 추가와 마이페이지 탈퇴·내 데이터 틀 변경 때문이에요.
- 주소 파라미터·더미 상태 화면 23개도 같은 방식으로 비교했어요.
- 팝업 161개 버튼을 눌러 160개가 열리고 닫히는 것 확인. 관리자 공지 「삭제」는 프로토타입에서도 확인창이라 팝업이 없어요.
