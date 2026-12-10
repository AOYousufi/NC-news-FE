import { Link } from "react-router-dom";
import { countLabel, formatDate, humanize } from "../../../utils/format";
import MetaLine from "../../UI/MetaLine";

function ArticleCard({ article, rank, headingLevel = 2 }) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  const articlePath = "/articles/" + article.article_id;

  return (
    <article className="flex gap-4 border-b border-rule py-5 sm:gap-6">
      {rank && (
        <span
          aria-hidden="true"
          className="w-7 shrink-0 font-serif text-2xl font-bold leading-none text-ink-muted tabular-nums"
        >
          {rank}
        </span>
      )}

      <div className="min-w-0 flex-1">
        <Heading className="font-serif text-lg font-semibold leading-snug sm:text-xl">
          <Link
            to={articlePath}
            className="decoration-1 underline-offset-4 hover:underline"
          >
            {article.title}
          </Link>
        </Heading>

        <MetaLine
          className="mt-2"
          breakBefore={2}
          items={[
            <Link
              key="topic"
              to={"/articles/topics/" + article.topic}
              className="font-semibold text-link hover:underline"
            >
              {humanize(article.topic)}
            </Link>,
            <>
              By{" "}
              <Link
                to={"/users/" + article.author}
                className="text-ink-soft hover:text-ink hover:underline"
              >
                {article.author}
              </Link>
            </>,
            <time key="date" dateTime={article.created_at}>
              {formatDate(article.created_at)}
            </time>,
            countLabel(article.votes, "vote"),
            countLabel(article.comment_count, "comment"),
          ]}
        />
      </div>

      {article.article_img_url && (
        <Link
          to={articlePath}
          tabIndex={-1}
          aria-hidden="true"
          className="shrink-0"
        >
          <img
            src={article.article_img_url}
            alt=""
            loading="lazy"
            decoding="async"
            width="144"
            height="96"
            className="h-16 w-24 bg-shade object-cover sm:h-24 sm:w-36"
          />
        </Link>
      )}
    </article>
  );
}

export default ArticleCard;
