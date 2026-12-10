import { Link } from "react-router-dom";

function NotFound() {
  return (
    <section className="page py-16">
      <div className="max-w-measure">
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">
          Page not found
        </h1>
        <p className="mt-4 text-lg text-ink-soft">
          The story or page may have been removed, or the address may be
          mistyped. (Error 404)
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          <Link to="/" className="btn btn-primary">
            Go to the front page
          </Link>
          <Link to="/articles" className="btn btn-secondary">
            Latest stories
          </Link>
        </div>
      </div>
    </section>
  );
}

export default NotFound;
