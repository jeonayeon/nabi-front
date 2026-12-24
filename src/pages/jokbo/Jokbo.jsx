import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAtom } from 'jotai/react';
import { tokenAtom, fcmMessageAtom } from '../../atoms';
import { kaxios } from '../../config';
import JokboList from './JokboList';
import JokboOwned from './JokboOwned';
import JokboTrend from './JokboTrend';
import JokboMine from './JokboMine';
import AiWaiting from '../../components/common/AiWaiting';


/**
 * 족보 (부모) — 머리 · 탭 · 시험지 올리기 팝업을 갖고, 탭에 맞는 화면을 끼워 넣어요
 * URL: /jokbo?tab=list | owned | trend | mine
 * 정의서: 아연_족보 <Jokbo.jsx> (목록·필터는 여기서 불러 props로 넘기는 구조 — 지금은 각 화면 안 더미)
 */
const TABS = ['list', 'owned', 'trend', 'mine'];

const TAB_INFO = {
  list: { label: '족보 목록', title: '족보 목록', desc: '학생들이 올린 시험지를 검색하고 필터로 찾아서 포인트로 구매해요' },
  owned: { label: '보유 중인 족보', title: '보유 중인 족보', desc: '포인트로 구매한 족보를 확인하고 다운로드할 수 있어요' },
  trend: { label: '출제·오답 경향', title: '출제·오답 경향', desc: '같은 학교 학생들이 올린 시험지로 만든 출제 · 오답 통계예요 (최근 3년)' },
  mine: { label: '내가 올린 자료', title: '내가 올린 자료', desc: '내가 올린 시험지의 반영 상태와 적립된 포인트를 확인해요' },
};

// 시험지 올리기 선택지
const GRADE_LIST = [1, 2, 3];
const SEMESTER_LIST = [1, 2];
const EXAM_TYPE_LIST = [
  { value: 'MIDTERM', label: '중간고사' },
  { value: 'FINAL', label: '기말고사' },
];

// 연도 - 올해부터 최근 5년 (관리자 설정 '고등학교 · 최근 5년')
const THIS_YEAR = new Date().getFullYear();
const UPLOAD_YEARS = Array.from({ length: 5 }, (_, i) => THIS_YEAR - i);
const MAX_FILES = 10; // 서버와 같은 값

// 시험지 올리기 1단계 - 한 줄 = [항목 이름 | 칩들], 줄 사이 점선
const UP_ROW = {
  display: "grid", gridTemplateColumns: "52px 1fr", alignItems: "center", gap: 12,
  padding: "12px 0", borderBottom: "1px dashed var(--cm-line)",
};
const UP_LABEL = { fontSize: 14, fontWeight: 700, color: "#57534E" }; // 족보 필터 항목 이름과 같은 색
const UP_CHIPS = { display: "flex", flexWrap: "wrap", gap: 8 };

const YEAR_BTN = { height: 30 }; // 연도 칸 버튼 - 칩 높이에 맞춤 (공용 CSS는 40px)

// 문항 확인 표
const TH = { padding: "10px 10px", fontSize: 13, fontWeight: 700, textAlign: "left", color: "#57534E", whiteSpace: "nowrap" };
const TD = { padding: "8px 10px", verticalAlign: "middle" };

/* ---------- 시험지 올리기 4단계 - 문항 카드 스타일 ---------- */
// 답 번호 동그라미 - 색은 cm-chip / cm-on이 담당, 여기는 크기·모양만
const NUM = {
  width: 26, height: 26, minHeight: 26, padding: 0, borderRadius: "50%",
  fontSize: 12, flex: "none", justifyContent: "center",
};
// 잘린 이미지가 없을 때 빈 칸
const CROP_EMPTY = {
  height: 120, borderRadius: 8, border: "1px dashed var(--cm-line-d)",
  display: "flex", alignItems: "center", justifyContent: "center",
  textAlign: "center", padding: 10, fontSize: 12, color: "var(--cm-muted)",
};
const CROP_H = 200; // 잘린 이미지 최대 높이(px)

/* 잘린 문제 이미지 - 원본 쪽 사진에서 region(0~1 비율) 부분만 보여줌
   캔버스 없이 CSS로 자름: 사진을 확대해 놓고 그 영역만 창문처럼 보이게 */
function CropView({ page, region, onClick, big }) {
  // 위치가 없으면(직접 추가한 문항 등) 빈 칸 - 누르면 위치 잡기
  if(!region) return <div style={{ ...CROP_EMPTY, cursor: "pointer" }} onClick={onClick}>위치 없음<br />눌러서 문제 위치 잡기</div>;
  if(!page || !page.w) return <div style={CROP_EMPTY}>사진 불러오는 중…</div>;

  // 잘린 조각의 가로:세로 비율 (비율 좌표 × 실제 사진 크기)
  const ratio = (region.width * page.w) / (region.height * page.h);
  return (
    <div onClick={onClick}
      style={{
        position: "relative", overflow: "hidden", cursor: big ? "zoom-out" : "zoom-in",
        // 카드: 높이 CROP_H 기준 / 크게 보기: 화면 가로 90%, 세로 88% 안에 들어가는 최대 크기
        width: big ? `min(90vw, ${(88 * ratio).toFixed(2)}vh)` : `min(100%, ${Math.round(CROP_H * ratio)}px)`,
        aspectRatio: `${ratio}`,
        border: "1px solid var(--cm-line)", borderRadius: 8, background: "#fff",
      }}>
      <img src={page.url} alt="잘린 문제"
        style={{
          position: "absolute", maxWidth: "none",
          width: `${100 / region.width}%`,                 // 영역 폭이 창 폭이 되게 확대
          left: `${(-region.x / region.width) * 100}%`,    // 영역 왼쪽이 창 왼쪽에
          top: `${(-region.y / region.height) * 100}%`,    // 영역 위쪽이 창 위쪽에
        }} />
    </div>
  );
}

