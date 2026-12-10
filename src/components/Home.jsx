import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../../Context/userContext";
import {
  fetchArticle,
  fetchArticles,
  fetchTrendingArticles,
  fetchTrendingTopics,
} from "../api/api";
import { countLabel, humanize } from "../utils/format";
import ArticleCard from "./Main/Articles/ArticleCard";
import EmptyState from "./UI/EmptyState";
import Loading from "./UI/Loading";
import MetaLine from "./UI/MetaLine";
import SectionHeader from "./UI/SectionHeader";

function standfirst(body = "") {
  const firstParagraph = body.trim().split(/\n\s*\n/)[0] || "";
  if (firstParagraph.length <= 220) return firstParagraph;
  return (
    firstParagraph
      .slice(0, 220)
      .replace(/\s+\S*$/, "")
      .replace(/[\s.,;:!?]+$/, "") + "…"
  );
}

function StoryMeta({ story }) {
  return (
    <MetaLine
      className="mt-2"
      items={[
        <Link
          key="topic"
          to={"/articles/topics/" + story.topic}
          className="font-semibold text-link hover:underline"
        >
          {humanize(story.topic)}
        </Link>,
        "By " + story.author,
        countLabel(story.comment_count, "comment"),
      ]}
    />
  );
}

function LeadStory({ story, summary }) {
  const storyPath = "/articles/" + story.article_id;

  return (
    <article className="md:col-span-2 lg:col-span-1">
      {story.article_img_url && (
        <Link to={storyPath} tabIndex={-1} aria-hidden="true">
          <img
            src={story.article_img_url}
            alt=""
            width="760"
            height="507"
            className="aspect-[3/2] w-full bg-shade object-cover"
          />
        </Link>
      )}
      <h3 className="mt-4 font-serif text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl lg:leading-[1.08]">
        <Link
          to={storyPath}
          className="decoration-2 underline-offset-4 hover:underline"
        >
          {story.title}
        </Link>
      </h3>
      {summary && (
        <p className="mt-3 max-w-measure font-serif text-lg leading-relaxed text-ink-soft">
          {summary}
        </p>
      )}
      <StoryMeta story={story} />
    </article>
  );
}

function SecondaryStory({ story }) {
  const storyPath = "/articles/" + story.article_id;

  return (
    <article className="border-t border-rule pt-4 first:border-t-0 first:pt-0">
      {story.article_img_url && (
        <Link
          to={storyPath}
          tabIndex={-1}
          aria-hidden="true"
          className="hidden sm:block"
        >
          <img
            src={story.article_img_url}
            alt=""
            loading="lazy"
            width="360"
            height="240"
            className="aspect-[3/2] w-full bg-shade object-cover"
          />
        </Link>
      )}
      <h3 className="font-serif text-xl font-semibold leading-snug sm:mt-3">
        <Link
          to={storyPath}
          className="underline-offset-4 hover:underline"
        >
          {story.title}
        </Link>
      </h3>
      <StoryMeta story={story} />
    </article>
  );
}

