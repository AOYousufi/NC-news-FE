import Icon from "./Icon";

function Pagination({ page, totalPages, hasPrevious, hasNext, onChange }) {
  if (!hasPrevious && !hasNext) return null;

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex items-center justify-between border-t border-rule pt-5"
    >
      <button
        type="button"
        disabled={!hasPrevious}
        onClick={() => onChange(page - 1)}
        className="btn btn-secondary"
      >
        <Icon name="arrowLeft" className="h-4 w-4" />
        Previous
      </button>

      <span className="meta" aria-current="page">
        Page {page}
        {totalPages ? " of " + totalPages : ""}
      </span>

      <button
        type="button"
        disabled={!hasNext}
        onClick={() => onChange(page + 1)}
        className="btn btn-secondary"
      >
        Next
        <Icon name="arrowRight" className="h-4 w-4" />
      </button>
    </nav>
  );
}

export default Pagination;
