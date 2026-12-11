import { useState } from 'react';

export default function usePagination() {
  const [page, setPage] = useState(1);
  const [allPage, setAllPage] = useState(0);
  const [pageBtn, setPageBtn] = useState([]);
  const [totalCount, setTotalCount] = useState(0);  

  // 백엔드가 내려주는 pageInfo를 그대로 넣어주면
  // allPage / pageBtn을 알아서 계산해서 세팅해줌
  const applyPageInfo = (pageInfo) => {
    if (!pageInfo) return;
    setAllPage(pageInfo.allPage);
    setTotalCount(pageInfo.totalCount);  
    const btns = [];
    for (let i = pageInfo.startPage; i <= pageInfo.endPage; i++) {
      btns.push(i);
    }
    setPageBtn(btns);
  };

  return { page, setPage, allPage, pageBtn, applyPageInfo, totalCount };
}