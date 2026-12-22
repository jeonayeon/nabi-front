import { showCreditShort } from '../../config';
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import MathText from '../../components/common/MathText';
import ProblemHead, { problemUrl } from './ProblemHead';
import QuestionImage from '../../components/common/QuestionImage';
import QuestionEditForm from '../../components/common/QuestionEditForm';
import RecognitionRetryPanel from '../../components/common/RecognitionRetryPanel';
import RecognitionConfirmModal from '../../components/common/RecognitionConfirmModal';
import { requestGrading, getGradingResult } from '../../api/gradingApi';
import AiWaiting from '../../components/common/AiWaiting';
import { getProblemCreditPolicy } from '../../api/problemCreditApi';
import {
  getRecognitionStatus,
  getRecognitionResult,
  getOriginalFile,
  updateQuestion,
  retryQuestion,
  confirmRecognition,
  settleRecognitionPayment
} from '../../api/recognitionApi';

/* ---------- AI 예상 소요시간 ---------- */

// 사용자 안내용 추가 여유 시간 (60초)
const AI_WAIT_BUFFER = 60;

// AI 기능별 기준 처리 시간 (초)
// 실제 소요시간 측정 후 수정 예정
const AI_WAIT_SECONDS = {
  UPLOAD: 5,
  RECOGNITION: 30,
  RETRY: 15,
  GRADING: 60,
};

