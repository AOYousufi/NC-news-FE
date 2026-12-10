const TONES = {
  error: "border-disagree/40 bg-disagree-tint text-disagree-ink",
  success: "border-agree/40 bg-agree-tint text-agree-ink",
};

function Notice({ tone = "error", id, className = "", children }) {
  return (
    <p
      id={id}
      role={tone === "error" ? "alert" : "status"}
      className={"rounded border px-4 py-3 text-sm " + TONES[tone] + " " + className}
    >
      {children}
    </p>
  );
}

export default Notice;
