import { useState, useRef, useEffect } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';
import JokboAnswerKey from './JokboAnswerKey';


/**
 * 내가 올린 자료
 * URL: /jokbo?tab=mine
 * 정의서: 아연_족보 탭
 * 화면만 있는 틀이에요. 아래 *_LIST 상수는 더미 데이터라 API 붙일 때 바꾸면 돼요.
 */

/* ---------- 더미 데이터 ---------- */
// 시험 종류 code → 짧은 글자
const EXAM_SHORT = { MIDTERM: '중간', FINAL: '기말' };

const EXAM_LABEL = { MIDTERM: '중간고사', FINAL: '기말고사' }; // 카드 제목용 (다른 탭과 같은 형식)

const PER = 4; // 보기 팝업 한 화면에 보여줄 쪽 수

// "2026-10-18T..." → "10월 18일"
const dayText = (s) => {
  if(!s) return '';
  const d = new Date(s);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
};


const TR_LIST = [
  { title: "수학 시험지 4장", text: "○○고 · 2025 2학기 중간", desc: "10월 18일", hasBInk: true, hasBMute: false },
  { title: "영어 시험지 3장", text: "○○고 · 2025 2학기 중간", desc: "10월 18일", hasBInk: false, hasBMute: true },
  { title: "수학 시험지 5장", text: "○○고 · 2025 1학기 기말", desc: "7월 6일", hasBInk: true, hasBMute: false },
];
const HINT_BOX_LIST = [
  { hintBox: "1쪽" },
  { hintBox: "2쪽" },
  { hintBox: "3쪽" },
  { hintBox: "4쪽" },
];

