import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../../../../Context/userContext";
import {
  fetchFollowedTopics,
  fetchFollowingFeed,
} from "../../../api/api";
import { humanize } from "../../../utils/format";
import EmptyState from "../../UI/EmptyState";
import Loading from "../../UI/Loading";
import Notice from "../../UI/Notice";
import PageHeader from "../../UI/PageHeader";
import ArticleCard from "./ArticleCard";

function FollowingFeed() {
  const { loggedUser, isAuthLoading } = useContext(UserContext);
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [topics, setTopics] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthLoading && !loggedUser) {
      navigate("/login", { replace: true });
    }
  }, [isAuthLoading, loggedUser, navigate]);

  useEffect(() => {
    if (!loggedUser) return;

    Promise.all([fetchFollowingFeed(), fetchFollowedTopics()])
      .then(([articleData, topicData]) => {
        setArticles(articleData);
        setTopics(topicData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [loggedUser]);

  if (isAuthLoading || isLoading) return <Loading />;
  if (!loggedUser) return null;

  return (
    <section className="page py-8">
      <PageHeader
        title="Following"
        description="New stories from the writers and topics you follow."
      >
        {topics.length > 0 && (
          <p className="meta mt-4">
            Topics you follow:{" "}
            {topics.map((topic, index) => (
              <span key={topic.slug}>
                {index > 0 && ", "}
                <Link
                  to={"/articles/topics/" + topic.slug}
                  className="font-semibold text-link hover:underline"
                >
                  {humanize(topic.slug)}
                </Link>
              </span>
            ))}
          </p>
        )}
      </PageHeader>

      {error && <Notice className="mt-6">{error}</Notice>}

      {articles.length ? (
        <div className="max-w-4xl">
          {articles.map((article) => (
            <ArticleCard key={article.article_id} article={article} />
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-8"
          title="Your feed is empty"
          action={
            <>
              <Link to="/users" className="btn btn-primary">
                Find writers
              </Link>
              <Link to="/trending" className="btn btn-secondary">
                See trending topics
              </Link>
            </>
          }
        >
          Follow writers or topics and their new stories will be collected here.
        </EmptyState>
      )}
    </section>
  );
}

export default FollowingFeed;
