import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { fetchTopics } from "../../api/api";
import { humanize } from "../../utils/format";

function SectionNav({ showFollowing }) {
  const [topics, setTopics] = useState([]);

  useEffect(() => {
    fetchTopics()
      .then(setTopics)
      .catch(() => setTopics([]));
  }, []);

  const sections = [
    ["/articles", "Latest"],
    ["/trending", "Trending"],
    ...(showFollowing ? [["/following", "Following"]] : []),
    ...topics.map((topic) => ["/articles/topics/" + topic.slug, humanize(topic.slug)]),
    ["/users", "Community"],
  ];

  const linkClass = ({ isActive }) =>
    "block whitespace-nowrap border-b-2 py-3 text-sm font-semibold transition-colors " +
    (isActive
      ? "border-brand text-ink"
      : "border-transparent text-ink-soft hover:border-rule-strong hover:text-ink");

  return (
    <nav aria-label="Sections" className="border-b border-rule bg-paper">
      <ul className="page flex gap-6 overflow-x-auto [mask-image:linear-gradient(to_right,#000_88%,transparent)] md:[mask-image:none]">
        {sections.map(([to, label]) => (
          <li key={to}>
            <NavLink to={to} end={to === "/articles"} className={linkClass}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default SectionNav;