function Home() {
  const { loggedUser } = useContext(UserContext);
  const [topStories, setTopStories] = useState([]);
  const [latest, setLatest] = useState([]);
  const [topics, setTopics] = useState([]);
  const [mostDiscussed, setMostDiscussed] = useState([]);
  const [leadSummary, setLeadSummary] = useState("");
  const [status, setStatus] = useState("loading");
  const requestRef = useRef(0);

  const load = useCallback(() => {
    const request = ++requestRef.current;
    setStatus("loading");
    setLeadSummary("");

    Promise.allSettled([
      fetchTrendingArticles({ limit: 5 }),
      fetchArticles({ sort_by: "created_at", order: "desc", limit: 14 }),
      fetchTrendingTopics({ limit: 8 }),
      fetchArticles({ sort_by: "comment_count", order: "desc", limit: 10 }),
    ]).then(([trendingResult, latestResult, topicResult, discussedResult]) => {
      if (request !== requestRef.current) return;
      const trending =
        trendingResult.status === "fulfilled" ? trendingResult.value : [];
      const recent = latestResult.status === "fulfilled" ? latestResult.value : [];
      const top = trending.length ? trending : recent.slice(0, 5);
      const topIds = new Set(top.map((story) => story.article_id));

      setTopStories(top);
      setLatest(recent.filter((story) => !topIds.has(story.article_id)).slice(0, 8));
      setTopics(topicResult.status === "fulfilled" ? topicResult.value : []);
      setMostDiscussed(
        discussedResult.status === "fulfilled"
          ? discussedResult.value
              .filter((story) => !topIds.has(story.article_id))
              .slice(0, 5)
          : []
      );
      setStatus(top.length || recent.length ? "ready" : "failed");

      if (top[0]) {
        fetchArticle(top[0].article_id)
          .then((article) => {
            if (request === requestRef.current) setLeadSummary(standfirst(article.body));
          })
          .catch(() => {});
      }
    });
  }, []);

  useEffect(() => {
    load();
    return () => {
      requestRef.current += 1;
    };
  }, [load]);

  if (status === "loading") return <Loading />;

  if (status === "failed") {
    return (
      <div className="page py-12">
        <h1 className="sr-only">NC News</h1>
        <EmptyState
          title="Stories could not be loaded"
          action={
            <button type="button" onClick={load} className="btn btn-primary">
              Try again
            </button>
          }
        >
          The news service did not respond. It can take a few seconds to wake
          up after a quiet period.
        </EmptyState>
      </div>
    );
  }

  const [lead, ...secondary] = topStories;

  return (
    <div className="page pt-8">
      <h1 className="sr-only">NC News front page</h1>

      <section aria-labelledby="top-stories-heading">
        <h2 id="top-stories-heading" className="section-title">
          Top stories
        </h2>
        <div className="mt-5 grid gap-8 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
          {lead && <LeadStory story={lead} summary={leadSummary} />}
          <div className="space-y-4 border-t border-rule pt-4 md:border-t-0 md:pt-0">
            {secondary.slice(0, 2).map((story) => (
              <SecondaryStory key={story.article_id} story={story} />
            ))}
          </div>
          <div className="space-y-4 border-t border-rule pt-4 md:border-t-0 md:pt-0">
            {secondary.slice(2, 4).map((story) => (
              <SecondaryStory key={story.article_id} story={story} />
            ))}
          </div>
        </div>
      </section>

      <div className="mt-14 grid gap-12 lg:grid-cols-[2fr_1fr]">
        <section aria-labelledby="latest-heading">
          <SectionHeader id="latest-heading" title="Latest">
            <Link to="/articles" className="link text-sm">
              All stories
            </Link>
          </SectionHeader>
          {latest.map((article) => (
            <ArticleCard key={article.article_id} article={article} headingLevel={3} />
          ))}
        </section>

        <aside className="space-y-10">
          {mostDiscussed.length > 0 && (
            <section aria-labelledby="discussed-heading">
              <h2 id="discussed-heading" className="section-title">
                Most discussed
              </h2>
              <ol className="mt-1">
                {mostDiscussed.map((story, index) => (
                  <li key={story.article_id} className="flex gap-3 border-b border-rule py-3">
                    <span
                      aria-hidden="true"
                      className="w-6 shrink-0 font-serif text-2xl font-bold leading-none text-ink-muted tabular-nums"
                    >
                      {index + 1}
                    </span>
                    <span>
                      <Link
                        to={"/articles/" + story.article_id}
                        className="font-serif font-semibold leading-snug hover:underline"
                      >
                        {story.title}
                      </Link>
                      <span className="meta block">
                        {countLabel(story.comment_count, "comment")}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {topics.length > 0 && (
            <section aria-labelledby="topics-heading">
              <h2 id="topics-heading" className="section-title">
                Topics
              </h2>
              <ul className="mt-1">
                {topics.map((topic) => (
                  <li key={topic.slug} className="border-b border-rule py-3">
                    <Link
                      to={"/articles/topics/" + topic.slug}
                      className="font-semibold hover:underline"
                    >
                      {humanize(topic.slug)}
                    </Link>
                    <p className="meta mt-0.5">
                      {countLabel(topic.article_count, "story", "stories")} ·{" "}
                      {countLabel(topic.comment_count, "comment")}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {!loggedUser && (
            <section aria-labelledby="join-heading" className="bg-shade p-5">
              <h2 id="join-heading" className="font-serif text-lg font-bold">
                Join the discussion
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                Members vote on stories, reply in comment threads, follow writers
                and topics, and publish their own articles.
              </p>
              <div className="mt-4 flex gap-2">
                <Link to="/signup" className="btn btn-primary btn-sm">
                  Create an account
                </Link>
                <Link to="/login" className="btn btn-secondary btn-sm">
                  Log in
                </Link>
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

export default Home;
