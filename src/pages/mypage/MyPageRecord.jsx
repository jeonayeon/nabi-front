import { useState, useEffect, useRef } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import { useSearchParams, useNavigate } from 'react-router-dom';
import AiWaiting from '../../components/common/AiWaiting'; // [학생부 로딩] 추가: AI 기다리는 동안 보여 주는 공통 로딩창

/**
 * 학생부 기록 (?tab=CREATIVE/SUBJECT/BEHAVIOR)
 * URL: /mypage/record
 * 정의서: 아연_마이페이지 탭
 */

// 주소의 tab 값에 따라 현재 화면을 결정함
const RECORD_TABS = ['CREATIVE', 'SUBJECT', 'BEHAVIOR'];

const TAB_LABEL = { CREATIVE: '창의적 체험활동', SUBJECT: '교과 세특', BEHAVIOR: '행동특성 및 종합의견' };

const TAB_HINT = { CREATIVE: '자율·자치 · 동아리 · 진로', SUBJECT: '과목별 세부능력 및 특기사항', BEHAVIOR: '행동특성 및 종합의견' };

const TAB_EMPTY = {
  CREATIVE: '아직 기록이 없어요 · 학생부 PDF를 올리거나 직접 추가해 주세요',
  SUBJECT: '아직 기록이 없어요 · 학생부 PDF를 올리거나 직접 추가해 주세요',
  BEHAVIOR: '아직 기록이 없어요 · 행동특성 및 종합의견은 보통 학년말에 채워져요',
};

const CREATIVE_AREAS = ['자율·자치활동', '동아리활동', '진로활동']; // 창체 영역 (파이썬과 같은 이름)

const LI_LIST = [
  { no: "1", title: "학생부 PDF 올리기", desc: "정부24·나이스에서 받은 PDF를 올리면 항목이 채워져요." },
  { no: "2", title: "항목 고치기", desc: "원문을 고치거나 빠진 항목을 직접 추가해요." },
  { no: "3", title: "상담에 쓰기", desc: "학생부종합 상담에서 이 기록을 읽어요." },
];

// 카드 왼쪽 태그 · 제목
const tagText = (it) =>
  it.tab === 'CREATIVE' ? (it.area ?? '').replace('활동', '')
  : it.tab === 'SUBJECT' ? (splitPeriod(it.gradePeriod).sem ? `${splitPeriod(it.gradePeriod).sem}학기` : '세특')
  : '종합의견';

const titleText = (it) =>
  it.tab === 'CREATIVE' ? (it.title || it.area)
  : it.tab === 'SUBJECT' ? it.area
  : `${it.gradePeriod} 행동특성`;


// 학생부의 학년·학기 정보를 분리하는 함수
// "고1 2학기" → {grade: '1', sem: '2'}
const splitPeriod = (gp) => ({
  grade: gp?.match(/고(\d)/)?.[1] ?? '1',
  sem: gp?.match(/(\d)학기/)?.[1] ?? ''
});

// 학생부의 학년·학기 정보를 합치는 함수
// {grade: '1', sem: '2} → "고1 2학기"
const joinPeriod = (grade, sem) => `고${grade}${sem ? ` ${sem}학기` : ''}`;

// 2026.12.09. 형식으로 변경
const dateText = (d) => ( d ? String(d).slice(0, 10).replaceAll('-','.') : '');


