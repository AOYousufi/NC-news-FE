import { useContext, useEffect, useId, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../../../../Context/userContext";
import AvatarPicker from "../../UI/AvatarPicker";
import Notice from "../../UI/Notice";

function SignUp() {
  const { loggedUser, register } = useContext(UserContext);
  const [form, setForm] = useState({
    username: "",
    name: "",
    avatar_url: "",
    password: "",
    confirmPassword: "",
  });
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formHelpId = useId();
  const errorId = useId();
  const navigate = useNavigate();

  useEffect(() => {
    if (loggedUser) navigate("/articles", { replace: true });
  }, [loggedUser, navigate]);

  const updateField = (event) => {
    setError("");
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const updateAvatar = (avatarUrl) => {
    setError("");
    setForm((current) => ({ ...current, avatar_url: avatarUrl }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.username.trim() || !form.name.trim() || !form.password) {
      setError("Username, name and password are required.");
      return;
    }

    if (!/^[A-Za-z0-9_-]{3,30}$/.test(form.username.trim())) {
      setError(
        "Username must be 3–30 characters using letters, numbers, _ or -."
      );
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      await register(
        {
          username: form.username.trim(),
          name: form.name.trim(),
          avatar_url: form.avatar_url.trim() || undefined,
          password: form.password,
        },
        rememberMe
      );
      navigate("/articles");
    } catch (err) {
      setError(
        err.status === 409 ? "That username is already taken." : err.message
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page py-12">
      <div className="mx-auto max-w-xl">
        <h1 className="font-serif text-3xl font-bold">Create an account</h1>
        <p id={formHelpId} className="mt-2 text-ink-soft">
          Reading is open to everyone. An account lets you vote, comment,
          follow writers and publish your own stories.
        </p>

        <form
          className="mt-8 grid gap-5"
          onSubmit={handleSubmit}
          aria-describedby={formHelpId + (error ? " " + errorId : "")}
          noValidate
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="signup-username" className="label">
                Username
              </label>
              <input
                id="signup-username"
                name="username"
                value={form.username}
                onChange={updateField}
                autoComplete="username"
                aria-describedby="username-hint"
                className="field mt-1"
              />
              <p id="username-hint" className="hint mt-1">
                3–30 letters, numbers, _ or -
              </p>
            </div>

            <label className="label">
              Display name
              <input
                name="name"
                value={form.name}
                onChange={updateField}
                autoComplete="name"
                className="field mt-1"
              />
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="signup-password" className="label">
                Password
              </label>
              <input
                id="signup-password"
                name="password"
                type="password"
                value={form.password}
                onChange={updateField}
                autoComplete="new-password"
                aria-describedby="password-hint"
                className="field mt-1"
              />
              <p id="password-hint" className="hint mt-1">
                At least 8 characters
              </p>
            </div>

            <label className="label">
              Confirm password
              <input
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={updateField}
                autoComplete="new-password"
                className="field mt-1"
              />
            </label>
          </div>

          <AvatarPicker
            value={form.avatar_url}
            onChange={updateAvatar}
            name={form.name}
            username={form.username}
            disabled={isSubmitting}
          />

          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="mt-1 h-4 w-4"
            />
            <span>
              <span className="block text-sm font-semibold">
                Keep me signed in on this device
              </span>
              <span className="hint mt-0.5 block">
                Otherwise your session ends when you close the browser.
              </span>
            </span>
          </label>

          {error && <Notice id={errorId}>{error}</Notice>}

          <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full sm:w-auto sm:justify-self-start">
            {isSubmitting ? "Creating your account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 border-t border-rule pt-5 text-sm text-ink-soft">
          Already have an account?{" "}
          <Link to="/login" className="link">
            Log in
          </Link>
        </p>
      </div>
    </section>
  );
}

export default SignUp;
