import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../../../Context/userContext";
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../api/api";
import { formatDateTime } from "../../utils/format";
import Avatar from "../UI/Avatar";
import EmptyState from "../UI/EmptyState";
import Loading from "../UI/Loading";
import Notice from "../UI/Notice";
import PageHeader from "../UI/PageHeader";

function Notifications() {
  const { loggedUser, isAuthLoading } = useContext(UserContext);
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthLoading && !loggedUser) {
      navigate("/login", { replace: true });
    }
  }, [isAuthLoading, loggedUser, navigate]);

  useEffect(() => {
    if (!loggedUser) return;

    fetchNotifications()
      .then((data) => {
        setNotifications(data.notifications);
        setUnreadCount(data.unread_count);
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [loggedUser]);

  if (isAuthLoading || isLoading) return <Loading />;
  if (!loggedUser) return null;

  const labelFor = (notification) => {
    if (notification.type === "follow") return "followed you";
    if (notification.type === "reply") return "replied to your comment";
    if (notification.type === "article_comment") return "commented on your article";
    if (notification.type === "article_agree") return "agreed with your article";
    if (notification.type === "article_disagree") return "disagreed with your article";
    if (notification.type === "mention") return "mentioned you in a comment";
    return "interacted with your account";
  };

  const linkFor = (notification) =>
    notification.article_id
      ? "/articles/" + notification.article_id
      : "/users/" + notification.actor_username;

  const markOne = async (notification) => {
    if (notification.read_at) return;

    try {
      await markNotificationRead(notification.notification_id);
      setNotifications((current) =>
        current.map((item) =>
          item.notification_id === notification.notification_id
            ? { ...item, read_at: new Date().toISOString() }
            : item
        )
      );
      setUnreadCount((current) => Math.max(current - 1, 0));
    } catch (err) {
      setError(err.message);
    }
  };

  const markAll = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          read_at: item.read_at || new Date().toISOString(),
        }))
      );
      setUnreadCount(0);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="page py-8">
      <PageHeader
        title="Notifications"
        description={
          unreadCount
            ? unreadCount + " unread " + (unreadCount === 1 ? "notification" : "notifications") + "."
            : "You are all caught up."
        }
        actions={
          unreadCount > 0 ? (
            <button type="button" onClick={markAll} className="btn btn-secondary">
              Mark all as read
            </button>
          ) : null
        }
      />

      {error && <Notice className="mt-6">{error}</Notice>}

      {notifications.length ? (
        <ul className="max-w-3xl">
          {notifications.map((notification) => {
            const isUnread = !notification.read_at;

            return (
              <li key={notification.notification_id} className="border-b border-rule">
                <Link
                  to={linkFor(notification)}
                  onClick={() => markOne(notification)}
                  className={
                    "group flex gap-4 px-2 py-4 " +
                    (isUnread ? "bg-brand-tint" : "")
                  }
                >
                  <Avatar
                    user={{
                      username: notification.actor_username,
                      name: notification.actor_name,
                      avatar_url: notification.actor_avatar_url,
                    }}
                    size="sm"
                    decorative
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm leading-6">
                      {isUnread && <span className="sr-only">Unread: </span>}
                      <span className="font-semibold">{notification.actor_name}</span>{" "}
                      {labelFor(notification)}
                    </span>
                    {notification.article_title && (
                      <span className="block truncate font-serif font-semibold group-hover:underline">
                        {notification.article_title}
                      </span>
                    )}
                    {notification.target_removed && (
                      <span className="meta block">
                        The original content was removed, so this opens their
                        profile instead.
                      </span>
                    )}
                    <span className="meta mt-1 block">
                      {formatDateTime(notification.created_at)}
                    </span>
                  </span>
                  {isUnread && (
                    <span
                      aria-hidden="true"
                      className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState className="mt-8" title="No notifications yet">
          You will hear here when someone follows you, replies, mentions you or
          votes on your stories.
        </EmptyState>
      )}
    </section>
  );
}

export default Notifications;
