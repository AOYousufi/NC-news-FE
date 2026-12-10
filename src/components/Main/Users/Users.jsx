import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchUsers } from "../../../api/api";
import Avatar from "../../UI/Avatar";
import EmptyState from "../../UI/EmptyState";
import Error from "../../UI/error";
import Loading from "../../UI/Loading";
import PageHeader from "../../UI/PageHeader";

function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUsers()
      .then((data) =>
        setUsers(
          [...data].sort((a, b) => a.username.localeCompare(b.username))
        )
      )
      .catch(setError)
      .finally(() => setIsLoading(false));
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return users;

    return users.filter(
      (user) =>
        user.username.toLowerCase().includes(query) ||
        user.name.toLowerCase().includes(query)
    );
  }, [search, users]);

  if (error) return <Error error={error} />;

  return (
    <section className="page py-8">
      <PageHeader
        title="Community"
        description="The members who write and discuss stories on NC News."
      >
        <div className="mt-5 max-w-sm">
          <label htmlFor="member-search" className="label">
            Find a member
          </label>
          <input
            id="member-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name or username"
            className="field mt-1"
          />
        </div>
      </PageHeader>

      {isLoading ? (
        <Loading compact />
      ) : filteredUsers.length === 0 ? (
        <EmptyState className="mt-8" title="No members match that search">
          Check the spelling or search by username instead.
        </EmptyState>
      ) : (
        <ul className="mt-2 grid sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
          {filteredUsers.map((user) => (
            <li key={user.username} className="border-b border-rule">
              <Link
                to={"/users/" + user.username}
                className="group flex items-center gap-4 py-4"
              >
                <Avatar user={user} decorative />
                <span className="min-w-0">
                  <span className="block truncate font-semibold group-hover:underline">
                    {user.name}
                  </span>
                  <span className="meta block truncate">{user.username}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default Users;
