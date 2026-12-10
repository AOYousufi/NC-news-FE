import { Link } from "react-router-dom";

const linkClass = "text-ink-soft hover:text-ink hover:underline";

function Footer() {
  return (
    <footer className="mt-16 border-t-2 border-ink bg-shade">
      <div className="page grid gap-8 py-10 md:grid-cols-[1fr_auto_auto] md:gap-16">
        <div>
          <p className="font-serif text-2xl font-bold">NC News</p>
          <p className="mt-2 max-w-sm text-sm text-ink-soft">
            Community news and discussion. Stories, votes and comments come
            from members of the site.
          </p>
        </div>

        <nav aria-label="Footer sections" className="text-sm">
          <h2 className="font-semibold">Read</h2>
          <ul className="mt-3 space-y-2">
            <li>
              <Link to="/articles" className={linkClass}>
                Latest
              </Link>
            </li>
            <li>
              <Link to="/trending" className={linkClass}>
                Trending
              </Link>
            </li>
            <li>
              <Link to="/users" className={linkClass}>
                Community
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Project" className="text-sm">
          <h2 className="font-semibold">Project</h2>
          <ul className="mt-3 space-y-2">
            <li>
              <a
                href="https://github.com/AOYousufi/NC-news-FE"
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                Frontend source
              </a>
            </li>
            <li>
              <a
                href="https://github.com/AOYousufi/NC-News-BE"
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                Backend source
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-rule">
        <p className="page py-5 text-meta text-ink-muted">
          © {new Date().getFullYear()} Ahmad Ozair Yousufi · Built with React,
          Express and PostgreSQL
        </p>
      </div>
    </footer>
  );
}

export default Footer;
