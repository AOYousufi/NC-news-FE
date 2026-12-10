function TabList({ label, idPrefix, tabs, activeTab, onChange, className = "" }) {
  const focusTab = (offset) => {
    const index = tabs.findIndex((tab) => tab.value === activeTab);
    const next = tabs[(index + offset + tabs.length) % tabs.length].value;
    onChange(next);
    document.getElementById(idPrefix + "-tab-" + next)?.focus();
  };

  return (
    <div role="tablist" aria-label={label} className={"flex gap-6 " + className}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          id={idPrefix + "-tab-" + tab.value}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.value}
          aria-controls={idPrefix + "-panel"}
          tabIndex={activeTab === tab.value ? 0 : -1}
          onClick={() => onChange(tab.value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") focusTab(1);
            if (event.key === "ArrowLeft") focusTab(-1);
          }}
          className="tab"
        >
          {tab.label}
          {tab.count !== undefined && (
            <span className="ml-1.5 font-normal text-ink-muted">{tab.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export default TabList;
