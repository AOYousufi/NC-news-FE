import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../../../Context/userContext";
import {
  createCollection,
  deleteCollection,
  fetchCollection,
  fetchCollections,
  removeArticleFromCollection,
  updateCollection,
} from "../../api/api";
import ArticleCard from "../Main/Articles/ArticleCard";
import EmptyState from "../UI/EmptyState";
import Loading from "../UI/Loading";
import Notice from "../UI/Notice";
import PageHeader from "../UI/PageHeader";

function Collections() {
  const { loggedUser, isAuthLoading } = useContext(UserContext);
  const navigate = useNavigate();
  const [collections, setCollections] = useState([]);
  const [activeCollection, setActiveCollection] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadCollections = async () => {
    const data = await fetchCollections();
    setCollections(data);
    return data;
  };

  useEffect(() => {
    if (!isAuthLoading && !loggedUser) {
      navigate("/login", { replace: true });
    }
  }, [isAuthLoading, loggedUser, navigate]);

  useEffect(() => {
    if (!loggedUser) return;

    loadCollections()
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [loggedUser]);

  const create = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;

    setError("");
    setIsSaving(true);

    try {
      const created = await createCollection({
        name: name.trim(),
        description: description.trim(),
      });
      setCollections((current) => [created, ...current]);
      setName("");
      setDescription("");
      setActiveCollection({ ...created, articles: [] });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const openCollection = async (collectionId) => {
    setError("");

    try {
      const collection = await fetchCollection(collectionId);
      setActiveCollection(collection);
    } catch (err) {
      setError(err.message);
    }
  };

  const rename = async (collectionId) => {
    if (!editingName.trim()) return;

    try {
      const updated = await updateCollection(collectionId, {
        name: editingName.trim(),
      });
      setCollections((current) =>
        current.map((item) =>
          item.collection_id === collectionId
            ? { ...item, ...updated }
            : item
        )
      );
      setActiveCollection((current) =>
        current?.collection_id === collectionId
          ? { ...current, ...updated }
          : current
      );
      setEditingId(null);
      setEditingName("");
    } catch (err) {
      setError(err.message);
    }
  };

  const removeCollection = async (collectionId) => {
    try {
      await deleteCollection(collectionId);
      setCollections((current) =>
        current.filter((item) => item.collection_id !== collectionId)
      );
      if (activeCollection?.collection_id === collectionId) {
        setActiveCollection(null);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const removeArticle = async (articleId) => {
    if (!activeCollection) return;

    try {
      await removeArticleFromCollection(activeCollection.collection_id, articleId);
      setActiveCollection((current) => ({
        ...current,
        articles: current.articles.filter(
          (article) => article.article_id !== articleId
        ),
      }));
      setCollections((current) =>
        current.map((item) =>
          item.collection_id === activeCollection.collection_id
            ? { ...item, article_count: Math.max(item.article_count - 1, 0) }
            : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  if (isAuthLoading || isLoading) return <Loading />;
  if (!loggedUser) return null;

  return (
    <section className="page py-8">
      <PageHeader
        title="Collections"
        description="Private reading lists. Only you can see them."
      />

      {error && <Notice className="mt-6">{error}</Notice>}

      <form
        onSubmit={create}
        className="mt-6 grid gap-3 border-b border-rule pb-6 sm:grid-cols-[1fr_1.5fr_auto] sm:items-end"
      >
        <label className="label">
          New collection name
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            className="field mt-1"
          />
        </label>
        <label className="label">
          Description <span className="font-normal text-ink-muted">(optional)</span>
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={300}
            className="field mt-1"
          />
        </label>
        <button
          type="submit"
          disabled={isSaving || !name.trim()}
          className="btn btn-primary"
        >
          {isSaving ? "Creating…" : "Create collection"}
        </button>
      </form>

      <div className="mt-8 grid gap-10 lg:grid-cols-[18rem_1fr]">
        <aside aria-labelledby="lists-heading">
          <h2 id="lists-heading" className="section-title">
            Your lists
          </h2>
          {collections.length ? (
            <ul>
              {collections.map((collection) => {
                const isActive =
                  activeCollection?.collection_id === collection.collection_id;

                return (
                  <li
                    key={collection.collection_id}
                    className={"border-b border-rule py-3 " + (isActive ? "bg-shade px-2" : "")}
                  >
                    {editingId === collection.collection_id ? (
                      <form
                        onSubmit={(event) => {
                          event.preventDefault();
                          rename(collection.collection_id);
                        }}
                        className="flex gap-2"
                      >
                        <label className="sr-only" htmlFor={"rename-" + collection.collection_id}>
                          New name for {collection.name}
                        </label>
                        <input
                          id={"rename-" + collection.collection_id}
                          value={editingName}
                          onChange={(event) => setEditingName(event.target.value)}
                          className="field min-w-0 flex-1 py-1.5 text-sm"
                        />
                        <button type="submit" className="btn btn-primary btn-sm">
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="btn btn-quiet btn-sm"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <button
                        type="button"
                        aria-current={isActive ? "true" : undefined}
                        onClick={() => openCollection(collection.collection_id)}
                        className="w-full text-left"
                      >
                        <span className="block font-semibold hover:underline">
                          {collection.name}
                        </span>
                        <span className="meta">
                          {collection.article_count}{" "}
                          {Number(collection.article_count) === 1 ? "article" : "articles"}
                        </span>
                      </button>
                    )}

                    {editingId !== collection.collection_id && (
                      <div className="mt-1 flex gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(collection.collection_id);
                            setEditingName(collection.name);
                          }}
                          className="btn btn-quiet btn-sm -ml-3"
                        >
                          Rename
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCollection(collection.collection_id)}
                          className="btn btn-quiet btn-sm text-disagree hover:bg-disagree-tint hover:text-disagree"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-4 text-sm text-ink-soft">
              No collections yet. Create your first one above.
            </p>
          )}
        </aside>

        <div className="min-w-0">
          {activeCollection ? (
            <section aria-labelledby="collection-heading">
              <h2
                id="collection-heading"
                className="border-t-2 border-ink pt-2 font-serif text-2xl font-bold"
              >
                {activeCollection.name}
              </h2>
              {activeCollection.description && (
                <p className="mt-1 text-ink-soft">{activeCollection.description}</p>
              )}

              {activeCollection.articles.length ? (
                <ul className="mt-2">
                  {activeCollection.articles.map((article) => (
                    <li key={article.article_id}>
                      <ArticleCard article={article} headingLevel={3} />
                      <button
                        type="button"
                        onClick={() => removeArticle(article.article_id)}
                        className="btn btn-quiet btn-sm -ml-3 -mt-3 mb-2 text-disagree hover:bg-disagree-tint hover:text-disagree"
                      >
                        Remove from collection
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState className="mt-6" title="This collection is empty">
                  Open any article and choose Add to collection.
                </EmptyState>
              )}
            </section>
          ) : (
            <EmptyState
              title="Choose a collection"
              action={
                <Link to="/articles" className="btn btn-secondary">
                  Browse articles
                </Link>
              }
            >
              Select a list to see its stories, or add stories from any article
              page.
            </EmptyState>
          )}
        </div>
      </div>
    </section>
  );
}

export default Collections;
