import { Routes, Route, Navigate } from 'react-router-dom';
import UserLayout from './layouts/UserLayout';
import AuthLayout from './layouts/AuthLayout';
import AdminLayout from './layouts/AdminLayout';
import MyPage from './pages/mypage/MyPage';
import Jokbo from './pages/jokbo/Jokbo';
import JoinSubscribe from './pages/auth/JoinSubscribe';
import MainHome from './pages/home/MainHome';
import Login from './pages/auth/Login';
import FindId from './pages/auth/FindId';
import FindPassword from './pages/auth/FindPassword';
import FindPasswordReset from './pages/auth/FindPasswordReset';
import FindPasswordDone from './pages/auth/FindPasswordDone';
import Join from './pages/auth/Join';
import JoinSchool from './pages/auth/JoinSchool';
import JoinSuccess from './pages/auth/JoinSuccess';
import TodayLearning from './pages/today/TodayLearning';
import LevelTestHome from './pages/levelTest/LevelTestHome';
import LevelTestSetup from './pages/levelTest/LevelTestSetup';
import LevelTestSolve from './pages/levelTest/LevelTestSolve';
import LevelTestResult from './pages/levelTest/LevelTestResult';
import LevelTestHistory from './pages/levelTest/LevelTestHistory';
import LevelTestCompare from './pages/levelTest/LevelTestCompare';
import RegularTodayLearning from './pages/problems/RegularTodayLearning';
import SchoolTodayLearning from './pages/problems/SchoolTodayLearning';
import GeneralLearningHome from './pages/problems/GeneralLearningHome';
import ProblemUpload from './pages/problems/ProblemUpload';
import RecognitionReview from './pages/problems/RecognitionReview';
import GradingResult from './pages/problems/GradingResult';
import QuestionDetail from './pages/problems/QuestionDetail';
import SolutionHistory from './pages/records/SolutionHistory';
import WrongNote from './pages/records/WrongNote';
import WeaknessAnalysis from './pages/records/WeaknessAnalysis';
import GradeAnalysis from './pages/records/GradeAnalysis';
import NaesinPlanerWeek from './pages/planner/naesin/NaesinPlanerWeek';
import NaesinPlanerEntry from './pages/planner/naesin/NaesinPlanerEntry';
import NaesinPlanerEmpty from './pages/planner/naesin/NaesinPlanerEmpty';
import NaesinPlanerMonth from './pages/planner/naesin/NaesinPlanerMonth';
import NaesinPlanerTodoDetail from './pages/planner/naesin/NaesinPlanerTodoDetail';
import NaesinPlanerWeekCheck from './pages/planner/naesin/NaesinPlanerWeekCheck';
import NaesinPlanerEnd from './pages/planner/naesin/NaesinPlanerEnd';
import NaesinPlanerPast from './pages/planner/naesin/NaesinPlanerPast';
import NaesinPlanerMake from './pages/planner/naesin/NaesinPlanerMake';
import NaesinPlanerMakeStudy from './pages/planner/naesin/NaesinPlanerMakeStudy';
import NaesinPlanerMakeTime from './pages/planner/naesin/NaesinPlanerMakeTime';
import NaesinPlanerMakeSubjects from './pages/planner/naesin/NaesinPlanerMakeSubjects';
import NaesinPlanerMakeSubjectDetail from './pages/planner/naesin/NaesinPlanerMakeSubjectDetail';
import NaesinPlanerMakeDraft from './pages/planner/naesin/NaesinPlanerMakeDraft';
import NaesinPlanerEdit from './pages/planner/naesin/NaesinPlanerEdit';
import NaesinPlanerEditConfirm from './pages/planner/naesin/NaesinPlanerEditConfirm';
import JeongsiPlanerWeek from './pages/planner/jeongsi/JeongsiPlanerWeek';
import JeongsiPlanerEntry from './pages/planner/jeongsi/JeongsiPlanerEntry';
import JeongsiPlanerEmpty from './pages/planner/jeongsi/JeongsiPlanerEmpty';
import JeongsiPlanerMonth from './pages/planner/jeongsi/JeongsiPlanerMonth';
import JeongsiPlanerTodoDetail from './pages/planner/jeongsi/JeongsiPlanerTodoDetail';
import JeongsiPlanerWeekCheck from './pages/planner/jeongsi/JeongsiPlanerWeekCheck';
import JeongsiPlanerEnd from './pages/planner/jeongsi/JeongsiPlanerEnd';
import JeongsiPlanerPast from './pages/planner/jeongsi/JeongsiPlanerPast';
import JeongsiPlanerMake from './pages/planner/jeongsi/JeongsiPlanerMake';
import JeongsiPlanerMakeStudy from './pages/planner/jeongsi/JeongsiPlanerMakeStudy';
import JeongsiPlanerMakeTime from './pages/planner/jeongsi/JeongsiPlanerMakeTime';
import JeongsiPlanerMakeSubjects from './pages/planner/jeongsi/JeongsiPlanerMakeSubjects';
import JeongsiPlanerMakeSubjectDetail from './pages/planner/jeongsi/JeongsiPlanerMakeSubjectDetail';
import JeongsiPlanerMakeDraft from './pages/planner/jeongsi/JeongsiPlanerMakeDraft';
import JeongsiPlanerEdit from './pages/planner/jeongsi/JeongsiPlanerEdit';
import JeongsiPlanerEditConfirm from './pages/planner/jeongsi/JeongsiPlanerEditConfirm';
import StudyConcept from './pages/study/StudyConcept';
import StudyPractice from './pages/study/StudyPractice';
import StudyResult from './pages/study/StudyResult';
import StudyReview from './pages/study/StudyReview';
import StudyDone from './pages/study/StudyDone';
import MyPageProfile from './pages/mypage/MyPageProfile';
import MyPageGrade from './pages/mypage/MyPageGrade';
import MyPageGradeReg from './pages/mypage/MyPageGradeReg';
import MyPageExam from './pages/mypage/MyPageExam';
import MyPageRecord from './pages/mypage/MyPageRecord';
import MyPageGoal from './pages/mypage/MyPageGoal';
import MyPagePoint from './pages/mypage/MyPagePoint';
import MyPageMembership from './pages/mypage/MyPageMembership';
import MyPagePayment from './pages/mypage/MyPagePayment';
import MyPageNotiList from './pages/mypage/MyPageNotiList';
import MyPageNotiSetting from './pages/mypage/MyPageNotiSetting';
import MyPageInquiry from './pages/mypage/MyPageInquiry';
import MyPageInquiryDetail from './pages/mypage/MyPageInquiryDetail';
import MyPageWithdraw from './pages/mypage/MyPageWithdraw';
import MyPageData from './pages/mypage/MyPageData';
import Membership from './pages/membership/Membership';
import Checkout from './pages/membership/Checkout';
import ConsultSetup from './pages/consult/ConsultSetup';
import ConsultChat from './pages/consult/ConsultChat';
import ConsultStats from './pages/consult/ConsultStats';
import ConsultRoadMap from './pages/consult/ConsultRoadMap';
import ConsultResult from './pages/consult/ConsultResult';
import Notice from './pages/support/Notice';
import Faq from './pages/support/Faq';
import InquiryWrite from './pages/support/InquiryWrite';
import Terms from './pages/support/Terms';
import AdminDashboard from './pages/admin/dashboard/AdminDashboard';
import AdminMemberList from './pages/admin/members/AdminMemberList';
import AdminSubscriberList from './pages/admin/billing/AdminSubscriberList';
import AdminPaymentList from './pages/admin/billing/AdminPaymentList';
import AdminMembershipPlan from './pages/admin/billing/AdminMembershipPlan';
import AdminRefundList from './pages/admin/billing/AdminRefundList';
import AdminPointList from './pages/admin/points/AdminPointList';
import AdminPointEarnRules from './pages/admin/points/AdminPointEarnRules';
import AdminPointAdjust from './pages/admin/points/AdminPointAdjust';
import AdminCertList from './pages/admin/certs/AdminCertList';
import AdminCertDetail from './pages/admin/certs/AdminCertDetail';
import AdminSettingPolicies from './pages/admin/settings/AdminSettingPolicies';
import AdminSettingWrongNote from './pages/admin/settings/AdminSettingWrongNote';
import AdminSettingJokbo from './pages/admin/settings/AdminSettingJokbo';
import AdminSettingConsulting from './pages/admin/settings/AdminSettingConsulting';
import AdminSettingLevelTest from './pages/admin/settings/AdminSettingLevelTest';
import AdminSettingAiFunctions from './pages/admin/settings/AdminSettingAiFunctions';
import AdminSchoolList from './pages/admin/school/AdminSchoolList';
import AdminSchoolRegist from './pages/admin/school/AdminSchoolRegist';
import AdminJokboList from './pages/admin/jokbo/AdminJokboList';
import AdminProblemList from './pages/admin/problemDb/AdminProblemList';
import AdminLevelTestProblem from './pages/admin/problemDb/AdminLevelTestProblem';
import AdminNoticeList from './pages/admin/notice/AdminNoticeList';
import AdminNoticeWrite from './pages/admin/notice/AdminNoticeWrite';
import AdminInquiryList from './pages/admin/inquiries/AdminInquiryList';
import AdminInquiryDetail from './pages/admin/inquiries/AdminInquiryDetail';
import AdminReportList from './pages/admin/reports/AdminReportList';
import AdminReportDetail from './pages/admin/reports/AdminReportDetail';
import AdminAiUsage from './pages/admin/aiUsage/AdminAiUsage';
import AdminAiErrors from './pages/admin/aiUsage/AdminAiErrors';
import AdminAiGradingCases from './pages/admin/aiUsage/AdminAiGradingCases';
import AdminAiStatus from './pages/admin/aiUsage/AdminAiStatus';
import AdminMemberDetail from './pages/admin/members/AdminMemberDetail';
import AdminRefundDetail from './pages/admin/billing/AdminRefundDetail';
import AdminPointProducts from './pages/admin/points/AdminPointProducts';
import AdminPointExchanges from './pages/admin/points/AdminPointExchanges';
import AdminSchoolDetail from './pages/admin/school/AdminSchoolDetail';
import AdminSchoolModify from './pages/admin/school/AdminSchoolModify';
import AdminJokboDetail from './pages/admin/jokbo/AdminJokboDetail';
import AdminJokboApprove from './pages/admin/jokbo/AdminJokboApprove';
import AdminProblemDetail from './pages/admin/problemDb/AdminProblemDetail';
import AdminNoticeDetail from './pages/admin/notice/AdminNoticeDetail';
import AdminNoticeEdit from './pages/admin/notice/AdminNoticeEdit';
import AdminNotificationList from './pages/admin/notifications/AdminNotificationList';
import AdminNotificationWrite from './pages/admin/notifications/AdminNotificationWrite';
import AdminNotificationDetail from './pages/admin/notifications/AdminNotificationDetail';
import ConnectionTest from './pages/ConnectionTest';