/* 문제 위치 직접 잡기 - 쪽을 고르고, 사진 위에서 드래그해 문제를 네모로 감싸기
   좌표는 사진 전체를 1로 본 비율(0~1) - AI가 준 region과 같은 모양이라 그대로 저장 */
function CropPicker({ photos, item, onCancel, onSave }) {
  const [page, setPage] = useState(item.page || 1);
  const [region, setRegion] = useState(item.page ? item.region : null);
  const wrapRef = useRef(null);   // 사진 영역 - 마우스 위치를 비율로 바꿀 때 기준
  const start = useRef(null);     // 드래그 시작점 (누르고 있는 동안만 값이 있음)

  // 마우스 위치 → 사진 안 비율 좌표 (사진 밖으로 나가도 0~1로 잘라 줌)
  const pos = (e) => {
    const r = wrapRef.current.getBoundingClientRect();
    const clamp = (v) => Math.min(Math.max(v, 0), 1);
    return { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) };
  };
  // 누르면 시작점 저장 / 움직이면 시작점~지금 위치로 네모 / 떼면 끝
  // setPointerCapture - 드래그 중 사진 밖으로 나가도 계속 움직임을 받음
  const down = (e) => {
    e.preventDefault();
    wrapRef.current.setPointerCapture(e.pointerId);
    start.current = pos(e);
    setRegion(null);
  };
  const move = (e) => {
    if(!start.current) return;
    const s = start.current, p = pos(e);
    setRegion({ x: Math.min(s.x, p.x), y: Math.min(s.y, p.y), width: Math.abs(p.x - s.x), height: Math.abs(p.y - s.y) });
  };
  const up = () => { start.current = null; };

  // 쪽 바꾸면 그린 네모는 지움
  const changePage = (n) => { setPage(n); setRegion(null); };

  // 너무 작은 네모(그냥 클릭)는 저장 안 됨
  const ok = region && region.width > 0.02 && region.height > 0.02;
  const r3 = (v) => Math.round(v * 1000) / 1000;
  const save = () => onSave({
    page,
    region: { x: r3(region.x), y: r3(region.y), width: r3(region.width), height: r3(region.height) },
  });

  // createPortal - 시험지 올리기 팝업 바깥(body)에 띄워서 팝업에 가려지지 않게
  return createPortal(
    <div className="cm-modal-back cm-screen jb-area" style={{ zIndex: 10000 }}>
      <section aria-modal="true" role="dialog" className="cm-modal cm-lg" style={{ width: "auto", maxWidth: "95vw" }}>
        <div className="cm-modal-head">
          <div>
            <h2>{String(item.no ?? '').trim() || '새 문항'} 위치 잡기</h2>
            <p className="cm-desc">문제를 드래그해서 네모로 감싸 주세요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onCancel}>✕</button>
        </div>
        <div className="cm-modal-body cm-stack cm-s12">
          {/* 쪽 고르기 - 사진이 한 장이면 안 보임 */}
          {photos.length > 1 && (
            <div style={UP_CHIPS}>
              {photos.map((p, i) => (
                <button key={p.url} type="button" className={`cm-chip${page === i + 1 ? ' cm-on' : ''}`}
                  onClick={() => changePage(i + 1)}>{i + 1}쪽</button>
              ))}
            </div>
          )}
          {/* 사진 + 그리는 네모 - fit-content: 칸 크기 = 사진 크기 (비율 계산 기준)
              touchAction none: 폰에서 드래그할 때 화면이 스크롤되지 않게 */}
          <div ref={wrapRef} onPointerDown={down} onPointerMove={move} onPointerUp={up}
            style={{ position: "relative", width: "fit-content", margin: "0 auto", cursor: "crosshair", touchAction: "none", userSelect: "none" }}>
            <img src={photos[page - 1].url} alt={`${page}쪽`} draggable={false}
              style={{ display: "block", maxWidth: "min(88vw, 900px)", maxHeight: "62vh", borderRadius: 8 }} />
            {region && (
              <div style={{
                position: "absolute", pointerEvents: "none",
                border: "3px solid #E5806C", background: "rgba(229,128,108,.15)", borderRadius: 4,
                left: `${region.x * 100}%`, top: `${region.y * 100}%`,
                width: `${region.width * 100}%`, height: `${region.height * 100}%`,
              }} />
            )}
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn" type="button" onClick={onCancel}>취소</button>
          <button className="cm-btn cm-primary" type="button" disabled={!ok} onClick={save}>이 위치로</button>
        </div>
      </section>
    </div>,
    document.body
  );
}