/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 학생부 기록, 이렇게 써요 이 화면에 */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>학생부 기록, 이렇게 써요</h2>
          <p className="cm-muted cm-small">이 화면에서 할 수 있는 일 3가지예요.</p>
          <ol className="cm-stack cm-s12" style={{ listStyle: "none", padding: "0px", margin: "14px 0px 0px" }}>
            {LI_LIST.map((it, i) => (
              <li key={i} className="cm-row cm-nowrap" style={{ alignItems: "flex-start" }}>
                <span className="cs-step-title" style={{ margin: "0px" }}>
                  <span className="cs-no">{it.no}</span>
                </span>
                <div>
                  <b>{it.title}</b>
                  <div className="cm-small cm-muted">{it.desc}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="cm-tiny cm-muted" style={{ marginTop: "12px" }}>안내는 페이지 맨 위 [이용 방법]으로 언제든 다시 볼 수 있어요.</p>
        </div>
        <div className="cm-modal-foot">
          <label className="cm-check cm-grow">
            <input type="checkbox" />
            다시 보지 않기
          </label>
          <button className="cm-btn cm-dark" type="button" onClick={onClose}>시작하기</button>
        </div>
      </section>
    </div>
    </>
  );
}

// 팝업: 학생부 파일 바꾸기 새 파일을 올리면 아래 학생부 항목이 새 파일 기준으로
// Props - 부모 컴포넌트에서 전달 받은 값 사용
// file - 현재 등록된 학생부 파일 정보, counts - 학생부에 등록된 항목 개수 등의 정보, onDone - 파일 변경 작업 끝났을 때 실행할 함수
function PopupModal({ file, counts, onDone, onClose }) {
  const [token, setToken] = useAtom(tokenAtom);
  const fileRef = useRef(); // 파일 선택 input 직접 조작하기 위한 변수, 화면에 숨겨진 input 클릭할때 사용
  const [loading, setLoading] = useState(false); // true → 읽는중 : 파일 선택 불가, 드래그 처리 불가, 취소 버튼 비활성화, 올리기 비활성화, 읽는 중이라는 안내문구
  const [msg, setMsg] = useState(''); // 안내 문구
  const [pick, setPick] = useState(null); // 사용자가 새로 선택한 파일 저장하는 상태

  // 파일 고르기(클릭, 끌어다 놓기 둘 다)
  const choose = (f) => {
    if(!f) return;
    if(f.type !== 'application/pdf') { setMsg('PDF 파일만 올릴 수 있어요'); return; }
    // [학생부 용량] 추가: 서버 한도(30MB)보다 크면 올리기 전에 막기
    if(f.size > 30 * 1024 * 1024) { setMsg('30MB 이하 PDF만 올릴 수 있어요'); return; }
    setPick(f);
    setMsg('')
  };

  // 파일 올리기 → 스프링 → 파이썬이 PDF 글자 읽고 항목으로 나눔 → 저장된 개수 돌려줌
  const upload = () => {
    if(!pick || loading) return; // 중복 클릭 방지
    const formData = new FormData();
    formData.append('file', pick);
    setLoading(true);
    setMsg('');

    kaxios(token, setToken).post('/mypage/record/upload', formData)
      .then((res) => onDone(`학생부 항목 ${res.data}개를 채웠어요`))
      .catch((err) => {
        console.log('학생부 올리기 오류', err);
        // [학생부 용량] 수정: 용량 초과(413)는 따로 안내
        setMsg(err.response?.status === 413
          ? '파일이 너무 커요 · 30MB 이하 PDF만 올릴 수 있어요'
          : '학생부 파일을 읽지 못했어요 · 학생부 PDF가 맞는지 확인하고 다시 올려 주세요');
      }).finally(() => setLoading(false));
  };

  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="학생부 파일 바꾸기" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>{file ? '학생부 파일 바꾸기' : '학생부 파일 올리기'}</h2>
            <p className="cm-desc">
              {file
                ? '새 파일을 올리면 아래 학생부 항목이 새 파일 기준으로 다시 채워져요'
                : 'PDF를 올리면 학생부 항목이 자동으로 채워져요'}</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button"
            onClick={onClose} disabled={loading}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack cm-s12">
            {file && (
              <div className="cm-field">
                <span className="cm-label">지금 쓰는 파일</span>
                <div className="cm-kv-box">
                  <span>
                    <b>{file.fileName}</b>
                    <br />
                    <span className="cm-tiny cm-muted">
                      {dateText(file.createdAt)} 올림 · 교과 세특 {counts.SUBJECT}개 · 창체 {counts.CREATIVE}개 · 행동특성 {counts.BEHAVIOR}개로 읽었어요</span>
                  </span>
                </div>
              </div>
            )}
            <div className="cm-field">
              <span className="cm-label">{file ? '새 파일' : '파일'}</span>
              <div>
                {/* PDF 파일 올리는 영역 */}
                <div className="cm-dropzone" role="button" tabIndex="0"
                  // 파일을 읽는 중이면 기본 커서, 아니면 클릭 가능한 손 모양
                  style={{cursor: loading ? 'default' : 'pointer'}}
                  // 파일 올리는 영역 클릭 시 실행
                  onClick={() => {
                    // loading이 false일 때만 파일 선택 창 열기
                    // <input type="file" /> - 기본 파일 선택 버튼
                    // → 디자인 자유롭게 변경하기 어려움 → 실제 input 숨기고 디자인 영역 클릭하면 선택 창 열리도록 만듦
                    if(!loading) fileRef.current?.click(); }} // loading이 false면 실행 → 숨겨져 있던 선택 창 열림
                    // 파일 드래그해서 영역 위에 올렸을 때
                    onDragOver={(e) => e.preventDefault()}
                    // 드래그한 파일을 영역에 놓았을 때
                    onDrop={(e) => {
                      e.preventDefault(); // 브라우저의 기본 파일 열기 동작 방지
                      // 파일 읽는 중 아니라면 첫 번째 파일 선택 → 많이 올려도 첫번째만
                      if(!loading) choose(e.dataTransfer.files[0]); }}>
                  <div>
                    {/* 선택한 파일 있으면 파일명 표시, 없으면 기본 안내 문구 */}
                    <b>{pick ? pick.name : 'PDF 올리기 또는 끌어다 놓기'}</b>
                    <div className="cm-small cm-muted">
                      {/* 파일 읽는 중인지에 따라 안내 문구 변경 */}
                      {loading ? '읽는 중 · 창을 닫지 마세요' : '정부24·나이스에서 받은 학생부 PDF'}</div>
                    {/* [학생부 개인정보] 추가: 개인정보는 가리고 분석한다는 안내 */}
                    <div className="cm-tiny cm-muted">이름·주민번호·주소·연락처 등 인적사항은 지우고 분석해요</div>
                  </div>
                </div>
                {/* 실제 파일 선택을 담당하는 input
                  accept : PDF 파일만 선택하도록 제한, hidden : 화면에서 보이지 않게 숨김
                  type='file' : 파일 선택 input, ref={fileRef} : 위의 클릭 영역에서 이 input을 사용할 수 있도록 연결 */}
                <input accept=".pdf" hidden type="file" ref={fileRef}
                  // 파일 선택 끝났을 때 실행
                  onChange={(e) => {
                    choose(e.target.files[0]); // 선택한 파일 choose 함수에 전달
                    e.target.value = ''; // 같은 파일 다시 선택해도 onChange 실행되도록 초기화
                  }} />
              </div>
            </div>
            {/* 오류나 안내 메시지가 있는 경우 */}
            {msg
              // msg에 내용 있으면 해당 메시지 출력
              ? <p className="cm-tiny" style={{ color: 'var(--cm-pt-d)' }}>{msg}</p>
              // msg 없으면 기본 안내 문구 출력
                            : <p className="cm-tiny cm-muted">직접 넣은 항목은 남지만, 새 파일에 같은 학년·같은 항목이 있으면 새 파일 내용으로 바뀌어요</p>
            }
          </div>
        </div>
        {/* 모달 하단 버튼 영역 */}
        <div className="cm-modal-foot">
          {/* 모달 닫기 함수 실행, 파일 읽는 중에 취소 불가능 */}
          <button className="cm-btn" type="button" onClick={onClose} disabled={loading}>취소</button>
          {/* PDF 업로드 함수 실행, 파일 없거나 읽는 중이면 비활성화
            !pick || loading - 하나라도 참이면 버튼 비활성화 */}
          <button className="cm-btn cm-dark" type="button" onClick={upload} disabled={!pick || loading}>
            {loading ? '읽는 중...' : file ? '바꾸기' : '올리기'}</button>
        </div>
      </section>
    </div>
    {/* [학생부 로딩] 추가: 파일을 읽는 동안(loading) 화면 전체를 덮는 로딩창
          - 팝업보다 위에 뜸 (로딩창 z-index 2000 > 팝업 100)
          - 30초 기준으로 단계 문구가 넘어가고, 마지막 단계는 끝날 때까지 머묾 */}
    {loading && (
      <AiWaiting
        variant="overlay"
        title="AI가 학생부를 읽고 있어요"
        desc="사진으로 된 PDF는 1~2분 걸릴 수 있어요 · 창을 닫지 마세요"
        steps={["PDF 파일 확인", "학생부 글자 읽기 (인적사항 쪽 제외)", "교과 세특 · 창체 · 행동특성 나누기", "학생부 항목 저장"]}
        estSec={60}
      />
    )}
    </>
  );
}

