import { useId, useState } from "react";
import { createReport } from "../../api/api";
import Notice from "./Notice";

const REASONS = [
  ["spam", "Spam"],
  ["harassment", "Harassment"],
  ["misinformation", "Misinformation"],
  ["off-topic", "Off topic"],
  ["other", "Other"],
];

function ReportButton({ targetType, targetId, compact = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const formId = useId();

  const submitReport = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      await createReport({
        target_type: targetType,
        target_id: targetId,
        reason,
        details: details.trim(),
      });
      setMessage("Report submitted for review.");
      setDetails("");
      setIsOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={formId}
        onClick={() => {
          setIsOpen((current) => !current);
          setError("");
          setMessage("");
        }}
        className={"btn btn-sm " + (compact ? "btn-quiet" : "btn-secondary")}
      >
        Report
      </button>

      {message && (
        <span role="status" className="meta self-center text-agree">
          {message}
        </span>
      )}

      {isOpen && (
        <form
          id={formId}
          onSubmit={submitReport}
          className="order-last mt-1 basis-full rounded border border-rule bg-shade p-4 sm:max-w-md"
        >
          <p className="font-semibold">Report this {targetType}</p>
          <p className="meta mt-1">
            Moderators review every report. Choose the closest reason.
          </p>

          <label className="label mt-4">
            Reason
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="field mt-1 text-sm"
            >
              {REASONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="label mt-3">
            Details <span className="font-normal text-ink-muted">(optional)</span>
            <textarea
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              maxLength={1000}
              rows={3}
              className="field mt-1 resize-y text-sm"
            />
          </label>

          {error && <Notice className="mt-3">{error}</Notice>}

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="btn btn-secondary btn-sm"
            >
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-sm">
              {isSubmitting ? "Submitting…" : "Submit report"}
            </button>
          </div>
        </form>
      )}
    </>
  );
}

export default ReportButton;
