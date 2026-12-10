import { useContext, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { UserContext } from "../../../../Context/userContext";
import { fetchArticlesPage } from "../../../api/api";
import EmptyState from "../../UI/EmptyState";
import Error from "../../UI/error";
import Icon from "../../UI/Icon";
import Loading from "../../UI/Loading";
import Notice from "../../UI/Notice";
import PageHeader from "../../UI/PageHeader";
import Pagination from "../../UI/Pagination";
import SortControls from "../../UI/SortControls";
import ArticleCard from "./ArticleCard";

const PAGE_SIZE = 8;

function Articles() {
  const { loggedUser } = useContext(UserContext);
  const [articles, setArticles] = useState([]);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const sortCriteria = searchParams.get("sort_by") || "created_at";
  const sortOrder = searchParams.get("order") || "desc";
  const page = Math.max(Number(searchParams.get("p")) || 1, 1);
  const search = searchParams.get("search") || "";
  const dateFrom = searchParams.get("date_from") || "";
  const dateTo = searchParams.get("date_to") || "";
  const [searchInput, setSearchInput] = useState(search);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    setIsLoading(true);
    setError(null);

    fetchArticlesPage({
      sort_by: sortCriteria,
      order: sortOrder,
      search: search || undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
      limit: PAGE_SIZE,
      p: page,
    })
      .then((data) => {
        setArticles(data.articles);
        setPagination(data.pagination);
      })
      .catch(setError)
      .finally(() => setIsLoading(false));
  }, [dateFrom, dateTo, page, search, sortCriteria, sortOrder]);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateSearch = (changes) => {
    const next = new URLSearchParams(searchParams);

    Object.entries(changes).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });

    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const changeSort = (key, value) => {
    updateSearch({ [key]: value, p: 1 });
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const cleaned = searchInput.trim();

    if (cleaned && cleaned.length < 2) {
      setSearchError("Search needs at least 2 characters.");
      return;
    }

    setSearchError("");
    updateSearch({ search: cleaned || undefined, p: 1 });
  };

  if (error) return <Error error={error} />;

  const hasPrevious = pagination?.has_previous ?? page > 1;
  const hasNext = pagination?.has_next ?? false;
  const hasDateFilter = Boolean(dateFrom || dateTo);

  return (
    <section className="page py-8">
      <PageHeader
        title="Articles"
        description="Every published story on NC News. Search, filter by date or change the order."
        actions={
          loggedUser ? (
            <Link to="/articles/new" className="btn btn-primary">
              <Icon name="pen" className="h-4 w-4" />
              Write article
            </Link>
          ) : (
            <Link to="/login" className="btn btn-secondary">
              Log in to write
            </Link>
          )
        }
      />

      <div className="mt-6 grid gap-5 border-b border-rule pb-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-8">
        <form onSubmit={submitSearch} role="search">
          <label htmlFor="article-search" className="label">
            Search
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="article-search"
              type="search"
              value={searchInput}
              onChange={(event) => {
                setSearchInput(event.target.value);
                setSearchError("");
              }}
              aria-describedby={searchError ? "article-search-error" : undefined}
              placeholder="Search stories, article text or authors..."
              className="field min-w-0 flex-1"
            />
            <button type="submit" className="btn btn-primary">
              Search
            </button>
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearchError("");
                  updateSearch({ search: undefined, p: 1 });
                }}
                className="btn btn-secondary"
              >
                Clear
              </button>
            )}
          </div>
          {searchError && (
            <Notice id="article-search-error" className="mt-2">
              {searchError}
            </Notice>
          )}
        </form>

        <div className="flex flex-wrap items-end gap-3">
          <label className="label">
            From
            <input
              type="date"
              value={dateFrom}
              onChange={(event) =>
                updateSearch({ date_from: event.target.value || undefined, p: 1 })
              }
              className="field mt-1 w-auto py-2 text-sm"
            />
          </label>
          <label className="label">
            To
            <input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(event) =>
                updateSearch({ date_to: event.target.value || undefined, p: 1 })
              }
              className="field mt-1 w-auto py-2 text-sm"
            />
          </label>
          {hasDateFilter && (
            <button
              type="button"
              onClick={() =>
                updateSearch({ date_from: undefined, date_to: undefined, p: 1 })
              }
              className="btn btn-quiet btn-sm"
            >
              Clear dates
            </button>
          )}
          <SortControls sortBy={sortCriteria} order={sortOrder} onChange={changeSort} />
        </div>
      </div>

      <p className="meta mt-4" aria-live="polite">
        {search && <span className="font-semibold text-ink">Results for “{search}” · </span>}
        {pagination?.total_count !== undefined
          ? pagination.total_count + (pagination.total_count === 1 ? " story" : " stories")
          : ""}
      </p>

      {isLoading ? (
        <Loading compact />
      ) : articles.length === 0 ? (
        <EmptyState
          className="mt-6"
          title={search ? "No stories match this search" : "No stories on this page"}
          action={
            hasPrevious ? (
              <button
                type="button"
                onClick={() => updateSearch({ p: page - 1 })}
                className="btn btn-secondary"
              >
                Go back a page
              </button>
            ) : null
          }
        >
          {search || hasDateFilter
            ? "Try a different word or widen the date range."
            : null}
        </EmptyState>
      ) : (
        <>
          <div className="max-w-4xl">
            {articles.map((article) => (
              <ArticleCard key={article.article_id} article={article} />
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={pagination?.total_pages}
            hasPrevious={hasPrevious}
            hasNext={hasNext}
            onChange={(nextPage) => updateSearch({ p: nextPage })}
          />
        </>
      )}
    </section>
  );
}

export default Articles;
