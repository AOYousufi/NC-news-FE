import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../../../../Context/userContext";
import { addComment } from "../../../api/api";
import Notice from "../../UI/Notice";

function PostComment({ article_id, comments, setComments }) {
  const { loggedUser } = useContext(UserContext);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!loggedUser) {
    return (
      <p className="bg-shade px-4 py-3 text-sm text-ink-soft">
        <Link to="/login" className="link">
          Log in
        </Link>{" "}
        or{" "}
        <Link to="/signup" className="link">
          create an account
        </Link>{" "}
        to join the discussion.
      </p>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!comment.trim()) {
      setError("Comment cannot be empty.");
      return;
    }

    setIsSubmitting(true);

    try {
      const newComment = await addComment(article_id, {
        body: comment.trim(),
      });
      setComments([newComment, ...comments]);
      setComment("");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-measure">
      <label htmlFor="new-comment" className="label">
        Add a comment{" "}
        <span className="font-normal text-ink-muted">
          as {loggedUser.username}
        </span>
      </label>
      <textarea
        id="new-comment"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        rows="4"
        disabled={isSubmitting}
        aria-describedby="new-comment-hint"
        className="field mt-1 resize-y"
      />

      {error && <Notice className="mt-3">{error}</Notice>}

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p id="new-comment-hint" className="meta">
          Type @username to notify another member.
        </p>
        <button type="submit" disabled={isSubmitting} className="btn btn-primary">
          {isSubmitting ? "Posting…" : "Post comment"}
        </button>
      </div>
    </form>
  );
}

export default PostComment;
