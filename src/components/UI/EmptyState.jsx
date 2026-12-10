function EmptyState({ title, children, action, className = "" }) {
  return (
    <div className={"border-y border-rule py-8 " + className}>
      <p className="font-serif text-lg font-semibold text-ink">{title}</p>
      {children && <p className="mt-2 max-w-measure text-ink-soft">{children}</p>}
      {action && <div className="mt-5 flex flex-wrap gap-2">{action}</div>}
    </div>
  );
}

export default EmptyState;
