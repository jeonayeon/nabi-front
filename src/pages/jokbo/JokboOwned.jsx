import { useState, useEffect } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import JokboAnswerKey from './JokboAnswerKey';
import JokboTitle, { toneStyle } from '../../components/jokbo/JokboTitle'; // [족보 제목] 추가: 과목 색 태그 + 읽기 쉬운 제목


// 시험 종류 code 
const EXAM_LABEL = { MIDTERM: '중간고사', FINAL: '기말고사'};

// 격자 한 화면에 보여줄 쪽 수
const PER = 4;

// 카드 제목
// {year:2023, semester:2, examType:'FINAL', subject:'수학'} → "2023 2학기 기말고사 · 수학"
const titleOf = (it) => `${it.year}년 · ${it.grade}학년 ${it.semester}학기 · ${EXAM_LABEL[it.examType]} · ${it.subject}`;

// 구매 날짜 - "2026-12-12T19:16:16" → "12월 12일"
const dayText = (s) => {
  if(!s) return '';
  const d = new Date(s);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}




/**
 * 보유 중인 족보
 * URL: /jokbo?tab=owned
 * 정의서: 아연_족보 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* 팝업: 2023 2학기 기말고사 · 수학 ○○고등학교 · 시험지 7장 ✕ ‹ 시 */
