function SectionHeader({ id, title, children }) {
  return (
    <div className="flex items-baseline justify-between border-t-2 border-ink pt-2">
      <h2 id={id} className="font-serif text-xl font-bold">
        {title}
      </h2>
      {children}
    </div>
  );
}

export default SectionHeader;
