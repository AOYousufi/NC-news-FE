import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../../../../Context/userContext";
import {
  addComment,
  deleteComment,
  editComment,
  fetchComments,
  fetchCommentVotes,
  updateCommentVote,
} from "../../../api/api";
import { countLabel, formatDate, formatDateTime, wasEdited } from "../../../utils/format";
import EmptyState from "../../UI/EmptyState";
import Loading from "../../UI/Loading";
import Notice from "../../UI/Notice";
import ReportButton from "../../UI/ReportButton";

function buildCommentTree(comments) {
  const nodes = new Map(
    comments.map((comment) => [
      comment.comment_id,
      { ...comment, replies: [] },
    ])
  );

  const roots = [];

  nodes.forEach((comment) => {
    if (
      comment.parent_comment_id &&
      nodes.has(comment.parent_comment_id)
    ) {
      nodes.get(comment.parent_comment_id).replies.push(comment);
    } else {
      roots.push(comment);
    }
  });

  const newestFirst = (a, b) =>
    new Date(b.created_at) - new Date(a.created_at);
  const oldestFirst = (a, b) =>
    new Date(a.created_at) - new Date(b.created_at);

  roots.sort(newestFirst);
  nodes.forEach((comment) => comment.replies.sort(oldestFirst));

  return roots;
}

function CommentNode({
  comment,
  articleId,
  depth,
  loggedUser,
  refresh,
  deletingId,
  setDeletingId,
  setError,
  voteStates,
  onVoteChanged,
}) {
  const [isReplying, setIsReplying] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editBody, setEditBody] = useState(comment.body);
  const [reply, setReply] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVoting, setIsVoting] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isDeleted = Boolean(comment.deleted_at);
  const ownsComment = !isDeleted && loggedUser?.username === comment.author;
  const voteState = voteStates?.[comment.comment_id];
  const currentVote = voteState?.vote || 0;
  const canVote =
    !isDeleted && voteState?.can_vote !== false && !ownsComment;

  const submitReply = async (event) => {
    event.preventDefault();
    setError("");

    if (!reply.trim()) return;

    setIsSubmitting(true);

    try {
      await addComment(articleId, {
        body: reply.trim(),
        parent_comment_id: comment.comment_id,
      });
      setReply("");
      setIsReplying(false);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const vote = async (choice) => {
    if (!loggedUser || !canVote || isVoting) return;

    const previousVote = currentVote;
    const previousVotes = comment.votes;
    const nextVote = previousVote === choice ? 0 : choice;
    const delta = nextVote - previousVote;

    setIsVoting(true);
    setError("");
    onVoteChanged(comment.comment_id, nextVote, previousVotes + delta);

    try {
      const updated = await updateCommentVote(comment.comment_id, {
        inc_votes: choice,
      });
      onVoteChanged(comment.comment_id, updated.user_vote, updated.votes);
    } catch (err) {
      onVoteChanged(comment.comment_id, previousVote, previousVotes);
      setError(err.message);
    } finally {
      setIsVoting(false);
    }
  };

  const submitEdit = async (event) => {
    event.preventDefault();
    setError("");

    const cleaned = editBody.trim();
    if (!cleaned || cleaned === comment.body) {
      setIsEditing(false);
      setEditBody(comment.body);
      return;
    }

    setIsSubmitting(true);

    try {
      const updated = await editComment(comment.comment_id, cleaned);
      await refresh();
      setEditBody(updated.body);
      setIsEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const removeComment = async () => {
    setDeletingId(comment.comment_id);
    setError("");

    try {
      await deleteComment(comment.comment_id);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const replyCount = comment.replies.length;
  const replyLabel = countLabel(replyCount, "reply", "replies");

  return (
    <div className={depth > 0 ? "ml-3 border-l border-rule pl-4 sm:ml-5 sm:pl-5" : ""}>
      <article className="border-t border-rule py-4">
        <header className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm">
          {isDeleted ? (
            <span className="font-semibold text-ink-muted">Deleted comment</span>
          ) : (
            <Link
              to={"/users/" + comment.author}
              className="font-semibold text-ink hover:underline"
            >
              {comment.author}
            </Link>
          )}
          <span className="meta">
            <time dateTime={comment.created_at} title={formatDateTime(comment.created_at)}>
              {formatDate(comment.created_at)}
            </time>
            {!isDeleted && wasEdited(comment) && " · Edited"}
            {!isDeleted && comment.votes !== undefined && " · " + countLabel(comment.votes, "vote")}
            {ownsComment && " · Your comment"}
          </span>
        </header>

        {isEditing ? (
          <form onSubmit={submitEdit} className="mt-3">
            <label className="sr-only" htmlFor={"edit-" + comment.comment_id}>
              Edit your comment
            </label>
            <textarea
              id={"edit-" + comment.comment_id}
              value={editBody}
              onChange={(event) => setEditBody(event.target.value)}
              rows={4}
              className="field resize-y leading-7"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditBody(comment.body);
                  setIsEditing(false);
                }}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !editBody.trim()}
                className="btn btn-primary btn-sm"
              >
                {isSubmitting ? "Saving…" : "Save edit"}
              </button>
            </div>
          </form>
        ) : (
          <p
            className={
              "mt-2 max-w-measure whitespace-pre-line break-words leading-7 " +
              (isDeleted ? "italic text-ink-muted" : "text-ink")
            }
          >
            {comment.body}
          </p>
        )}

        {loggedUser && !isDeleted && !isEditing && (
          <div className="-ml-3 mt-2 flex flex-wrap items-start gap-1">
            {canVote && (
              <>
                <button
                  type="button"
                  aria-pressed={currentVote === 1}
                  onClick={() => vote(1)}
                  disabled={isVoting}
                  className="btn btn-quiet btn-sm aria-pressed:bg-agree-tint aria-pressed:text-agree"
                >
                  Agree
                </button>
                <button
                  type="button"
                  aria-pressed={currentVote === -1}
                  onClick={() => vote(-1)}
                  disabled={isVoting}
                  className="btn btn-quiet btn-sm aria-pressed:bg-disagree-tint aria-pressed:text-disagree"
                >
                  Disagree
                </button>
              </>
            )}

            <button
              type="button"
              aria-expanded={isReplying}
              onClick={() => setIsReplying((current) => !current)}
              className="btn btn-quiet btn-sm"
            >
              {isReplying ? "Cancel reply" : "Reply"}
            </button>

            {!ownsComment && (
              <ReportButton targetType="comment" targetId={comment.comment_id} compact />
            )}

            {ownsComment && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditBody(comment.body);
                    setIsEditing(true);
                  }}
                  className="btn btn-quiet btn-sm"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={removeComment}
                  disabled={deletingId === comment.comment_id}
                  className="btn btn-quiet btn-sm text-disagree hover:bg-disagree-tint hover:text-disagree"
                >
                  {deletingId === comment.comment_id ? "Deleting…" : "Delete"}
                </button>
              </>
            )}
          </div>
        )}

        {isReplying && !isDeleted && (
          <form onSubmit={submitReply} className="mt-3 max-w-measure">
            <label className="label" htmlFor={"reply-" + comment.comment_id}>
              Reply to {comment.author}
            </label>
            <textarea
              id={"reply-" + comment.comment_id}
              value={reply}
              onChange={(event) => setReply(event.target.value)}
              rows={3}
              aria-describedby={"reply-hint-" + comment.comment_id}
              className="field mt-1 resize-y"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p id={"reply-hint-" + comment.comment_id} className="meta">
                Type @username to notify another member.
              </p>
              <button
                type="submit"
                disabled={isSubmitting || !reply.trim()}
                className="btn btn-primary btn-sm"
              >
                {isSubmitting ? "Posting…" : "Post reply"}
              </button>
            </div>
          </form>
        )}
      </article>

      {replyCount > 0 && (
        <div>
          <button
            type="button"
            aria-expanded={!isCollapsed}
            onClick={() => setIsCollapsed((current) => !current)}
            className="btn btn-quiet btn-sm mb-1 text-link"
          >
            {isCollapsed ? "Show " + replyLabel : "Hide " + replyLabel}
          </button>

          {!isCollapsed &&
            comment.replies.map((replyComment) => (
              <CommentNode
                key={replyComment.comment_id}
                comment={replyComment}
                articleId={articleId}
                depth={Math.min(depth + 1, 5)}
                loggedUser={loggedUser}
                refresh={refresh}
                deletingId={deletingId}
                setDeletingId={setDeletingId}
                setError={setError}
                voteStates={voteStates}
                onVoteChanged={onVoteChanged}
              />
            ))}
        </div>
      )}
    </div>
  );
}

