import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { UserContext } from "../../../../Context/userContext";
import {
  fetchArticleRevisions,
  fetchManagedArticle,
  updateArticleContent,
} from "../../../api/api";
import { countLabel, formatDateTime, humanize } from "../../../utils/format";
import Error from "../../UI/error";
import Loading from "../../UI/Loading";
import SectionHeader from "../../UI/SectionHeader";
import ArticleEditorForm from "./ArticleEditorForm";

function EditArticle() {
  const { article_id } = useParams();
  const { loggedUser, isAuthLoading } = useContext(UserContext);
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [saveError, setSaveError] = useState("");
  const [revisions, setRevisions] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && !loggedUser) {
      navigate("/login", { replace: true });
    }
  }, [isAuthLoading, loggedUser, navigate]);

  useEffect(() => {
    if (!loggedUser) return;

    Promise.all([
      fetchManagedArticle(article_id),
      fetchArticleRevisions(article_id),
    ])
      .then(([articleData, revisionData]) => {
        setArticle(articleData);
        setRevisions(revisionData);
      })
      .catch(setLoadError);
  }, [article_id, loggedUser]);

  const initialValues = useMemo(
    () =>
      article
        ? {
            title: article.title,
            topic: article.topic,
            body: article.body,
            article_img_url: article.article_img_url || "",
          }
        : undefined,
    [article]
  );

  if (isAuthLoading || (loggedUser && !article && !loadError)) {
    return <Loading />;
  }

  if (loadError) return <Error error={loadError} />;
  if (!loggedUser || !article) return null;

  if (article.author !== loggedUser.username) {
    return (
      <section className="page py-16">
        <div className="max-w-measure">
          <h1 className="font-serif text-3xl font-bold">You cannot edit this article</h1>
          <p className="mt-3 text-ink-soft">Only the author can change a story.</p>
          <Link to="/articles" className="btn btn-primary mt-6">
            Back to articles
          </Link>
        </div>
      </section>
    );
  }

  const handleUpdate = async (updates) => {
    setSaveError("");
    setIsSubmitting(true);

    try {
      const updated = await updateArticleContent(article.article_id, updates);
      localStorage.removeItem(
        "nc-news-editor:article:" + article.article_id
      );
      navigate(
        updated.status === "draft"
          ? "/dashboard"
          : "/articles/" + updated.article_id
      );
    } catch (err) {
      setSaveError(err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <ArticleEditorForm
        initialValues={initialValues}
        initialStatus={article.status || "published"}
        autosaveKey={"article:" + article.article_id}
        heading={article.status === "draft" ? "Continue your draft" : "Edit your story"}
        description="Keep it as a private draft or publish it when you are happy with it."
        onSubmit={handleUpdate}
        isSubmitting={isSubmitting}
        serverError={saveError}
      />

      <section aria-labelledby="revisions-heading" className="page pb-12">
        <div className="max-w-3xl">
          <SectionHeader id="revisions-heading" title="Previous versions">
            <span className="meta">{countLabel(revisions.length, "revision")}</span>
          </SectionHeader>

          {revisions.length ? (
            <ul>
              {revisions.map((revision, index) => (
                <li key={revision.revision_id} className="border-b border-rule">
                  <details className="py-3">
                    <summary className="cursor-pointer text-sm font-semibold">
                      Version {revisions.length - index}
                      <span className="meta ml-2 font-normal">
                        {formatDateTime(revision.created_at)}
                      </span>
                    </summary>
                    <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-[6rem_1fr]">
                      <dt className="text-ink-muted">Title</dt>
                      <dd>{revision.title}</dd>
                      <dt className="text-ink-muted">Topic</dt>
                      <dd>{humanize(revision.topic)}</dd>
                      <dt className="text-ink-muted">Status</dt>
                      <dd>{humanize(revision.status)}</dd>
                      <dt className="text-ink-muted">Body</dt>
                      <dd className="whitespace-pre-line font-serif leading-relaxed">
                        {revision.body}
                      </dd>
                    </dl>
                  </details>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-sm text-ink-soft">
              No previous versions yet. Saving an edit creates one.
            </p>
          )}
        </div>
      </section>
    </>
  );
}

export default EditArticle;
