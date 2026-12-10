import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../../../Context/userContext";
import { fetchArticles } from "../../api/api";
import AvatarPicker from "../UI/AvatarPicker";
import Notice from "../UI/Notice";
import PageHeader from "../UI/PageHeader";

function UserProfile() {
  const { loggedUser, isAuthLoading, updateProfile } = useContext(UserContext);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [bio, setBio] = useState("");
  const [pinnedArticleId, setPinnedArticleId] = useState("");
  const [ownArticles, setOwnArticles] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && !loggedUser) {
      navigate("/login", { replace: true });
    }
  }, [isAuthLoading, loggedUser, navigate]);

  useEffect(() => {
    if (!loggedUser) return;

    setName(loggedUser.name || "");
    setAvatarUrl(loggedUser.avatar_url || "");
    setBio(loggedUser.bio || "");
    setPinnedArticleId(
      loggedUser.pinned_article_id
        ? String(loggedUser.pinned_article_id)
        : ""
    );

    fetchArticles({
      author: loggedUser.username,
      sort_by: "created_at",
      order: "desc",
    })
      .then(setOwnArticles)
      .catch(() => setOwnArticles([]));
  }, [loggedUser]);

  if (isAuthLoading || !loggedUser) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    if (bio.length > 500) {
      setError("Bio must be 500 characters or fewer.");
      return;
    }

    setIsSaving(true);

    try {
      await updateProfile({
        name: name.trim(),
        avatar_url: avatarUrl.trim(),
        bio: bio.trim(),
        pinned_article_id: pinnedArticleId
          ? Number(pinnedArticleId)
          : null,
      });
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const clearStatus = () => {
    setError("");
    setMessage("");
  };

  return (
    <section className="page py-8">
      <PageHeader
        title="Your profile"
        description="Your username is fixed. Your name, bio, picture and featured story appear on your public profile."
        actions={
          <>
            <Link to={"/users/" + loggedUser.username} className="btn btn-secondary">
              View public profile
            </Link>
            <Link to="/settings" className="btn btn-quiet">
              Account settings
            </Link>
          </>
        }
      />

      <form className="mt-8 grid max-w-2xl gap-6" onSubmit={handleSubmit}>
        <label className="label">
          Display name
          <input
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearStatus();
            }}
            autoComplete="name"
            className="field mt-1"
          />
        </label>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="profile-bio" className="label">
              Bio
            </label>
            <span className="meta" aria-live="polite">
              {bio.length}/500
            </span>
          </div>
          <textarea
            id="profile-bio"
            value={bio}
            onChange={(event) => {
              setBio(event.target.value);
              clearStatus();
            }}
            rows={4}
            maxLength={500}
            placeholder="What do you write about?"
            className="field mt-1 resize-y leading-7"
          />
        </div>

        <div>
          <label htmlFor="profile-featured" className="label">
            Featured story
          </label>
          <select
            id="profile-featured"
            value={pinnedArticleId}
            onChange={(event) => setPinnedArticleId(event.target.value)}
            aria-describedby="profile-featured-hint"
            className="field mt-1"
          >
            <option value="">No featured story</option>
            {ownArticles.map((article) => (
              <option key={article.article_id} value={article.article_id}>
                {article.title}
              </option>
            ))}
          </select>
          <p id="profile-featured-hint" className="hint mt-1">
            Only your own published stories can be featured.
          </p>
        </div>

        <AvatarPicker
          value={avatarUrl}
          onChange={(nextAvatar) => {
            setAvatarUrl(nextAvatar);
            clearStatus();
          }}
          name={name}
          username={loggedUser.username}
          disabled={isSaving}
        />

        {message && <Notice tone="success">{message}</Notice>}
        {error && <Notice>{error}</Notice>}

        <div className="border-t border-rule pt-5">
          <button type="submit" disabled={isSaving} className="btn btn-primary">
            {isSaving ? "Saving…" : "Save profile"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default UserProfile;