/* 팝업: 학생부 기록을 모두 지울까요? ✕ 올린 학생부 파일과 모든 항목(고친 내 */
function PopupModal2({ onClose, onDone }) {
  const [token, setToken] = useAtom(tokenAtom);

  // 전체 삭제 → 끝나면 부모의 done 실행 (팝업 닫기, 완료 문구, 다시 불러오기)
  const removeAll = () => {
    kaxios(token, setToken).post("/mypage/record/delete")
      .then(() => onDone('학생부 기록을 모두 지웠어요'))
      .catch((err) => console.log('학생부 전체 삭제 오류', err))
  };

  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="학생부 기록을 모두 지울까요?" aria-modal="true" className="cm-modal cm-sm" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>학생부 기록을 모두 지울까요?</h2>
            <p className="cm-desc">올린 PDF와 직접 넣은 항목까지 전부 지워져요</p>
          </div>
        </div>
        <div className="cm-modal-body">
          <p className="cm-small">지운 기록은 되돌릴 수 없고, 학생부종합 상담에서도 더 이상 쓸 수 없어요.</p>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn cm-sm" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-sm cm-primary" type="button" onClick={removeAll}>모두 지우기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 학생부 항목 직접 추가 */
function AddModal({ tab, onClose, onDone }) {
  const [token, setToken] = useAtom(tokenAtom);
  const [msg, setMsg] = useState(''); // 안내 문구
  // 입력 칸 값 - 창체는 첫 영역, 세특은 1학기로 시작
  const [form, setForm] = useState({
    area: tab === 'CREATIVE' ? CREATIVE_AREAS[0] : '',
    title: '',
    grade: '1',
    sem: tab === 'SUBJECT' ? '1' : '',
    originText: '',
  });
  const changeForm = (key, value) => setForm({ ...form, [key]: value });

  // 저장 → 끝나면 부모의 done 실행 (팝업 닫기, 완료 문구, 다시 불러오기)
  const save = () => {
    if (!form.originText.trim()) { setMsg('내용을 입력해 주세요'); return; }
    if (tab === 'SUBJECT' && !form.area.trim()) { setMsg('과목명을 입력해 주세요'); return; }
    kaxios(token, setToken).post('/mypage/record/item/write', {
      tab,
      area: tab === 'BEHAVIOR' ? null : form.area.trim(),
      title: tab === 'CREATIVE' ? (form.title.trim() || null) : null,
      gradePeriod: joinPeriod(form.grade, tab === 'SUBJECT' ? form.sem : ''),
      originText: form.originText.trim(),
    })
      .then(() => onDone('항목을 추가했어요'))
      .catch((err) => {
        console.log('학생부 항목 추가 오류', err);
        setMsg('저장하지 못했어요');
      });
  };

  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="학생부 항목 직접 추가" aria-modal="true" className="cm-modal" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>{TAB_LABEL[tab]} 직접 추가</h2>
            <p className="cm-desc">파일에서 빠진 항목을 직접 넣어요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack cm-s12">
            <div className="cm-form-grid cm-g3">
              {/* 창체일 때만 */}
              {tab === 'CREATIVE' && (
                <div className="cm-field">
                  <label>영역</label>
                  <select className="cm-input" value={form.area}
                    onChange={(e) => changeForm('area', e.target.value)}>
                    {CREATIVE_AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
              )}
              {/* 세특일 때만 */}
              {tab === 'SUBJECT' && (
                <div className="cm-field">
                  <label>과목명</label>
                  <input className="cm-input" placeholder="예: 수학Ⅰ" value={form.area}
                    onChange={(e) => changeForm('area', e.target.value)} />
                </div>
              )}
              {/* 모든 탭 */}
              <div className="cm-field">
                <label>학년</label>
                <select className="cm-input" value={form.grade}
                  onChange={(e) => changeForm('grade', e.target.value)}>
                  <option value="1">고1</option>
                  <option value="2">고2</option>
                  <option value="3">고3</option>
                </select>
              </div>
              {/* 세특일 때만 */}
              {tab === 'SUBJECT' && (
                <div className="cm-field">
                  <label>학기</label>
                  <select className="cm-input" value={form.sem}
                    onChange={(e) => changeForm('sem', e.target.value)}>
                    <option value="1">1학기</option>
                    <option value="2">2학기</option>
                  </select>
                </div>
              )}
            </div>
            {/* 창체일 때만 */}
            {tab === 'CREATIVE' && (
              <div className="cm-field">
                <label>활동 이름</label>
                <input className="cm-input" placeholder="예: 코딩 동아리" value={form.title}
                  onChange={(e) => changeForm('title', e.target.value)} />
              </div>
            )}
            {/* 모든 탭 */}
            <div className="cm-field">
              <label>학생부 원문</label>
              <textarea className="cm-input" style={{ minHeight: "140px" }} value={form.originText}
                onChange={(e) => changeForm('originText', e.target.value)} />
            </div>
            {msg && <p className="cm-tiny" style={{ color: 'var(--cm-pt-d)' }}>{msg}</p>}
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn cm-sm" type="button" onClick={onClose}>취소</button>
          <button className="cm-btn cm-sm cm-primary" type="button" onClick={save}>저장</button>
        </div>
      </section>
    </div>
    </>
  );
}

// 부모 컴포넌트
export default function MyPageRecord() {
  const [token, setToken] = useAtom(tokenAtom);

  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // 열린 팝업 이름 - 부모가 자식을 실행

  // 현재 주소(URL)에 들어 있는 쿼리 파라미터를 가져오는 코드
  // useSearchParams - URL에 붙어 있는 ? 뒤의 값을 읽거나 변경 가능 ?view=subject
  // params - URL에 들어 있는 값 읽을 때 사용
  const [params] = useSearchParams();

  // params.get('view') - URL에서 view라는 이름의 값을 가져옴 → SUBJECT, BEHAVIOR, null
  // ?tab=CREATIVE | SUBJECT | BEHAVIOR (없거나 이상하면 창체)
  // URL에 따라 다른 화면 보여주기 위해서 사용
  const tab = RECORD_TABS.includes(params.get('tab')) ? params.get('tab') : 'CREATIVE';

  // 전체 항목
  const [items, setItems] = useState([]);
  // 올린 파일 정보
  const [file, setFile] = useState(null);
  // 처음 불러오기 끝났는지
  const [loaded, setLoaded] = useState(false);
  // 완료 문구
  const [toast, setToast] = useState('');
  // 수정 중인 항목 id
  const [editId, setEditId] = useState(null);
  // 수정 칸의 값
  const [form, setForm] = useState({});
  // 삭제 확인 중인 항목 id
  const [delId, setDelId] = useState(null);
  // 수정 칸 안내 문구
  const [msg, setMsg] = useState('');

  // 원문 펼친 항목 {itemId: true}
  const [openText, setOpenText] = useState({});
  // 학년 접기/펼치지 {'고2':true} - 처음엔 첫 학년만 열림
  const [openGrade, setOpenGrade] = useState({});

  // 항목 + 파일 정보 같이 불러오기
  const loadAll = () => {
    const api = kaxios(token, setToken);
    Promise.all([api.get('/mypage/record/list'), api.get('/mypage/record/file')])
      .then(([list, f]) => {
        setItems(list.data ?? []);
        setFile(f.data || null); // 파일 없으면 빈 응답 → null
      }).catch((err) => console.log("학생부 불러오기 오류", err))
      .finally(() => setLoaded(true));
  };

  useEffect(() => {
    if(!token) return;
    loadAll();
  }, [token])

  // 완료 문구 2.5초 뒤에 사라짐
  useEffect(() => {
    if(!toast) return;
    const t =setTimeout(() => setToast(''), 2500);
    return() => clearTimeout(t);
  }, [toast])

  // 탭 바꾸면 열려있던 수정칸, 삭제 확인 닫기
  useEffect(() => {
    setEditId(null); setDelId(null); setMsg('');
    setOpenGrade({}); setOpenText({});
  }, [tab]);

  // 탭별 개수
  const counts = RECORD_TABS.reduce((acc, t) =>
    ({...acc, [t]: items.filter((it) => it.tab === t).length}), {});

  // 1. 현재 탭에 해당하는 항목만 가져오기 - filter : 조건에 맞는 것, true만 남기는 함수
  const tabItems = items.filter((it) => it.tab === tab);
  // 2. 정렬 - sort : 배열의 요소들을 원하는 순서로 정렬
  // 결과가 음수면 a 먼저, 양수면 b 먼저, 0이면 순서 바꾸지 않음
  tabItems.sort((a,b) => {
    // 학년별 정렬
    const gradeSort = (a.gradePeriod ?? '').localeCompare(b.gradePeriod ?? '');

    if(gradeSort !== 0) {
      return gradeSort;
    }
    // 창체라면 자율 → 동아리 → 진로 순서로 정렬
    if(tab === 'CREATIVE') {
      const areaSort = CREATIVE_AREAS.indexOf(a.area) - CREATIVE_AREAS.indexOf(b.area);

      if(areaSort !== 0) {
        return areaSort;
      }
    }
    // 마지막으로 항목 Id 순서로 정렬
    return a.itemId - b.itemId;
  });

  // 3. 학년별로 그룹 만들기
  const groups = {};

  tabItems.forEach((it) => { // 하나씩 꺼내서 그룹 만들기 → reduce()와 동일한 기능
    const grade = (it.gradePeriod ?? '').slice(0,2) || '학년 없음';

    // groups[grade]가 없으면 빈 배열 만들기
    if(!groups[grade]) {
      groups[grade] = [];
    }
    // 이미 있으면 기존 배열에 항목 추가, push - 배열 마지막에 데이터 넣는 기능
    groups[grade].push(it);
  });

  // 팝업 일 끝나면 → 닫고 다시 불러오기
  const done = (text) => {
    setModal(null);
    setToast(text);
    loadAll();
  };

  // 수정 시작 - 그 항목 값으로 수정 칸 채우기
  const startEdit = (it) => {
    const p = splitPeriod(it.gradePeriod);
    setEditId(it.itemId);
    setDelId(null);
    setMsg('');
    setForm({
      area: it.area ?? '',
      title: it.title ?? '',
      grade: p.grade,
      sem: tab === 'SUBJECT' ? (p.sem || '1') : '',
      originText: it.originText ?? ''
    });
  };
  const changeForm = (key, value) => setForm({...form, [key]:value});

  // 수정 저장
  const save =() => {
    if(!form.originText.trim()) { setMsg('내용을 입력해 주세요'); return; }
    if(tab === 'SUBJECT' && !form.area.trim()) { setMsg('과목명을 입력해 주세요'); return; }

    const body = {
      tab,
      area: tab === 'BEHAVIOR' ? null : form.area.trim(),
      title: tab === 'CREATIVE' ? (form.title.trim() || null) : null,
      gradePeriod: joinPeriod(form.grade, tab === 'SUBJECT' ? form.sem : ''),
      originText: form.originText.trim()
    };

    kaxios(token, setToken).post(`/mypage/record/item/modify/${editId}`, body)
      .then(() => {
        setToast('항목을 수정했어요');
        setEditId(null);
        loadAll();
      }).catch((err) => {
        console.log('학생부 항목 수정 오류', err);
        setMsg('저장하지 못했어요');
      });
  };

  // 항목 하나 삭제
  const remove = (itemId) => {
    kaxios(token, setToken).post(`/mypage/record/item/delete/${itemId}`)
      .then(() => {
        setToast('항목을 삭제했어요');
        setDelId(null);
        loadAll();
      }).catch((err) => console.log("학생부 항목 삭제 오류", err));
  };

  // 수정 칸 (항목 카드 안에서 수정할 때)
  const editForm = (
    <>
      <div className="cm-form-grid cm-g3">
        {/* 창체일 때만 */}
        {tab === 'CREATIVE' && (
          <div className="cm-field">
            <label>영역</label>
            <select className="cm-input"
              value={form.area} onChange={(e) => changeForm('area', e.target.value)}>
                 {CREATIVE_AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
        )}

        {/* 세특일 때만 */}
        {tab === 'SUBJECT' && (
          <div className="cm-field">
            <label>과목명</label>
            <input className="cm-input" placeholder="예: 수학Ⅰ" value={form.area}
              onChange={(e) => changeForm('area', e.target.value)}/>
          </div>
        )}

        {/* 모든 탭 */}
        <div className="cm-field">
          <label>학년</label>
          <select className="cm-input" value={form.grade}
            onChange={(e) => changeForm('grade', e.target.value)}>
            <option value="1">고1</option>
            <option value="2">고2</option>
            <option value="3">고3</option>
          </select>
        </div>

        {/* 세특일 때만 */}
        {tab === 'SUBJECT' && (
          <div className="cm-field">
            <label>학기</label>
            <select className="cm-input" value={form.sem}
              onChange={(e) => changeForm('sem', e.target.value)}>
              <option value="1">1학기</option>
              <option value="2">2학기</option>
            </select>
          </div>
        )}
      </div>

      {/* 창체일 때만 */}
      {tab === 'CREATIVE' && (
        <div className="cm-field">
          <label>활동 이름</label>
          <input className="cm-input" placeholder="예: 코딩 동아리" value={form.title}
            onChange={(e) => changeForm('title', e.target.value)}/>
        </div>
      )}

      {/* 모든 탭 */}
      <div className="cm-field">
        <label>학생부 원문</label>
        <textarea className="cm-input" style={{ minHeight: "120px" }} value={form.originText}
          onChange={(e) => changeForm('originText', e.target.value)}/>
      </div>
      <div className="cm-between">
        <span className="cm-tiny" style={{ color: 'var(--cm-pt-d)' }}>{msg}</span>
        <div className="cm-row">
          <button className="cm-btn cm-sm" type="button"
            onClick={() => { setEditId(null); setMsg(''); }}>취소</button>
          <button className="cm-btn cm-sm cm-dark" type="button"
            onClick={save}>저장</button>
        </div>
      </div>
    </>
  );


  return (
    <>
      <div className="cm-stack cm-s24">
        <div className="cm-page-head" style={{ marginBottom: "0px" }}>
          <div className="cm-crumb">마이페이지</div>
          <div className="cm-ph-title">
            <span className="cm-ph-icon">
              <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                <path className="cm-i-fill" d="M14 3v5h5" />
                <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8 13h8M8 17h5" />
              </svg>
            </span>
            <h1>학생부 기록</h1>
            <button className="cm-guide-btn" data-page="RECORD" type="button"
              onClick={() => setModal('GuideModal')}>
              <b>?</b>
              {' '}이용 방법
            </button>
          </div>
          <p className="cm-ph-desc">2022 개정 학생부 항목별로 정리해 두면 학생부종합 상담에 쓰여요</p>
        </div>

        {/* 학생부 파일 */}
        <section className="cm-card cm-shadow cm-between">
          <div className="cm-grow">
            <h2 className="cm-sec-title" style={{ marginBottom: "2px" }}>학생부 파일</h2>
            <p className="cm-small">
              {!loaded ? '...' : file ? `${file.fileName} · ${dateText(file.createdAt)} 올림` : '아직 올린 파일이 없어요'}</p>
            <p className="cm-tiny cm-muted">
              정부24나 나이스에서 받은 PDF를 그대로 올리면 아래 항목이 자동으로 채워져요
            </p>
          </div>
          <div className="cm-row">
            <button className="cm-btn cm-sm cm-primary" type="button"
              onClick={() => setModal('PopupModal')}>{file ? '새 파일로 바꾸기' : 'PDF 올리기'}</button>
            <button className="cm-btn cm-danger cm-sm" type="button"
              onClick={() => setModal('PopupModal2')}>전체 삭제</button>
          </div>
        </section>

        <div>
          {/* 탭 */}
          <div className="cm-ptabs" role="tablist">
            {RECORD_TABS.map((t) => (
              <button key={t} onClick={() => navigate(`/mypage/record?tab=${t}`)}
                className={`cm-ptab${t === tab ? ' cm-on' : ''}`}
                aria-selected={t === tab} role="tab" type="button">
                {TAB_LABEL[t]}
                <span className="cm-n">{counts[t]}</span>
              </button>
            ))}
          </div>

          {/* 항목 목록 카드 - 테두리 있는 큰 상자 하나 */}
          {loaded && tabItems.length === 0 ? (
            // 항목이 하나도 없을 때
            <>
              <div className="cm-empty-box">{TAB_EMPTY[tab]}</div>
              <div className="cm-between" style={{ padding: "12px 18px" }}>
                <span className="cm-tiny cm-muted">파일에서 빠진 항목이 있나요? 직접 넣을 수 있어요</span>
                <button className="cm-btn cm-sm" type="button"
                  onClick={() => setModal('AddModal')}>+ 직접 추가</button>
              </div>
            </>
          ) : (
            // 항목 목록 카드
            <section className="cm-card cm-strong cm-flat">
              {/* 학년 묶음마다 반복 (고1 → 고2 → 고3) */}
              {Object.entries(groups).map(([grade, list], idx) => {
                // 누른 적 없으면 첫 학년만 열림
                const isOpen = openGrade[grade] ?? idx === 0;
                return (
                  <div key={grade}>
                    {/* 학년 머리줄 - 누르면 접기/펼치기 */}
                    <div className="cm-between"
                      style={{ padding: "12px 18px", borderBottom: "1px solid var(--cm-line)", cursor: "pointer" }}
                      onClick={() => setOpenGrade({ ...openGrade, [grade]: !isOpen })}>
                      <b className="cm-hand" style={{ fontSize: "22px" }}>{grade}</b>
                      <span className="cm-row" style={{ gap: "10px" }}>
                        <span className="cm-tiny cm-muted">{TAB_HINT[tab]} · {list.length}개</span>
                        {/* 접기/펼치기 - 포인트 색 + 화살표 (열리면 위, 닫히면 아래) */}
                        <span className="cm-small" style={{ color: "var(--cm-pt-d)", fontWeight: 600, whiteSpace: "nowrap" }}>
                          {isOpen ? '접기' : '펼치기'}
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                            style={{ marginLeft: "4px", verticalAlign: "-1px", transform: isOpen ? "rotate(180deg)" : "none" }}
                            aria-hidden="true">
                            <path d="M6 9l6 6 6-6" />
                          </svg>
                        </span>
                      </span>
                    </div>

                    {/* 열려 있을 때만 그 학년 항목 한 줄씩 */}
                    {isOpen && list.map((it) => (
                      // 한 줄 = 왼쪽 90px 태그 칸 + 오른쪽 내용 칸 (grid 2칸), 줄 사이 점선
                      <div key={it.itemId}
                        style={{ padding: "14px 18px", borderBottom: "1px dashed var(--cm-line)", display: "grid", gridTemplateColumns: "90px minmax(0px, 1fr)", gap: "12px" }}>

                        {/* 왼쪽: 태그 - 창체는 영역, 세특은 학기, 행특은 "종합의견" */}
                        <span>
                          <span className="cm-tag">{tagText(it)}</span>
                        </span>

                        {/* 오른쪽: 내용 칸 - 위에서 아래로 쌓임 (간격 8px) */}
                        <div className="cm-stack cm-s8">
                          {/* 윗줄: 왼쪽 제목·부가정보 / 오른쪽 버튼 */}
                          <div className="cm-between">
                            <span>
                              <b>{titleText(it)}</b>{' '}
                              <span className="cm-tiny cm-muted">
                                · {it.gradePeriod} · {it.recordFileId ? '파일에서 읽음' : '직접 입력'}{editId === it.itemId ? ' · 수정 중' : ''}</span>
                            </span>

                            {/* 수정 중이 아닐 때만 버튼 / 삭제 누르면 확인으로 바뀜 */}
                            {editId !== it.itemId && (
                              delId === it.itemId ? (
                                <div className="ex-del-ask">
                                  <span>이 항목을 삭제해요</span>
                                  <button className="ex-del-link" type="button"
                                    onClick={() => setDelId(null)}>취소</button>
                                  <button className="ex-del-link ex-del-ok" type="button"
                                    onClick={() => remove(it.itemId)}>삭제</button>
                                </div>
                              ) : (
                                <span className="cm-row">
                                  <button className="cm-btn cm-xs" type="button"
                                    onClick={() => startEdit(it)}>수정</button>
                                  <button className="cm-btn cm-xs cm-danger" type="button"
                                    onClick={() => {setDelId(it.itemId); setEditId(null); }}>삭제</button>
                                </span>
                              )
                            )}
                          </div>

                          {/* 수정 중이면 수정 칸, 아니면 원문 (3줄까지만, 길면 전체 보기) */}
                          {editId === it.itemId ? editForm : (
                            <div style={{ background: "var(--cm-soft)", padding: "8px 12px", borderRadius: "4px" }}>
                              <p className={`cm-small${openText[it.itemId] ? '' : ' my-clamp'}`}
                                style={{ whiteSpace: "pre-wrap" }}>
                                {it.originText}</p>
                              {it.originText?.length > 150 && (
                                <button className="cm-ulink cm-tiny" type="button" style={{ marginTop: "4px" }}
                                  onClick={() => setOpenText({ ...openText, [it.itemId]: !openText[it.itemId] })}>
                                  {openText[it.itemId] ? '접기' : '전체 보기'}</button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}

              {/* 맨 아래 : 직접 추가 버튼 → 추가 팝업 열기 */}
              <div className="cm-between" style={{ padding: "12px 18px" }}>
                <span className="cm-tiny cm-muted">파일에서 빠진 항목이 있나요? 직접 넣을 수 있어요</span>
                <button className="cm-btn cm-sm" type="button"
                  onClick={() => setModal('AddModal')}>+ 직접 추가</button>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* 팝업 - modal 값이 이름과 같을 때만 화면에 나옴 */}
      {modal === 'GuideModal' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'PopupModal' && <PopupModal file={file} counts={counts} onClose={() => setModal(null)} onDone={done} />}
      {modal === 'PopupModal2' && <PopupModal2 onClose={() => setModal(null)} onDone={done} />}
      {/* 항목 추가 모달 */}
      {modal === 'AddModal' && <AddModal tab={tab} onClose={() => setModal(null)} onDone={done} />}
      {/* 완료 문구 */}
      {toast && <div className='my-toast'>✓ {toast}</div>}
    </>
  );
}