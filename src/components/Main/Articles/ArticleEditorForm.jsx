import { useEffect, useState } from "react";
import { createTopic, fetchTopics } from "../../../api/api";
import { humanize, readingMinutes } from "../../../utils/format";
import Notice from "../../UI/Notice";
import PageHeader from "../../UI/PageHeader";

const EMPTY_ARTICLE = {
  title: "",
  topic: "",
  body: "",
  article_img_url: "",
};

function ArticleEditorForm({
  initialValues = EMPTY_ARTICLE,
  initialStatus = "published",
  onSubmit,
  heading,
  description,
  isSubmitting,
  serverError,
  autosaveKey = "new",
}) {
  const [form, setForm] = useState({ ...EMPTY_ARTICLE, ...initialValues });
  const [topics, setTopics] = useState([]);
  const [topicsError, setTopicsError] = useState("");
  const [validationError, setValidationError] = useState("");
  const [showTopicCreator, setShowTopicCreator] = useState(false);
  const [topicDraft, setTopicDraft] = useState({ slug: "", description: "" });
  const [topicCreateError, setTopicCreateError] = useState("");
  const [isCreatingTopic, setIsCreatingTopic] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [autosaveMessage, setAutosaveMessage] = useState("");
  const [autosaveReady, setAutosaveReady] = useState(false);
  const storageKey = "nc-news-editor:" + autosaveKey;

  useEffect(() => {
    const base = { ...EMPTY_ARTICLE, ...initialValues };

    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.form) {
          setForm({ ...base, ...parsed.form });
          setAutosaveMessage("Recovered local autosave.");
        } else {
          setForm(base);
        }
      } else {
        setForm(base);
      }
    } catch {
      setForm(base);
    }

    setAutosaveReady(true);
  }, [initialValues, storageKey]);

  useEffect(() => {
    if (!autosaveReady) return;

    const hasContent =
      form.title.trim() ||
      form.topic.trim() ||
      form.body.trim() ||
      form.article_img_url.trim();

    if (!hasContent) {
      localStorage.removeItem(storageKey);
      return;
    }

    const timer = window.setTimeout(() => {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          form,
          savedAt: new Date().toISOString(),
        })
      );
      setAutosaveMessage(
        "Autosaved locally at " +
          new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
      );
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [autosaveReady, form, storageKey]);

  useEffect(() => {
    fetchTopics()
      .then(setTopics)
      .catch((error) => setTopicsError(error.message));
  }, []);

  const updateField = (event) => {
    setValidationError("");
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleCreateTopic = async () => {
    setTopicCreateError("");

    const slug = topicDraft.slug.trim().toLowerCase();
    const topicDescription = topicDraft.description.trim();

    if (!/^[a-z0-9-]{2,40}$/.test(slug)) {
      setTopicCreateError(
        "Topic slug must be 2–40 characters using lowercase letters, numbers or hyphens."
      );
      return;
    }

    if (topicDescription.length < 3) {
      setTopicCreateError("Add a short description for the topic.");
      return;
    }

    setIsCreatingTopic(true);

    try {
      const topic = await createTopic({
        slug,
        description: topicDescription,
      });
      setTopics((current) =>
        [...current, topic].sort((a, b) => a.slug.localeCompare(b.slug))
      );
      setForm((current) => ({ ...current, topic: topic.slug }));
      setTopicDraft({ slug: "", description: "" });
      setShowTopicCreator(false);
    } catch (error) {
      setTopicCreateError(error.message);
    } finally {
      setIsCreatingTopic(false);
    }
  };

  const buildArticle = () => {
    setValidationError("");

    const title = form.title.trim();
    const topic = form.topic.trim();
    const body = form.body.trim();

    if (!title || !topic || !body) {
      setValidationError("Title, topic and article body are required.");
      return null;
    }

    if (title.length > 300) {
      setValidationError("Title must be 300 characters or fewer.");
      return null;
    }

    return {
      title,
      topic,
      body,
      article_img_url: form.article_img_url.trim() || null,
    };
  };

  const submitAs = (status) => {
    const article = buildArticle();
    if (!article) return;
    onSubmit({ ...article, status });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitAs("published");
  };

  const visibleError = validationError || serverError || topicsError;
  const isDraft = initialStatus === "draft";
  const draftLabel = isDraft ? "Save draft" : "Move to drafts";
  const publishLabel = isDraft ? "Publish article" : "Save changes";

  return (
    <section className="page py-8">
      <PageHeader
        title={heading}
        description={description}
        actions={
          <p className="meta">
            Status:{" "}
            <span className="font-semibold text-ink">
              {isDraft ? "Draft" : "Published"}
            </span>
          </p>
        }
      />

      <form onSubmit={handleSubmit} className="mt-8 grid max-w-3xl gap-6">
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="article-title" className="label">
              Article title
            </label>
            <span className="meta">{form.title.length}/300</span>
          </div>
          <input
            id="article-title"
            name="title"
            value={form.title}
            onChange={updateField}
            maxLength={300}
            className="field mt-1 font-serif text-xl font-semibold"
          />
        </div>

        <div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="label min-w-0 flex-1">
              Topic
              <select
                name="topic"
                value={form.topic}
                onChange={updateField}
                disabled={!topics.length}
                className="field mt-1"
              >
                <option value="">
                  {topics.length ? "Choose a topic" : "Loading topics…"}
                </option>
                {topics.map((topic) => (
                  <option key={topic.slug} value={topic.slug}>
                    {humanize(topic.slug)}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              aria-expanded={showTopicCreator}
              aria-controls="new-topic-panel"
              onClick={() => {
                setShowTopicCreator((current) => !current);
                setTopicCreateError("");
              }}
              className="btn btn-secondary min-h-[2.875rem]"
            >
              {showTopicCreator ? "Cancel new topic" : "New topic"}
            </button>
          </div>

          {showTopicCreator && (
            <div id="new-topic-panel" className="mt-3 grid gap-4 bg-shade p-4 sm:grid-cols-2">
              <label className="label">
                Topic slug
                <input
                  value={topicDraft.slug}
                  onChange={(event) =>
                    setTopicDraft((current) => ({ ...current, slug: event.target.value }))
                  }
                  placeholder="e.g. science"
                  className="field mt-1"
                />
              </label>
              <label className="label">
                Description
                <input
                  value={topicDraft.description}
                  onChange={(event) =>
                    setTopicDraft((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  className="field mt-1"
                />
              </label>
              {topicCreateError && (
                <Notice className="sm:col-span-2">{topicCreateError}</Notice>
              )}
              <button
                type="button"
                onClick={handleCreateTopic}
                disabled={isCreatingTopic}
                className="btn btn-primary btn-sm justify-self-start"
              >
                {isCreatingTopic ? "Creating topic…" : "Create and select topic"}
              </button>
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            {isPreviewing ? (
              <h2 className="label">Preview</h2>
            ) : (
              <label htmlFor="article-body" className="label">
                Article body
              </label>
            )}
            <button
              type="button"
              aria-pressed={isPreviewing}
              onClick={() => setIsPreviewing((current) => !current)}
              className="btn btn-quiet btn-sm"
            >
              {isPreviewing ? "Back to editing" : "Preview"}
            </button>
          </div>

          {isPreviewing ? (
            <article className="mt-1 border border-rule p-5 sm:p-8">
              {form.article_img_url && (
                <img
                  src={form.article_img_url}
                  alt=""
                  className="mb-6 aspect-[16/9] w-full bg-shade object-cover"
                />
              )}
              <p className="meta">
                {form.topic ? humanize(form.topic) : "No topic"} ·{" "}
                {readingMinutes(form.body)} min read
              </p>
              <h3 className="mt-2 font-serif text-3xl font-bold leading-tight">
                {form.title || "Untitled story"}
              </h3>
              <p className="mt-5 max-w-measure whitespace-pre-line font-serif text-lg leading-[1.7]">
                {form.body || "Your article text will appear here."}
              </p>
            </article>
          ) : (
            <textarea
              id="article-body"
              name="body"
              value={form.body}
              onChange={updateField}
              rows={16}
              className="field mt-1 resize-y font-serif text-lg leading-[1.7]"
            />
          )}
          <p className="meta mt-1" aria-live="polite">
            {autosaveMessage || "A recovery copy is kept in this browser while you write."}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_12rem] sm:items-start">
          <label className="label">
            Cover image URL <span className="font-normal text-ink-muted">(optional)</span>
            <input
              name="article_img_url"
              type="url"
              value={form.article_img_url || ""}
              onChange={updateField}
              placeholder="https://example.com/story-image.jpg"
              className="field mt-1"
            />
          </label>
          {form.article_img_url && (
            <img
              src={form.article_img_url}
              alt="Cover image preview"
              className="aspect-[3/2] w-full bg-shade object-cover"
            />
          )}
        </div>

        {visibleError && <Notice>{visibleError}</Notice>}

        <div className="flex flex-col gap-4 border-t border-rule pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="hint max-w-md">
            Drafts are private. Publishing adds the story to public feeds and
            your profile.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => submitAs("draft")}
              disabled={isSubmitting}
              className="btn btn-secondary"
            >
              {isSubmitting ? "Saving…" : draftLabel}
            </button>
            <button type="submit" disabled={isSubmitting} className="btn btn-primary">
              {isSubmitting ? "Saving…" : publishLabel}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

export default ArticleEditorForm;
