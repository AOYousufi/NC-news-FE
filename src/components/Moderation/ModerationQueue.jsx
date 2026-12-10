import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../../../Context/userContext";
import {
  fetchModerationAnalytics,
  fetchModerationAudit,
  fetchModerationReports,
  reviewModerationReport,
} from "../../api/api";
import { formatDateTime, humanize } from "../../utils/format";
import EmptyState from "../UI/EmptyState";
import Loading from "../UI/Loading";
import Notice from "../UI/Notice";
import PageHeader from "../UI/PageHeader";
import TabList from "../UI/TabList";

const SECTION_TABS = [
  { value: "reports", label: "Reports" },
  { value: "analytics", label: "Analytics" },
  { value: "audit", label: "Audit log" },
];

function ModerationQueue() {
  const { loggedUser, isAuthLoading } = useContext(UserContext);
  const navigate = useNavigate();
  const [section, setSection] = useState("reports");
  const [status, setStatus] = useState("open");
  const [reports, setReports] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [audit, setAudit] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    if (!isAuthLoading && !loggedUser) {
      navigate("/login", { replace: true });
    }
  }, [isAuthLoading, loggedUser, navigate]);

  useEffect(() => {
    if (!loggedUser || loggedUser.role !== "moderator") {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    const load =
      section === "reports"
        ? fetchModerationReports(status).then(setReports)
        : section === "analytics"
          ? fetchModerationAnalytics().then(setAnalytics)
          : fetchModerationAudit().then(setAudit);

    load
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [loggedUser, section, status]);

  const review = async (reportId, nextStatus) => {
    setUpdatingId(reportId);
    setError("");

    try {
      const updated = await reviewModerationReport(reportId, nextStatus);
      setReports((current) =>
        status === "all"
          ? current.map((report) =>
              report.report_id === reportId ? updated : report
            )
          : current.filter((report) => report.report_id !== reportId)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  if (isAuthLoading) return <Loading />;
  if (!loggedUser) return null;

  if (loggedUser.role !== "moderator") {
    return (
      <section className="page py-16">
        <div className="max-w-measure">
          <h1 className="font-serif text-3xl font-bold">Moderator access required</h1>
          <p className="mt-3 text-ink-soft">
            This area is only available to NC News moderators.
          </p>
          <Link to="/" className="btn btn-primary mt-6">
            Go to the front page
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page py-8">
      <PageHeader
        title="Moderation"
        description="Review reports, check community activity and keep a record of every decision."
      >
        <TabList
          label="Moderation sections"
          idPrefix="moderation"
          tabs={SECTION_TABS}
          activeTab={section}
          onChange={setSection}
          className="-mb-6 mt-6"
        />
      </PageHeader>

      <div
        id="moderation-panel"
        role="tabpanel"
        aria-labelledby={"moderation-tab-" + section}
      >
        {error && <Notice className="mt-6">{error}</Notice>}

        {isLoading ? (
          <Loading compact />
        ) : section === "reports" ? (
          <ReportsPanel
            reports={reports}
            status={status}
            setStatus={setStatus}
            updatingId={updatingId}
            review={review}
          />
        ) : section === "analytics" ? (
          <AnalyticsPanel analytics={analytics} />
        ) : (
          <AuditPanel audit={audit} />
        )}
      </div>
    </section>
  );
}

function ReportsPanel({ reports, status, setStatus, updatingId, review }) {
  return (
    <div className="mt-6">
      <label className="label">
        Show
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="field ml-2 inline-block w-auto py-2 text-sm"
        >
          <option value="open">Open</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
          <option value="all">All</option>
        </select>
      </label>

      {reports.length === 0 ? (
        <EmptyState className="mt-6" title={"No " + (status === "all" ? "" : status + " ") + "reports."}>
          {status === "open" ? "Nothing is waiting for review." : null}
        </EmptyState>
      ) : (
        <ul className="mt-4 max-w-4xl">
          {reports.map((report) => (
            <li key={report.report_id} className="border-b border-rule py-5">
              <article className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="meta">
                    Report #{report.report_id} ·{" "}
                    <span className="font-semibold text-ink">{humanize(report.reason)}</span>{" "}
                    · {report.target_type}
                  </p>
                  <h2 className="mt-1 font-serif text-lg font-semibold">
                    {report.article_title || "Reported content"}
                  </h2>
                  {report.comment_body && (
                    <blockquote className="mt-2 max-w-measure border-l border-rule-strong pl-3 text-sm text-ink-soft">
                      {report.comment_body}
                    </blockquote>
                  )}
                  {report.details && (
                    <p className="mt-2 max-w-measure text-sm">{report.details}</p>
                  )}
                  <p className="meta mt-2">
                    Reported by {report.reporter_username} ·{" "}
                    {formatDateTime(report.created_at)}
                  </p>
                  {report.article_id && (
                    <Link
                      to={"/articles/" + report.article_id}
                      className="link mt-2 inline-block text-sm"
                    >
                      Open article
                    </Link>
                  )}
                </div>

                {report.status === "open" ? (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => review(report.report_id, "resolved")}
                      disabled={updatingId === report.report_id}
                      className="btn btn-primary btn-sm"
                    >
                      Resolve
                    </button>
                    <button
                      type="button"
                      onClick={() => review(report.report_id, "dismissed")}
                      disabled={updatingId === report.report_id}
                      className="btn btn-secondary btn-sm"
                    >
                      Dismiss
                    </button>
                  </div>
                ) : (
                  <p className="meta shrink-0 font-semibold">{humanize(report.status)}</p>
                )}
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const COUNT_LABELS = {
  users: "Members",
  published_articles: "Published articles",
  drafts: "Drafts",
  comments: "Comments",
  open_reports: "Open reports",
  saved_articles: "Saved articles",
  user_follows: "Member follows",
  topic_follows: "Topic follows",
  collections: "Collections",
};

function AnalyticsPanel({ analytics }) {
  if (!analytics) return null;

  return (
    <div className="mt-6 grid gap-12 lg:grid-cols-3">
      <section aria-labelledby="totals-heading">
        <h2 id="totals-heading" className="section-title">
          Totals
        </h2>
        <dl className="mt-1">
          {Object.entries(analytics.counts || {}).map(([key, value]) => (
            <div key={key} className="flex justify-between border-b border-rule py-2 text-sm">
              <dt>{COUNT_LABELS[key] || humanize(key)}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="topics-heading">
        <h2 id="topics-heading" className="section-title">
          Most active topics
        </h2>
        <table className="mt-1 w-full text-sm">
          <thead>
            <tr className="border-b border-rule text-left text-ink-muted">
              <th scope="col" className="py-2 font-normal">Topic</th>
              <th scope="col" className="py-2 text-right font-normal">Articles</th>
              <th scope="col" className="py-2 text-right font-normal">Comments</th>
            </tr>
          </thead>
          <tbody>
            {(analytics.top_topics || []).map((topic) => (
              <tr key={topic.slug} className="border-b border-rule">
                <th scope="row" className="py-2 text-left font-semibold">
                  {humanize(topic.slug)}
                </th>
                <td className="py-2 text-right tabular-nums">{topic.articles}</td>
                <td className="py-2 text-right tabular-nums">{topic.comments}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="contributors-heading">
        <h2 id="contributors-heading" className="section-title">
          Most active members
        </h2>
        <table className="mt-1 w-full text-sm">
          <thead>
            <tr className="border-b border-rule text-left text-ink-muted">
              <th scope="col" className="py-2 font-normal">Member</th>
              <th scope="col" className="py-2 text-right font-normal">Score</th>
            </tr>
          </thead>
          <tbody>
            {(analytics.active_users || []).map((user) => (
              <tr key={user.username} className="border-b border-rule">
                <th scope="row" className="py-2 text-left font-normal">
                  <Link to={"/users/" + user.username} className="font-semibold hover:underline">
                    {user.name}
                  </Link>
                  <span className="meta block">{user.username}</span>
                </th>
                <td className="py-2 text-right tabular-nums">{user.contribution_score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function AuditPanel({ audit }) {
  if (!audit.length) {
    return (
      <EmptyState className="mt-6" title="No moderation actions recorded yet" />
    );
  }

  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full min-w-[36rem] text-sm">
        <thead>
          <tr className="border-b-2 border-ink text-left">
            <th scope="col" className="py-2 font-semibold">Action</th>
            <th scope="col" className="py-2 font-semibold">Moderator</th>
            <th scope="col" className="py-2 font-semibold">Target</th>
            <th scope="col" className="py-2 font-semibold">When</th>
          </tr>
        </thead>
        <tbody>
          {audit.map((item) => (
            <tr key={item.audit_id} className="border-b border-rule">
              <td className="py-2.5">{humanize(item.action)}</td>
              <td className="py-2.5">{item.moderator_username || "Deleted moderator"}</td>
              <td className="py-2.5">
                {item.target_type}
                {item.target_id ? " #" + item.target_id : ""}
              </td>
              <td className="py-2.5 text-ink-muted">
                <time dateTime={item.created_at}>{formatDateTime(item.created_at)}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ModerationQueue;