const LI_LIST = [
  { no: "1", title: "족보 찾기", desc: "학교 · 과목 · 학년으로 시험지를 찾아요." },
  { no: "2", title: "포인트로 구매", desc: "구매한 족보는 보유 중인 족보에서 다시 볼 수 있어요." },
  { no: "3", title: "시험지 올리기", desc: "우리 학교 시험지를 올리면 포인트를 받아요." },
];

/* 팝업: ✕ 처음 오셨나요? · 페이지 안내 족보, 이렇게 써요 이 화면에서 할  */
function GuideModal({ onClose }) {
  return (
    <>
    <div className="cm-modal-back cm-screen jb-area">
      <section aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-body">
          <button aria-label="닫기" className="cm-modal-x gd-x" type="button" onClick={onClose}>✕</button>
          <span className="cm-badge cm-b-mute">처음 오셨나요? · 페이지 안내</span>
          <h2 style={{ fontSize: "22px", margin: "8px 0px 2px" }}>족보, 이렇게 써요</h2>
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
          <button className="cm-btn cm-dark" type="button">시작하기</button>
        </div>
      </section>
    </div>
    </>
  );
}

/* 팝업: 시험지 올리기 - 1 정보 → 2 사진 → 3 인식 중 → 4 문항 확인 → 5 완료
   2단계에서 사진을 올리면 '작성 중(DRAFT)'으로 저장되고, 4단계 '올리기'를 눌러야 최종 등록
   등록 전에 닫거나 이전으로 가면 올린 사진·인식 결과는 서버에서 지워짐 */
