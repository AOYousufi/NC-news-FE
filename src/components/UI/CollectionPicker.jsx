import { useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";
import {
  addArticleToCollection,
  fetchCollections,
} from "../../api/api";
import Notice from "./Notice";

function CollectionPicker({ articleId }) {
  const [collections, setCollections] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const panelId = useId();

  useEffect(() => {
    if (!isOpen || collections.length) return;

    setIsLoading(true);
    fetchCollections()
      .then(setCollections)
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [collections.length, isOpen]);

  const add = async (collection) => {
    setAddingId(collection.collection_id);
    setMessage("");
    setError("");

    try {
      await addArticleToCollection(collection.collection_id, articleId);
      setMessage("Added to " + collection.name + ".");
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingId(null);
    }
  };

  return (
    <>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => {
          setIsOpen((current) => !current);
          setMessage("");
          setError("");
        }}
        className="btn btn-secondary btn-sm"
      >
        Add to collection
      </button>

      {isOpen && (
        <div
          id={panelId}
          className="order-last mt-1 basis-full rounded border border-rule bg-shade p-4 sm:max-w-md"
        >
          <p className="font-semibold">Choose a collection</p>
          <p className="meta mt-1">
            Adding a story twice is safe; it is only listed once.
          </p>

          {isLoading ? (
            <p className="meta mt-4">Loading your collections…</p>
          ) : collections.length ? (
            <ul className="mt-3 divide-y divide-rule border-y border-rule">
              {collections.map((collection) => (
                <li key={collection.collection_id}>
                  <button
                    type="button"
                    onClick={() => add(collection)}
                    disabled={addingId === collection.collection_id}
                    className="flex w-full items-center justify-between gap-3 px-1 py-2.5 text-left text-sm hover:bg-paper disabled:opacity-60"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">
                        {collection.name}
                      </span>
                      <span className="meta">
                        {collection.article_count}{" "}
                        {Number(collection.article_count) === 1 ? "article" : "articles"}
                      </span>
                    </span>
                    <span className="text-link">Add</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm">
              You have no collections yet.{" "}
              <Link to="/collections" className="link">
                Create one
              </Link>
              .
            </p>
          )}

          {message && (
            <p role="status" className="mt-3 text-sm font-semibold text-agree">
              {message}
            </p>
          )}
          {error && <Notice className="mt-3">{error}</Notice>}
        </div>
      )}
    </>
  );
}

export default CollectionPicker;
