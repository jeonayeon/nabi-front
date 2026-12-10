import { useState, useRef } from 'react';
import MathText from './MathText';

// ========================================
// 1. 객관식 보기 데이터 변환
// ========================================

function parseChoices(value) {

  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value;
  }

  try {

    const result = JSON.parse(value);

    return Array.isArray(result) ? result : [];

  } catch {

    return [];
  }
}


// ========================================
// 2. 객관식 보기 번호 변환
// ========================================

function getChoiceLabel(no) {

  const labels = [
    '①', '②', '③', '④', '⑤',
    '⑥', '⑦', '⑧', '⑨', '⑩'
  ];

  return labels[Number(no) - 1] || `${no}.`;
}


// ========================================
// 3. 문항 수정 컴포넌트
// ========================================

export default function QuestionEditForm({

  question,
  subjectCode,
  onSave,
  onCancel

}) {

  // ========================================
  // 4. 수정 데이터 상태 관리
  // ========================================

  const [form, setForm] = useState({

    questionText: question.questionText ?? '',

    passage: question.passage ?? '',

    choices: parseChoices(question.choices).map(
      choice => ({ ...choice })
    ),

    studentAnswer: question.studentAnswer ?? '',

    studentSolution: question.studentSolution ?? ''

  });


  // 저장 중 상태
  const [saving, setSaving] = useState(false);

  // 중복 저장 요청 방지
  const saveLockRef = useRef(false);

  // 오류 메시지
  const [error, setError] = useState('');


  // 문항 유형 확인
  const isGroup =
    question.questionType === 'GROUP';

  const isMultipleChoice =
    question.questionType === 'MULTIPLE_CHOICE';

  const isMath = subjectCode === 'MATH';


  // ========================================
  // 5. 일반 입력값 변경
  // ========================================

  const handleChange = (field, value) => {

    setForm(prev => ({

      ...prev,

      [field]: value

    }));

  };


  // ========================================
  // 6. 객관식 보기 내용 변경
  // ========================================

  const handleChoiceChange = (index, value) => {

    setForm(prev => ({

      ...prev,

      choices: prev.choices.map(
        (choice, i) =>

          i === index

            ? {
                ...choice,
                text: value
              }

            : choice
      )

    }));

  };


  // ========================================
  // 7. 수정 데이터 검증
  // ========================================

  const validateForm = () => {

    // 문제 내용 확인
    if (!form.questionText.trim()) {

      return '문제 내용을 입력해 주세요.';
    }


    // 객관식 보기 확인
    if (
      !isGroup
      && isMultipleChoice
      && form.choices.length < 2
    ) {

      return '객관식 보기는 2개 이상이어야 해요.';
    }


    // 객관식 보기 내용 확인
    if (
      !isGroup
      && form.choices.some(
        choice => !choice.text?.trim()
      )
    ) {

      return '보기 내용을 비워둘 수 없어요.';
    }


    // 객관식 답안 번호 확인
    if (
      !isGroup
      && isMultipleChoice
      && form.studentAnswer.trim()
    ) {

      const validAnswer = form.choices.some(

        choice =>
          String(choice.no)
          === form.studentAnswer.trim()

      );

      if (!validAnswer) {

        return '존재하는 보기 번호를 선택해 주세요.';
      }
    }

    return null;
  };


  // ========================================
  // 8. 수정 내용 저장
  // ========================================

  const handleSave = async () => {

    // 중복 저장 요청 방지
    if (saving || saveLockRef.current) {
      return;
    }

    setError('');


    const validationError = validateForm();

    if (validationError) {

      setError(validationError);

      return;
    }


    // 백엔드 요청 데이터
    const requestData = {

      questionText: form.questionText.trim(),

      passage: form.passage.trim() || null,

      choices:
        !isGroup && form.choices.length > 0
          ? form.choices
          : null,

      studentAnswer:
        !isGroup
          ? form.studentAnswer.trim() || null
          : null,

      studentSolution:
        isMath && !isGroup
          ? form.studentSolution.trim() || null
          : null

    };


    try {
      // 저장 요청 잠금 설정
      saveLockRef.current = true;
      setSaving(true);
      await onSave(requestData);
    } catch (err) {

        // 민감한 요청 데이터 및 인증 정보 출력 방지
        console.error('문항 수정 실패', {
          status: err.response?.status,
          code: err.code
        });

        setError(
          err.response?.data?.message
          || '수정 내용을 저장하지 못했어요.'
        );


      } finally {

        // 저장 요청 잠금 해제
        saveLockRef.current = false;

        setSaving(false);

    }

  };

  // ========================================
  // 9. 수정 화면 출력
  // ========================================

  return (

    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    }}>


      {/* 수정 안내 */}
      <div
        className="cm-card"
        style={{
          background: 'var(--accent-soft)',
          border: 'none',
          margin: 0
        }}
      >

        <b>인식 내용을 수정하고 있어요.</b>

        <p
          className="cm-muted"
          style={{ margin: '6px 0 0' }}
        >
          원본과 다르게 인식된 문제, 답안 및
          풀이 내용을 수정해 주세요.
        </p>

      </div>


      {/* 문제 내용 */}
      <div>

        <b>
          {isGroup ? '공통 지문 제목 및 안내' : '문제 내용'}
        </b>

        <textarea
          className="cm-input"
          rows={4}
          disabled={saving}
          value={form.questionText}

          onChange={event =>
            handleChange(
              'questionText',
              event.target.value
            )
          }

          style={{
            marginTop: '6px',
            width: '100%',
            resize: 'vertical'
          }}
        />


        {/* 문제 수식 미리보기 */}
        <div
          className="cm-card"
          style={{
            marginTop: '8px',
            background: 'var(--info-bg)',
            border: 'none'
          }}
        >

          <span
            className="cm-muted"
            style={{ fontSize: '12px' }}
          >
            미리보기
          </span>

          <div style={{ marginTop: '6px' }}>

            <MathText text={form.questionText} />

          </div>

        </div>

      </div>


      {/* 지문 수정 */}
      <div>

        <b>
          {isGroup ? '공통 지문' : '지문 (선택)'}
        </b>

        <textarea
          className="cm-input"
          rows={4}
          disabled={saving}
          value={form.passage}
          placeholder="지문이 있는 경우 입력해 주세요."

          onChange={event =>
            handleChange(
              'passage',
              event.target.value
            )
          }

          style={{
            marginTop: '6px',
            width: '100%',
            resize: 'vertical'
          }}
        />

      </div>


      {/* 객관식 보기 수정 */}
      {!isGroup && form.choices.length > 0 && (

        <div>

          <b>보기</b>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            marginTop: '8px'
          }}>

            {form.choices.map((choice, index) => (

              <div
                key={choice.no}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}
              >

                <span style={{ fontWeight: 700 }}>

                  {getChoiceLabel(choice.no)}

                </span>

                <input
                  className="cm-input"
                  disabled={saving}
                  value={choice.text ?? ''}

                  onChange={event =>
                    handleChoiceChange(
                      index,
                      event.target.value
                    )
                  }

                  style={{
                    flex: 1,
                    minWidth: 0
                  }}
                />

              </div>

            ))}

          </div>

        </div>

      )}


      {/* 학생 답안 수정 */}
      {!isGroup && (

        <div>

          <b>내 답</b>

          {isMultipleChoice ? (

            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              marginTop: '8px'
            }}>

              {form.choices.map(choice => (

                <button
                  type="button"
                  key={choice.no}
                  disabled={saving}

                  className={
                    `cm-chip${
                      form.studentAnswer === String(choice.no)
                        ? ' cm-on'
                        : ''
                    }`
                  }

                  aria-pressed={
                    form.studentAnswer === String(choice.no)
                  }

                  onClick={() =>
                    handleChange(
                      'studentAnswer',
                      String(choice.no)
                    )
                  }

                  style={{ cursor: 'pointer' }}
                >

                  {getChoiceLabel(choice.no)}

                </button>

              ))}


              {/* 미작성 답안 선택 */}
              <button
                type="button"
                disabled={saving}

                className={
                  `cm-chip${
                    form.studentAnswer === ''
                      ? ' cm-on'
                      : ''
                  }`
                }

                onClick={() =>
                  handleChange('studentAnswer', '')
                }
              >

                미작성

              </button>

            </div>

          ) : (

            <textarea
              className="cm-input"
              disabled={saving}
              value={form.studentAnswer}
              rows={3}
              placeholder="학생이 작성한 답안을 입력해 주세요."

              onChange={event =>
                handleChange(
                  'studentAnswer',
                  event.target.value
                )
              }

              style={{
                marginTop: '6px',
                width: '100%',
                resize: 'vertical'
              }}
            />

          )}

        </div>

      )}


      {/* 수학 풀이 과정 수정 */}
      {isMath && !isGroup && (

        <div>

          <b>학생 풀이 과정</b>

          <textarea
            className="cm-input"
            rows={6}
            disabled={saving}
            value={form.studentSolution}

            onChange={event =>
              handleChange(
                'studentSolution',
                event.target.value
              )
            }

            style={{
              width: '100%',
              marginTop: '6px',
              resize: 'vertical'
            }}
          />


          {/* 풀이 수식 미리보기 */}
          <div
            className="cm-card"
            style={{
              marginTop: '8px',
              background: 'var(--info-bg)',
              border: 'none'
            }}
          >

            <span
              className="cm-muted"
              style={{ fontSize: '12px' }}
            >
              풀이 미리보기
            </span>

            <div style={{ marginTop: '6px' }}>

              <MathText
                text={
                  form.studentSolution
                  || '작성된 풀이 과정이 없어요.'
                }
              />

            </div>

          </div>

        </div>

      )}


      {/* 수정 실패 안내 */}
      {error && (

        <div
          role="alert"
          style={{
            color: '#D64545',
            fontSize: '14px'
          }}
        >

          {error}

        </div>

      )}


      {/* 수정 버튼 */}
      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '10px'
      }}>

        <button
          type="button"
          className="cm-btn cm-btn-outline"
          disabled={saving}
          onClick={onCancel}
        >

          취소

        </button>


        <button
          type="button"
          className="cm-btn cm-primary"
          disabled={saving}
          onClick={handleSave}
        >

          {
            saving
              ? '저장 중...'
              : '수정 내용 저장'
          }

        </button>

      </div>

    </div>

  );
}