function ArticleComments({ article_id, comments, setComments }) {
  const { loggedUser } = useContext(UserContext);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [voteStates, setVoteStates] = useState({});

  const onVoteChanged = useCallback(
    (commentId, vote, nextVotes) => {
      setVoteStates((current) => ({
        ...current,
        [commentId]: {
          ...(current[commentId] || {}),
          vote,
        },
      }));
      setComments((current) =>
        current.map((comment) =>
          comment.comment_id === commentId
            ? { ...comment, votes: nextVotes }
            : comment
        )
      );
    },
    [setComments]
  );

  const refresh = useCallback(async () => {
    const nextComments = await fetchComments(article_id);
    setComments(nextComments);
    return nextComments;
  }, [article_id, setComments]);

  useEffect(() => {
    if (!loggedUser) {
      setVoteStates({});
      return;
    }

    fetchCommentVotes(article_id)
      .then((votes) => {
        setVoteStates(
          Object.fromEntries(votes.map((item) => [item.comment_id, item]))
        );
      })
      .catch(() => setVoteStates({}));
  }, [article_id, loggedUser]);

  useEffect(() => {
    setIsLoading(true);
    setError("");

    refresh()
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [refresh]);

  const tree = useMemo(() => buildCommentTree(comments), [comments]);

  if (isLoading) return <Loading compact />;

  return (
    <div className="mt-6">
      {error && <Notice className="mb-4">{error}</Notice>}

      {tree.length === 0 ? (
        <EmptyState title="No comments yet">
          Start the discussion with the first comment.
        </EmptyState>
      ) : (
        tree.map((comment) => (
          <CommentNode
            key={comment.comment_id}
            comment={comment}
            articleId={article_id}
            depth={0}
            loggedUser={loggedUser}
            refresh={refresh}
            deletingId={deletingId}
            setDeletingId={setDeletingId}
            setError={setError}
            voteStates={voteStates}
            onVoteChanged={onVoteChanged}
          />
        ))
      )}
    </div>
  );
}

export default ArticleComments;