/* ---------- 상단 단계 표시 ---------- */
const TAB_LIST = [
  { on: false, tab: "① 업로드" },
  { on: true, tab: "② 인식 확인" },
  { on: false, tab: "③ 결과" },
];
/* ---------- 이용 방법 안내 ---------- */
const STEPS_LIST = [
  {
    no: "1",
    title: "과목 고르고 문제 올리기",
    desc: "과목을 고른 뒤 문제 사진·PDF를 올리거나 문제를 직접 붙여 넣어요."
  },
  {
    no: "2",
    title: "인식 결과 확인",
    desc: "AI가 읽은 문제와 내 답을 확인하고, 틀리게 읽힌 부분은 고쳐요."
  },
  {
    no: "3",
    title: "채점 결과 보기",
    desc: "채점 결과와 풀이를 보고, 틀린 문제는 오답노트에 저장돼요."
  },
];
/* ---------- 인식 결과 데이터 처리 ---------- */
// JSON 문자열을 JavaScript 객체로 변환
function parseJson(value, defaultValue = null) {
  if (value == null) {
    return defaultValue;
  }
  if (typeof value !== 'string') {
    return value;
  }
  try {
    return JSON.parse(value) ?? defaultValue;
  } catch {
    return defaultValue;
  }
}
// 객관식 보기 번호 변환
function getChoiceLabel(no) {
  const labels = [
    '①', '②', '③', '④', '⑤',
    '⑥', '⑦', '⑧', '⑨', '⑩'
  ];
  return labels[Number(no) - 1] || `${no}.`;
}
// 과목 코드 변환
const SUBJECT_NAMES = {
  KOR: '국어',
  ENG: '영어',
  MATH: '수학'
};
// 답안 인식 상태 안내
const ANSWER_STATUS_MESSAGES = {
  BLANK: '작성된 답안이 없어요. 확인해 주세요.',
  AMBIGUOUS: '선택한 답안이 불명확해요. 확인해 주세요.',
  UNSUPPORTED_MARK: '답안 표시를 확인해 주세요.',
  UNREADABLE: '작성된 답안을 정확하게 읽지 못했어요.'
};
/* ---------- 이용 방법 팝업 ---------- */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div
          className="cm-dialog"
          style={{ width: "560px" }}
        >
          <span
            className="cm-modal-close"
            onClick={onClose}
          >
            ✕
          </span>
          <span className="gd-badge">
            처음 오셨나요? · 페이지 안내
          </span>
          <h2 className="gd-title">
            문제풀이, 이렇게 써요
          </h2>
          <p className="gd-sub">
            이 화면에서 할 수 있는 일 3가지예요.
          </p>
          <ol className="gd-steps">
            {STEPS_LIST.map((it, i) => (
              <li key={i}>
                <span className="gd-no">
                  {it.no}
                </span>
                <div>
                  <b>{it.title}</b>
                  <div className="gd-desc">
                    {it.desc}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <p className="gd-note">
            안내는 페이지 맨 위 [이용 방법]으로
            언제든 다시 볼 수 있어요.
          </p>
          <div className="gd-foot">
            <label className="gd-check">
              <input type="checkbox" />
              {' '}다시 보지 않기
            </label>
            <button
              className="cm-btn cm-primary"
              onClick={onClose}
            >
              시작하기
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
export default function RecognitionReview({ kind = 'naesin' }) {
  const navigate = useNavigate();
  const location = useLocation();
  // URL에서 제출 ID 가져오기
  const { submissionId } = useParams();
  // 업로드 페이지에서 전달받은 최초 로딩 시작 시간
  const recognitionStartedAt =
    location.state?.recognitionStartedAt;
  // ========================================
  // 1. 상태 관리
  // ========================================
  // 팝업 상태
  const [modal, setModal] = useState(null);
  // 인식 작업 상태
  const [status, setStatus] = useState('PENDING');
  // 전체 인식 결과
  const [recognitionResult, setRecognitionResult] = useState(null);
  // 실제 문항 목록
  const [questions, setQuestions] = useState([]);
  // 현재 선택한 문항 인덱스
  const [selectedIndex, setSelectedIndex] = useState(0);
  // 인식 결과 조회 중 여부
  const [loading, setLoading] = useState(true);
  // 오류 메시지
  const [error, setError] = useState('');
  // 원본 파일 URL
  const [fileUrl, setFileUrl] = useState('');
  // 원본 파일 MIME 타입
  const [fileType, setFileType] = useState('');
  // 원본 파일 로딩 여부
  const [fileLoading, setFileLoading] = useState(false);
  // 원본 파일 오류 메시지
  const [fileError, setFileError] = useState('');
  // 수정 중인 문항 ID
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  // 수정 내용 저장 중 여부
  const [savingQuestion, setSavingQuestion] = useState(false);
  // 저장 완료 안내
  const [saveMessage, setSaveMessage] = useState('');
  // 재검사 진행 중인 문항 ID
  const [retryingQuestionId, setRetryingQuestionId] = useState(null);
  // 재검사 오류 메시지
  const [retryError, setRetryError] = useState('');
  // 최종 확인 결과
  const [confirmResult, setConfirmResult] = useState(null);
  // 최종 확인 요청 진행 여부
  const [confirming, setConfirming] = useState(false);
  // 채점 요청 상태 (인식 재검사와 별개)
  const [grading, setGrading] = useState(false);
  const [gradingMessage, setGradingMessage] = useState('');
  const [gradingError, setGradingError] = useState('');

  // 기존 채점 결과 존재 여부
  const [gradingCheck, setGradingCheck] = useState({
    submissionId: null,
    status: 'CHECKING'
  });

  const gradingCheckStatus =
    gradingCheck.submissionId === submissionId
      ? gradingCheck.status
      : 'CHECKING';

  const isGraded = gradingCheckStatus === 'COMPLETED';
  // 문제풀이 크레딧 정책
  const [creditPolicy, setCreditPolicy] = useState(null);

  // 크레딧 정보 조회 오류
  const [creditError, setCreditError] = useState('');

  // 추가 결제 대기 정보
  const [paymentInfo, setPaymentInfo] = useState(null);

  // 추가 결제 진행 상태
  const [paying, setPaying] = useState(false);

  // 추가 결제 오류
  const [paymentError, setPaymentError] = useState('');

  // 추가 결제 후 인식 상태 다시 조회
  const [recognitionReload, setRecognitionReload] = useState(0);

  // 중복 결제 요청 방지
  const paymentLockRef = useRef(null);

  // AI 채점 최초 시작 시간
  const gradingStartedAtRef = useRef(null);

  const gradingLock = useRef(null);
  const gradingScope = useRef(null);
  useEffect(() => {
    const scope = { active: true };
    gradingScope.current = scope;
    setGrading(false);
    setGradingMessage('');
    setGradingError('');
    setCreditPolicy(null);
    setCreditError('');
    setPaying(false);
    setPaymentError('');
    paymentLockRef.current = null;
    return () => { scope.active = false; };
  }, [submissionId]);

  // 이미 완료된 채점 결과 확인
useEffect(() => {

  if (!submissionId) return;

  const controller = new AbortController();

  setGradingCheck({
    submissionId,
    status: 'CHECKING'
  });

  const checkGradingResult = async () => {

    try {

      const result = await getGradingResult(
        submissionId,
        controller.signal
      );

      if (controller.signal.aborted) return;

      setGradingCheck({
        submissionId,
        status:
          result?.success === true
          && result.status === 'SUCCESS'
            ? 'COMPLETED'
            : 'ERROR'
      });

    } catch (err) {

      if (controller.signal.aborted) return;

      setGradingCheck({
        submissionId,
        status: err.response?.status === 404
          ? 'NOT_GRADED'
          : 'ERROR'
      });

    }

  };

  checkGradingResult();

  return () => controller.abort();

}, [submissionId]);
  // ========================================
  // 2. 현재 선택된 문항
  // ========================================
  // GROUP을 제외한 실제 문항
  const actualQuestions = questions.filter(
    question => question.questionType !== 'GROUP'
  );
  // 현재 선택한 문항
  const selectedQuestion =
  actualQuestions[selectedIndex] || null;

  // 학생 답안 미작성 여부
  const isAnswerBlank =
    selectedQuestion != null
    && String(selectedQuestion.studentAnswer ?? '').trim() === '';
  // 현재 문항 수정 모드 여부
  const isEditing =
    selectedQuestion != null
    && editingQuestionId === selectedQuestion.questionId;
  // 현재 선택 문항의 재검사 진행 여부
  const isRetrying =
    selectedQuestion != null
    && (
      retryingQuestionId === selectedQuestion.questionId
      || selectedQuestion.recognitionRetryInProgress === true
  );
  // 전체 문항 중 재검사 진행 여부
  const hasRetryInProgress =
    retryingQuestionId !== null
    || questions.some(
      question => question.recognitionRetryInProgress === true
    );
  // 인식 결과 최종 확인 완료 여부
  const isConfirmed =
  confirmResult?.success === true
  || (
    actualQuestions.length > 0
    && actualQuestions.every(
      question => question.reviewedAt != null
    )
  );
  // 전체 실제 문항 수
  const questionCount = actualQuestions.length;
  // 예상 채점 필요 크레딧
  const requiredGradingCredits =
    creditPolicy && questionCount > 0
      ? creditPolicy.gradingBaseCredits
        + questionCount * creditPolicy.gradingQuestionCredits
      : null;

  // 부족한 채점 크레딧
  const insufficientGradingCredits =
    creditPolicy && requiredGradingCredits !== null
      ? Math.max(
          0,
          requiredGradingCredits - creditPolicy.remainingCredits
        )
      : 0;

  // 인식 문항별 추가 결제 필요 크레딧 (이미 차감된 기본 비용 제외)
  const pendingQuestionCount = paymentInfo?.questionCount;
  const requiredRecognitionCredits =
    creditPolicy && Number.isInteger(pendingQuestionCount)
      && pendingQuestionCount >= 0
      ? pendingQuestionCount * creditPolicy.recognitionQuestionCredits
      : null;

  // 추가 결제 시 부족한 크레딧
  const insufficientRecognitionCredits =
    creditPolicy && requiredRecognitionCredits !== null
      ? Math.max(0, requiredRecognitionCredits - creditPolicy.remainingCredits)
      : 0;

  // 확인 필요 문항 목록
  const reviewQuestions = actualQuestions.filter(
    question => question.needsReview === true && question.reviewedAt == null
  );
  const reviewCount = reviewQuestions.length;
  const choices = parseJson(selectedQuestion?.choices, []);

  // 문제 입력 유형
  const inputType = recognitionResult?.inputType ?? null;

  // 직접 입력 유형 여부
  const isTextInput = inputType === 'TEXT';

  // 직접 입력 원본 텍스트
  const originalText = recognitionResult?.originalText ?? null;

  // 현재 문항의 원본 파일 ID
  const selectedFileId =
    isTextInput
      ? null
      : selectedQuestion?.fileId ?? null;

  // 상위 공통 지문 조회
  const parentQuestion = selectedQuestion?.parentQuestionId
    ? questions.find(question =>
        question.questionId === selectedQuestion.parentQuestionId
      )
    : null;

  // ========================================
  // 크레딧 정책 및 현재 잔액 조회
  // ========================================
  useEffect(() => {
    if (loading || !['SUCCESS', 'NOT_REQUIRED', 'PAYMENT_PENDING'].includes(status)) {
      return;
    }

    const controller = new AbortController();
    setCreditPolicy(null);
    setCreditError('');

    const loadCreditPolicy = async () => {
      try {
        const result = await getProblemCreditPolicy(controller.signal);
        if (!controller.signal.aborted) {
          setCreditPolicy(result);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setCreditPolicy(null);
        setCreditError('크레딧 정보를 불러오지 못했어요.');
      }
    };

    loadCreditPolicy();
    return () => controller.abort();
  }, [submissionId, status, loading, recognitionReload]);

  // ========================================
  // 3. 인식 상태 및 결과 조회
  // ========================================
  useEffect(() => {
    setRetryingQuestionId(null);
    setRetryError('');
    setConfirmResult(null);
    setConfirming(false);
    const controller = new AbortController();
    let timerId;
    let cancelled = false;

    // 자동 추가 결제 완료 여부 확인 횟수
    let paymentPendingChecks = 0;
    // 페이지 변경 시 기존 데이터 초기화
    setLoading(true);
    setError('');
    setStatus('PENDING');
    setQuestions([]);
    setRecognitionResult(null);
    setPaymentInfo(null);
    setCreditPolicy(null);
    setCreditError('');
    setSelectedIndex(0);
    setEditingQuestionId(null);
    setSaveMessage('');
    const fetchRecognition = async () => {
      try {
        // 제출 ID 확인
        if (!submissionId) {
          throw new Error(
            '문제 제출 정보가 존재하지 않습니다.'
          );
        }
        // 3-1. 인식 작업 상태 조회
        const statusResult = await getRecognitionStatus(
          submissionId,
          controller.signal
        );
        if (cancelled) {
          return;
        }
        setStatus(statusResult.status);
        // 3-2. 인식 대기 또는 진행 중
        if (
          statusResult.status === 'PENDING'
          || statusResult.status === 'PROCESSING'
        ) {
          // 2초 후 다시 상태 조회
          timerId = setTimeout(
            fetchRecognition,
            2000
          );
          return;
        }
        // 인식 완료 후 추가 결제 대기 상태
        if (statusResult.status === 'PAYMENT_PENDING') {

          // 자동 결제가 동시에 처리되고 있을 수 있으므로
          // 짧게 두 번 더 상태 확인
          if (paymentPendingChecks < 2) {

            paymentPendingChecks++;

            timerId = setTimeout(
              fetchRecognition,
              1000
            );

            return;
          }

          // 실제 추가 결제 대기 상태 표시
          setPaymentInfo(statusResult);

          setLoading(false);

          return;
        }
        // 3-3. 인식 실패
        if (statusResult.status === 'FAILED') {
          setError(
            statusResult.errorMessage
            || '문제 인식에 실패했습니다.'
          );
          setLoading(false);
          return;
        }
        // 3-4. 인식 완료 또는 직접 입력
        if (
          statusResult.status === 'SUCCESS'
          || statusResult.status === 'NOT_REQUIRED'
        ) {
          const result = await getRecognitionResult(
            submissionId,
            controller.signal
          );
          if (cancelled) {
            return;
          }
          // 전체 인식 결과 저장
          setRecognitionResult(result);
          // 문항 목록 저장
          const sortedQuestions = [
            ...(result.questions || [])
          ].sort(
            (a, b) => a.sortNo - b.sortNo
          );
          setQuestions(sortedQuestions);
          setSelectedIndex(0);
          setLoading(false);
          return;
        }
        // 3-5. 알 수 없는 상태
        throw new Error(
          '알 수 없는 인식 작업 상태입니다.'
        );
      } catch (err) {
        // 페이지 이동에 의한 요청 취소 제외
        if (
          cancelled
          || controller.signal.aborted
        ) {
          return;
        }
        console.error('인식 결과 조회 실패', {
          status: err.response?.status,
          code: err.code
        });
        setError(
          err.response?.data?.message
          || err.message
          || '인식 결과를 불러오지 못했습니다.'
        );
        setLoading(false);
      }
    };
    // 최초 상태 조회 실행
    fetchRecognition();
    // 페이지 이동 및 컴포넌트 종료 처리
    return () => {
      cancelled = true;
      clearTimeout(timerId);
      controller.abort();
    };
  }, [submissionId, recognitionReload]);
  // ========================================
  // 4. 원본 파일 조회
  // ========================================
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = null;
    let cancelled = false;
    // 기존 원본 파일 상태 초기화
    setFileUrl('');
    setFileType('');
    setFileError('');
    setFileLoading(false);
    // 직접 입력 방식은 원본 파일 조회 대상이 아님
    if (isTextInput || selectedFileId == null) {
      return;
    }
    const fetchOriginalFile = async () => {
      try {
        setFileLoading(true);
        // 원본 파일 API 호출
        const blob = await getOriginalFile(
          selectedFileId,
          controller.signal
        );
        if (cancelled) {
          return;
        }
        // Blob URL 생성
        objectUrl = URL.createObjectURL(blob);
        // 원본 파일 URL 및 타입 저장
        setFileUrl(objectUrl);
        setFileType(blob.type);
      } catch (err) {
        if (
          cancelled
          || controller.signal.aborted
        ) {
          return;
        }
        console.error('원본 파일 조회 실패', {
          status: err.response?.status,
          code: err.code
        });
        setFileError(
          '원본 파일을 불러오지 못했어요.'
        );
      } finally {
        if (!cancelled) {
          setFileLoading(false);
        }
      }
    };
    fetchOriginalFile();
    // Blob URL 메모리 해제
    return () => {
      cancelled = true;
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [selectedFileId, isTextInput]);
  // ========================================
  // 5. 문항 선택
  // ========================================
  const handleSelectQuestion = index => {
    // 현재 문항을 다시 선택하는 경우
    if (index === selectedIndex) {
      return;
    }
    // 저장 및 재검사 요청 중 이동 방지
    if (
      savingQuestion
      || retryingQuestionId !== null
    ) {
      return;
    }
    // 수정 중인 경우 이동 여부 확인
    if (editingQuestionId !== null) {
      const confirmed = window.confirm(
        '저장하지 않은 수정 내용이 있어요. 다른 문항으로 이동할까요?'
      );
      if (!confirmed) {
        return;
      }
    }
    setEditingQuestionId(null);
    setSaveMessage('');
    setRetryError('');
    setSelectedIndex(index);
  };
  // ========================================
  // 6. 인식 내용 수정
  // ========================================
  // 수정 모드 시작
  const handleEditStart = () => {
    if (
      !selectedQuestion
      || savingQuestion
      || isRetrying
      || retryingQuestionId !== null
      || selectedQuestion.reviewedAt != null
      || isConfirmed
      || confirming
    ) {
      return;
    }
    setSaveMessage('');
    setRetryError('');
    setEditingQuestionId(
      selectedQuestion.questionId
    );
  };
  // 수정 취소
  const handleEditCancel = () => {
    if (savingQuestion) {
      return;
    }
    setEditingQuestionId(null);
  };
  // 수정 내용 DB 저장
  const handleSaveQuestion = async (
    requestData,
    targetQuestionId
  ) => {
    if (!targetQuestionId || savingQuestion) {
      return;
    }
    setSavingQuestion(true);
    setSaveMessage('');
    try {
      // 1. 문항 수정 API 호출
      const updatedQuestion = await updateQuestion(
        submissionId,
        targetQuestionId,
        requestData
      );
      // 2. 기존 문항 목록 갱신
      setQuestions(prev =>
        prev.map(question =>
          question.questionId === targetQuestionId
            ? {
                ...question,
                ...updatedQuestion
              }
            : question
        )
      );
      // 3. 수정 모드 종료
      setEditingQuestionId(null);
      // 4. 저장 완료 안내
      setSaveMessage(
        '수정 내용이 저장되었어요.'
      );
    } finally {
      setSavingQuestion(false);
    }
  };
  // ========================================
  // 최신 인식 결과 다시 조회
  // ========================================
  const refreshRecognitionResult = async () => {
    const result = await getRecognitionResult(
      submissionId
    );
    const sortedQuestions = [
      ...(result.questions || [])
    ].sort(
      (a, b) => a.sortNo - b.sortNo
    );
    setRecognitionResult(result);
    setQuestions(sortedQuestions);
  };
  // ========================================
  // 개별 문항 AI 재검사
  // ========================================
  const handleRetryQuestion = async () => {
    // 1. 재검사 가능 여부 확인
    if (
      isTextInput
      || !selectedQuestion
      || hasRetryInProgress
      || isEditing
      || savingQuestion
      || !selectedQuestion.needsReview
      || selectedQuestion.fileId == null
      || selectedQuestion.reviewedAt != null
      || isConfirmed
      || confirming
      || Number(
        selectedQuestion.recognitionRetryCount ?? 0
      ) >= 3
    ) {
      return;
    }
    // 2. 재검사 대상 문항 ID
    const targetQuestionId =
      selectedQuestion.questionId;
    // 3. 재검사 진행 상태 설정
    setRetryingQuestionId(targetQuestionId);
    setRetryError('');
    setSaveMessage('');
    try {
      // 4. Spring Boot 재검사 API 호출
      const result = await retryQuestion(
        submissionId,
        targetQuestionId
      );
      // 5. 응답 데이터 검증
      if (
        result?.success !== true
        || !result.question
        || result.question.questionId !== targetQuestionId
      ) {
        throw new Error(
          '재검사 결과가 올바르지 않습니다.'
        );
      }
      // 6. 기존 문항 정보 갱신
      setQuestions(prev =>
        prev.map(question =>
          question.questionId === targetQuestionId
            ? {
                ...question,
                ...result.question
              }
            : question
        )
      );
      // 7. 재검사 완료 메시지
      setSaveMessage(
        result.message
        || 'AI 재검사가 완료되었어요.'
      );
    } catch (err) {
      // 8. 재검사 오류 처리
      console.error('AI 재검사 실패', {
        status: err.response?.status,
        code: err.code
      });
      setRetryError(
        err.response?.data?.message
        || err.response?.data?.detail
        || 'AI 재검사에 실패했어요.'
      );
      // 9. 실패 시 서버의 최신 문항 상태 조회
      try {
        await refreshRecognitionResult();
      } catch (refreshError) {
        console.error('최신 인식 결과 조회 실패', {
          status: refreshError.response?.status,
          code: refreshError.code
        });
        setRetryError(
          '재검사 상태를 확인하지 못했어요. ' +
          '페이지를 새로고침해 주세요.'
        );
      }
    } finally {
      // 10. 재검사 진행 상태 해제
      setRetryingQuestionId(null);
    }
  };
  // ========================================
  // 7. 이전 페이지 이동
  // ========================================
  const handleBack = () => {
    if (gradingLock.current || paymentLockRef.current) return;
    const studyId = recognitionResult?.studyId ?? paymentInfo?.studyId;
    // 학습 플랜에서 이동한 경우
    if (kind !== 'general' && studyId != null) {
      navigate(`/problems/${kind}/upload/${studyId}`);
      return;
    }
    if (kind === 'general') {
      navigate(problemUrl(kind, 'upload'));
      return;
    }
    // 학습 ID를 아직 조회하지 못한 경우
    navigate(-1);
  };
  // ========================================
  // 추가 결제 및 결제 상태 재조회
  // ========================================
  const refreshRecognitionPayment = () => {
    if (paymentLockRef.current || !submissionId) return;
    setPaymentError('');
    setCreditPolicy(null);
    setLoading(true);
    setRecognitionReload(prev => prev + 1);
  };

  const handleRecognitionPayment = async () => {
    if (paymentLockRef.current || status !== 'PAYMENT_PENDING'
        || paymentInfo?.jobId == null || requiredRecognitionCredits === null
        ) {
      return;
    }

    const scope = gradingScope.current;
    const active = () => scope?.active === true;
    const lock = {};
    paymentLockRef.current = lock;
    setPaying(true);
    setPaymentError('');

    try {
      // 먼저 기존 작업 상태를 확인해 중복 결제 요청을 피함
      const latestStatus = await getRecognitionStatus(submissionId);
      if (!active()) return;

      if (latestStatus.status !== 'PAYMENT_PENDING') {
        setCreditPolicy(null);
        setLoading(true);
        setRecognitionReload(prev => prev + 1);
        return;
      }

      if (latestStatus.jobId !== paymentInfo.jobId
          || latestStatus.questionCount !== pendingQuestionCount) {
        setCreditPolicy(null);
        setLoading(true);
        setRecognitionReload(prev => prev + 1);
        return;
      }

      // 최신 잔액과 정책으로 추가 차감 금액을 다시 검증
      const latestPolicy = await getProblemCreditPolicy();
      if (!active()) return;
      setCreditPolicy(latestPolicy);
      setCreditError('');

      const latestRequired =
        pendingQuestionCount * latestPolicy.recognitionQuestionCredits;

      if (latestPolicy.remainingCredits < latestRequired) {
        showCreditShort(latestRequired, latestPolicy.remainingCredits);
        setPaymentError(
          `AI 크레딧이 부족해요. 보유 크레딧: ${latestPolicy.remainingCredits}C, 필요 크레딧: ${latestRequired}C`
        );
        return;
      }

      // 표시된 금액과 실제 정책이 달라진 경우 다시 확인 후 결제
      if (latestRequired !== requiredRecognitionCredits) {
        setPaymentError('크레딧 정책이 변경되었어요. 변경된 금액을 확인해 주세요.');
        return;
      }

      // 저장된 인식 결과에 대한 추가 결제만 요청 (AI 재호출하지 않음)
      await settleRecognitionPayment(paymentInfo.jobId);
      if (!active()) return;

      setCreditPolicy(null);
      setLoading(true);
      setRecognitionReload(prev => prev + 1);
    } catch (err) {
      if (!active()) return;
      const message = err.response?.data?.message || err.message;
      setPaymentError(
        (message || '추가 결제 요청에 실패했어요.') +
        ' 결제 상태 확인 버튼으로 처리 결과를 확인해 주세요.'
      );
      // 결제 응답이 유실되었을 수 있으므로 재결제 전에 상태를 재조회
      setCreditPolicy(null);
    } finally {
      if (paymentLockRef.current === lock) paymentLockRef.current = null;
      if (active()) setPaying(false);
    }
  };

  // ========================================
  // 8. 최종 확인 및 채점 버튼
  // ========================================
  const handleGrading = async () => {

    // 채점 완료 문항은 추가 차감 없이 결과 페이지 이동
    if (isGraded) {
      navigate(
        problemUrl(kind, `/results/${submissionId}`)
      );
      return;
    }

    // 채점 완료 여부 조회 전에는 신규 채점 방지
    if (gradingCheckStatus !== 'NOT_GRADED') {
      return;
    }

    // 이하 기존 코드 유지
    if (gradingLock.current || !submissionId || isEditing || savingQuestion
        || hasRetryInProgress || confirming || actualQuestions.length === 0) {
      return;
    }
    // 최초 클릭은 기존 최종 확인 팝업 유지
    if (!isConfirmed) {
      setModal('RecognitionConfirmModal');
      return;
    }
    const scope = gradingScope.current;
    const lock = {};
    gradingLock.current = lock;

    // AI 채점 시작 시간 기록
    gradingStartedAtRef.current = Date.now();

    setGrading(true);
    setGradingError('');
    setGradingMessage('채점 상태를 확인하고 있어요.');
    const resultUrl = problemUrl(kind, `/results/${submissionId}`);
    const storageKey = `nabi-grading-request:${submissionId}`;
    const active = () => scope?.active === true;
    try {
      // 완료된 제출은 AI 호출 없이 결과 화면으로 이동
      try {
        const existing = await getGradingResult(submissionId);
        if (existing?.success === true && existing.status === 'SUCCESS') {
          sessionStorage.removeItem(storageKey);
          if (active()) {
            navigate(resultUrl);
          }
          return;
        }
        throw new Error('채점 결과 응답을 확인할 수 없어요.');
      } catch (err) {
        // 완료된 결과가 없는 경우에만 채점 요청 진행
        if (err.response?.status !== 404) throw err;
      }
      if (!active()) return;
      // 응답 유실 또는 새로고침 이후에도 동일 요청 식별값 유지
      let requestKey = sessionStorage.getItem(storageKey);

      // 신규 채점 요청인 경우 최신 크레딧 정보 확인
      if (!requestKey) {

        const latestPolicy = await getProblemCreditPolicy();

        if (!active()) return;

        setCreditPolicy(latestPolicy);
        setCreditError('');

        const requiredCredits =
          latestPolicy.gradingBaseCredits
            + questionCount * latestPolicy.gradingQuestionCredits;

        if (latestPolicy.remainingCredits < requiredCredits) {
          showCreditShort(requiredCredits, latestPolicy.remainingCredits);

          setGradingError(
            `AI 크레딧이 부족해요. 보유 크레딧: ${
              latestPolicy.remainingCredits
            }C, 필요 크레딧: ${requiredCredits}C`
          );

          setGradingMessage('');

          return;
        }
      }
      if (!requestKey) {
        requestKey = globalThis.crypto?.randomUUID?.()
          ?? Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)),
            byte => byte.toString(16).padStart(2, '0')).join('');
        sessionStorage.setItem(storageKey, requestKey);
      }
      setGradingMessage('AI가 문제와 답안을 채점하고 있어요.');
      const result = await requestGrading(submissionId, requestKey);
      if (!active()) return;
      if (result?.status === 'SUCCESS' && result.completed === true
        && result.canViewResult === true) {

        sessionStorage.removeItem(storageKey);

        navigate(resultUrl, {
          state: {
            gradingStartedAt: gradingStartedAtRef.current
          }
        });
      } else if (result?.status === 'FAILED' && result.canRetry === true) {
        // 서버에서 실패를 확정한 경우에만 다음 클릭에서 새 키 생성
        sessionStorage.removeItem(storageKey);
        setGradingError('이전 채점이 실패했어요. 다시 채점하기를 눌러 주세요.');
      } else if (['PENDING', 'PROCESSING'].includes(result?.status)) {
        setGradingMessage('채점이 진행 중이에요. 잠시 후 채점 상태 확인을 눌러 주세요.');
      } else {
        throw new Error('채점 상태를 확인하지 못했어요.');
      }
    } catch (err) {
      // 통신 실패는 서버 처리 결과가 불확실하므로 기존 키 유지
      if (active()) {
        const message = err.response?.data?.message || err.message;
        setGradingError(message || '채점 요청에 실패했어요.');
        setGradingMessage('채점 상태 확인 버튼으로 기존 요청을 확인해 주세요.');
      }
    } finally {
      if (gradingLock.current === lock) gradingLock.current = null;
      if (active()) setGrading(false);
    }
  };
  // ========================================
  // 9. 인식 결과 최종 확인
  // ========================================
  const handleConfirmRecognition = async (
    confirmedQuestionIds,
    acknowledgedQuestionIds
  ) => {
    if (
      confirming
      || isConfirmed
      || isEditing
      || savingQuestion
      || hasRetryInProgress
    ) {
      throw new Error(
        '현재 상태에서는 최종 확인할 수 없어요.'
      );
    }
    setConfirming(true);
    setSaveMessage('');
    try {
      // 1. 최종 확인 API 호출
      const result = await confirmRecognition(
        submissionId,
        confirmedQuestionIds,
        acknowledgedQuestionIds
      );
      // 2. 응답 데이터 검증
      if (
        result?.success !== true
        || result.status !== 'CONFIRMED'
        || result.canGrade !== true
        || !result.confirmedAt
      ) {
        throw new Error(
          '최종 확인 결과가 올바르지 않습니다.'
        );
      }
      // 3. 최종 확인 결과 저장
      setConfirmResult(result);
      // 4. 문항별 확인 시간 반영
      setQuestions(prev =>
        prev.map(question => ({
          ...question,
          reviewedAt: result.confirmedAt
        }))
      );
      // 5. 기존 수정 상태 초기화
      setEditingQuestionId(null);
      setRetryError('');
      // 6. 최종 확인 팝업 닫기
      setModal(null);
      // 7. 최종 확인 완료 메시지
      setSaveMessage(
        result.message
        || '인식 결과 확인이 완료되었어요.'
      );
    } catch (err) {
      // 응답 오류 발생 시 실제 DB 상태 재조회
      try {
        await refreshRecognitionResult();
      } catch (refreshError) {
        console.error('최종 확인 상태 조회 실패', {
          status: refreshError.response?.status,
          code: refreshError.code
        });
      }
      // 팝업에서 오류 메시지를 표시하도록 전달
      throw err;
    } finally {
      setConfirming(false);
    }
  };
  // ========================================
  // 9. 화면 출력
  // ========================================
  return (
    <>
      <ProblemHead
        kind={kind}
        onGuide={() => setModal('GuideModal')}
      />
      {/* 상단 단계 표시 */}
      <div className="cm-tabbar">
        {TAB_LIST.map((it, i) => (
          <div
            key={i}
            className={`cm-tab${it.on ? ' cm-on' : ''}`}
          >
            {it.tab}
          </div>
        ))}
      </div>
      {/* AI 문제 인식 로딩 */}
      {loading && (
        <AiWaiting
          title="AI가 문제를 인식하고 있어요"
          desc="문제와 학생 답안을 분석하고 있어요."
          steps={[
            "입력된 문제 데이터 확인",
            "문제 및 답안 인식 요청",
            "인식 결과 받아오기"
          ]}
          estSec={
            AI_WAIT_SECONDS.UPLOAD +
            AI_WAIT_SECONDS.RECOGNITION +
            AI_WAIT_BUFFER
          }
          variant="overlay"
          jeongsi={kind === "jeongsi"}
          startedAt={recognitionStartedAt}
        />
      )}
      {/* ========================================
          인식 실패 또는 조회 오류
      ======================================== */}
      {!loading && error && (
        <div
          className="cm-card"
          role="alert"
          style={{
            minHeight: "200px",
            textAlign: "center",
            padding: "30px"
          }}
        >
          <h3>
            {status === 'FAILED'
              ? '문제 인식에 실패했어요.'
              : '인식 결과를 불러오지 못했어요.'
            }
          </h3>
          <p className="cm-muted">
            {error}
          </p>
          <button
            className="cm-btn cm-btn-outline"
            onClick={handleBack}
          >
            이전으로 돌아가기
          </button>
        </div>
      )}
      {/* ========================================
          인식 완료 후 문항별 추가 결제 대기
      ======================================== */}
      {!loading && !error && status === 'PAYMENT_PENDING' && (
        <div
          className="cm-card"
          style={{ padding: '24px', lineHeight: 1.8 }}
        >
          <h3>인식이 완료되었어요.</h3>
          <p className="cm-muted">
            추가 크레딧을 결제하면 저장된 인식 결과를 확인할 수 있어요.
            인식 기본 비용은 다시 차감되지 않아요.
          </p>

          {Number.isInteger(pendingQuestionCount) && (
            <div>인식된 문항: {pendingQuestionCount}문항</div>
          )}

          {creditPolicy && requiredRecognitionCredits !== null ? (
            <>
              <div>
                보유 AI 크레딧: {creditPolicy.remainingCredits.toLocaleString()}C
              </div>
              <div>
                {pendingQuestionCount}문항 × {creditPolicy.recognitionQuestionCredits}C
              </div>
              <div style={{ fontSize: '18px', fontWeight: 700, marginTop: '8px' }}>
                추가 결제 비용: {requiredRecognitionCredits.toLocaleString()}C
              </div>
              {insufficientRecognitionCredits > 0 && (
                <p style={{ color: '#D64545' }}>
                  {insufficientRecognitionCredits.toLocaleString()}C가 더 필요해요.
                </p>
              )}
            </>
          ) : (
            <p className="cm-muted">
              {creditError || (paymentError
                ? '결제 상태를 다시 확인해 주세요.'
                : !Number.isInteger(pendingQuestionCount)
                  ? '문항 수를 확인하지 못했어요. 결제 상태를 다시 확인해 주세요.'
                  : '크레딧 정보를 불러오는 중이에요.')}
            </p>
          )}

          {paymentError && (
            <p role="alert" style={{ color: '#D64545' }}>{paymentError}</p>
          )}

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            flexWrap: 'wrap',
            gap: '10px',
            marginTop: '16px'
          }}>
            <button
              className="cm-btn cm-btn-outline"
              onClick={handleBack}
              disabled={paying}
            >
              이전
            </button>
            <button
              className="cm-btn cm-btn-outline"
              onClick={refreshRecognitionPayment}
              disabled={paying}
            >
              결제 상태 확인
            </button>
            <button
              className="cm-btn cm-primary"
              onClick={handleRecognitionPayment}
              disabled={
                paying || paymentInfo?.jobId == null
                || requiredRecognitionCredits === null

              }
            >
              {paying
                ? '결제 처리 중...'
                : requiredRecognitionCredits !== null
                  ? `${requiredRecognitionCredits.toLocaleString()}C 추가 결제하기`
                  : '추가 결제하기'}
            </button>
          </div>
        </div>
      )}
      {/* ========================================
          인식 완료 후 문항 표시
      ======================================== */}
      {!loading && !error && status !== 'PAYMENT_PENDING' && selectedQuestion && (
        <>
          {/* 확인 필요 안내 */}
          {/* 최종 확인 완료 안내 */}
          {isConfirmed && (
          <div
            className="cm-card"
            style={{
              background: '#EDF7F0',
              border: '1px solid #C6E4CF',
              marginBottom: '16px',
              padding: '16px'
            }}
          >
            <b style={{ color: '#287A45' }}>
              ✓ 인식 결과 확인 완료
            </b>
            <div style={{
              marginTop: '8px',
              fontSize: '14px',
              lineHeight: 1.6
            }}>
              모든 문항의 최종 확인이 완료되었어요.
              <br />
              {isTextInput
                ? '확인 완료된 문항은 수정할 수 없어요.'
                : '확인 완료된 문항은 수정하거나 AI 재검사를 요청할 수 없어요.'
              }
            </div>
          </div>
          )}
          {/* 확인 필요 안내 */}
          {!isConfirmed && (
            <div
              className="cm-card"
              style={{
                background: reviewCount > 0
                  ? "var(--accent-soft)"
                  : "var(--info-bg)",
                border: "none",
                marginBottom: "16px"
              }}
            >
              {reviewCount > 0 ? (
                <>
                  <span className="cm-badge cm-badge-dark">
                    확인 필요 {reviewCount}개
                  </span>
                  {' '}
                  문제 {
                    reviewQuestions
                      .map(question => question.questionNo)
                      .join(', ')
                  } · 인식 결과를 확인해 주세요.
                </>
              ) : (
                <>
                  <span className="cm-badge">
                    인식 완료 {questionCount}문제
                  </span>
                  모든 문항을 인식했어요.
                  {' '}
                  {isTextInput
                    ? '직접 입력한 원본과 인식 결과가 일치하는지 확인해 주세요.'
                    : '원본 파일과 인식 결과가 일치하는지 확인해 주세요.'
                  }
                </>
              )}
            </div>
          )}
          {/* 인식 결과 카드 */}
          <div className="cm-card">
            {/* 문제 목록 */}
            <div style={{ marginBottom: "20px" }}>
              {/* 문제 목록 제목 */}
              <div className="cm-flex-between"
                style={{ marginBottom: "12px" }}>
                <b>문제 목록</b>
                <span className="cm-muted">
                  전체 {questionCount}문제 · 확인 필요 {reviewCount}문제
                </span>
              </div>
              {/* 상태 범례 */}
              <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "16px",
                fontSize: "12px",
                marginBottom: "12px"
              }}>
                <span style={{ color: "#E58168" }}>
                  ■ 선택 문항
                </span>
                <span style={{ color: "#D64545" }}>
                  □ 확인 필요
                </span>
                <span className="cm-muted">
                  □ 인식 완료
                </span>
              </div>
              {/* 문항 번호 목록 */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(10, minmax(0, 1fr))",
                gap: "8px",
                maxHeight: "230px",
                overflowY: "auto",
                padding: "4px"
              }}>
                {actualQuestions.map((question, index) => {
                  const isSelected = selectedIndex === index;
                  const needsReview = question.needsReview === true && question.reviewedAt == null;
                  return (
                    <button
                      type="button"
                      key={question.questionId}
                      onClick={() => handleSelectQuestion(index)}
                      aria-pressed={isSelected}
                      title={
                        needsReview
                          ? "확인 필요"
                          : "인식 완료"
                      }
                      style={{
                        minHeight: "42px",
                        borderRadius: "8px",
                        border: needsReview
                          ? "2px solid #D64545"
                          : isSelected
                            ? "1px solid #E58168"
                            : "1px solid var(--line)",
                        background: isSelected
                          ? "#E58168"
                          : "var(--info-bg)",
                        color: isSelected
                          ? "#FFFFFF"
                          : needsReview
                            ? "#D64545"
                            : "var(--ink)",
                        fontSize: "14px",
                        fontWeight: 700,
                        cursor: "pointer"
                      }}
                    >
                      {question.questionNo}
                    </button>
                  );
                })}
              </div>
              {/* 현재 선택 문항 상태 */}
              <div
                className="cm-flex-between"
                style={{
                  marginTop: "14px",
                  paddingBottom: "12px",
                  borderBottom: "1px solid var(--line)"
                }}
              >
                <b style={{
                  color: isConfirmed
                    ? "#287A45"
                    : selectedQuestion.needsReview
                      ? "#D64545"
                      : "var(--ink)"
                }}>
                  문제 {selectedQuestion.questionNo}
                  {' · '}
                  {isConfirmed
                    ? '최종 확인 완료'
                    : selectedQuestion.needsReview
                      ? '확인 필요'
                      : '잘 읽었어요'}
                </b>
                {!isEditing && !isConfirmed && (
                  <button
                    type="button"
                    className="cm-btn cm-btn-outline cm-sm"
                    disabled={
                      savingQuestion
                      || isRetrying
                      || retryingQuestionId !== null
                      || selectedQuestion.reviewedAt != null
                      || confirming
                    }
                    onClick={handleEditStart}
                  >
                    인식 내용 수정
                  </button>
                )}
              </div>
              {/* 저장 완료 메시지 */}
              {saveMessage && (
                <div
                  role="status"
                  style={{
                    marginTop: "12px",
                    padding: "12px",
                    borderRadius: "8px",
                    background: "#EDF7F0",
                    color: "#287A45",
                    fontSize: "14px"
                  }}
                >
                  {saveMessage}
                </div>
              )}
            </div>
            <div className="cm-row">
              {/* 원본 파일 영역 */}
              <div
                className="cm-col"
                style={{
                  flex: "1 1 380px",
                  background: "var(--info-bg)",
                  borderRadius: "12px",
                  minHeight: "280px",
                  minWidth: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "stretch",
                  justifyContent: "flex-start",
                  color: "var(--muted)",
                  overflow: "hidden",
                  padding: "16px"
                }}
              >
                {/* 파일 로딩 중 */}
                {fileLoading && (
                  <span>원본 파일을 불러오고 있어요.</span>
                )}
                {/* 파일 조회 실패 */}
                {!fileLoading && fileError && (
                  <span>{fileError}</span>
                )}
                {/* 원본 문항 이미지 표시 */}
                {!fileLoading
                  && !fileError
                  && fileUrl
                  && fileType.startsWith('image/')
                  && (
                    <QuestionImage
                      src={fileUrl}
                      imageRegion={selectedQuestion.imageRegion}
                      questionNo={selectedQuestion.questionNo}
                    />
                  )
                }
                {/* PDF 표시 */}
                {!fileLoading
                  && !fileError
                  && fileUrl
                  && fileType === 'application/pdf'
                  && (
                    <iframe
                      title="원본 PDF"
                      src={fileUrl}
                      style={{
                        width: "100%",
                        height: "550px",
                        border: "none",
                        borderRadius: "8px"
                      }}
                    />
                  )
                }
                {/* 직접 입력 원본 표시 */}
                {isTextInput && (
                  <div
                    style={{
                      width: "100%",
                      minWidth: 0,
                      color: "var(--ink)"
                    }}
                  >

                    {/* 원본 영역 제목 */}
                    <b>직접 입력 원본</b>

                    <div
                      className="cm-muted"
                      style={{
                        fontSize: "12px",
                        marginTop: "6px",
                        marginBottom: "12px"
                      }}
                    >
                      처음 입력한 문제와 학생 답안이에요.
                    </div>

                    {/* 원본 텍스트 */}
                    <div
                      style={{
                        background: "var(--card, #FFFFFF)",
                        border: "1px solid var(--line)",
                        borderRadius: "8px",
                        padding: "14px",
                        minHeight: "220px",
                        maxHeight: "550px",
                        overflowY: "auto",
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                        fontSize: "14px",
                        lineHeight: 1.8
                      }}
                    >
                      {originalText != null && originalText !== ''
                        ? originalText
                        : (
                          <span className="cm-muted">
                            저장된 직접 입력 원본이 없어요.
                            오른쪽의 인식 결과를 확인해 주세요.
                          </span>
                        )
                      }
                    </div>

                    {/* 원본 보존 안내 */}
                    <div
                      className="cm-muted"
                      style={{
                        fontSize: "12px",
                        marginTop: "10px"
                      }}
                    >
                      인식 내용을 수정해도 최초 입력 원본은 변경되지 않아요.
                    </div>

                  </div>
                )}

                {/* 원본 파일 정보가 없는 경우 */}
                {!isTextInput
                  && !fileLoading
                  && !fileError
                  && selectedFileId == null
                  && (
                    <span>원본 파일 정보가 없어요.</span>
                  )
                }
              </div>
              {/* 문제 및 답안 영역 */}
              <div
                className="cm-col"
                style={{
                  flex: "1.15 1 420px",
                  minWidth: 0
                }}
              >
              {isEditing ? (
                <QuestionEditForm
                  key={selectedQuestion.questionId}
                  question={selectedQuestion}
                  subjectCode={recognitionResult?.subjectCode}
                  onSave={data =>
                    handleSaveQuestion(
                      data,
                      selectedQuestion.questionId
                    )
                  }
                  onCancel={handleEditCancel}
                />
              ) : (
                <>
                {/* 이미지·PDF 문항별 확인 필요 및 AI 재검사 */}
                {!isConfirmed && !isTextInput && (
                  <RecognitionRetryPanel
                    question={selectedQuestion}
                    retrying={
                      retryingQuestionId === selectedQuestion.questionId
                    }
                    disabled={
                      isEditing
                      || savingQuestion
                      || hasRetryInProgress
                      || confirming
                    }
                    error={retryError}
                    onRetry={handleRetryQuestion}
                  />
                )}
                {/* 직접 입력 문항 확인 필요 안내 */}
                {!isConfirmed
                  && isTextInput
                  && selectedQuestion.needsReview
                  && selectedQuestion.reviewedAt == null
                  && (
                    <div
                      className="cm-card"
                      style={{
                        background: 'var(--accent-soft)',
                        border: 'none',
                        marginBottom: '14px'
                      }}
                    >
                      <b>확인이 필요해요.</b>

                      <div style={{ marginTop: '6px' }}>
                        {selectedQuestion.reviewReason
                          || '문제 및 답안 내용을 확인해 주세요.'}
                      </div>

                      <div
                        className="cm-muted"
                        style={{
                          marginTop: '8px',
                          fontSize: '12px',
                          lineHeight: 1.6
                        }}
                      >
                        직접 입력한 문항은 AI 재검사 대신
                        상단의 인식 내용 수정 버튼을 이용해 주세요.
                      </div>
                    </div>
                  )
                }
                {/* 상위 공통 지문 */}
                {parentQuestion && (
                  <>
                    <b>공통 지문</b>
                    <div
                      className="cm-card"
                      style={{
                        margin: "6px 0 14px",
                        background: "var(--info-bg)",
                        border: "none",
                        whiteSpace: "pre-wrap"
                      }}
                    >
                      <MathText text={parentQuestion.questionText} />
                      {parentQuestion.passage && (
                        <>
                          {'\n\n'}
                          <MathText text={parentQuestion.passage} />
                        </>
                      )}
                    </div>
                  </>
                )}
                {/* 개별 지문 */}
                {selectedQuestion.passage && (
                  <>
                    <b>지문</b>
                    <div
                      className="cm-card"
                      style={{
                        margin: "6px 0 14px",
                        background: "var(--info-bg)",
                        border: "none",
                        whiteSpace: "pre-wrap"
                      }}
                    >
                      <MathText text={selectedQuestion.passage} />
                    </div>
                  </>
                )}
                {/* 문제 내용 */}
                <b>문제</b>
                <div
                  className="cm-card"
                  style={{
                    margin: "6px 0 14px",
                    background: "var(--info-bg)",
                    border: "none",
                    whiteSpace: "pre-wrap"
                  }}
                >
                  <MathText text={selectedQuestion.questionText} />
                </div>
                {/* 객관식 보기 */}
                {Array.isArray(choices)
                  && choices.length > 0
                  && (
                    <>
                      <b>보기</b>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "stretch",
                          gap: "8px",
                          margin: "8px 0 14px"
                        }}
                      >
                        {choices.map(choice => (
                          <div
                            key={choice.no}
                            className={
                              `cm-chip${
                                String(
                                  selectedQuestion.studentAnswer ?? ''
                                )
                                .split(',')
                                .map(value => value.trim())
                                .includes(String(choice.no))
                                  ? ' cm-on'
                                  : ''
                              }`
                            }
                            style={{
                              width: "100%",
                              boxSizing: "border-box",
                              display: "block",
                              textAlign: "left",
                              whiteSpace: "pre-wrap",
                              overflowWrap: "anywhere",
                              height: "auto",
                              padding: "12px 14px",
                              borderRadius: "12px",
                              lineHeight: 1.6
                            }}
                          >
                            {getChoiceLabel(choice.no)}
                            {' '}
                            <MathText text={choice.text} />
                          </div>
                        ))}
                      </div>
                    </>
                  )
                }
                {/* 학생 답안 및 단원 */}
                <div className="cm-row">
                  <div className="cm-col">
                    <b>내 답</b>
                    <div
                      className="cm-card"
                      style={{
                        margin: "6px 0 0",
                        padding: "12px",
                        background: isAnswerBlank
                          ? "#FFF3F3"
                          : "var(--info-bg)",
                        border: isAnswerBlank
                          ? "2px solid #D64545"
                          : "1px solid transparent",
                        color: isAnswerBlank
                          ? "#D64545"
                          : "var(--ink)",
                        borderRadius: "12px",
                        whiteSpace: "pre-wrap",
                        minHeight: "42px"
                      }}
                    >
                      {!isAnswerBlank ? (
                          selectedQuestion.questionType === 'MULTIPLE_CHOICE'
                            ? getChoiceLabel(
                                selectedQuestion.studentAnswer
                              )
                            : <MathText
                                text={selectedQuestion.studentAnswer}
                              />
                        )
                        : (
                          <span style={{
                            color: "#D64545",
                            fontWeight: 600
                          }}>
                            ⚠ 답안 없음
                          </span>
                        )
                      }
                    </div>
                  </div>
                  <div className="cm-col">
                    <b>단원 (자동 분류)</b>
                    <input
                      className="cm-input"
                      disabled
                      style={{ marginTop: "6px" }}
                      value={
                        [
                          SUBJECT_NAMES[
                            recognitionResult?.subjectCode
                          ],
                          selectedQuestion.unitName
                        ]
                        .filter(Boolean)
                        .join(' > ')
                        || '미분류'
                      }
                    />
                  </div>
                </div>
                {/* 수학 풀이 과정 */}
                {recognitionResult?.subjectCode === 'MATH'
                  && (
                    <div style={{ marginTop: "16px" }}>
                      <b>학생 풀이 과정</b>
                      <div
                        className="cm-card"
                        style={{
                          margin: "6px 0 14px",
                          background: "var(--info-bg)",
                          border: "none",
                          whiteSpace: "pre-wrap",
                          minHeight: "70px"
                        }}
                      >
                        <MathText
                          text={
                            selectedQuestion.studentSolution
                            || (
                              selectedQuestion.solutionStatus === 'UNREADABLE'
                                ? '풀이 과정을 정확하게 읽지 못했어요.'
                                : '작성된 풀이 과정이 없어요.'
                            )
                          }
                        />
                      </div>
                    </div>
                  )
                }
                </>
              )}
              </div>
            </div>
          </div>
          {/* 채점 상태 및 오류 안내 */}
          {!grading && (gradingMessage || gradingError) && (
            <div
              className="cm-card"
              role={gradingError ? 'alert' : 'status'}
              aria-live="polite"
              style={{ marginTop: '14px' }}
            >
              {gradingError && (
                <p style={{ color: '#D64545' }}>
                  {gradingError}
                </p>
              )}

              {gradingMessage && (
                <p className="cm-muted">
                  {gradingMessage}
                </p>
              )}
            </div>
          )}
          {/* 예상 채점 크레딧 안내 */}
          <div
            className="cm-card"
            style={{
              marginTop: '14px',
              lineHeight: 1.8
            }}
          >

            <strong>
              {isGraded ? '채점 완료' : '채점 크레딧 안내'}
            </strong>

            {isGraded ? (

              <>
                <div>
                  이미 채점이 완료된 문제예요.
                </div>

                <div className="cm-muted">
                  추가 크레딧 차감 없이 기존 결과를 확인할 수 있어요.
                </div>

                <div
                  style={{
                    fontSize: '18px',
                    fontWeight: 700,
                    marginTop: '8px'
                  }}
                >
                  추가 비용: 0C
                </div>
              </>

            ) : gradingCheckStatus === 'CHECKING' ? (

              <p className="cm-muted">
                기존 채점 결과를 확인하고 있어요.
              </p>

            ) : gradingCheckStatus === 'ERROR' ? (

              <p className="cm-muted">
                채점 상태를 확인하지 못했어요. 새로고침해 주세요.
              </p>

            ) : creditPolicy ? (

              <>
                <div>
                  보유 AI 크레딧:{" "}
                  {creditPolicy.remainingCredits.toLocaleString()}C
                </div>

                <div>
                  채점 대상: {questionCount}문항
                </div>

                <div>
                  기본 비용 {creditPolicy.gradingBaseCredits}C
                  {" + "}
                  {questionCount}문항 ×{" "}
                  {creditPolicy.gradingQuestionCredits}C
                </div>

                <div
                  style={{
                    fontSize: '18px',
                    fontWeight: 700,
                    marginTop: '8px'
                  }}
                >
                  예상 채점 비용:{" "}
                  {requiredGradingCredits?.toLocaleString()}C
                </div>

                {insufficientGradingCredits > 0 && (
                  <p style={{ color: '#D64545' }}>
                    새로 채점하려면{" "}
                    {insufficientGradingCredits.toLocaleString()}C가
                    더 필요해요.
                  </p>
                )}

              </>

            ) : (

              <p className="cm-muted">
                {creditError || '크레딧 정보를 불러오는 중이에요.'}
              </p>

            )}

          </div>
          {/* 하단 버튼 */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
              marginTop: "14px"
            }}
          >
            <button
              className="cm-btn cm-btn-outline"
              onClick={handleBack}
              disabled={
                grading
                || isEditing
                || savingQuestion
                || retryingQuestionId !== null
                || confirming
              }
            >
              이전
            </button>
            <button
              className="cm-btn cm-primary"
              onClick={handleGrading}
              disabled={
                gradingCheckStatus === 'CHECKING'
                || gradingCheckStatus === 'ERROR'
                || grading
                || isEditing
                || savingQuestion
                || hasRetryInProgress
                || confirming
              }
            >
              {isGraded
                ? '채점 결과 보기 →'
                : gradingCheckStatus === 'CHECKING'
                  ? '채점 상태 확인 중...'
                  : gradingCheckStatus === 'ERROR'
                    ? '채점 상태 확인 실패'
                    : grading
                      ? 'AI 채점 중...'
                : confirming
                ? '확인 처리 중...'
                : isConfirmed && gradingError && !gradingMessage
                  ? '다시 채점하기'
                : isConfirmed && (gradingMessage || gradingError)
                  ? '채점 상태 확인'
                : isConfirmed
                  ? requiredGradingCredits !== null
                    ? `${requiredGradingCredits}C 사용하고 채점하기`
                    : `채점하기 (${questionCount}문제)`
                  : `인식 결과 확인하기 (${questionCount}문제)`
              }
            </button>
          </div>
        </>
      )}
      {/* 인식 문항이 없는 경우 */}
      {!loading && !error && status !== 'PAYMENT_PENDING' && !selectedQuestion && (
        <div
          className="cm-card"
          style={{
            textAlign: "center",
            padding: "30px"
          }}
        >
          <h3>인식된 문제가 없어요.</h3>
          <button
            className="cm-btn cm-btn-outline"
            onClick={handleBack}
          >
            이전
          </button>
        </div>
      )}
      {/* AI 개별 문항 재검사 로딩 */}
      {retryingQuestionId !== null && (
        <AiWaiting
          title="AI가 문제를 다시 확인하고 있어요"
          desc="원본 문제와 인식된 내용을 비교하고 있어요."
          steps={[
            "재검사 대상 문항 확인",
            "문제 및 답안 재인식",
            "재검사 결과 반영"
          ]}
          estSec={AI_WAIT_SECONDS.RETRY + AI_WAIT_BUFFER}
          variant="overlay"
          jeongsi={kind === "jeongsi"}
        />
      )}
      {/* AI 문제 채점 로딩 */}
      {grading && (
        <AiWaiting
          title="AI가 문제를 채점하고 있어요"
          desc="학생 답안과 풀이 과정을 분석하고 있어요."
          steps={[
            "문제 및 학생 답안 확인",
            "문항별 정답 및 풀이 분석",
            "채점 결과 정리"
          ]}
          estSec={AI_WAIT_SECONDS.GRADING + AI_WAIT_BUFFER}
          variant="overlay"
          jeongsi={kind === "jeongsi"}
          delayMs={300}
          startedAt={gradingStartedAtRef.current}
        />
      )}
      {/* 이용 방법 팝업 */}
      {modal === 'GuideModal' && (
        <GuideModal
          onClose={() => setModal(null)}
        />
      )}
      {/* 인식 결과 최종 확인 팝업 */}
      {modal === 'RecognitionConfirmModal'
        && !isConfirmed
        && (
          <RecognitionConfirmModal
            questions={questions}
            inputType={inputType}
            onConfirm={handleConfirmRecognition}
            onClose={() => {
              if (!confirming) {
                setModal(null);
              }
            }}
          />
        )
      }
    </>
  );
}