function UploadModal({ onClose, onDone }) {
  const [token, setToken] = useAtom(tokenAtom);
  const navigate = useNavigate();

  // 1 정보 / 2 사진 / 3 인식 중 / 4 문항 확인 / 5 완료
  const [step, setStep] = useState(1);
  const [schoolName, setSchoolName] = useState(null);
  // [{subjectCode, name}]
  const [subjectList, setSubjectList] = useState([]);

  // 1단계 입력값
  const [form, setForm] = useState({
    subjectCode: '', grade: null, semester: null, examType: '', year: THIS_YEAR
  });
  const set = (key, value) => setForm({ ...form, [key]: value });

  // 연도 펼침
  const [yearOpen, setYearOpen] = useState(false);
  const yearRef = useRef(null); // 연도 영역 - 바깥 클릭 판단용

  // 펼쳐져 있을 때 연도 영역 바깥을 누르면 닫기
  useEffect(() => {
    if(!yearOpen) return;
    const closeYear = (e) => {
      if(yearRef.current && !yearRef.current.contains(e.target)) setYearOpen(false);
    };
    document.addEventListener('mousedown', closeYear);
    return () => document.removeEventListener('mousedown', closeYear);
  }, [yearOpen]);

  // 2단계 사진 - [{ file, url }] (url은 미리보기용, 4단계 잘린 이미지에도 그대로 씀)
  const [photos, setPhotos] = useState([]);
  const [sizes, setSizes] = useState({}); // { 사진url: {w, h} } - 실제 크기 (자르기 계산용)
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  // 3·4단계 - 올린 족보와 인식된 문항
  const [jokboId, setJokboId] = useState(null);   // 작성 중 족보 번호 (올리기 전이면 null)
  // [{key, itemId, no, type, page, region, pick, answer, needsReview, reason, badCrop}]
  // key - 화면용 구분값 (새로 추가한 문항은 itemId가 없어서)
  const [items, setItems] = useState([]);
  const [recogErr, setRecogErr] = useState('');   // 인식 실패 문구
  const [saving, setSaving] = useState(false);    // 최종 올리기 중
  const [zoom, setZoom] = useState(null);         // 크게 보는 문항 (쪽 전체 + 영역 표시)
  const [picking, setPicking] = useState(null);   // 위치 잡는 중인 문항

  // 팝업 열릴 때 - 내 학교, 과목 목록
  useEffect(() => {
    if(!token) return;
    kaxios(token, setToken).get('/jokbo/upload/info')
      .then((res) => setSchoolName(res.data.schoolName))
      .catch((e) => console.log('내 학교 불러오기 오류', e));
    // 시험 일정에서 쓰는 과목 목록 재사용
    kaxios(token, setToken).get('/mypage/subjects')
      .then((res) => setSubjectList(res.data ?? []))
      .catch((e) => console.log('과목 목록 오류', e));
  }, [token]);

  // 팝업 닫힐 때 미리보기 주소 정리
  useEffect(() => {
    return () => photos.forEach((p) => URL.revokeObjectURL(p.url));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 고른 사진의 실제 크기 재기 - 잘린 이미지 비율 계산에 필요
  useEffect(() => {
    photos.forEach((p) => {
      if(sizes[p.url]) return;
      const img = new Image();
      img.onload = () => setSizes((prev) => ({ ...prev, [p.url]: { w: img.naturalWidth, h: img.naturalHeight } }));
      img.src = p.url;
    });
  }, [photos]); // eslint-disable-line react-hooks/exhaustive-deps

  // 문항이 있는 쪽 사진 {url, w, h} - 올린 사진 순서 = 쪽 순서
  const pageOf = (it) => {
    const p = it.page ? photos[it.page - 1] : null;
    return p ? { url: p.url, ...sizes[p.url] } : null;
  };

  // 고른 과목 이름 - 서버에 이름 같이 보냄
  const subjectName = subjectList.find((s) => s.subjectCode === form.subjectCode)?.name ?? '';
  const examLabel = EXAM_TYPE_LIST.find((x) => x.value === form.examType)?.label ?? '';

  // 1단계 다 골랐는지
  const stepOne =
    schoolName && form.subjectCode && form.grade &&
    form.semester && form.examType && form.year;

  // 사진 추가 - jpg/png만, 최대 10장
  const addPhotos = (fileList) => {
    setErr('');
    const picked = Array.from(fileList);
    const ok = picked.filter((f) => ['image/jpeg', 'image/png'].includes(f.type));
    if(ok.length < picked.length) setErr('JPG, PNG 사진만 올릴 수 있어요');
    const room = MAX_FILES - photos.length;
    if(ok.length > room) setErr(`사진은 한 번에 ${MAX_FILES}장까지 올릴 수 있어요`);
    const add = ok.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) }));
    setPhotos([...photos, ...add]);
  };

  // 사진 빼기
  const removePhoto = (i) => {
    URL.revokeObjectURL(photos[i].url);
    setPhotos(photos.filter((_, idx) => idx !== i));
  };

  // 문항 인식 - 30초~1분 걸려서 제한 시간을 넉넉히
  const recognize = (id) => {
    setStep(3);
    setRecogErr('');
    kaxios(token, setToken).post(`/jokbo/recognize/${id}`, null, { timeout: 180000 })
      .then((res) => {
        // 화면용 key, 잘못 잘림 표시 붙이기
        setItems((res.data.items ?? []).map((it) => ({ ...it, key: `i${it.itemId}`, badCrop: false })));
        setStep(4);
      })
      .catch((e) => {
        console.log('문항 인식 오류', e);
        setRecogErr(typeof e.response?.data === 'string' ? e.response.data : '문항 인식에 실패했어요');
      });
  };

  // 사진 올리기 → 바로 문항 인식
  const upload = () => {
    if(uploading || photos.length === 0) return;
    setUploading(true);
    setErr('');

    const formData = new FormData();
    formData.append('subjectCode', form.subjectCode);
    formData.append('subject', subjectName);
    formData.append('grade', form.grade);
    formData.append('semester', form.semester);
    formData.append('examType', form.examType);
    formData.append('year', form.year);
    // 같은 이름으로 여러 번 → 서버 List로 받음
    photos.forEach((p) => formData.append('files', p.file));

    kaxios(token, setToken).post('/jokbo/upload', formData)
      .then((res) => {
        setJokboId(res.data.jokboId);
        recognize(res.data.jokboId);
      })
      .catch((e) => {
        console.log('시험지 올리기 오류', e);
        setErr(typeof e.response?.data === 'string' ? e.response.data : '올리지 못했어요 · 잠시 후 다시 시도해 주세요');
      })
      .finally(() => setUploading(false));
  };

  // 등록 전 작성 중 지우기 - 응답은 안 기다림 (실패해도 다음 업로드 때 서버가 정리)
  const cancelDraft = () => {
    if(!jokboId) return;
    kaxios(token, setToken).post(`/jokbo/cancel/${jokboId}`)
      .catch((e) => console.log('작성 취소 오류', e));
  };

  // 닫기 - 등록 전이면 올린 사진·인식 결과 삭제
  const close = () => {
    if(step !== 5) cancelDraft();
    onClose();
  };

  // 이전(문항 확인 → 사진) - 올린 건 지우고 사진 단계로, 고른 사진은 그대로 남아 있음
  const backToPhotos = () => {
    cancelDraft();
    setJokboId(null);
    setItems([]);
    setRecogErr('');
    setStep(2);
  };

  // 문항 하나 고치기 (key로 찾음)
  const editItem = (key, changes) =>
    setItems(items.map((it) => (it.key === key ? { ...it, ...changes } : it)));

  // 번호 동그라미 - 같은 번호 다시 누르면 선택 해제
  const toggleNum = (it, field, n) =>
    editItem(it.key, { [field]: String(it[field]) === String(n) ? null : String(n) });

  // 유형 바꾸기 - 답은 유지, 객관식으로 바꿀 때 1~5가 아닌 글 답만 비움
  const fitAnswer = (v) => (/^[1-5]$/.test(String(v ?? '').trim()) ? String(v).trim() : null);
  const changeType = (it, type) =>
    editItem(it.key, type === 'CHOICE'
      ? { type, pick: fitAnswer(it.pick), answer: fitAnswer(it.answer) }
      : { type });

  // 위치 잡기 끝 - 고른 쪽 · 네모를 그 문항에 넣음
  const savePick = ({ page, region }) => {
    editItem(picking.key, { page, region });
    setPicking(null);
  };

  // 문항 빼기 - 문항이 아닌 걸 잡았을 때
  const removeItem = (key) => setItems(items.filter((it) => it.key !== key));

  // 문항 추가 - AI가 빠뜨린 문항, 추가하자마자 위치 잡기 창을 띄움
  const addItem = () => {
    // 새 문항을 변수에 먼저 만들어 둠 - 목록에도 넣고, 위치 잡기 창에도 같은 걸 넘기려고
    const item = {
      key: `n${Date.now()}`, itemId: null, no: '', type: 'CHOICE', page: null, region: null,
      pick: null, answer: null, needsReview: false, reason: null,
    };
    setItems([...items, item]);
    setPicking(item);
  };

  // 최종 올리기 - withAnswer: 답 저장하고 / false: 답 없이 (문항 수정은 둘 다 반영)
  const submit = (withAnswer) => {
    if(saving) return;
    // 번호 빈 문항 막기 - DB item_no가 필수
    if(items.some((it) => !String(it.no ?? '').trim())) {
      setErr('번호가 빈 문항이 있어요 · 번호를 넣거나 문항을 빼 주세요');
      return;
    }
    setSaving(true);
    setErr('');
    const body = {
      items: items.map((it) => ({
        itemId: it.itemId ?? null,            // null이면 새로 추가한 문항
        no: String(it.no).trim(),
        type: it.type,
        pick: withAnswer ? it.pick : null,
        answer: withAnswer ? it.answer : null,
        page: it.page ?? null,                // 쪽 · 위치 - 직접 잡거나 다시 잡은 것까지 저장
        region: it.region ?? null,
      })),
    };
    kaxios(token, setToken).post(`/jokbo/confirm/${jokboId}`, body)
      .then(() => {
        setStep(5);
        onDone(); // 부모에 알림 - 내가 올린 자료 새로고침용
      })
      .catch((e) => {
        console.log('족보 등록 오류', e);
        setErr(typeof e.response?.data === 'string' ? e.response.data : '올리지 못했어요 · 잠시 후 다시 시도해 주세요');
      })
      .finally(() => setSaving(false));
  };

  /* ---------- 5단계: 완료 ---------- */
  if(step === 5) {
    return (
      <div className="cm-modal-back cm-screen jb-area">
        <section aria-label="검토 중" aria-modal="true" className="cm-modal cm-sm" role="dialog">
          <div className="cm-modal-body">
            <div className="cm-stack cm-s12" style={{ textAlign: "center", paddingTop: 8 }}>
              <div className="cm-done-ico">✓</div>
              <div>
                <h2 style={{ fontSize: 18 }}>검토 중이에요</h2>
                <p className="cm-small cm-muted">반영되면 알림으로 알려 드리고 포인트를 적립해 드려요.</p>
              </div>
            </div>
          </div>
          <div className="cm-modal-foot">
            <button className="cm-btn" type="button" onClick={onClose}>닫기</button>
            <button className="cm-btn cm-primary" type="button"
              onClick={() => { onClose(); navigate('/jokbo?tab=mine'); }}>내가 올린 자료 보기</button>
          </div>
        </section>
      </div>
    );
  }

  

  // 머리 설명 줄 - 단계마다
  const desc =
    step === 1 ? '우리 학교 시험지 정보를 입력해 주세요. 승인되면 포인트를 받아요.'
    : step === 4 ? `AI가 시험지에서 문항 ${items.length}개를 찾았어요 · 잘린 문제가 맞는지 보고, 틀린 건 고쳐 주세요`
    : `${schoolName} · ${form.year} · ${subjectName} · ${form.grade}학년 ${form.semester}학기 ${examLabel}`;

  // 크게 보기 - 문항이 있는 쪽 전체 + 잘린 영역 테두리
  const zoomPage = zoom ? pageOf(zoom) : null;

  return (
    <>
    <div className="cm-modal-back cm-screen jb-area">
      {/* 문항 확인은 넓은 팝업 */}
      <section aria-label="시험지 올리기" aria-modal="true" role="dialog"
        className={`cm-modal${step === 4 ? ' cm-lg' : ''}`}
        style={step === 4 ? { width: 760, maxWidth: "95vw" } : undefined}>
        <div className="cm-modal-head">
          <div>
            <h2>{step === 4 ? '문항 확인 · 답 입력' : '시험지 올리기'}</h2>
            <p className="cm-desc">{desc}</p>
          </div>
          {/* 인식 중에는 닫기 막음 - 저장 도중에 지우면 꼬임 */}
          {step !== 3 && (
            <button aria-label="닫기" className="cm-modal-x" type="button" onClick={close}>✕</button>
          )}
        </div>

        <div className="cm-modal-body">
          {step === 1 && (
            /* ---------- 1단계: 정보 입력 ---------- */
            <div>
              {/* 학교 - 내 학교 고정 */}
              <div className="cm-kv-box" style={{ marginBottom: 6 }}>
                <span className="cm-small cm-muted">학교</span>
                <span>
                  <b>{schoolName ?? '내 학교 정보가 없어요'}</b>
                  {' '}
                  {schoolName && <span className="cm-badge cm-b-mute">내 학교</span>}
                </span>
              </div>

              {/* 1. 연도 - 누르면 연도 격자 */}
              <div style={UP_ROW}>
                <span style={UP_LABEL}>연도</span>
                <div className="jb-year" ref={yearRef}
                  style={{ width: 88, minHeight: 32, borderRadius: 999 }}>
                  <button aria-expanded={yearOpen} className="jb-year-now" type="button"
                    style={{ ...YEAR_BTN, fontSize: 14 }}
                    onClick={() => setYearOpen(!yearOpen)}>{form.year}년</button>

                  {/* 펼친 연도 - 최근 5년 */}
                  {yearOpen && (
                    <div className="jb-year-pop">
                      <div className="jb-year-grid" style={{ marginTop: 0 }}>
                        {UPLOAD_YEARS.map((y) => (
                          <button key={y} type="button" className={form.year === y ? 'cm-on' : ''}
                            onClick={() => { set('year', y); setYearOpen(false); }}>{y}</button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 2. 학년 */}
              <div style={UP_ROW}>
                <span style={UP_LABEL}>학년</span>
                <div style={UP_CHIPS}>
                  {GRADE_LIST.map((g) => (
                    <button key={g} type="button"
                      className={`cm-chip${form.grade === g ? ' cm-on' : ''}`}
                      onClick={() => set('grade', g)}>고{g}</button>
                  ))}
                </div>
              </div>

              {/* 3. 학기 */}
              <div style={UP_ROW}>
                <span style={UP_LABEL}>학기</span>
                <div style={UP_CHIPS}>
                  {SEMESTER_LIST.map((s) => (
                    <button key={s} type="button"
                      className={`cm-chip${form.semester === s ? ' cm-on' : ''}`}
                      onClick={() => set('semester', s)}>{s}학기</button>
                  ))}
                </div>
              </div>

              {/* 4. 시험 */}
              <div style={UP_ROW}>
                <span style={UP_LABEL}>시험</span>
                <div style={UP_CHIPS}>
                  {EXAM_TYPE_LIST.map((x) => (
                    <button key={x.value} type="button"
                      className={`cm-chip${form.examType === x.value ? ' cm-on' : ''}`}
                      onClick={() => set('examType', x.value)}>{x.label}</button>
                  ))}
                </div>
              </div>

              {/* 5. 과목 - 마지막 줄은 점선 없음 */}
              <div style={{ ...UP_ROW, borderBottom: "none" }}>
                <span style={UP_LABEL}>과목</span>
                <div style={UP_CHIPS}>
                  {subjectList.map((s) => (
                    <button key={s.subjectCode} type="button"
                      className={`cm-chip${form.subjectCode === s.subjectCode ? ' cm-on' : ''}`}
                      onClick={() => set('subjectCode', s.subjectCode)}>{s.name}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            /* ---------- 2단계: 사진 올리기 ---------- */
            <div className="cm-stack cm-s12">
              {/* 사진 고르기 칸 - label이라 누르면 파일 선택창 열림 */}
              <label style={{
                display: "block", textAlign: "center", padding: "26px 16px", cursor: "pointer",
                border: "1.5px dashed var(--cm-line-d)", borderRadius: 14,
              }}>
                <input type="file" accept=".jpg,.jpeg,.png" multiple hidden
                  onChange={(e) => { addPhotos(e.target.files); e.target.value = ''; }} />
                <b>시험지 사진 올리기</b>
                <div className="cm-small cm-muted">이름 · 학번이 보이지 않게 가려 주세요 · 여러 장 한 번에 (최대 {MAX_FILES}장)</div>
              </label>

              {/* 고른 사진 - 순서 = 쪽 순서 */}
              {photos.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
                  {photos.map((p, i) => (
                    <div key={p.url} style={{ position: "relative", textAlign: "center" }}>
                      <img src={p.url} alt={`${i + 1}쪽`}
                        style={{ width: "100%", height: 90, objectFit: "cover", display: "block",
                          border: "1px solid var(--cm-line)", borderRadius: 8 }} />
                      <button type="button" aria-label={`${i + 1}쪽 빼기`} onClick={() => removePhoto(i)}
                        style={{ position: "absolute", top: 4, right: 4, width: 22, height: 22, borderRadius: "50%",
                          border: "none", background: "rgba(0,0,0,.55)", color: "#fff", cursor: "pointer", fontSize: 12 }}>✕</button>
                      <span className="cm-tiny cm-muted">{i + 1}쪽</span>
                    </div>
                  ))}
                </div>
              )}

              {err && <p className="cm-small cm-red">{err}</p>}
              <p className="cm-tiny cm-muted">올린 시험지는 이름 없이 통계에만 쓰여요 · 다음 단계에서 AI가 문항을 찾아요</p>
            </div>
          )}

          {step === 3 && (
            /* ---------- 3단계: 인식 중 / 실패 ---------- */
            recogErr ? (
              <div style={{ textAlign: "center", padding: "24px 0" }}>
                <p className="cm-red" style={{ marginBottom: 6 }}>{recogErr}</p>
                <p className="cm-small cm-muted">다시 시도하거나, 문항 확인 없이 시험지만 올릴 수 있어요.</p>
              </div>
            ) : (
              /* [족보 로딩] 수정: 팝업 안 카드 → 로드맵처럼 화면 전체를 덮는 로딩창 (overlay) */
              <AiWaiting
                variant="overlay"
                title="AI가 시험지에서 문항을 찾고 있어요"
                desc="문항 번호 · 유형 · 표시한 답을 읽고 있어요 · 창을 닫지 마세요"
                steps={["시험지 사진 확인", "문항 번호 · 위치 찾기", "표시한 답 · 채점 읽기"]}
                estSec={40}
              />
            )
          )}

          {step === 4 && (
            /* ---------- 4단계: 문항 확인 · 답 입력 ---------- */
            <div className="cm-stack cm-s12">
              <div style={{
                maxHeight: "56vh",
                overflowY: "auto",
                overflowX: "hidden",                          // 옆 스크롤 없음
                scrollbarWidth: "thin",                       // 스크롤바 얇게
                scrollbarColor: "var(--cm-line) transparent", // 막대는 테두리 색, 바탕은 투명
                scrollbarGutter: "stable",                    // 스크롤바 자리를 미리 비워 둠
                border: "1px solid var(--cm-line)", borderRadius: 12,
              }}>
                {items.map((it, idx) => (
                  /* 문항 하나 = [잘린 문제 | 번호·유형·답] */
                  <div key={it.key} style={{
                    display: "grid", gridTemplateColumns: "240px minmax(0, 1fr)", gap: 16,
                    padding: "14px 16px",
                    borderTop: idx ? "1px solid var(--cm-line)" : "none",
                    background: it.needsReview ? "var(--cm-pt-l)" : undefined,
                  }}>
                    {/* 왼쪽 - 잘린 문제 (누르면 크게 / 위치 없으면 위치 잡기) */}
                    <div>
                      <CropView page={pageOf(it)} region={it.region}
                        onClick={() => (it.region ? setZoom(it) : setPicking(it))} />
                      {/* 잘못 잘렸으면 학생이 직접 다시 잡기 */}
                      {it.region && (
                        <button type="button" className="cm-tiny cm-muted" onClick={() => setPicking(it)}
                          style={{ border: "none", background: "none", padding: 0, marginTop: 6, cursor: "pointer", textDecoration: "underline" }}>
                          위치 다시 잡기
                        </button>
                      )}
                    </div>

                    {/* 오른쪽 - 번호 · 유형 · 빼기 / 내 답 / 정답 */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <input className="cm-input cm-sm" value={it.no ?? ''} maxLength={30}
                          placeholder="번호" style={{ width: 110 }}
                          onChange={(e) => editItem(it.key, { no: e.target.value })} />
                        <select className="cm-input cm-sm" value={it.type}
                          style={{ width: 96, whiteSpace: "nowrap" }}
                          onChange={(e) => changeType(it, e.target.value)}>
                          <option value="CHOICE">객관식</option>
                          <option value="ESSAY">서술형</option>
                        </select>
                        <button type="button" className="cm-btn cm-sm" style={{ marginLeft: "auto" }}
                          onClick={() => removeItem(it.key)}>빼기</button>
                      </div>

                      {[['pick', '내가 쓴 답'], ['answer', '정답 (답지 보고)']].map(([field, label]) => (
                        <div key={field} style={{ display: "grid", gridTemplateColumns: "92px minmax(0, 1fr)", alignItems: "center", gap: 8 }}>
                          <span className="cm-tiny cm-muted">{label}</span>
                          {it.type === 'CHOICE' ? (
                            <div style={{ display: "flex", gap: 4 }}>
                              {[1, 2, 3, 4, 5].map((n) => {
                                const on = String(it[field]) === String(n);
                                return (
                                  <button key={n} type="button" aria-pressed={on}
                                    className={`cm-chip${on ? ' cm-on' : ''}`}   // 칩과 같은 선택 색
                                    onClick={() => toggleNum(it, field, n)}
                                    style={NUM}>{n}</button>
                                );
                              })}
                            </div>
                          ) : (
                            <input className="cm-input cm-sm" value={it[field] ?? ''} maxLength={200}
                              placeholder={field === 'pick' ? '쓴 답 (선택)' : '정답 (선택)'}
                              onChange={(e) => editItem(it.key, { [field]: e.target.value })} />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {/* 문항 추가 - AI가 빠뜨린 문항 */}
                <button type="button" onClick={addItem}
                  style={{
                    display: "block", width: "100%", padding: "12px 0", cursor: "pointer",
                    border: "none", borderTop: "1px dashed var(--cm-line-d)", background: "none",
                    font: "inherit", fontSize: 13.5, fontWeight: 700, color: "var(--cm-pt-d)",
                  }}>
                  + 빠진 문항 추가
                </button>
              </div>
              {err && <p className="cm-small cm-red">{err}</p>}
              <p className="cm-tiny cm-muted">
                잘린 문제를 누르면 크게 볼 수 있어요 · 주황색 줄은 AI가 확실하지 않은 문항이에요 · 올린 뒤에는 고칠 수 없어요
              </p>
            </div>
          )}
        </div>

        <div className="cm-modal-foot">
          {step === 1 && (
            <button className="cm-btn cm-primary" type="button" style={{ width: "100%" }}
              disabled={!stepOne} onClick={() => setStep(2)}>다음</button>
          )}
          {step === 2 && (
            <>
              <button className="cm-btn" type="button" disabled={uploading}
                onClick={() => setStep(1)}>이전</button>
              <button className="cm-btn cm-primary" type="button"
                disabled={uploading || photos.length === 0} onClick={upload}>
                {uploading ? '올리는 중...' : `${photos.length}장 올리고 문항 인식`}
              </button>
            </>
          )}
          {step === 3 && recogErr && (
            <>
              <button className="cm-btn" type="button" onClick={backToPhotos}>이전</button>
              <button className="cm-btn" type="button" style={{ marginLeft: "auto" }}
                disabled={saving} onClick={() => submit(false)}>문항 없이 올리기</button>
              <button className="cm-btn cm-primary" type="button"
                onClick={() => recognize(jokboId)}>다시 시도</button>
            </>
          )}
          {step === 4 && (
            <>
              <button className="cm-btn" type="button" disabled={saving}
                onClick={backToPhotos}>이전</button>
              <button className="cm-btn" type="button" style={{ marginLeft: "auto" }}
                disabled={saving} onClick={() => submit(false)}>답 없이 올리기</button>
              <button className="cm-btn cm-primary" type="button"
                disabled={saving} onClick={() => submit(true)}>
                {saving ? '올리는 중...' : '답 저장하고 올리기'}
              </button>
            </>
          )}
        </div>
      </section>

      {/* 크게 보기 - 잘린 문제를 화면에 꽉 차게, 아무 데나 누르면 닫힘
          createPortal로 body에 띄움 - 팝업 안에 두면 팝업 뒤로 깔려서 안 보였음 */}
      {zoom && zoomPage && createPortal(
        <div onClick={() => setZoom(null)}
          style={{
            position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,.6)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: 20, cursor: "zoom-out",
          }}>
          <CropView page={zoomPage} region={zoom.region} big />
        </div>,
        document.body
      )}

      {/* 위치 잡기 */}
      {picking && (
        <CropPicker photos={photos} item={picking}
          onCancel={() => setPicking(null)} onSave={savePick} />
      )}
    </div>
    </>
  );
}

export default function Jokbo() {
  const [params] = useSearchParams();
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'list';
  const [modal, setModal] = useState(null);

  const [reload, setReload] = useState(0); // 올리기 끝나면 +1 → 내가 올린 자료 다시 받기
  const [token, setToken] = useAtom(tokenAtom);
  const [notification] = useAtom(fcmMessageAtom);
  const [balance, setBalance] = useState(null);
  const pointVersion = useRef(0);
  const point = balance?.token === token ? balance.value : null;
  const setPoint = useCallback(value => {
    pointVersion.current++;
    setBalance({ token, value });
  }, [token]);

  const refreshPoint = useCallback(() => {
    if (!token) return;
    const request = ++pointVersion.current;
    kaxios(token, setToken).post('/header/point')
      .then(({ data }) => { if (request === pointVersion.current) setPoint(data); })
      .catch(() => { if (request === pointVersion.current) setPoint(undefined); });
  }, [token, setToken, setPoint]);

  // 목록 탭은 목록 응답에 포함된 잔액을 사용한다.
  useEffect(() => {
    if (tab !== 'list') refreshPoint();
    window.addEventListener('focus', refreshPoint);
    return () => {
      pointVersion.current++;
      window.removeEventListener('focus', refreshPoint);
    };
  }, [tab, refreshPoint]);

  // 헤더가 알림을 읽고 초기화해도 적립 잔액 조회는 끝까지 진행한다.
  useEffect(() => {
    if (notification) refreshPoint();
  }, [notification, refreshPoint]);

  return (
    <>
    <div className="cm-root jb-area cm-screen">
      <div className="cm-container cm-mid cm-main">
        <div className="cm-page-head">
          <div className="cm-crumb">족보</div>
          <div className="cm-ph-row">
            <div>
              <div className="cm-ph-title">
                <span className="cm-ph-icon">
                  <svg aria-hidden="true" className="cm-icon" fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="22">
                    <path className="cm-i-fill" d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5z" />
                    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 0 1.5-1.5zM11 19h2" />
                  </svg>
                </span>
                <h1>{TAB_INFO[tab].title}</h1>
                <button className="cm-guide-btn" data-page="JOKBO" type="button" onClick={() => setModal('guide')}>
                  <b>?</b>
                  {' '}이용 방법
                </button>
              </div>
              <p className="cm-ph-desc">{TAB_INFO[tab].desc}</p>
            </div>
            <div className="jb-point-actions">
              {token && (
                <Link className="hd-pchip" to="/mypage/point" title="포인트 내역">
                  <span className="hd-p">P</span>
                  보유 포인트
                  <span aria-live="polite">{Number.isFinite(point) ? point.toLocaleString('ko-KR') + 'P' : point === null ? '조회 중' : '조회 실패'}</span>
                </Link>
              )}
              <button className="cm-btn cm-primary" type="button" onClick={() => setModal('upload')}>시험지 올리기</button>
            </div>
          </div>
        </div>
        <div className="cm-panel">
          <div className="cm-ptabs" role="tablist">
            {TABS.map((t) => (
              <Link key={t} to={`/jokbo?tab=${t}`} aria-selected={tab === t} className={`cm-ptab${tab === t ? ' cm-on' : ''}`} role="tab">{TAB_INFO[t].label}</Link>
            ))}
          </div>
          {tab === 'list' && <JokboList myPoint={point} setMyPoint={setPoint} pointVersion={pointVersion} />}
          {tab === 'owned' && <JokboOwned />}
          {tab === 'trend' && <JokboTrend />}
          {tab === 'mine' && <JokboMine key={reload} />}
        </div>
      </div>
    </div>
      {modal === 'guide' && <GuideModal onClose={() => setModal(null)} />}
      {modal === 'upload' && <UploadModal onClose={() => setModal(null)}
        onDone={() => setReload(reload + 1) } />}
    </>
  );
}
