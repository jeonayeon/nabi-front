import { useState, useEffect } from 'react';
import { useAtom } from 'jotai/react';
import { tokenAtom } from '../../atoms';
import { kaxios } from '../../config';

/**
 * 족보 답지 - 보기 모달에서 "답지"를 골랐을 때 보이는 정답 이미지
 * PDF 맨 뒤 정답 페이지와 같은 그림을 서버가 PNG로 만들어 줌
 * 서버: GET /jokbo/answers/{jokboId} → 이미지 (정답이 없으면 400 + "답지가 없는 족보예요")
 */
export default function JokboAnswerKey({ jokboId }) {
  const [token, setToken] = useAtom(tokenAtom);
  const [src, setSrc] = useState(null);   // 받은 이미지 주소 (null = 불러오는 중)
  const [err, setErr] = useState('');

  // 답지 칩을 눌러서 이 컴포넌트가 나올 때 한 번 받음 - 시험지 쪽 이미지와 같은 방식(blob)
  useEffect(() => {
    if(!token) return;
    let url = null;
    let cancel = false;

    kaxios(token, setToken).get(`/jokbo/answers/${jokboId}`, { responseType: 'blob' })
      .then((res) => {
        url = URL.createObjectURL(res.data);
        if(cancel) { URL.revokeObjectURL(url); return; }
        setSrc(url);
      })
      .catch(async (e) => {
        console.log('답지 불러오기 오류', e);
        if(cancel) return;
        // blob으로 받아서 실패 문구도 blob → 글자로 꺼냄
        const msg = e.response?.data instanceof Blob ? await e.response.data.text() : '';
        setErr(msg || '답지를 불러오지 못했어요');
      });

    // 칩을 다시 시험지로 바꾸거나 모달을 닫으면 임시 주소 해제
    return () => {
      cancel = true;
      if(url) URL.revokeObjectURL(url);
    };
  }, [token, jokboId]);

  if(err) return <div className="cm-empty-box">{err}</div>;
  if(!src) return <span className="cm-muted">불러오는 중…</span>;

  return (
    // 크게 보기 칸과 같은 테두리 · 높이, 정답이 많아서 길어지면 이 안에서만 스크롤
    <div style={{
      maxHeight: "56vh", overflowY: "auto",
      border: "1px solid var(--cm-line)", borderRadius: 6, background: "#fff",
      scrollbarWidth: "thin", scrollbarColor: "var(--cm-line) transparent",
    }}>
      <img src={src} alt="답지" style={{ width: "100%", display: "block" }} />
    </div>
  );
}