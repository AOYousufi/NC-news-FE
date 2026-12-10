import { useContext, useEffect, useId, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../../../../Context/userContext";
import Notice from "../../UI/Notice";

function Login() {
  const { loggedUser, login } = useContext(UserContext);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const errorId = useId();
  const navigate = useNavigate();

  useEffect(() => {
    if (loggedUser) navigate("/articles", { replace: true });
  }, [loggedUser, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Username and password are required.");
      return;
    }

    setIsSubmitting(true);

    try {
      await login({ username: username.trim(), password }, rememberMe);
      navigate("/articles");
    } catch (err) {
      setError(
        err.status === 401
          ? "That username or password is incorrect."
          : err.message
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page py-12">
      <div className="mx-auto max-w-md">
        <h1 className="font-serif text-3xl font-bold">Log in</h1>
        <p className="mt-2 text-ink-soft">
          Log in to vote, comment, follow writers and publish stories.
        </p>

        <form
          className="mt-8 space-y-5"
          onSubmit={handleSubmit}
          aria-describedby={error ? errorId : undefined}
          noValidate
        >
          <label className="label">
            Username
            <input
              type="text"
              autoComplete="username"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setError("");
              }}
              className="field mt-1"
            />
          </label>

          <label className="label">
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              className="field mt-1"
            />
          </label>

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

          <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
            {isSubmitting ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="mt-6 border-t border-rule pt-5 text-sm text-ink-soft">
          New to NC News?{" "}
          <Link to="/signup" className="link">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}

export default Login;
