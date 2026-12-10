import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchTrendingArticles,
  fetchTrendingTopics,
} from "../../../api/api";
import { countLabel, humanize } from "../../../utils/format";
import EmptyState from "../../UI/EmptyState";
import Loading from "../../UI/Loading";
import Notice from "../../UI/Notice";
import PageHeader from "../../UI/PageHeader";
import ArticleCard from "./ArticleCard";

function TrendingFeed() {
  const [articles, setArticles] = useState([]);
  const [topics, setTopics] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchTrendingArticles({ limit: 12 }), fetchTrendingTopics()])
      .then(([articleData, topicData]) => {
        setArticles(articleData);
        setTopics(topicData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <Loading />;

  return (
    <section className="page py-8">
      <PageHeader
        title="Trending"
        description="Stories ranked by votes, discussion and how recently they were published."
      />

      {error && <Notice className="mt-6">{error}</Notice>}

      <div className="mt-6 grid gap-12 lg:grid-cols-[2fr_1fr]">
        <section aria-labelledby="trending-stories">
          <h2 id="trending-stories" className="section-title">
            Most active stories
          </h2>
          {articles.length ? (
            <ol>
              {articles.map((article, index) => (
                <li key={article.article_id}>
                  <ArticleCard
                    article={article}
                    rank={index + 1}
                    headingLevel={3}
                  />
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState className="mt-4" title="Nothing is trending yet">
              Stories appear here once members start voting and commenting.
            </EmptyState>
          )}
        </section>

        {topics.length > 0 && (
          <aside aria-labelledby="trending-topics">
            <h2 id="trending-topics" className="section-title">
              Busiest topics
            </h2>
            <ol className="mt-1">
              {topics.map((topic, index) => (
                <li
                  key={topic.slug}
                  className="flex gap-3 border-b border-rule py-3"
                >
                  <span
                    aria-hidden="true"
                    className="w-5 font-serif font-bold text-ink-muted tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <span>
                    <Link
                      to={"/articles/topics/" + topic.slug}
                      className="font-semibold hover:underline"
                    >
                      {humanize(topic.slug)}
                    </Link>
                    <span className="meta block">
                      {countLabel(topic.article_count, "story", "stories")} ·{" "}
                      {countLabel(topic.comment_count, "comment")}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </aside>
        )}
      </div>
    </section>
  );
}

export default TrendingFeed;
