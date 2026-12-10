function Loading({ compact = false }) {
  const rows = compact ? 2 : 4;

  return (
    <div
      role="status"
      aria-live="polite"
      className={compact ? "py-6" : "page py-10"}
    >
      <span className="sr-only">Loading…</span>
      <div aria-hidden="true" className="animate-pulse space-y-6">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="space-y-3 border-b border-rule pb-6">
            <div className="h-5 w-3/4 rounded bg-shade" />
            <div className="h-5 w-1/2 rounded bg-shade" />
            <div className="h-3 w-40 rounded bg-shade" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default Loading;
