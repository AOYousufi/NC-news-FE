import { useContext, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { UserContext } from "../../../../Context/userContext";
import {
  fetchArticlesPage,
  fetchTopicFollowStatus,
  fetchTopics,
  followTopic,
  unfollowTopic,
} from "../../../api/api";
import { humanize } from "../../../utils/format";
import EmptyState from "../../UI/EmptyState";
import Error from "../../UI/error";
import Loading from "../../UI/Loading";
import PageHeader from "../../UI/PageHeader";
import Pagination from "../../UI/Pagination";
import SortControls from "../../UI/SortControls";
import ArticleCard from "./ArticleCard";

const PAGE_SIZE = 8;

function ListArticlesByTopic() {
  const { topic } = useParams();
  const { loggedUser } = useContext(UserContext);
  const [articles, setArticles] = useState([]);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [description, setDescription] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();

  const sortCriteria = searchParams.get("sort_by") || "created_at";
  const sortOrder = searchParams.get("order") || "desc";
  const page = Math.max(Number(searchParams.get("p")) || 1, 1);

  useEffect(() => {
    setIsLoading(true);
    setError(null);

    fetchArticlesPage({
      sort_by: sortCriteria,
      order: sortOrder,
      topic,
      limit: PAGE_SIZE,
      p: page,
    })
      .then((data) => {
        setArticles(data.articles);
        setPagination(data.pagination);
      })
      .catch(setError)
      .finally(() => setIsLoading(false));
  }, [page, sortCriteria, sortOrder, topic]);

  useEffect(() => {
    let active = true;

    fetchTopics()
      .then((topics) => {
        const match = topics.find((item) => item.slug === topic);
        if (active) setDescription(match?.description || "");
      })
      .catch(() => {
        if (active) setDescription("");
      });

    return () => {
      active = false;
    };
  }, [topic]);

  useEffect(() => {
    if (!loggedUser) {
      setIsFollowing(false);
      return;
    }

    let active = true;

    fetchTopicFollowStatus(topic)
      .then(({ following }) => {
        if (active) setIsFollowing(following);
      })
      .catch(() => {
        if (active) setIsFollowing(false);
      });

    return () => {
      active = false;
    };
  }, [loggedUser, topic]);

  const toggleFollow = async () => {
    if (!loggedUser || isFollowLoading) return;

    const previous = isFollowing;
    setIsFollowing(!previous);
    setIsFollowLoading(true);

    try {
      if (previous) {
        await unfollowTopic(topic);
      } else {
        await followTopic(topic);
      }
    } catch (err) {
      setIsFollowing(previous);
      setError(err);
    } finally {
      setIsFollowLoading(false);
    }
  };

  const updateSearch = (changes) => {
    const next = new URLSearchParams(searchParams);

    Object.entries(changes).forEach(([key, value]) => {
      next.set(key, String(value));
    });

    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const changeSort = (key, value) => {
    updateSearch({ [key]: value, p: 1 });
  };

  if (error) return <Error error={error} />;

  const hasPrevious = pagination?.has_previous ?? page > 1;
  const hasNext = pagination?.has_next ?? false;

  return (
    <section className="page py-8">
      <PageHeader
        title={humanize(topic)}
        description={description || "Stories filed under " + topic + "."}
        actions={
          loggedUser ? (
            <button
              type="button"
              onClick={toggleFollow}
              disabled={isFollowLoading}
              aria-pressed={isFollowing}
              className="toggle min-h-10 px-4 text-sm"
            >
              {isFollowing ? "Following topic" : "Follow topic"}
            </button>
          ) : (
            <Link to="/login" className="btn btn-secondary">
              Log in to follow
            </Link>
          )
        }
      />

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6">
        <SortControls sortBy={sortCriteria} order={sortOrder} onChange={changeSort} />
        {pagination?.total_count !== undefined && (
          <p className="meta">
            {pagination.total_count}{" "}
            {pagination.total_count === 1 ? "story" : "stories"}
          </p>
        )}
      </div>

      {isLoading ? (
        <Loading compact />
      ) : articles.length === 0 ? (
        <EmptyState
          className="mt-6"
          title={hasPrevious ? "No stories on this page" : "No stories in this topic yet"}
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
          {hasPrevious ? null : "Published stories filed under " + topic + " will appear here."}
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

export default ListArticlesByTopic;