/* 팝업: 수학 시험지 4장 ○○고 · 2025 2학기 중간 업로드 원본 이미지예요 */
/* 팝업: 올린 시험지 원본 이미지 - 4장씩 격자, 누르면 크게 */
function ConfirmModal({ item, onClose }) {
  const [token, setToken] = useAtom(tokenAtom);
  const [imgs, setImgs] = useState([]);   // 이번 묶음 이미지 주소들
  const [err, setErr] = useState('');
  const [big, setBig] = useState(null);   // 크게 보는 위치 (null이면 격자)
  const [group, setGroup] = useState(0);  // 0 = 1~4쪽, 1 = 5~8쪽 ...

   // 지금 보는 것 - 'paper' 시험지 / 'answer' 답지
  const [view, setView] = useState('paper');


  const total = item.pageCount ?? 0;
  const allGroup = Math.ceil(total / PER);
  const startNo = group * PER + 1;

  // 묶음 바뀔 때마다 그 묶음 쪽들만 한꺼번에 받기 (보유 족보 모달과 같은 방식)
  useEffect(() => {
    if(!token || total === 0) return;
    let urls = [];
    let cancel = false;
    setImgs([]);
    setErr('');

    const endNo = Math.min(startNo + PER - 1, total);
    const nos = [];
    for(let n = startNo; n <= endNo; n++) nos.push(n);

    Promise.all(
      nos.map((n) =>
        kaxios(token, setToken).get(`/jokbo/view/${item.jokboId}/${n}`, { responseType: 'blob' })
      )
    ).then((resList) => {
      urls = resList.map((res) => URL.createObjectURL(res.data));
      if(cancel) { urls.forEach((u) => URL.revokeObjectURL(u)); return; }
      setImgs(urls);
    }).catch((e) => {
      console.log('올린 시험지 이미지 오류', e);
      if(!cancel) setErr('이미지를 불러오지 못했어요');
    });

    return () => {
      cancel = true;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [token, item.jokboId, group]);

  // 크게 보기에서 이전/다음 - 묶음 경계 넘으면 묶음도 바꿈
  const nextPage = () => {
    if(big < imgs.length - 1) setBig(big + 1);
    else if(group < allGroup - 1) { setGroup(group + 1); setBig(0); }
  };
  const prevPage = () => {
    if(big > 0) setBig(big - 1);
    else if(group > 0) { setGroup(group - 1); setBig(PER - 1); }
  };

  return (
    <>
    <div className="cm-modal-back">
      <section aria-label={`${item.subject} 시험지`} aria-modal="true" className="cm-modal cm-lg" role="dialog">
        <div className="cm-modal-head">
          <div>
            <h2>{item.year}년 · {item.grade}학년 {item.semester}학기 · {EXAM_LABEL[item.examType]} · {item.subject}</h2>
            <p className="cm-desc">
              {item.schoolName} · 시험지 {total}장 · 내가 업로드한 시험지 원본이에요</p>
          </div>
          <button aria-label="닫기" className="cm-modal-x" type="button" onClick={onClose}>✕</button>
        </div>
        <div className="cm-modal-body">
          <div className="cm-stack cm-s12">
            {/* 시험지 / 답지 전환 - 필터 칩과 같은 모양 */}
            <div className="cm-chips">
              <button type="button" className={`cm-chip cm-sm${view === 'paper' ? ' cm-on' : ''}`}
                onClick={() => setView('paper')}>시험지</button>
              <button type="button" className={`cm-chip cm-sm${view === 'answer' ? ' cm-on' : ''}`}
                onClick={() => setView('answer')}>답지</button>
            </div>

            {view === 'answer' ? (
              /* 답지 - 내가 확인 화면에서 넣은 정답 */
              <JokboAnswerKey jokboId={item.jokboId} />
            ) : (
              <>
                {err && <span className="cm-red">{err}</span>}
                {big === null ? (
                  <>
                    {/* 격자 - 보유 족보 모달과 같은 모양 (흰 칸 + 얇은 테두리) */}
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

                    {/* 묶음 넘기기 - 4장 넘을 때만 */}
                    {allGroup > 1 && (
                      <div className="jb-view-thumbs" style={{ alignItems: "center" }}>
                        <button type="button" disabled={group === 0}
                          onClick={() => setGroup(group - 1)}>‹</button>
                        <span className="cm-muted">{startNo}~{Math.min(startNo + PER - 1, total)} / {total}쪽</span>
                        <button type="button" disabled={group === allGroup - 1}
                          onClick={() => setGroup(group + 1)}>›</button>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {/* 크게 보기 - 사진 누르면 다시 격자 */}
                    <div className="jb-view">
                      <button aria-label="이전 쪽" type="button"
                        disabled={startNo + big <= 1} onClick={prevPage}>‹</button>
                      <div className="jb-view-page">
                        {imgs[big]
                          ? <img src={imgs[big]} alt={`${startNo + big}쪽`} onClick={() => setBig(null)}
                              style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", cursor: "zoom-out" }} />
                          : <span className="cm-muted">불러오는 중…</span>}
                      </div>
                      <button aria-label="다음 쪽" type="button"
                        disabled={startNo + big >= total} onClick={nextPage}>›</button>
                    </div>
                    <div className="jb-view-thumbs">
                      <span className="cm-muted">{startNo + big} / {total}쪽</span>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
        <div className="cm-modal-foot">
          <button className="cm-btn cm-dark" type="button" onClick={onClose}>확인</button>
        </div>
      </section>
    </div>
    </>
  );
}

export default function JokboMine() {
  const [token, setToken] = useAtom(tokenAtom);
  const [viewItem, setViewItem] = useState(null); // 보기 팝업 연 자료 (null이면 닫힘) 
  
  // 서버에서 받은 거
  const [list, setList] = useState([]);
  const [pageInfo, setPageInfo] = useState(null);
  const [page, setPage] = useState(1);  

  // 화면 열릴 때, 페이지 바뀔 때 목록 받기
  useEffect(() => {
    if(!token) return;
    kaxios(token, setToken).get('/jokbo/mine', {
      params: { page }
    }).then((res) => {
      setList(res.data.list ?? []);
      setPageInfo(res.data.pageInfo ?? null);
    }).catch((err) => console.log('내가 올린 자료 불러오기 오류', err));
  }, [token, page]);

  // 페이지 버튼 번호
  const pageBtn = [];
  if(pageInfo) {
    for(let i = pageInfo.startPage; i <= pageInfo.endPage; i++) pageBtn.push(i);
  }
  
  
  return (
    <>
      <div className="cm-stack">
        <p className="cm-hint-box">올린 시험지는 이름 없이 통계에만 쓰여요. 업로드 동의에 따라 한 번 올린 자료는 삭제할 수 없어요. 반영이 끝나면 50P가 적립돼요.</p>
        {/* 올린 자료 카드 - 누르면 원본 보기 */}
        {list.map((it) => (
          <article key={it.jokboId} className="jb-card" style={{ cursor: "pointer" }}
            onClick={() => setViewItem(it)}>
            <div className="cm-grow">
              <h3>{it.year}년 · {it.grade}학년 {it.semester}학기 · {EXAM_LABEL[it.examType]} · {it.subject}</h3>
              <p className="cm-tiny cm-muted">
                {it.schoolName} · 시험지 {it.pageCount}장 · {it.hasAnswerKey ? '답지 있음' : '답지 없음'} · {dayText(it.createdAt)} 올림
              </p>
            </div>

            {/* 검토 상태 - 오른쪽 */}
            <div style={{ textAlign: "right", flex: "none" }}>
              {it.status === 'APPROVED' && (
                <span className="cm-badge cm-b-ink">반영됨 +{it.rewardPoint ?? 0}P</span>
              )}
              {it.status === 'PENDING' && (
                <span className="cm-badge cm-b-mute">검토 중</span>
              )}
              {it.status === 'REJECTED' && (
                <span className="cm-badge cm-b-warn">
                  반려{it.rejectReason ? ` · ${it.rejectReason}` : ''}
                </span>
              )}
            </div>
          </article>
        ))}
        {/* 올린 자료 없으면 */}     
        {list.length === 0 && (
          <div className="cm-empty-box">아직 올린 자료가 없어요 · 시험지를 올리면 검토 후 포인트가 적립돼요</div>
        )}

      {/* 페이지 버튼 */}
        {list.length > 0 && (
          <nav aria-label="페이지" className="cm-pager">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</button>
            {pageBtn.map((p) => (
              <button key={p} className={page === p ? 'cm-on' : ''}
                onClick={() => setPage(p)}>{p}</button>
            ))}
            <button disabled={page >= (pageInfo?.allPage ?? 1)} onClick={() => setPage(page + 1)}>›</button>
          </nav>
        )}

      </div>
      {viewItem && <ConfirmModal item={viewItem} onClose={() => setViewItem(null)} />}
    </>
  );
}
