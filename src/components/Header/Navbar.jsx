import { useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { UserContext } from "../../../Context/userContext";
import { fetchNotificationCount } from "../../api/api";
import Avatar from "../UI/Avatar";
import Icon from "../UI/Icon";
import SectionNav from "./SectionNav";

function todayLabel() {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function accountLinks(user) {
  const links = [
    ["/dashboard", "Dashboard"],
    ["/userProfile", "Your profile"],
    ["/collections", "Collections"],
    ["/settings", "Account settings"],
  ];

  if (user.role === "moderator") links.push(["/moderation", "Moderation"]);
  return links;
}

function AccountMenu({ user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsideClick = (event) => {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="account-menu"
        onClick={() => setIsOpen((current) => !current)}
        className="flex min-h-10 items-center gap-2 rounded px-1.5 text-sm font-semibold text-white hover:bg-white/10"
      >
        <Avatar user={user} size="sm" decorative />
        <span aria-hidden="true" className="hidden max-w-[10rem] truncate lg:inline">
          {user.username}
        </span>
        <span className="sr-only">Account menu</span>
        <Icon name="chevronDown" className="h-4 w-4" />
      </button>

      {isOpen && (
        <div
          id="account-menu"
          className="popover right-0 w-56 p-0 text-ink"
        >
          <p className="border-b border-rule px-4 py-3 text-sm">
            Signed in as <span className="font-semibold">{user.username}</span>
          </p>
          <ul className="py-1">
            {accountLinks(user).map(([to, label]) => (
              <li key={to}>
                <Link
                  to={to}
                  className="block px-4 py-2 text-sm hover:bg-shade"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-rule py-1">
            <button
              type="button"
              onClick={onLogout}
              className="block w-full px-4 py-2 text-left text-sm hover:bg-shade"
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MobilePanel({ user, onLogout }) {
  const linkClass = ({ isActive }) =>
    "block border-b border-white/15 py-3 text-base " +
    (isActive ? "font-semibold text-white" : "text-white/85 hover:text-white");

  const links = [
    ["/articles", "Latest"],
    ["/trending", "Trending"],
    ["/users", "Community"],
  ];

  if (user) {
    links.push(
      ["/following", "Following"],
      ["/articles/new", "Write an article"],
      ["/notifications", "Notifications"],
      ...accountLinks(user)
    );
  }

  return (
    <div id="mobile-navigation" className="pb-4 md:hidden">
      <ul>
        {links.map(([to, label]) => (
          <li key={to}>
            <NavLink to={to} end className={linkClass}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>

      {user ? (
        <button
          type="button"
          onClick={onLogout}
          className="btn mt-4 w-full border border-white/40 text-white hover:bg-white/10"
        >
          Log out
        </button>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            to="/login"
            className="btn border border-white/40 text-white hover:bg-white/10"
          >
            Log in
          </Link>
          <Link to="/signup" className="btn bg-white text-brand hover:bg-brand-tint">
            Sign up
          </Link>
        </div>
      )}
    </div>
  );
}

function NavBar() {
  const { loggedUser, isAuthLoading, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!loggedUser) {
      setUnreadCount(0);
      return;
    }

    let active = true;

    const refreshCount = () => {
      fetchNotificationCount()
        .then((count) => {
          if (active) setUnreadCount(count);
        })
        .catch(() => {
          if (active) setUnreadCount(0);
        });
    };

    refreshCount();
    const interval = window.setInterval(refreshCount, 60000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [loggedUser]);

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate("/");
  };

  return (
    <header>
      <div className="on-dark bg-brand text-white">
        <nav className="page" aria-label="Primary navigation">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex min-w-0 items-baseline gap-5">
              <Link
                to="/"
                className="shrink-0 font-serif text-[1.75rem] font-bold leading-none tracking-tight"
              >
                NC News
              </Link>
              <p className="hidden truncate text-sm text-white/75 lg:block">
                {todayLabel()}
              </p>
            </div>

            {!isAuthLoading && (
              <div className="flex shrink-0 items-center gap-2">
                {loggedUser ? (
                  <>
                    <Link
                      to="/articles/new"
                      className="btn btn-sm hidden border border-white/40 text-white hover:bg-white/10 md:inline-flex"
                    >
                      <Icon name="pen" className="h-4 w-4" />
                      Write
                    </Link>
                    <Link
                      to="/notifications"
                      aria-label={
                        unreadCount
                          ? unreadCount + " unread notifications"
                          : "Notifications"
                      }
                      className="relative inline-flex h-10 w-10 items-center justify-center rounded hover:bg-white/10"
                    >
                      <Icon name="bell" />
                      {unreadCount > 0 && (
                        <span className="absolute right-0.5 top-0.5 min-w-[1.125rem] rounded-full bg-white px-1 text-center text-[11px] font-bold leading-[1.125rem] text-brand">
                          {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                      )}
                    </Link>
                    <div className="hidden md:block">
                      <AccountMenu user={loggedUser} onLogout={handleLogout} />
                    </div>
                  </>
                ) : (
                  <div className="hidden items-center gap-1 md:flex">
                    <Link
                      to="/login"
                      className="btn btn-sm text-white hover:bg-white/10"
                    >
                      Log in
                    </Link>
                    <Link
                      to="/signup"
                      className="btn btn-sm bg-white text-brand hover:bg-brand-tint"
                    >
                      Sign up
                    </Link>
                  </div>
                )}

                <button
                  type="button"
                  aria-expanded={isMenuOpen}
                  aria-controls="mobile-navigation"
                  aria-label={
                    isMenuOpen ? "Close navigation menu" : "Open navigation menu"
                  }
                  onClick={() => setIsMenuOpen((current) => !current)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded hover:bg-white/10 md:hidden"
                >
                  <Icon name={isMenuOpen ? "close" : "menu"} />
                </button>
              </div>
            )}
          </div>

          {!isAuthLoading && isMenuOpen && (
            <MobilePanel user={loggedUser} onLogout={handleLogout} />
          )}
        </nav>
      </div>

      <SectionNav showFollowing={Boolean(loggedUser)} />
    </header>
  );
}

export default NavBar;
