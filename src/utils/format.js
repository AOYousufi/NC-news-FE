export function formatDate(value, style = "short") {
  const options =
    style === "long"
      ? { day: "numeric", month: "long", year: "numeric" }
      : { day: "numeric", month: "short", year: "numeric" };

  return new Date(value).toLocaleDateString("en-GB", options);
}

export function formatDateTime(value) {
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function countLabel(count, singular, plural = singular + "s") {
  const value = Number(count) || 0;
  const digits = value < 0 ? "\u2212" + Math.abs(value) : String(value);
  return digits + " " + (Math.abs(value) === 1 ? singular : plural);
}

export function readingMinutes(body = "") {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function wasEdited(item) {
  return (
    Boolean(item.updated_at) &&
    new Date(item.updated_at).getTime() >
      new Date(item.created_at).getTime() + 1000
  );
}

export function humanize(value = "") {
  const words = value.replace(/[-_]+/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