/**
 * 라우트 — 정의서 「화면 목록 (front url)」 탭 기준
 * - 로그인·회원가입은 헤더·푸터 없는 AuthLayout
 * - 관리자는 AdminLayout(왼쪽 메뉴), 마이페이지는 MyPage(왼쪽 메뉴) 안에 끼워 넣음
 * - 고정 경로(/consult/stats 등)는 react-router가 :consultNum보다 먼저 맞춰 줌
 */
export default function App() {
  return (
    <Routes>
      <Route path="/connection-test" element={<ConnectionTest />} />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/findId" element={<FindId />} />
        <Route path="/findPassword" element={<FindPassword />} />
        <Route path="/findPassword/reset" element={<FindPasswordReset />} />
        <Route path="/findPassword/done" element={<FindPasswordDone />} />
        <Route path="/join" element={<Join />} />
        <Route path="/join/school" element={<JoinSchool />} />
        <Route path="/join/success" element={<JoinSuccess />} />
        <Route path="/join/subscribe" element={<JoinSubscribe />} />
      </Route>
      <Route element={<UserLayout />}>
        <Route path="/" element={<MainHome />} />
        <Route path="/today" element={<TodayLearning />} />
        <Route path="/level-test" element={<LevelTestHome />} />
        <Route path="/level-test/setup" element={<LevelTestSetup />} />
        <Route path="/level-test/test/:sessionId" element={<LevelTestSolve />} />
        <Route path="/level-test/results/:sessionId" element={<LevelTestResult />} />
        <Route path="/level-test/history" element={<LevelTestHistory />} />
        <Route path="/level-test/compare" element={<LevelTestCompare />} />
        <Route path="/problems/jeongsi/today" element={<RegularTodayLearning />} />
        <Route path="/problems/naesin/today" element={<SchoolTodayLearning />} />
        <Route path="/problems/general" element={<GeneralLearningHome />} />
        <Route path="/problems/jeongsi/upload/:studyDayId" element={<ProblemUpload kind="jeongsi" />} />
        <Route path="/problems/naesin/upload/:studyDayId" element={<ProblemUpload kind="naesin" />} />
        <Route path="/problems/general/upload" element={<ProblemUpload kind="general" />} />
        <Route path="/problems/jeongsi/recognition/:submissionId" element={<RecognitionReview kind="jeongsi" />} />
        <Route path="/problems/naesin/recognition/:submissionId" element={<RecognitionReview kind="naesin" />} />
        <Route path="/problems/general/recognition/:submissionId" element={<RecognitionReview kind="general" />} />
        <Route path="/problems/jeongsi/results/:attemptId" element={<GradingResult kind="jeongsi" />} />
        <Route path="/problems/naesin/results/:attemptId" element={<GradingResult kind="naesin" />} />
        <Route path="/problems/general/results/:attemptId" element={<GradingResult kind="general" />} />
        <Route path="/problems/jeongsi/results/:attemptId/questions/:questionId" element={<QuestionDetail kind="jeongsi" />} />
        <Route path="/problems/naesin/results/:attemptId/questions/:questionId" element={<QuestionDetail kind="naesin" />} />
        <Route path="/problems/general/results/:attemptId/questions/:questionId" element={<QuestionDetail kind="general" />} />
        <Route path="/problems/jeongsi/retry/:attemptId" element={<QuestionDetail kind="jeongsi" />} />
        <Route path="/problems/naesin/retry/:attemptId" element={<QuestionDetail kind="naesin" />} />
        <Route path="/problems/general/retry/:attemptId" element={<QuestionDetail kind="general" />} />
        <Route path="/records/history" element={<SolutionHistory />} />
        <Route path="/records/wrong-notes" element={<WrongNote />} />
        <Route path="/records/weakness" element={<WeaknessAnalysis />} />
        <Route path="/records/grades" element={<GradeAnalysis />} />
        <Route path="/naesinPlaner/week" element={<NaesinPlanerEntry />} />
        <Route path="/naesinPlaner/month" element={<NaesinPlanerMonth />} />
        <Route path="/naesinPlaner/study/detail/:studyDayId" element={<NaesinPlanerTodoDetail />} />
        <Route path="/naesinPlaner/weekCheck" element={<NaesinPlanerWeekCheck />} />
        <Route path="/naesinPlaner/end/:planId" element={<NaesinPlanerEnd />} />
        <Route path="/naesinPlaner/past/:planId" element={<NaesinPlanerPast />} />
        <Route path="/naesinPlaner/make" element={<NaesinPlanerMake />} />
        <Route path="/naesinPlaner/make/study" element={<NaesinPlanerMakeStudy />} />
        <Route path="/naesinPlaner/make/time" element={<NaesinPlanerMakeTime />} />
        <Route path="/naesinPlaner/make/subjects" element={<NaesinPlanerMakeSubjects />} />
        <Route path="/naesinPlaner/make/subject/:subject" element={<NaesinPlanerMakeSubjectDetail />} />
        <Route path="/naesinPlaner/make/draft" element={<NaesinPlanerMakeDraft />} />
        <Route path="/naesinPlaner/modify" element={<NaesinPlanerEdit />} />
        <Route path="/naesinPlaner/modify/confirm" element={<NaesinPlanerEditConfirm />} />
        <Route path="/jeongsiPlaner/week" element={<JeongsiPlanerEntry />} />
        <Route path="/jeongsiPlaner/month" element={<JeongsiPlanerMonth />} />
        <Route path="/jeongsiPlaner/study/detail/:studyDayId" element={<JeongsiPlanerTodoDetail />} />
        <Route path="/jeongsiPlaner/weekCheck" element={<JeongsiPlanerWeekCheck />} />
        <Route path="/jeongsiPlaner/end/:planId" element={<JeongsiPlanerEnd />} />
        <Route path="/jeongsiPlaner/past/:planId" element={<JeongsiPlanerPast />} />
        <Route path="/jeongsiPlaner/make" element={<JeongsiPlanerMake />} />
        <Route path="/jeongsiPlaner/make/study" element={<JeongsiPlanerMakeStudy />} />
        <Route path="/jeongsiPlaner/make/time" element={<JeongsiPlanerMakeTime />} />
        <Route path="/jeongsiPlaner/make/subjects" element={<JeongsiPlanerMakeSubjects />} />
        <Route path="/jeongsiPlaner/make/subject/:subject" element={<JeongsiPlanerMakeSubjectDetail />} />
        <Route path="/jeongsiPlaner/make/draft" element={<JeongsiPlanerMakeDraft />} />
        <Route path="/jeongsiPlaner/modify" element={<JeongsiPlanerEdit />} />
        <Route path="/jeongsiPlaner/modify/confirm" element={<JeongsiPlanerEditConfirm />} />
        <Route path="/study/concept/:studyDayId" element={<StudyConcept />} />
        <Route path="/study/practice/:studyDayId" element={<StudyPractice />} />
        <Route path="/study/result/:studyDayId" element={<StudyResult />} />
        <Route path="/study/review/:studyDayId" element={<StudyReview />} />
        <Route path="/study/done/:studyDayId" element={<StudyDone />} />
        <Route path="/membership" element={<Membership />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/consult" element={<ConsultSetup />} />
        <Route path="/consult/:consultNum" element={<ConsultChat />} />
        <Route path="/consult/stats" element={<ConsultStats />} />
        <Route path="/consult/roadmap" element={<ConsultRoadMap />} />
        <Route path="/consult/result" element={<ConsultResult />} />
        <Route path="/notice" element={<Notice />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/inquiry/write" element={<InquiryWrite />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/jokbo" element={<Jokbo />} />
        <Route path="/mypage" element={<MyPage />}>
          <Route index element={<Navigate to="/mypage/profile" replace />} />
          <Route path="profile" element={<MyPageProfile />} />
          <Route path="grade" element={<MyPageGrade />} />
          <Route path="gradeReg" element={<MyPageGradeReg />} />
          <Route path="exam" element={<MyPageExam />} />
          <Route path="record" element={<MyPageRecord />} />
          <Route path="goal" element={<MyPageGoal />} />
          <Route path="point" element={<MyPagePoint />} />
          <Route path="membership" element={<MyPageMembership />} />
          <Route path="payment" element={<MyPagePayment />} />
          <Route path="notiList" element={<MyPageNotiList />} />
          <Route path="notiSetting" element={<MyPageNotiSetting />} />
          <Route path="inquiry" element={<MyPageInquiry />} />
          <Route path="inquiry/:inquiryNum" element={<MyPageInquiryDetail />} />
          <Route path="withdraw" element={<MyPageWithdraw />} />
          <Route path="data" element={<MyPageData />} />
        </Route>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="members/list" element={<AdminMemberList />} />
          <Route path="billing/subscribers" element={<AdminSubscriberList />} />
          <Route path="billing/payments" element={<AdminPaymentList />} />
          <Route path="billing/membership" element={<AdminMembershipPlan />} />
          <Route path="billing/refunds" element={<AdminRefundList />} />
          <Route path="points/list" element={<AdminPointList />} />
          <Route path="points/earnRules" element={<AdminPointEarnRules />} />
          <Route path="points/adjust" element={<AdminPointAdjust />} />
          <Route path="certs/list" element={<AdminCertList />} />
          <Route path="certs/detail" element={<AdminCertDetail />} />
          <Route path="settings/policies" element={<AdminSettingPolicies />} />
          <Route path="settings/wrongNote" element={<AdminSettingWrongNote />} />
          <Route path="settings/jokbo" element={<AdminSettingJokbo />} />
          <Route path="settings/consulting" element={<AdminSettingConsulting />} />
          <Route path="settings/levelTest" element={<AdminSettingLevelTest />} />
          <Route path="settings/aiFunctions" element={<AdminSettingAiFunctions />} />
          <Route path="school/list" element={<AdminSchoolList />} />
          <Route path="school/list/regist" element={<AdminSchoolRegist />} />
          <Route path="jokbo/list" element={<AdminJokboList />} />
          <Route path="problemDb/list" element={<AdminProblemList />} />
          <Route path="problemDb/levelTest" element={<AdminLevelTestProblem />} />
          <Route path="notice/list" element={<AdminNoticeList />} />
          <Route path="notice/write" element={<AdminNoticeWrite />} />
          <Route path="inquiries/list" element={<AdminInquiryList />} />
          <Route path="inquiries/detail" element={<AdminInquiryDetail />} />
          <Route path="reports/list" element={<AdminReportList />} />
          <Route path="reports/detail" element={<AdminReportDetail />} />
          <Route path="aiUsage/usage" element={<AdminAiUsage />} />
          <Route path="aiUsage/errors" element={<AdminAiErrors />} />
          <Route path="aiUsage/gradingCases" element={<AdminAiGradingCases />} />
          <Route path="aiUsage/status" element={<AdminAiStatus />} />
          <Route path="members/member" element={<AdminMemberDetail />} />
          <Route path="billing/refunds/detail" element={<AdminRefundDetail />} />
          <Route path="points/products" element={<AdminPointProducts />} />
          <Route path="points/exchanges" element={<AdminPointExchanges />} />
          <Route path="school/detail" element={<AdminSchoolDetail />} />
          <Route path="school/detail/modify" element={<AdminSchoolModify />} />
          <Route path="jokbo/detail" element={<AdminJokboDetail />} />
          <Route path="jokbo/approve" element={<AdminJokboApprove />} />
          <Route path="problemDb/problem" element={<AdminProblemDetail />} />
          <Route path="notice/detail" element={<AdminNoticeDetail />} />
          <Route path="notice/edit" element={<AdminNoticeEdit />} />
          <Route path="notifications/list" element={<AdminNotificationList />} />
          <Route path="notifications/write" element={<AdminNotificationWrite />} />
          <Route path="notifications/detail" element={<AdminNotificationDetail />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
