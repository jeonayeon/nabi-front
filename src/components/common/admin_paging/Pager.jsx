export default function Pager({ page, setPage, allPage, pageBtn }) {
  if (allPage <= 0) return null;

  return (
    <nav aria-label="페이지" className="cm-pager ad-pager">
      <button
        aria-label="이전"
        type="button"
        disabled={page <= 1}
        onClick={() => setPage(page - 1)}
      >
        ‹
      </button>

      {pageBtn.map((p) => (
        <button
          key={p}
          type="button"
          className={page === p ? 'cm-on' : undefined}
          onClick={() => setPage(p)}
        >
          {p}
        </button>
      ))}

      <button
        aria-label="다음"
        type="button"
        disabled={page >= allPage}
        onClick={() => setPage(page + 1)}
      >
        ›
      </button>
    </nav>
  );
}