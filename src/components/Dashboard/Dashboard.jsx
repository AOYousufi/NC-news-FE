import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../../../Context/userContext";
import {
  fetchActivity,
  fetchDrafts,
  fetchFollowing,
  fetchSavedArticles,
} from "../../api/api";
import { formatDateTime, humanize } from "../../utils/format";
import ArticleCard from "../Main/Articles/ArticleCard";
import Avatar from "../UI/Avatar";
import EmptyState from "../UI/EmptyState";
import Icon from "../UI/Icon";
import Loading from "../UI/Loading";
import Notice from "../UI/Notice";
import PageHeader from "../UI/PageHeader";
import SectionHeader from "../UI/SectionHeader";

const ACTIVITY_FILTERS = [
  ["all", "All"],
  ["article", "Articles"],
  ["comment", "Comments"],
  ["saved", "Saved"],
  ["follow", "Follows"],
];

function Dashboard() {
  const { loggedUser, isAuthLoading } = useContext(UserContext);
  const navigate = useNavigate();
  const [activity, setActivity] = useState(null);
  const [saved, setSaved] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [following, setFollowing] = useState([]);
  const [activityFilter, setActivityFilter] = useState("all");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthLoading && !loggedUser) {
      navigate("/login", { replace: true });
    }
  }, [isAuthLoading, loggedUser, navigate]);

  useEffect(() => {
    if (!loggedUser) return;

    Promise.all([
      fetchActivity(),
      fetchSavedArticles(),
      fetchDrafts(),
      fetchFollowing(),
    ])
      .then(([activityData, savedData, draftData, followingData]) => {
        setActivity(activityData);
        setSaved(savedData);
        setDrafts(draftData);
        setFollowing(followingData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [loggedUser]);

  if (isAuthLoading || isLoading) return <Loading />;
  if (!loggedUser) return null;

  const stats = activity?.stats || {};

  const filteredActivity = (activity?.activity || []).filter(
    (item) => activityFilter === "all" || item.type === activityFilter
  );

  const activityLabel = (item) => {
    if (item.type === "article") return "Published an article";
    if (item.type === "comment") return "Commented on an article";
    if (item.type === "saved") return "Saved an article";
    if (item.type === "follow") return "Followed a member";
    return "Activity";
  };

  const summary = [
    ["Published", stats.published_articles || 0],
    ["Drafts", stats.drafts || 0],
    ["Comments", stats.comments || 0],
    ["Saved", stats.saved_articles || 0],
    ["Following", stats.following || 0],
  ];

  return (
    <section className="page py-8">
      <PageHeader
        title="Dashboard"
        description={"Welcome back, " + loggedUser.name + "."}
        actions={
          <Link to="/articles/new" className="btn btn-primary">
            <Icon name="pen" className="h-4 w-4" />
            Write a story
          </Link>
        }
      >
        <dl className="mt-6 grid grid-cols-3 gap-4 sm:flex sm:gap-10">
          {summary.map(([label, value]) => (
            <div key={label}>
              <dt className="meta">{label}</dt>
              <dd className="font-serif text-2xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      {error && <Notice className="mt-6">{error}</Notice>}

      <div className="mt-10 grid gap-12 lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby="saved-heading">
          <SectionHeader id="saved-heading" title="Saved for later">
            <span className="meta">{saved.length}</span>
          </SectionHeader>
          {saved.length ? (
            saved.slice(0, 4).map((article) => (
              <ArticleCard key={article.article_id} article={article} headingLevel={3} />
            ))
          ) : (
            <EmptyState className="mt-4" title="Nothing saved yet">
              Use Save on any article to keep it here.
            </EmptyState>
          )}
        </section>

        <section aria-labelledby="activity-heading">
          <h2 id="activity-heading" className="section-title">
            Recent activity
          </h2>
          <div
            role="group"
            aria-label="Filter activity"
            className="mt-3 flex flex-wrap gap-x-5 border-b border-rule"
          >
            {ACTIVITY_FILTERS.map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setActivityFilter(value)}
                aria-pressed={activityFilter === value}
                className="tab"
              >
                {label}
              </button>
            ))}
          </div>

          {filteredActivity.length ? (
            <ol>
              {filteredActivity.slice(0, 10).map((item, index) => (
                <li
                  key={item.type + "-" + item.resource_id + "-" + index}
                  className="border-b border-rule py-3"
                >
                  <p className="text-sm">
                    <span className="text-ink-soft">{activityLabel(item)}:</span>{" "}
                    <span className="break-words font-semibold">{item.label}</span>
                  </p>
                  <p className="meta mt-0.5">
                    <time dateTime={item.occurred_at}>
                      {formatDateTime(item.occurred_at)}
                    </time>
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="py-6 text-sm text-ink-soft">
              No activity in this category yet.
            </p>
          )}
        </section>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="drafts-heading">
          <SectionHeader id="drafts-heading" title="Drafts">
            <Link to="/articles/new" className="link text-sm">
              New draft
            </Link>
          </SectionHeader>
          {drafts.length ? (
            <ul>
              {drafts.map((draft) => (
                <li key={draft.article_id} className="border-b border-rule py-4">
                  <Link
                    to={"/articles/" + draft.article_id + "/edit"}
                    className="font-serif text-lg font-semibold hover:underline"
                  >
                    {draft.title}
                  </Link>
                  <p className="meta mt-1">
                    Draft · {humanize(draft.topic)} · only visible to you
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-sm text-ink-soft">
              No drafts. Stories you save as drafts stay private until you
              publish them.
            </p>
          )}
        </section>

        <section aria-labelledby="following-heading">
          <SectionHeader id="following-heading" title="Writers you follow">
            <Link to="/following" className="link text-sm">
              Following feed
            </Link>
          </SectionHeader>
          {following.length ? (
            <ul className="grid sm:grid-cols-2 sm:gap-x-6">
              {following.map((user) => (
                <li key={user.username} className="border-b border-rule">
                  <Link
                    to={"/users/" + user.username}
                    className="group flex items-center gap-3 py-3"
                  >
                    <Avatar user={user} size="sm" decorative />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold group-hover:underline">
                        {user.name}
                      </span>
                      <span className="meta block truncate">{user.username}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-sm text-ink-soft">
              You are not following anyone yet.{" "}
              <Link to="/users" className="link">
                Browse the community
              </Link>
              .
            </p>
          )}
        </section>
      </div>
    </section>
  );
}

export default Dashboard;
