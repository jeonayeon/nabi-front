import { showCreditShort } from '../../config';
import { useState, useId, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import axiosInstance from '../../api/axiosInstance';

import ProblemHead from './ProblemHead';

import { getProblemCreditPolicy } from '../../api/problemCreditApi';
import { getCurrentMembership } from '../../api/membershipApi';
import {
  getOutstandingRecognition,
  getRecognitionStatus
} from '../../api/recognitionApi';

/**
 * 사진·PDF 업로드 / 직접 입력 (PRB-02 · SCH-02 · GEN-02)
 * URL: /problems/jeongsi/upload/:studyDayId, /problems/naesin/upload/:studyDayId, /problems/general/upload
 * 정의서: 용택_문제풀이 탭
 * kind('naesin' | 'jeongsi' | 'general')는 App.jsx 라우트에서 넘겨줘요. 머리는 ProblemHead.jsx 공통.
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
const TAB_LIST = [
  { on: true, tab: "① 업로드" },
  { on: false, tab: "② 인식 확인" },
  { on: false, tab: "③ 결과" },
];

const CHIP_LIST = [
  { code: "KOREAN", chip: "국어" },
  { code: "MATH", chip: "수학" },
  { code: "ENGLISH", chip: "영어" },
];

// 프론트엔드 유형을 백엔드 유형으로 변환
const LEARNING_TYPE = {
  general: "GENERAL",
  jeongsi: "JEONGSI",
  naesin: "NAESIN",
};

// 서버에서 조회한 작업의 학습 유형으로 화면 이동
const RECOGNITION_KIND = {
  GENERAL: 'general',
  JEONGSI: 'jeongsi',
  NAESIN: 'naesin'
};

const OUTSTANDING_STATUSES = ['PENDING', 'PROCESSING', 'PAYMENT_PENDING'];


// 직접 입력 최대 글자 수
const MAX_TEXT_LENGTH = 20000;

// 허용 이미지 형식
const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
];

// 허용 PDF 형식
const PDF_TYPE = "application/pdf";

const STEPS_LIST = [
  { no: "1", title: "과목 고르고 문제 올리기", desc: "과목을 고른 뒤 문제 사진·PDF를 올리거나 문제를 직접 붙여 넣어요." },
  { no: "2", title: "인식 결과 확인", desc: "AI가 읽은 문제와 내 답을 확인하고, 틀리게 읽힌 부분은 고쳐요." },
  { no: "3", title: "채점 결과 보기", desc: "채점 결과와 풀이를 보고, 틀린 문제는 오답노트에 저장돼요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 문제풀이, 이렇게 써요 이 화면에서  */
function GuideModal({ onClose }) {
  return (
    <Modal>
      <div className="cm-dialog-bg cm-show">
        <div className="cm-dialog" style={{ width: "560px" }}>
          <span className="cm-modal-close" onClick={onClose}>✕</span>
          <span className="gd-badge">처음 오셨나요? · 페이지 안내</span>
          <h2 className="gd-title">문제풀이, 이렇게 써요</h2>
          <p className="gd-sub">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="gd-steps">
            {STEPS_LIST.map((it, i) => (
              <li key={i}>
                <span className="gd-no">{it.no}</span>
                <div>
                  <b>{it.title}</b>
                  <div className="gd-desc">{it.desc}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="gd-note">안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.</p>
          <div className="gd-foot">
            <label className="gd-check">
              <input type="checkbox" />
              {' '}다시 보지 않기
            </label>
            <button className="cm-btn cm-primary" onClick={onClose}>시작하기</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function ProblemUpload({ kind = 'naesin' }) {
  // 페이지 이동
  const navigate = useNavigate();

  // URL에서 학습 ID 가져오기
  const { studyDayId } = useParams();

  const location = useLocation();

  // 파일 선택 input 참조
  const fileInputId = useId();

  // 열린 팝업 관리
  const [modal, setModal] = useState(null);

  // 선택한 과목
  const [subjectCode, setSubjectCode] = useState(() => {

    const rawSubject = location.state?.subjectCode;

    // 기존 과목 코드를 DB 과목 코드로 변환
    const requestedSubject = ({
      KOR: "KOREAN",
      ENG: "ENGLISH"
    })[rawSubject] ?? rawSubject;

    if (
      kind !== 'general' &&
      String(location.state?.studyId) === String(studyDayId) &&
      ['KOREAN', 'ENGLISH', 'MATH'].includes(requestedSubject)
    ) {
      return requestedSubject;
    }

    return 'MATH';

  });

  // 선택한 파일 목록
  const [files, setFiles] = useState([]);

  // 이미지 미리보기 URL 목록
  const [previews, setPreviews] = useState([]);

  // 직접 입력한 문제 내용
  const [problemText, setProblemText] = useState("");

  // 오류 메시지
  const [errorMessage, setErrorMessage] = useState("");

  // 문제풀이 크레딧 정책
  const [creditPolicy, setCreditPolicy] = useState(null);
  const [uploadLimits, setUploadLimits] = useState(null);

  // 크레딧 정책 조회 오류
  const [creditError, setCreditError] = useState("");

  // 크레딧 정보 다시 조회
  const [creditReload, setCreditReload] = useState(0);

  // 회원별 미완료 인식 작업 조회
  const [outstandingJob, setOutstandingJob] = useState(null);
  const [outstandingLoading, setOutstandingLoading] = useState(true);
  const [outstandingError, setOutstandingError] = useState('');
  const [outstandingReload, setOutstandingReload] = useState(0);

  // 업로드 진행 상태
  const [isUploading, setIsUploading] = useState(false);

  // AI 인식 로딩 최초 시작 시간
  const recognitionStartedAtRef = useRef(null);

  // 중복 업로드 요청 방지
  const uploadLockRef = useRef(false);

  // 드래그 상태
  const [isDragging, setIsDragging] = useState(false);

  // 백엔드에 전달할 학습 유형
  const learningType = LEARNING_TYPE[kind];

  // 정시·수시 학습 ID
  const studyId =
    kind === "general" ? null : studyDayId;

  // 직접 입력 글자 수
  const textLength = Array.from(problemText).length;

  // 직접 입력 최대 글자 수 초과 여부
  const isTextLimitExceeded = textLength > MAX_TEXT_LENGTH;

  // 입력 유형 자동 판별
  const inputType =
    files.length > 0
      ? files[0].type === PDF_TYPE
        ? "PDF"
        : "IMAGE"
      : problemText.trim()
        ? "TEXT"
        : "";

  // 회원별 이미지/PDF 제한. PDF의 실제 총 페이지는 서버에서 검증한다.
  const imageLimit = uploadLimits?.imageUploadLimit ?? 0;
  const pdfLimit = uploadLimits?.pdfPageLimit ?? 0;
  const MAX_FILE_COUNT = inputType === "PDF" ? pdfLimit : imageLimit;
  const maxSizeMb = uploadLimits?.imageSizeLimit ?? 0;
  const MAX_FILE_SIZE = maxSizeMb * 1024 * 1024;

  // ========================================
  // 문제풀이 크레딧 정책 및 잔액 조회
  // ========================================

  useEffect(() => {

    const controller = new AbortController();

    setCreditError("");
    setUploadLimits(null);

    const loadCreditPolicy = async () => {

      try {

        // 같은 정책 조회 API를 사용해 실제 회원 한도와 가격을 함께 반영
        const membership = await getCurrentMembership();
        if (controller.signal.aborted) return;
        const result = await getProblemCreditPolicy(controller.signal);
        const valid = [membership?.imageUploadLimit, membership?.pdfPageLimit,
          membership?.imageSizeLimit].every(v => Number.isInteger(v) && v > 0 && v <= 10);
        if (!valid) throw new Error("업로드 정책을 확인할 수 없습니다.");

        if (!controller.signal.aborted) {

          setCreditPolicy(result);
          setUploadLimits(membership);
        }

      } catch (error) {

        if (controller.signal.aborted) {
          return;
        }

        setCreditPolicy(null);
        setUploadLimits(null);

        setCreditError(
          "크레딧 정보를 불러오지 못했습니다."
        );
      }
    };

    loadCreditPolicy();

    return () => {
      controller.abort();
    };

  }, [creditReload]);

  // ========================================
  // 미완료 인식 작업 조회 (AI 호출 및 크레딧 차감 없음)
  // ========================================
  useEffect(() => {
    const controller = new AbortController();

    setOutstandingLoading(true);
    setOutstandingError('');
    setOutstandingJob(null);

    const loadOutstanding = async () => {
      try {
        // 기존 회원별 미완료 인식 작업 조회 API
        const job = await getOutstandingRecognition(controller.signal);
        if (controller.signal.aborted) return;
        if (job == null) return;

        if (!Number.isSafeInteger(job.submissionId) || job.submissionId <= 0) {
          throw new Error('기존 제출 정보를 확인할 수 없어요.');
        }

        // 작업의 실제 상태, 문항 수, 학습 유형을 조회
        const detail = await getRecognitionStatus(
          job.submissionId, controller.signal
        );
        if (controller.signal.aborted) return;

        if (!detail || detail.submissionId !== job.submissionId
          || !RECOGNITION_KIND[detail.learningType]) {
          throw new Error('기존 인식 작업의 학습 정보를 확인할 수 없어요.');
        }

        if (![...OUTSTANDING_STATUSES, 'SUCCESS', 'NOT_REQUIRED', 'FAILED']
          .includes(detail.status)) {
          throw new Error('기존 인식 작업의 상태를 확인할 수 없어요.');
        }

        // 조회 도중 결제가 완료되더라도 기존 결과로 이동할 수 있도록 표시
        if (detail.status !== 'FAILED') {
          setOutstandingJob(detail);
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        setOutstandingError(
          '미완료 인식 작업을 확인하지 못했어요. 다시 조회해 주세요.'
        );
      } finally {
        if (!controller.signal.aborted) setOutstandingLoading(false);
      }
    };

    loadOutstanding();
    return () => controller.abort();
  }, [kind, studyId, location.key, outstandingReload]);

  const hasOutstandingJob = OUTSTANDING_STATUSES.includes(outstandingJob?.status);

  const refreshOutstanding = () => {
    if (uploadLockRef.current) return;
    setOutstandingLoading(true);
    setOutstandingError('');
    setOutstandingJob(null);
    setOutstandingReload(prev => prev + 1);
    setCreditReload(prev => prev + 1);
  };

  const handleResumeRecognition = () => {
    if (uploadLockRef.current || outstandingLoading || !outstandingJob) return;

    const targetKind = RECOGNITION_KIND[outstandingJob.learningType];
    if (!targetKind) return;

    // 신규 업로드나 인식 API 호출 없이 기존 제출로 이동
    navigate(
      `/problems/${targetKind}/recognition/${outstandingJob.submissionId}`
    );
  };

  // ========================================
  // 1. 이미지 미리보기 생성
  // ========================================
  useEffect(() => {

    const nextPreviews = files.map((file) => {

      if (IMAGE_TYPES.includes(file.type)) {
        return URL.createObjectURL(file);
      }

      return null;
    });

    setPreviews(nextPreviews);

    // 기존 미리보기 메모리 정리
    return () => {

      nextPreviews.forEach((url) => {

        if (url) {
          URL.revokeObjectURL(url);
        }
      });
    };

  }, [files]);


  // ========================================
  // 2. 파일 선택 버튼
  // ========================================



  // ========================================
  // 3. 파일 형식 확인
  // ========================================
  const getFileType = (file) => {

    const fileName = file.name.toLowerCase();

    const isImage =
      IMAGE_TYPES.includes(file.type) &&
      (
        fileName.endsWith(".jpg") ||
        fileName.endsWith(".jpeg") ||
        fileName.endsWith(".png")
      );

    const isPdf =
      file.type === PDF_TYPE &&
      fileName.endsWith(".pdf");

    if (isImage) {
      return "IMAGE";
    }

    if (isPdf) {
      return "PDF";
    }

    return null;
  };


  // ========================================
  // 4. 파일 추가 및 유효성 검증
  // ========================================
  const addFiles = (selectedFiles) => {

    if (isUploading || !uploadLimits) {
      return;
    }

    setErrorMessage("");

    const newFiles = Array.from(selectedFiles);

    if (newFiles.length === 0) {
      return;
    }

    // 직접 입력과 파일 업로드 동시 사용 방지
    if (problemText.trim()) {

      setErrorMessage(
        "직접 입력한 문제를 지운 후 파일을 선택해 주세요."
      );

      return;
    }

    // 최대 파일 개수 검증
    const candidateType = getFileType(files[0] || newFiles[0]);
    const candidateLimit = candidateType === "PDF" ? pdfLimit : imageLimit;
    if (files.length + newFiles.length > candidateLimit) {

      setErrorMessage(
        `파일은 최대 ${candidateLimit}개까지 업로드할 수 있습니다.`
      );

      return;
    }

    const nextFiles = [...files];

    for (const file of newFiles) {

      // 빈 파일 검증
      if (file.size === 0) {

        setErrorMessage(
          "빈 파일은 업로드할 수 없습니다."
        );

        return;
      }

      // 개별 파일 용량 검증
      if (file.size > MAX_FILE_SIZE) {

        setErrorMessage(
          `${file.name}: 파일 용량은 ${maxSizeMb}MB를 초과할 수 없습니다.`
        );

        return;
      }

      // 파일 형식 검증
      const fileType = getFileType(file);

      if (!fileType) {

        setErrorMessage(
          "JPG, JPEG, PNG, PDF 파일만 업로드할 수 있습니다."
        );

        return;
      }

      // 이미지와 PDF 혼합 업로드 방지
      if (nextFiles.length > 0) {

        const existingType = getFileType(nextFiles[0]);

        if (existingType !== fileType) {

          setErrorMessage(
            "이미지와 PDF는 동시에 업로드할 수 없습니다."
          );

          return;
        }
      }

      // 동일 파일 중복 선택 방지 (기초 검증)
      const isDuplicate = nextFiles.some(
        (existingFile) =>

          existingFile.name === file.name &&
          existingFile.size === file.size &&
          existingFile.lastModified === file.lastModified
      );

      if (isDuplicate) {

        setErrorMessage(
          "이미 선택한 파일입니다."
        );

        return;
      }

      nextFiles.push(file);
    }

    setFiles(nextFiles);
  };


  // ========================================
  // 5. 파일 선택창에서 파일 등록
  // ========================================
  const handleFileChange = (e) => {

    addFiles(e.target.files);

    // 같은 파일을 다시 선택할 수 있도록 초기화
    e.target.value = "";

  };


  // ========================================
  // 6. 드래그 앤 드롭
  // ========================================
  const handleDragOver = (e) => {

    e.preventDefault();
    if (isUploading) {
      e.dataTransfer.dropEffect = "none";
      return;
    }
    setIsDragging(true);

  };

  const handleDragLeave = (e) => {

    e.preventDefault();
    setIsDragging(false);

  };

  const handleDrop = (e) => {

    e.preventDefault();
    setIsDragging(false);

    addFiles(e.dataTransfer.files);

  };


  // ========================================
  // 7. 선택한 파일 삭제
  // ========================================
  const handleRemoveFile = (index) => {

    setFiles((prev) =>
      prev.filter((_, i) => i !== index)
    );

    setErrorMessage("");

  };


  // ========================================
  // 8. 직접 입력 변경
  // ========================================
  const handleTextChange = (e) => {
    // 업로드 진행 중 입력값 변경 방지
    if (uploadLockRef.current || files.length > 0) {
      return;
    }
    const nextText = e.target.value;
    // 입력 내용 원본 유지
    setProblemText(nextText);
    // 최대 글자 수 검증
    if (Array.from(nextText).length > MAX_TEXT_LENGTH) {
      setErrorMessage(
        "직접 입력은 최대 20,000자까지 가능합니다."
      );
      return;
    }
    // 정상 입력 시 오류 메시지 초기화
    setErrorMessage("");
  };

  // ========================================
  // 9. 파일 크기 표시
  // ========================================
  const formatFileSize = (size) => {

    if (size >= 1024 * 1024) {

      return `${(size / (1024 * 1024)).toFixed(2)} MB`;

    }

    return `${(size / 1024).toFixed(1)} KB`;

  };


  // ========================================
  // 10. 업로드 버튼 활성화 조건
  // ========================================
  const hasRecognitionCredits =
  creditPolicy !== null &&
  creditPolicy.remainingCredits >=
    creditPolicy.recognitionBaseCredits;

  const canUpload =
    Boolean(uploadLimits) &&
    files.length <= MAX_FILE_COUNT &&
    files.every(file => file.size <= MAX_FILE_SIZE) &&
    !outstandingLoading &&
    !outstandingError &&
    !hasOutstandingJob &&
    Boolean(creditPolicy) &&
    !isUploading &&
    !isTextLimitExceeded &&
    Boolean(subjectCode) &&
    Boolean(learningType) &&
    Boolean(inputType) &&
    (kind === "general" || Boolean(studyId)) &&
    (
      (
        files.length > 0 &&
        !problemText.trim()
      ) ||
      (
        files.length === 0 &&
        Boolean(problemText.trim())
      )
    );

  // ========================================
  // 11. 문제 업로드 API 요청
  // ========================================
  const handleUpload = async () => {

    // 업로드 가능 여부 및 중복 요청 검증
    if (!canUpload || uploadLockRef.current) {
      return;
    }

    // 중복 요청 즉시 차단
    uploadLockRef.current = true;

    // AI 인식 로딩 최초 시작 시간 기록
    recognitionStartedAtRef.current = Date.now();

    setErrorMessage("");
    setIsUploading(true);

    try {

      // 1. FormData 생성
      const formData = new FormData();

      formData.append("subjectCode", subjectCode);
      formData.append("learningType", learningType);
      formData.append("inputType", inputType);

      // 2. 정시·수시 학습 ID
      if (learningType !== "GENERAL") {

        formData.append("studyId", studyId);

      }

      // 3. 입력 유형별 데이터 구성
      if (inputType === "TEXT") {

        // 직접 입력한 문제 및 학생 답안 원본 유지
        formData.append("problemText", problemText);

      } else {

        files.forEach((file) => {

          formData.append("files", file);

        });

      }

      // 4. 백엔드 API 요청
      const response = await axiosInstance.post(
        "/problems/upload",
        formData
      );

      // 5. 업로드 응답 데이터
      const uploadResult = response.data;

      // 5-1. HTTP 응답 상태 검증
      if (response.status !== 201) {

        throw new Error(
          "올바른 업로드 응답을 받지 못했습니다."
        );

      }

      // 5-2. 문제 제출 ID 검증
      if (
        !Number.isSafeInteger(uploadResult?.submissionId) ||
        uploadResult.submissionId <= 0
      ) {

        throw new Error(
          "문제 제출 정보를 확인할 수 없습니다."
        );

      }

      // 5-3. AI 인식 작업 ID 검증
      if (
        !Number.isSafeInteger(uploadResult?.jobId) ||
        uploadResult.jobId <= 0
      ) {

        throw new Error(
          "AI 인식 작업 정보를 확인할 수 없습니다."
        );

      }

      // 5-4. 인식 작업 상태 검증
      if (
        !["PENDING", "PROCESSING", "PAYMENT_PENDING", "SUCCESS", "FAILED"].includes(
          uploadResult.status
        )
      ) {

        throw new Error(
          "AI 인식 작업 상태가 올바르지 않습니다."
        );

      }

      // 5-5. 저장된 파일 개수 검증
      const expectedFileCount =
        inputType === "TEXT" ? 0 : files.length;

      if (uploadResult.fileCount !== expectedFileCount) {

        throw new Error(
          "업로드한 파일 정보를 확인할 수 없습니다."
        );

      }

      // 6. 인식 결과 확인 페이지 이동
      navigate(
        `/problems/${kind}/recognition/${uploadResult.submissionId}`,
        {
          state: {
            recognitionStartedAt: recognitionStartedAtRef.current
          }
        }
      );

    } catch (error) {

      const status = error.response?.status;
      const serverMessage = error.response?.data?.message;

      // 민감한 요청 데이터 및 인증 정보 출력 방지
      console.error("문제 업로드 실패", {
        status,
        code: error.code
      });

      // 프론트엔드 응답 검증 오류
      if (!error.isAxiosError) {

        setErrorMessage(
          error.message || "업로드 결과를 확인할 수 없습니다."
        );

      // 서버 응답 상태별 오류 처리
      } else if (status === 400) {

        setErrorMessage(
          (serverMessage && serverMessage !== "No message available")
            ? serverMessage
            : "파일 개수·파일 크기·PDF 합산 페이지 등 입력 제한을 확인해 주세요."
        );

      } else if (status === 401) {

        setErrorMessage(
          "인증이 필요합니다. 로그인 상태를 확인해 주세요."
        );

      } else if (status === 403) {

        setErrorMessage(
          "문제 업로드 권한이 없습니다."
        );

      } else if (status === 409) {

        setErrorMessage(
          serverMessage && serverMessage !== "No message available"
            ? serverMessage
            : "크레딧 잔액 또는 기존 인식 작업을 확인해 주세요."
        );

        // 기존 작업 충돌 또는 잔액 부족: 두 정보 모두 다시 조회
        setOutstandingLoading(true);
        setOutstandingReload(prev => prev + 1);
        setCreditReload(prev => prev + 1);

      } else if (status === 404) {

        setErrorMessage(
          "문제 업로드 API를 찾을 수 없습니다."
        );

      } else if (status === 413) {

        setErrorMessage(
          serverMessage || "파일 용량 제한을 초과했습니다."
        );

      } else if (status === 422) {

        setErrorMessage(
          serverMessage || "문제 입력 내용을 다시 확인해 주세요."
        );

      } else if (status >= 500) {

        setErrorMessage(
          "서버 오류가 발생했습니다. 다시 시도해 주세요."
        );

      } else {

        setErrorMessage(
          "문제 업로드에 실패했습니다. 서버 연결 및 로그인 상태를 확인해 주세요."
        );
      }
    } finally {
      // 중복 요청 방지 잠금 해제
      uploadLockRef.current = false;
      // 성공·실패와 관계없이 로딩 상태 해제
      setIsUploading(false);
    }
  };

  return (
    <>
      <ProblemHead
        kind={kind}
        onGuide={() => setModal('GuideModal')}
      />

      {/* 진행 단계 */}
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

      {/* 미완료 인식 작업 이어하기 */}
      {(outstandingLoading || outstandingError || outstandingJob) && (
        <div className="cm-card" style={{ marginBottom: '14px', padding: '18px' }}>
          {outstandingLoading ? (
            <p className="cm-muted">기존 인식 작업을 확인하고 있어요.</p>
          ) : outstandingError ? (
            <>
              <p role="alert" style={{ color: '#D64545' }}>
                {outstandingError}
              </p>
              <button type="button" className="cm-btn cm-btn-outline"
                disabled={isUploading} onClick={refreshOutstanding}>
                다시 조회
              </button>
            </>
          ) : outstandingJob && (
            <>
              <strong>
                {hasOutstandingJob
                  ? '미완료 인식 작업이 있어요.'
                  : '기존 인식 작업이 완료되었어요.'}
              </strong>
              <p className="cm-muted" style={{ margin: '8px 0' }}>
                {({ GENERAL: '일반 문제풀이', JEONGSI: '정시 문제풀이', NAESIN: '수시 문제풀이' })[
                  outstandingJob.learningType
                ]}
                {' · '}
                {outstandingJob.status === 'PAYMENT_PENDING'
                  ? '추가 결제 대기'
                  : hasOutstandingJob ? '인식 진행 중' : '인식 완료'}
              </p>
              {outstandingJob.status === 'PAYMENT_PENDING' && (
                <>
                  {Number.isInteger(outstandingJob.questionCount) && (
                    <div>인식된 문항: {outstandingJob.questionCount}문항</div>
                  )}
                  {creditPolicy && Number.isInteger(outstandingJob.questionCount) && (
                    <div>
                      추가 결제 비용: {' '}
                      <strong>
                        {(outstandingJob.questionCount *
                          creditPolicy.recognitionQuestionCredits).toLocaleString()}C
                      </strong>
                    </div>
                  )}
                  <p className="cm-muted">
                    기존 인식 결과를 사용하며 기본 인식 비용은 다시 차감되지 않아요.
                  </p>
                </>
              )}
              {hasOutstandingJob && (
                <p className="cm-muted">새로운 문제를 올리기 전에 기존 작업을 확인해 주세요.</p>
              )}
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: '8px', marginTop: '12px' }}>
                <button type="button" className="cm-btn cm-btn-outline"
                  onClick={refreshOutstanding} disabled={isUploading}>
                  상태 확인
                </button>
                <button type="button" className="cm-btn cm-primary"
                  onClick={handleResumeRecognition} disabled={isUploading}>
                  {hasOutstandingJob ? '인식 작업 이어하기' : '인식 결과 확인하기'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <div className="cm-card">

        {/* 과목 선택 */}
        <b>과목</b>

        <div
          style={{
            display: "flex",
            gap: "8px",
            margin: "10px 0 18px",
            flexWrap: "wrap"
          }}
        >

          {CHIP_LIST.map((it) => (

            <button
              key={it.code}
              type="button"
              className={`cm-chip${
                subjectCode === it.code ? ' cm-on' : ''
              }`}
              onClick={() => setSubjectCode(it.code)}
              disabled={isUploading}
              style={{ cursor: isUploading ? "not-allowed" : "pointer" }}
            >
              {it.chip}
            </button>

          ))}

        </div>


        {/* 파일 업로드 */}
        <b>문제 올리기</b>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}

          style={{
            border: isDragging
              ? "1.5px dashed #4477CC"
              : "1.5px dashed var(--line)",
            borderRadius: "14px",
            padding: "28px",
            textAlign: "center",
            margin: "10px 0 14px",
            background: isDragging
              ? "rgba(68, 119, 204, 0.06)"
              : "transparent"
          }}
        >

          <b>문제 사진이나 파일을 끌어다 놓으세요</b>

          <div
            className="cm-muted"
            style={{ margin: "6px 0 12px" }}
          >
            JPG · JPEG · PNG · PDF,
            {uploadLimits
              ? `이미지 최대 ${imageLimit}장 또는 PDF 합산 ${pdfLimit}페이지 · 현재 ${files.length}개`
              : "회원별 업로드 한도를 불러오는 중"}
          </div>

          <div
            className="cm-muted"
            style={{
              fontSize: "12px",
              marginBottom: "12px"
            }}
          >
            {uploadLimits
              ? `파일당 최대 ${maxSizeMb}MB · PDF 합산 최대 ${pdfLimit}페이지`
              : (creditError || "업로드 정책 확인 중...")}
          </div>

          <input
            id={fileInputId}
            accept=".jpg,.jpeg,.png,.pdf"
            multiple
            style={{ position: "absolute", width: "1px", height: "1px", opacity: 0, overflow: "hidden" }}
            disabled={isUploading || files.length >= MAX_FILE_COUNT || Boolean(problemText.trim())}
            type="file"
            onChange={handleFileChange}
          />

          <label
            htmlFor={fileInputId}
            className="cm-btn cm-btn-outline"
            aria-disabled={isUploading || files.length >= MAX_FILE_COUNT || Boolean(problemText.trim())}
            style={{ cursor: isUploading || files.length >= MAX_FILE_COUNT || problemText.trim() ? "not-allowed" : "pointer", display: "inline-flex", opacity: isUploading || files.length >= MAX_FILE_COUNT || problemText.trim() ? 0.5 : 1 }}
          >
            파일 선택
          </label>

          {/* 직접 입력 시 파일 선택 제한 안내 */}
          {problemText.trim() && (
            <div
              className="cm-muted"
              style={{
                marginTop: "10px",
                fontSize: "12px",
                color: "red"
              }}
            >
              직접 입력한 문제를 지운 후 파일을 선택해 주세요.
            </div>
          )}

        </div>


        {/* 첨부 파일 목록 */}
        {files.length > 0 && (

          <div style={{ margin: "18px 0" }}>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "12px"
              }}
            >

              <b>첨부 파일</b>

              <span className="cm-muted">
                {files.length} / {MAX_FILE_COUNT}개
              </span>

            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fill, minmax(120px, 1fr))",
                gap: "10px"
              }}
            >

              {files.map((file, index) => (

                <div
                  key={index}
                  style={{
                    border: "1px solid var(--line)",
                    borderRadius: "10px",
                    padding: "8px",
                    minWidth: 0
                  }}
                >

                  <div
                    style={{
                      position: "relative",
                      height: "120px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >

                    {/* 이미지 미리보기 */}
                    {previews[index] ? (

                      <img
                        src={previews[index]}
                        alt={file.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain"
                        }}
                      />

                    ) : (

                      <b style={{ fontSize: "24px" }}>
                        {file.type === PDF_TYPE
                          ? "PDF"
                          : "IMG"}
                      </b>

                    )}

                    {/* 파일 삭제 버튼 */}
                    <button
                      type="button"
                      aria-label={`${file.name} 삭제`}
                      onClick={() => handleRemoveFile(index)}
                      disabled={isUploading}
                      style={{
                        position: "absolute",
                        top: "0",
                        right: "0",
                        border: "none",
                        borderRadius: "50%",
                        background: "#555",
                        color: "#fff",
                        width: "24px",
                        height: "24px",
                        cursor: isUploading ? "not-allowed" : "pointer"
                      }}
                    >
                      ×
                    </button>

                  </div>

                  {/* 파일명 */}
                  <div
                    title={file.name}
                    style={{
                      marginTop: "8px",
                      fontSize: "12px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap"
                    }}
                  >
                    {file.name}
                  </div>

                  {/* 파일 용량 */}
                  <div
                    className="cm-muted"
                    style={{ fontSize: "11px" }}
                  >
                    {formatFileSize(file.size)}
                  </div>

                </div>

              ))}

              {/* 파일 추가 버튼 */}
              {files.length < MAX_FILE_COUNT && (

                <label
                  htmlFor={fileInputId}
                  aria-disabled={isUploading}
                  style={{
                    border: "1px dashed var(--line)",
                    borderRadius: "10px",
                    minHeight: "166px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    background: "transparent",
                    color: "inherit",
                    cursor: isUploading ? "not-allowed" : "pointer"
                  }}
                >

                  <div style={{ fontSize: "26px" }}>+</div>

                  <div className="cm-muted">
                    파일 추가
                  </div>

                </label>

              )}

            </div>

          </div>

        )}


        {/* 직접 입력 구분선 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            margin: "20px 0 12px"
          }}
        >

          <div
            style={{
              flex: 1,
              height: "1px",
              background: "var(--line)"
            }}
          />

          <span
            className="cm-muted"
            style={{ fontSize: "13px" }}
          >
            또는 직접 입력
          </span>

          <div
            style={{
              flex: 1,
              height: "1px",
              background: "var(--line)"
            }}
          />

        </div>


        {/* 문제 직접 입력 */}
        <textarea
          className="cm-input"
          placeholder={
            files.length > 0
              ? "첨부 파일을 삭제하면 직접 입력할 수 있습니다."
              : "문제와 학생 답안, 풀이 과정을 함께 입력해 주세요.\n\n예시)\n1. 분수 8/12를 기약분수로 나타내시오.\n학생 답안: 1/3"
          }
          rows={7}
          value={problemText}
          onChange={handleTextChange}
          disabled={isUploading || files.length > 0}
          aria-label="문제 및 학생 답안 직접 입력"
          aria-invalid={isTextLimitExceeded}
          style={{
            resize: "vertical",
            opacity: isUploading || files.length > 0 ? 0.6 : 1,
            ...(isTextLimitExceeded
              ? { borderColor: "#D64545" }
              : {})
          }}
        />

        {/* 직접 입력 안내 및 글자 수 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "8px",
            marginTop: "8px"
          }}
        >
          <span
            className="cm-muted"
            style={{ fontSize: "12px" }}
          >
            여러 문항을 한 번에 입력할 수 있어요.
          </span>

          <span
            className="cm-muted"
            style={{
              fontSize: "12px",
              fontWeight: isTextLimitExceeded ? 600 : 400,
              color: isTextLimitExceeded ? "#D64545" : undefined
            }}
          >
            {textLength.toLocaleString()} /{" "}
            {MAX_TEXT_LENGTH.toLocaleString()}자
          </span>
        </div>

        {/* 직접 입력 작성 방법 안내 */}
        {files.length === 0 && (
          <div
            className="cm-muted"
            style={{
              fontSize: "12px",
              lineHeight: 1.6,
              marginTop: "8px"
            }}
          >
            문제 번호, 학생 답안, 풀이 과정을 구분해서
            입력하면 AI가 문항별로 인식해요.
          </div>
        )}


        {/* 오류 메시지 */}
        {errorMessage && (

          <div
            role="alert"
            style={{
              color: "#D64545",
              fontSize: "13px",
              marginTop: "12px"
            }}
          >
            {errorMessage}
          </div>

        )}

      </div>


      {/* 하단 버튼 영역 */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "10px",
          marginTop: "14px",
          flexWrap: "wrap"
        }}
      >

        <div
          className="cm-muted"
          style={{
            alignSelf: "center",
            marginRight: "auto",
            fontSize: "13px",
            lineHeight: "1.8"
          }}
        >

          {creditPolicy ? (

            <>
              <div>
                보유 AI 크레딧:{" "}
                <strong>
                  {creditPolicy.remainingCredits.toLocaleString()}C
                </strong>
              </div>

              <div>
                인식 기본 {creditPolicy.recognitionBaseCredits}C
                {" · "}
                인식 완료 후 문항당{" "}
                {creditPolicy.recognitionQuestionCredits}C 추가 차감
              </div>

              <div>
                1문항 인식 기준 최소{" "}
                {creditPolicy.recognitionBaseCredits +
                  creditPolicy.recognitionQuestionCredits}C
              </div>

              {!hasRecognitionCredits && (
                <div style={{ color: "#D64545" }}>
                  AI 크레딧이 부족합니다.
                  {" "}
                  {creditPolicy.recognitionBaseCredits -
                    creditPolicy.remainingCredits}C가 더 필요합니다.
                </div>
              )}
            </>

          ) : creditError ? (

            <>
              <div style={{ color: "#D64545" }}>
                {creditError}
              </div>

              <button
                type="button"
                className="cm-btn"
                onClick={() => setCreditReload(prev => prev + 1)}
              >
                다시 조회
              </button>
            </>

          ) : (

            <div>크레딧 정보를 불러오는 중...</div>

          )}

        </div>

        <button
          type="button"
          className="cm-btn cm-primary"
          onClick={() => hasRecognitionCredits ? handleUpload() : showCreditShort(creditPolicy.recognitionBaseCredits, creditPolicy.remainingCredits)}
          disabled={!canUpload}
          style={{
            opacity: canUpload ? 1 : 0.5,
            cursor: canUpload
              ? "pointer"
              : "not-allowed"
          }}
        >
          {isUploading
            ? "업로드 중..."
            : creditPolicy
              ? `${creditPolicy.recognitionBaseCredits}C 사용하고 인식하기`
              : "인식하기"}
        </button>

      </div>


      {/* 이용 방법 모달 */}
      {modal === 'GuideModal' && (
        <GuideModal
          onClose={() => setModal(null)}
        />
      )}

    </>
  );
}
