import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { UserContext } from "../../../../Context/userContext";
import {
  deleteArticle,
  fetchArticle,
  fetchArticleReaction,
  fetchArticleReactions,
  fetchArticleRecommendations,
  fetchArticleVote,
  fetchSavedArticles,
  saveArticle,
  unsaveArticle,
  updateArticleReaction,
  updateVotes,
} from "../../../api/api";
import {
  countLabel,
  formatDate,
  formatDateTime,
  humanize,
  readingMinutes,
  wasEdited,
} from "../../../utils/format";
import CollectionPicker from "../../UI/CollectionPicker";
import Error from "../../UI/error";
import Icon from "../../UI/Icon";
import Loading from "../../UI/Loading";
import MetaLine from "../../UI/MetaLine";
import Notice from "../../UI/Notice";
import ReportButton from "../../UI/ReportButton";
import PostComment from "./addNewComment";
import ArticleComments from "./articlesComments";

const REACTIONS = [
  ["insightful", "Insightful"],
  ["useful", "Useful"],
  ["funny", "Funny"],
];

const EMPTY_REACTION_COUNTS = { insightful: 0, useful: 0, funny: 0 };

function SingleArticle() {
  const { article_id } = useParams();
  const navigate = useNavigate();
  const { loggedUser } = useContext(UserContext);
  const [article, setArticle] = useState(null);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState("");
  const [votes, setVotes] = useState(0);
  const [userVote, setUserVote] = useState(0);
  const [isVoting, setIsVoting] = useState(false);
  const [isVoteLoading, setIsVoteLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaveLoading, setIsSaveLoading] = useState(false);
  const [comments, setComments] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [readingProgress, setReadingProgress] = useState(0);
  const [reactionCounts, setReactionCounts] = useState(EMPTY_REACTION_COUNTS);
  const [userReaction, setUserReaction] = useState(null);
  const [canReact, setCanReact] = useState(false);
  const [isReacting, setIsReacting] = useState(false);
  const articleRef = useRef(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setError(null);
    setActionError("");
    setArticle(null);
    setUserVote(0);
    setIsSaved(false);
    setRecommendations([]);
    setReactionCounts(EMPTY_REACTION_COUNTS);
    setUserReaction(null);
    setCanReact(false);
    setReadingProgress(0);
    setShowDeleteConfirm(false);

    Promise.all([
      fetchArticle(article_id),
      fetchArticleRecommendations(article_id, { limit: 4 }).catch(() => []),
      fetchArticleReactions(article_id).catch(() => EMPTY_REACTION_COUNTS),
    ])
      .then(([data, recommended, reactions]) => {
        setArticle(data);
        setVotes(data.votes);
        setRecommendations(recommended);
        setReactionCounts(reactions);
      })
      .catch(setError);
  }, [article_id]);

  useEffect(() => {
    if (!article) return;

    const updateProgress = () => {
      const element = articleRef.current;
      if (!element) return;

      const rect = element.getBoundingClientRect();
      const articleHeight = Math.max(element.offsetHeight - window.innerHeight, 1);
      const scrolled = Math.min(Math.max(-rect.top + 96, 0), articleHeight);
      setReadingProgress(Math.min((scrolled / articleHeight) * 100, 100));
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [article]);

  useEffect(() => {
    if (!article || !loggedUser) {
      setUserVote(0);
      setUserReaction(null);
      setCanReact(false);
      setIsSaved(false);
      return;
    }

    let active = true;

    fetchSavedArticles()
      .then((articles) => {
        if (active) {
          setIsSaved(
            articles.some(
              (savedArticle) =>
                savedArticle.article_id === article.article_id
            )
          );
        }
      })
      .catch(() => {
        if (active) setIsSaved(false);
      });

    if (loggedUser.username === article.author) {
      setUserVote(0);
      setUserReaction(null);
      setCanReact(false);
      return () => {
        active = false;
      };
    }

    setIsVoteLoading(true);

    Promise.all([
      fetchArticleVote(article.article_id),
      fetchArticleReaction(article.article_id).catch(() => ({
        reaction: null,
        can_react: true,
      })),
    ])
      .then(([voteState, reactionState]) => {
        if (!active) return;
        setUserVote(voteState.vote);
        setUserReaction(reactionState.reaction);
        setCanReact(reactionState.can_react);
      })
      .catch(() => {
        if (!active) return;
        setUserVote(0);
        setUserReaction(null);
        setCanReact(true);
      })
      .finally(() => {
        if (active) setIsVoteLoading(false);
      });

    return () => {
      active = false;
    };
  }, [article, loggedUser]);

  const ownsArticle = loggedUser?.username === article?.author;

  const handleVote = async (choice) => {
    if (!loggedUser || ownsArticle || isVoting || isVoteLoading) return;

    const previousVote = userVote;
    const previousVotes = votes;
    const nextVote = previousVote === choice ? 0 : choice;
    const delta = nextVote - previousVote;

    setUserVote(nextVote);
    setVotes((current) => current + delta);
    setIsVoting(true);
    setActionError("");

    try {
      const updated = await updateVotes(article.article_id, {
        inc_votes: choice,
      });
      setVotes(updated.votes);
      setUserVote(updated.user_vote);
    } catch (err) {
      setVotes(previousVotes);
      setUserVote(previousVote);
      setActionError(err.message);
    } finally {
      setIsVoting(false);
    }
  };

  const handleReaction = async (reaction) => {
    if (!loggedUser || ownsArticle || !canReact || isReacting) return;

    setIsReacting(true);
    setActionError("");

    try {
      const updated = await updateArticleReaction(
        article.article_id,
        reaction
      );
      setUserReaction(updated.reaction);
      setReactionCounts(updated.counts);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setIsReacting(false);
    }
  };

  const toggleSaved = async () => {
    if (!loggedUser || isSaveLoading) return;

    const previous = isSaved;
    setIsSaved(!previous);
    setIsSaveLoading(true);
    setActionError("");

    try {
      if (previous) {
        await unsaveArticle(article.article_id);
      } else {
        await saveArticle(article.article_id);
      }
    } catch (err) {
      setIsSaved(previous);
      setActionError(err.message);
    } finally {
      setIsSaveLoading(false);
    }
  };

  const handleDelete = async () => {
    setActionError("");
    setIsDeleting(true);

    try {
      await deleteArticle(article.article_id);
      navigate("/articles", { replace: true });
    } catch (err) {
      setActionError(err.message);
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (error) return <Error error={error} />;
  if (!article) return <Loading />;

  const edited = wasEdited(article);
  const voteDisabled = isVoting || isVoteLoading;
  const reactionDisabled = !loggedUser || ownsArticle || !canReact || isReacting;

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed left-0 top-0 z-50 h-[3px] bg-link transition-[width] duration-150"
        style={{ width: readingProgress + "%" }}
      />

      <div className="page grid gap-12 py-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">
          <article ref={articleRef} className="max-w-3xl">
            <header>
              <nav aria-label="Breadcrumb" className="meta">
                <ol className="flex items-center gap-2">
                  <li>
                    <Link to="/articles" className="hover:text-ink hover:underline">
                      Articles
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link
                      to={"/articles/topics/" + article.topic}
                      className="font-semibold text-link hover:underline"
                    >
                      {humanize(article.topic)}
                    </Link>
                  </li>
                </ol>
              </nav>
              <h1 className="mt-3 font-serif text-3xl font-bold leading-tight sm:text-[2.75rem] sm:leading-[1.1]">
                {article.title}
              </h1>

              <MetaLine
                className="mt-5 border-t border-rule pt-3 text-sm text-ink-soft"
                items={[
                  <>
                    By{" "}
                    <Link
                      to={"/users/" + article.author}
                      className="font-semibold text-ink hover:underline"
                    >
                      {article.author}
                    </Link>
                  </>,
                  <time key="date" dateTime={article.created_at}>
                    {formatDate(article.created_at, "long")}
                  </time>,
                  readingMinutes(article.body) + " min read",
                  edited && (
                    <span key="edited" title={"Last edited " + formatDateTime(article.updated_at)}>
                      Edited {formatDate(article.updated_at)}
                    </span>
                  ),
                  ownsArticle && (
                    <span key="own" className="font-semibold text-ink">
                      Your article
                    </span>
                  ),
                ]}
              />

              <div className="mt-3 flex flex-wrap items-start gap-2 border-b border-rule pb-3">
                {loggedUser ? (
                  <button
                    type="button"
                    onClick={toggleSaved}
                    disabled={isSaveLoading}
                    aria-pressed={isSaved}
                    className="toggle"
                  >
                    <Icon name="bookmark" filled={isSaved} className="h-4 w-4" />
                    {isSaved ? "Saved" : "Save"}
                  </button>
                ) : (
                  <Link to="/login" className="btn btn-secondary btn-sm">
                    <Icon name="bookmark" className="h-4 w-4" />
                    Log in to save
                  </Link>
                )}

                {loggedUser && <CollectionPicker articleId={article.article_id} />}

                {loggedUser && !ownsArticle && (
                  <ReportButton targetType="article" targetId={article.article_id} />
                )}

                {ownsArticle && (
                  <>
                    <Link
                      to={"/articles/" + article.article_id + "/edit"}
                      className="btn btn-secondary btn-sm"
                    >
                      Edit article
                    </Link>
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(true)}
                      className="btn btn-sm border border-disagree/50 text-disagree hover:bg-disagree-tint"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </header>

            {showDeleteConfirm && ownsArticle && (
              <div
                role="alertdialog"
                aria-labelledby="delete-article-title"
                aria-describedby="delete-article-description"
                className="mt-5 rounded border border-disagree/40 bg-disagree-tint p-5"
              >
                <h2 id="delete-article-title" className="font-semibold text-disagree-ink">
                  Delete this article permanently?
                </h2>
                <p
                  id="delete-article-description"
                  className="mt-2 text-sm text-disagree-ink"
                >
                  The story will be removed from NC News and readers will no
                  longer be able to open it. Its comment history is kept.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="btn btn-danger"
                  >
                    {isDeleting ? "Deleting…" : "Yes, delete article"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={isDeleting}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {article.article_img_url && (
              <img
                src={article.article_img_url}
                alt=""
                width="768"
                height="432"
                className="mt-6 aspect-[16/9] w-full bg-shade object-cover"
              />
            )}

            <div className="mt-8 max-w-measure whitespace-pre-line font-serif text-[1.1875rem] leading-[1.7] text-ink">
              {article.body}
            </div>

            <section
              aria-labelledby="response-heading"
              className="mt-10 max-w-measure border-t-2 border-ink pt-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="response-heading" className="font-serif text-xl font-bold">
                  Your response
                </h2>
                <p className="meta">
                  {countLabel(votes, "vote")} ·{" "}
                  {countLabel(article.comment_count, "comment")}
                </p>
              </div>

              {!loggedUser && (
                <p className="mt-3 text-sm text-ink-soft">
                  <Link to="/login" className="link">
                    Log in
                  </Link>{" "}
                  to agree, disagree or react to this story.
                </p>
              )}

              {ownsArticle && (
                <p className="mt-3 text-sm text-ink-soft">
                  You cannot vote on or react to your own article.
                </p>
              )}

              {loggedUser && !ownsArticle && (
                <div className="mt-4">
                  <p id="vote-label" className="label">
                    Do you agree with this story?
                  </p>
                  <div
                    role="group"
                    aria-labelledby="vote-label"
                    className="mt-2 flex flex-wrap gap-2"
                  >
                    <button
                      type="button"
                      aria-pressed={userVote === 1}
                      onClick={() => handleVote(1)}
                      disabled={voteDisabled}
                      className="btn btn-sm border border-rule-strong bg-paper text-ink hover:border-agree aria-pressed:border-agree aria-pressed:bg-agree aria-pressed:text-white"
                    >
                      Agree
                    </button>
                    <button
                      type="button"
                      aria-pressed={userVote === -1}
                      onClick={() => handleVote(-1)}
                      disabled={voteDisabled}
                      className="btn btn-sm border border-rule-strong bg-paper text-ink hover:border-disagree aria-pressed:border-disagree aria-pressed:bg-disagree aria-pressed:text-white"
                    >
                      Disagree
                    </button>
                  </div>
                  {userVote !== 0 && !actionError && (
                    <p className="meta mt-2">
                      Vote saved. Choose the other option to switch, or select
                      your vote again to remove it.
                    </p>
                  )}
                </div>
              )}

              <div className="mt-5">
                <p id="reaction-label" className="label">
                  Reactions
                </p>
                <div
                  role="group"
                  aria-labelledby="reaction-label"
                  className="mt-2 flex flex-wrap gap-2"
                >
                  {REACTIONS.map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={userReaction === value}
                      disabled={reactionDisabled}
                      onClick={() => handleReaction(value)}
                      className="toggle disabled:opacity-100 disabled:hover:border-rule-strong"
                    >
                      {label}{" "}
                      <span className="tabular-nums opacity-80">
                        {reactionCounts[value] || 0}
                      </span>
                    </button>
                  ))}
                </div>
                {loggedUser && !ownsArticle && (
                  <p className="meta mt-2">
                    One reaction per reader. It is counted separately from your
                    vote.
                  </p>
                )}
              </div>

              {actionError && <Notice className="mt-4">{actionError}</Notice>}
            </section>
          </article>

          <section
            aria-labelledby="comments-heading"
            className="mt-12 max-w-3xl border-t-2 border-ink pt-4"
          >
            <h2 id="comments-heading" className="font-serif text-2xl font-bold">
              Comments{" "}
              <span className="font-sans text-base font-normal text-ink-muted">
                ({comments.length || Number(article.comment_count) || 0})
              </span>
            </h2>
            <div className="mt-5">
              <PostComment
                article_id={article.article_id}
                comments={comments}
                setComments={setComments}
              />
            </div>
            <ArticleComments
              article_id={article.article_id}
              comments={comments}
              setComments={setComments}
            />
          </section>
        </div>

        {recommendations.length > 0 && (
          <aside aria-labelledby="more-heading" className="lg:pt-1">
            <div className="lg:sticky lg:top-6">
              <h2 id="more-heading" className="section-title">
                More like this
              </h2>
              <ul>
                {recommendations.map((recommended) => (
                  <li key={recommended.article_id} className="border-b border-rule py-4">
                    <Link
                      to={"/articles/" + recommended.article_id}
                      className="font-serif text-lg font-semibold leading-snug hover:underline"
                    >
                      {recommended.title}
                    </Link>
                    <p className="meta mt-1">
                      {humanize(recommended.topic)} · {recommended.author} ·{"\u00a0"}
                      {countLabel(recommended.comment_count, "comment")}
                    </p>
                  </li>
                ))}
              </ul>
              <Link
                to={"/articles/topics/" + article.topic}
                className="link mt-4 inline-block text-sm"
              >
                More from {humanize(article.topic)}
              </Link>
            </div>
          </aside>
        )}
      </div>
    </>
  );
}

export default SingleArticle;
