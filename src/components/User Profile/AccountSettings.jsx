import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../../../Context/userContext";
import { changePassword, deleteAccount } from "../../api/api";
import Loading from "../UI/Loading";
import Notice from "../UI/Notice";
import PageHeader from "../UI/PageHeader";

function AccountSettings() {
  const { loggedUser, isAuthLoading, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && !loggedUser) {
      navigate("/login", { replace: true });
    }
  }, [isAuthLoading, loggedUser, navigate]);

  if (isAuthLoading || !loggedUser) return <Loading />;

  const updateField = (event) => {
    setError("");
    setMessage("");
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (form.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setIsSaving(true);

    try {
      await changePassword(form.currentPassword, form.newPassword);
      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setMessage("Password changed successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    setDeleteError("");

    if (deleteConfirmation !== loggedUser.username) {
      setDeleteError("Type your username exactly to confirm account deletion.");
      return;
    }

    setIsDeleting(true);

    try {
      await deleteAccount(deletePassword, deleteConfirmation);
      logout();
      navigate("/", { replace: true });
    } catch (err) {
      setDeleteError(err.message);
      setIsDeleting(false);
    }
  };

  return (
    <section className="page py-8">
      <PageHeader
        title="Account settings"
        description={"Signed in as " + loggedUser.username + "."}
        actions={
          <Link to="/userProfile" className="btn btn-secondary">
            Edit profile
          </Link>
        }
      />

      <div className="mt-8 grid max-w-2xl gap-12">
        <section aria-labelledby="password-heading">
          <h2 id="password-heading" className="section-title">
            Change password
          </h2>
          <form onSubmit={handleSubmit} className="mt-4 grid gap-5">
            <label className="label">
              Current password
              <input
                type="password"
                name="currentPassword"
                value={form.currentPassword}
                onChange={updateField}
                autoComplete="current-password"
                className="field mt-1"
              />
            </label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="label">
                New password
                <input
                  type="password"
                  name="newPassword"
                  value={form.newPassword}
                  onChange={updateField}
                  autoComplete="new-password"
                  className="field mt-1"
                />
              </label>
              <label className="label">
                Confirm new password
                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={updateField}
                  autoComplete="new-password"
                  className="field mt-1"
                />
              </label>
            </div>

            {message && <Notice tone="success">{message}</Notice>}
            {error && <Notice>{error}</Notice>}

            <button type="submit" disabled={isSaving} className="btn btn-primary justify-self-start">
              {isSaving ? "Changing password…" : "Change password"}
            </button>
          </form>
        </section>

        <section aria-labelledby="delete-heading">
          <h2 id="delete-heading" className="border-t-2 border-disagree pt-2 font-serif text-xl font-bold text-disagree">
            Delete account
          </h2>
          <p className="mt-2 text-ink-soft">
            This permanently removes your account and the content you own. It
            cannot be undone.
          </p>
          <form onSubmit={handleDeleteAccount} className="mt-4 grid gap-5">
            <label className="label">
              Current password
              <input
                type="password"
                value={deletePassword}
                onChange={(event) => {
                  setDeletePassword(event.target.value);
                  setDeleteError("");
                }}
                autoComplete="current-password"
                className="field mt-1"
              />
            </label>
            <label className="label">
              Type <span className="font-mono">{loggedUser.username}</span> to confirm
              <input
                value={deleteConfirmation}
                onChange={(event) => {
                  setDeleteConfirmation(event.target.value);
                  setDeleteError("");
                }}
                autoComplete="off"
                className="field mt-1"
              />
            </label>

            {deleteError && <Notice>{deleteError}</Notice>}

            <button
              type="submit"
              disabled={
                isDeleting ||
                !deletePassword ||
                deleteConfirmation !== loggedUser.username
              }
              className="btn btn-danger justify-self-start"
            >
              {isDeleting ? "Deleting account…" : "Permanently delete account"}
            </button>
          </form>
        </section>
      </div>
    </section>
  );
}

export default AccountSettings;