// hasAnswerKey - 목록 카드에서 받은 답지 유무 (팝업이 부르는 /jokbo/view/{id}에는 이 값이 없어서 넘겨받음)
function PopupModal({ jokboId, hasAnswerKey, onClose }) {
  const [token, setToken] = useAtom(tokenAtom);

  const [info, setInfo] = useState(null); // 제목 정보
  const [err, setErr] = useState('');
  const [imgs, setImgs] = useState([]);   // 이번 묶음 이미지 주소들 (0번 = 묶음의 첫 쪽)
  const [big, setBig] = useState(null);   // 크게 보는 위치 (null이면 격자 화면)

  // 지금 보는 것 - 'paper' 시험지 / 'answer' 답지
  const [view, setView] = useState('paper');

  // 시험지 묶음
  // 지금 보는 묶음 (0 = 1~4쪽, 1 = 5~8쪽 ...)
  const [group, setGroup] = useState(0); 
  const total = info?.pageCount ?? 0; // 전체 쪽 수
  const allGroup = Math.ceil(total/PER); // 전체 묶음 수
  const startNo = group * PER + 1; // 이번 묶음의 첫 쪽 번호
  

  // 팝업 열릴 때
  useEffect(() => {
    if(!token) return;
    kaxios(token, setToken).get(`/jokbo/view/${jokboId}`)
      .then((res) => setInfo(res.data))
      .catch((err) => {
        console.log('족보 정보 오류', err);
        setErr('족보를 불러오지 못했어요');
      })
  },[token, jokboId])

  // 묶음(group) 바뀔 때마다 그 묶음의 쪽들만 한꺼번에 받기
  useEffect(() => {
    if(!token || !info) return; // 쪽 수(pageCount)를 알아야 하니까 info도 기다림
    let urls = []; // 이번 묶음에서 만든 이미지 주소들
    let cancel = false; // 받는 도중에 팝업을 닫거나 묶음을 넘겼는지 표시

    // 새 묶음 받는 동안은 "불러오는 중"
    setImgs([]);   
    // 이전 쪽 에러 지우기 - 안 넣으면 한 번 에러 나면 다른 쪽도 계속 에러 문구
    setErr('');     

    // 이번 묶음의 쪽 번호들 (예: group 1 → [5, 6, 7, 8], 마지막 묶음은 남은 만큼만)
    const endNo = Math.min(startNo + PER - 1, total);
    const nos = [];
    for(let n = startNo; n <= endNo; n++) nos.push(n);

    // 쪽마다 요청을 동시에 보내고, 전부 끝나면 한 번에 화면에 반영
    Promise.all(
      nos.map((n) => 
        kaxios(token, setToken).get(`/jokbo/view/${jokboId}/${n}`, {
          responseType: 'blob'
        })
      )
    ).then((resList) => {
        // 받은 이미지 → 화면에서 쓸 주소
        // const로 새로 만들지 않고 바깥 urls에 담음 - 아래 정리 함수에서 해제하려고
        urls = resList.map((res) => URL.createObjectURL(res.data));
        // 이미 닫혔거나 넘어갔으면 화면에 넣지 말고 해제
        if(cancel) {
          urls.forEach((u) => URL.revokeObjectURL(u));
          return;
        }
        setImgs(urls);
      }).catch((err) => {
        console.log('족보 이미지 오류', err);
        if(!cancel) setErr('족보 이미지를 불러오지 못했어요');
      });    

    // 묶음을 넘기거나 팝업을 닫을 때 실행
    return () => {
      cancel = true;
      urls.forEach((u) => URL.revokeObjectURL(u)); // 브라우저에서 임시로 만든 URL을 해제
    };
  },[token, jokboId, info, group])

  // 크게 보기에서 다음 쪽 - 묶음 끝이면 다음 묶음 첫 쪽으로
  const nextPage = () => {
    if(big < imgs.length - 1) setBig(big + 1);
    else if(group < allGroup - 1) {
      setGroup(group + 1);
      setBig(0);
    }
  }

  // 크게 보기에서 이전 쪽 - 묶음 처음이면 이전 묶음 마지막 쪽으로
  const prevPage = () => {
    if(big > 0) setBig(big - 1);
    else if(group > 0) {
      setGroup(group - 1);
      setBig(PER - 1);
    }
  }


  // PDF 받기 - 서버가 만든 PDF를 blob으로 받아서 파일로 저장 (문의 첨부 다운로드와 같은 방식)
  // PDF 다운로드 중인지 확인하는 상태
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState('');

  // PDF 다운로드 함수
  const downloadPdf = () => {
    if(downloading) return; // 만드는 중에 또 누르면 무시
    setDownloading(true);

    // 서버에 PDF 다운로드 요청
    kaxios(token, setToken).get(`/jokbo/download/${jokboId}`, {
      responseType: 'blob'
    }).then((res) => {
      // 서버에서 받은 PDF 데이터를 브라우저에서 사용할 수 있는 URL로 변환
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a'); // 임시 링크 생성
      a.href = url; // 다운로드 할 파일 주소 연결
      // 파일 이름 - 서버가 헤더에 넣어 준 이름 꺼내기 (filename*=UTF-8''인코딩된이름)
      const cd = res.headers['content-disposition'] ?? '';
      // filename*=UTF-8'' 뒤에 있는 파일 이름 추출
      const m = cd.match(/filename\*=UTF-8''(.+)/);
      // 파일 이름이 있으면 디코딩해서 사용하고, 없으면 기본 이름 사용
      a.download = m ? decodeURIComponent(m[1]) : '족보.pdf';
      a.click(); // 링크 자동 클릭, 다운 시작
      URL.revokeObjectURL(url);
      // 다운 성공
      setToast('✓ PDF 다운로드가 완료됐어요');
    }).catch((err) => {
      console.log('PDF 다운로드 오류', err);
      setToast('✘ PDF를 받지 못했어요 · 잠시 후 다시 시도해 주세요');
    }).finally(() => setDownloading(false));
  };

  // 토스트 자동으로 사라지도록
  useEffect(() => {
    if(!toast) return;
    const t = setTimeout(() => {
    setToast('')}, 2500);
    return () => clearTimeout(t);
  },[toast]);

  return (
    <>
    <div className="cm-modal-back">
      <section aria-label="족보 보기" aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-head">
          <div>
            {info ? <JokboTitle item={info} as="h2" /> : <h2>족보 보기</h2>} {/* [족보 제목] 수정 */}
            <p className="cm-desc">{info ? `${info.schoolName} · 시험지 ${total}장` : ''}</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button"
            onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack cm-s12">
            {/* 시험지 / 답지 전환 - 답지(정답)가 있는 족보만 보여줌
                답지가 없으면 칩 없이 시험지만 (view는 처음 값 'paper' 그대로) */}
            {hasAnswerKey && (
              <div className="cm-chips">
                <button type="button" className={`cm-chip cm-sm${view === 'paper' ? ' cm-on' : ''}`}
                  onClick={() => setView('paper')}>시험지</button>
                <button type="button" className={`cm-chip cm-sm${view === 'answer' ? ' cm-on' : ''}`}
                  onClick={() => setView('answer')}>답지</button>
              </div>
            )}

            {view === 'answer' ? (
              /* 답지 - 정답표 (처음 누를 때 서버에서 받음) */
              <JokboAnswerKey jokboId={jokboId} />
            ) : (
              <>
                {err && <span className='cm-red'>{err}</span>}
                {big === null ? (
                  <>
                    {/* 사진 4개 묶음, 누르면 커짐 */}
                    <div style={{ display: "grid", gridTemplateColumns: `repeat(${PER}, 1fr)`, gap: 10 }}>
                      {!err && imgs.length === 0 && <span className="cm-muted">불러오는 중…</span>}
                      {imgs.map((src, i) => (
                        <div key={startNo + i} onClick={() => setBig(i)}
                          style={{ cursor: "zoom-in", textAlign: "center" }}>
                          <img src={src} alt={`${startNo + i}쪽`}
                            style={{ width: "100%", height: 200, objectFit: "contain", display: "block",
                              border: "1px solid var(--cm-line)", borderRadius: 6 }} />
                          <div className="cm-tiny cm-muted" style={{ marginTop: 4 }}>{startNo + i}쪽</div>
                        </div>
                      ))}
                    </div>

                    {/* 묶음 넘기기 - 4장 넘을 때만 표시 */}
                    {allGroup > 1 && (
                      <div className="jb-view-thumbs" style={{ justifyContent: "center", alignItems: "center" }}>
                        <button type="button" disabled={group === 0}
                          onClick={() => setGroup(group - 1)}>‹</button>
                        <span className='cm-muted'>{startNo}~{Math.min(startNo + PER - 1, total)}/{total}쪽</span>
                        <button type="button" disabled={group === allGroup - 1}
                          onClick={() => setGroup(group + 1)}>›</button>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {/* 크게 보기 - 기존 jb-view 디자인 그대로 */}
                    <div className="jb-view">
                      {/* 이전 쪽 - 1쪽이면 막힘 */}
                      <button aria-label="이전 쪽" type="button"
                        disabled={startNo + big <= 1}
                        onClick={prevPage}>‹</button>
                      <div className="jb-view-page">
                        <img src={imgs[big]} alt={`시험지 ${startNo + big}쪽`}
                          onClick={() => setBig(null)}
                          style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", cursor: "zoom-out" }} />
                      </div>
                      {/* 다음 쪽 - 마지막 쪽이면 막힘 */}
                      <button aria-label="다음 쪽" type="button"
                        disabled={startNo + big >= total}
                        onClick={nextPage}>›</button>
                    </div>
                    <div className="jb-view-thumbs" style={{ justifyContent: "center", alignItems: "center" }}>
                      <span className="cm-muted">{startNo + big} / {total}쪽</span>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
        
        <div className="cm-modal-foot">
          <button className="cm-btn cm-primary" style={{ marginRight: "auto" }} type="button"
            disabled={downloading} onClick={downloadPdf}>{downloading ? 'PDF 만드는 중...' : 'PDF 다운받기'}</button>
          <button className="cm-btn cm-dark" type="button"
            onClick={onClose}>닫기</button>
        </div>
        {/* 토스트 메시지 */}
        {toast && <div className="my-toast">{toast}</div>}
      </section>
    </div>
    </>
  );
}

export default function JokboOwned() {
  // 보기 팝업 연 족보 - 카드 하나 통째로 (번호 + 답지 유무를 팝업에 넘기려고), null이면 닫음
  const [viewItem, setViewItem] = useState(null);
  const [token, setToken] = useAtom(tokenAtom);

  // 서버에서 받은 거
  const [list, setList] = useState([]);
  const [pageInfo, setPageInfo] = useState(null);
  const [page, setPage] = useState(1); // 지금 보는 페이지

  // 화면 열릴 때, 페이지 바뀔때 목록 다시 받기
  useEffect(() => {
    if(!token) return;
     kaxios(token, setToken).get('/jokbo/owned/', {
      params: {page}
     }).then((res) => {
      setList(res.data.list ?? []);
      setPageInfo(res.data.pageInfo ?? null);
     }).catch((err) => console.log('보유 족보 불러오기 오류', err));
  }, [token, page]);

  // 페이지 버튼 번호 - pageInfo의 startPage ~ endPage
  const pageBtn = [];
  if(pageInfo) {
    for (let i = pageInfo.startPage; i <= pageInfo.endPage; i++)
      pageBtn.push(i);
  }


  return (
    <>
      <div className="cm-stack">
        <div className="cm-row">
          <b>보유 중인 족보</b>
          {/* 전체 구매 개수 */}
          <span className="cm-muted cm-small">· {pageInfo?.totalCount ?? 0}개</span>
        </div>
        {/* 산 족보 없으면 */}
        {list.length == 0 && (
          <div className="cm-empty-box">아직 구매한 족보가 없어요 · [족보 목록]에서 포인트로 살 수 있어요</div>
        )}

        {/* 족보 카드 - 누르면 보기 팝업 */}
        {list.map((it) => (
          <article key={it.jokboId} className="jb-card jb-sc" style={{ cursor: "pointer", ...toneStyle(it.subject) }}
            onClick={() => setViewItem(it)}>
            <div className="cm-grow">
              <JokboTitle item={it} /> {/* [족보 제목] 수정 */}
              <p className="cm-tiny cm-muted jb-meta">
                <b>{it.schoolName}</b> · 시험지 {it.pageCount}장 · {it.hasAnswerKey ? '답지 있음' : '답지 없음'} · {dayText(it.purchaseAt)} 구매</p>
            </div>
          </article>
        ))}
      </div>
      {/* 페이지 버튼 */}
      {list.length > 0 && (
        <nav aria-label='페이지' className='cm-pager'>
          <button disabled={page <= 1} onClick={() => setPage(page-1)}>‹</button>
          {pageBtn.map(p=>(
            <button key={p} className={page === p ? 'cm-on' : ''}
              onClick={()=>setPage(p)}>{p}</button>
          ))}
          <button disabled={page >= (pageInfo?.allPage ?? 1)} onClick={()=>setPage(page+1)}>›</button>
        </nav>
      )}
      {/* 팝업 - 카드의 번호와 답지 유무를 같이 넘김 */}
      {viewItem && <PopupModal jokboId={viewItem.jokboId} hasAnswerKey={viewItem.hasAnswerKey}
        onClose={() => setViewItem(null)} />}
    </>
  );
}