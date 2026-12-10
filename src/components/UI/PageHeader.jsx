function PageHeader({ title, description, actions, children }) {
  return (
    <header className="border-b border-rule pb-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-serif text-3xl font-bold leading-tight sm:text-4xl">
            {title}
          </h1>
          {description && (
            <p className="mt-2 max-w-measure text-ink-soft">{description}</p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  );
}

export default PageHeader;
