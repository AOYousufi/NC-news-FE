import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { UserContext } from "../../../../Context/userContext";
import {
  fetchArticles,
  fetchFollowStatus,
  fetchUser,
  fetchUserComments,
  fetchUserStats,
  followUser,
  unfollowUser,
} from "../../../api/api";
import { countLabel, formatDate, humanize } from "../../../utils/format";
import ArticleCard from "../Articles/ArticleCard";
import Avatar from "../../UI/Avatar";
import EmptyState from "../../UI/EmptyState";
import Error from "../../UI/error";
import Loading from "../../UI/Loading";
import TabList from "../../UI/TabList";

function PublicUserProfile() {
  const { username } = useParams();
  const { loggedUser } = useContext(UserContext);
  const [user, setUser] = useState(null);
  const [articles, setArticles] = useState([]);
  const [comments, setComments] = useState([]);
  const [activeTab, setActiveTab] = useState("articles");
  const [isFollowing, setIsFollowing] = useState(false);
  const [stats, setStats] = useState(null);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const isSelf = loggedUser?.username === username;

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    setActiveTab("articles");

    Promise.all([
      fetchUser(username),
      fetchArticles({
        author: username,
        sort_by: "created_at",
        order: "desc",
      }),
      fetchUserStats(username),
      fetchUserComments(username),
    ])
      .then(([userData, articleData, statsData, commentData]) => {
        setUser(userData);
        setArticles(articleData);
        setStats(statsData);
        setComments(commentData);
      })
      .catch(setError)
      .finally(() => setIsLoading(false));
  }, [username]);

  useEffect(() => {
    if (!loggedUser || isSelf) {
      setIsFollowing(false);
      return;
    }

    let active = true;

    fetchFollowStatus(username)
      .then(({ following }) => {
        if (active) setIsFollowing(following);
      })
      .catch(() => {
        if (active) setIsFollowing(false);
      });

    return () => {
      active = false;
    };
  }, [isSelf, loggedUser, username]);

  const toggleFollow = async () => {
    if (!loggedUser || isSelf || isFollowLoading) return;

    const previous = isFollowing;
    setIsFollowing(!previous);
    setIsFollowLoading(true);

    try {
      if (previous) {
        await unfollowUser(username);
      } else {
        await followUser(username);
      }
    } catch (err) {
      setIsFollowing(previous);
      setError(err);
    } finally {
      setIsFollowLoading(false);
    }
  };

  if (error) return <Error error={error} />;
  if (isLoading || !user) return <Loading />;

  const articleCount = stats?.articles ?? articles.length;
  const commentCount = stats?.comments ?? comments.length;

  const tabs = [
    { value: "articles", label: "Articles", count: articleCount },
    { value: "comments", label: "Comments", count: commentCount },
    { value: "about", label: "About" },
  ];

  const facts = [
    countLabel(articleCount, "article"),
    countLabel(commentCount, "comment"),
    countLabel(stats?.followers ?? 0, "follower"),
    (stats?.following ?? 0) + " following",
    countLabel(stats?.article_votes_received ?? 0, "article vote") + " received",
    countLabel(stats?.comment_votes_received ?? 0, "comment vote") + " received",
  ];

  return (
    <section className="page py-8">
      <header className="flex flex-col gap-5 border-b border-rule pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-5">
          <Avatar user={user} size="lg" />
          <div className="min-w-0">
            <h1 className="font-serif text-3xl font-bold leading-tight sm:text-4xl">
              {user.name}
            </h1>
            <p className="meta mt-1">{user.username}</p>
            {user.bio && (
              <p className="mt-3 max-w-measure text-ink-soft">{user.bio}</p>
            )}
            <p className="meta mt-3">{facts.join(" · ")}</p>
          </div>
        </div>

        {!isSelf &&
          (loggedUser ? (
            <button
              type="button"
              onClick={toggleFollow}
              disabled={isFollowLoading}
              aria-pressed={isFollowing}
              className="toggle min-h-10 shrink-0 px-4 text-sm"
            >
              {isFollowing ? "Following" : "Follow"}
            </button>
          ) : (
            <Link to="/login" className="btn btn-secondary shrink-0">
              Log in to follow
            </Link>
          ))}

        {isSelf && (
          <Link to="/userProfile" className="btn btn-secondary shrink-0">
            Edit profile
          </Link>
        )}
      </header>

      {user.pinned_article_id && user.pinned_article_title && (
        <section aria-labelledby="featured-heading" className="mt-8 max-w-4xl">
          <h2 id="featured-heading" className="section-title">
            Featured story
          </h2>
          <Link
            to={"/articles/" + user.pinned_article_id}
            className="group mt-4 flex items-start gap-5"
          >
            {user.pinned_article_img_url && (
              <img
                src={user.pinned_article_img_url}
                alt=""
                width="192"
                height="128"
                className="h-24 w-36 shrink-0 bg-shade object-cover sm:h-32 sm:w-48"
              />
            )}
            <span>
              <span className="block font-serif text-2xl font-bold leading-snug group-hover:underline">
                {user.pinned_article_title}
              </span>
              <span className="meta mt-2 block">
                {humanize(user.pinned_article_topic)}
              </span>
            </span>
          </Link>
        </section>
      )}

      <TabList
        label="Profile sections"
        idPrefix="profile"
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mt-10 border-b border-rule"
      />

      <div
        id="profile-panel"
        role="tabpanel"
        aria-labelledby={"profile-tab-" + activeTab}
        className="max-w-4xl"
      >
        {activeTab === "articles" &&
          (articles.length === 0 ? (
            <EmptyState className="mt-6" title="No published articles yet" />
          ) : (
            articles.map((article) => (
              <ArticleCard key={article.article_id} article={article} />
            ))
          ))}

        {activeTab === "comments" &&
          (comments.length === 0 ? (
            <EmptyState className="mt-6" title="No public comments yet" />
          ) : (
            <ul>
              {comments.map((comment) => (
                <li key={comment.comment_id} className="border-b border-rule py-5">
                  <p className="meta">
                    On{" "}
                    <Link
                      to={"/articles/" + comment.article_id}
                      className="font-semibold text-link hover:underline"
                    >
                      {comment.article_title}
                    </Link>
                  </p>
                  <p className="mt-2 max-w-measure leading-7">{comment.body}</p>
                  <p className="meta mt-2">
                    {formatDate(comment.created_at)} ·{" "}
                    {countLabel(comment.votes, "vote")}
                  </p>
                </li>
              ))}
            </ul>
          ))}

        {activeTab === "about" && (
          <div className="py-6">
            {user.bio ? (
              <p className="max-w-measure whitespace-pre-line leading-7">{user.bio}</p>
            ) : (
              <p className="max-w-measure leading-7 text-ink-soft">
                {user.name} has not written a bio yet. They have published{" "}
                {countLabel(articleCount, "article")} and written{" "}
                {countLabel(commentCount, "comment")} on NC News.
              </p>
            )}
            <Link to="/users" className="link mt-6 inline-block text-sm">
              Back to the community
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default PublicUserProfile;
