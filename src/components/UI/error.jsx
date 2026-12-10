import { Link } from "react-router-dom";

function Error({ error }) {
  return (
    <section className="page py-16">
      <div className="max-w-measure">
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">
          This page could not be loaded
        </h1>
        <p className="mt-4 text-lg text-ink-soft">{error.message}</p>
        {error.status && <p className="meta mt-2">Error {error.status}</p>}
        <Link to="/articles" className="btn btn-primary mt-8">
          Back to the latest stories
        </Link>
      </div>
    </section>
  );
}

export default Error;
