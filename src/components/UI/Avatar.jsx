import { useEffect, useState } from "react";

const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-20 w-20 text-2xl",
};

function Avatar({ user, size = "md", decorative = false, className = "" }) {
  const [imageFailed, setImageFailed] = useState(false);

  const label = user?.name || user?.username || "User";
  const initial = label.charAt(0).toUpperCase();
  const base = SIZES[size] + " shrink-0 rounded-full " + className;

  useEffect(() => {
    setImageFailed(false);
  }, [user?.avatar_url]);

  if (user?.avatar_url && !imageFailed) {
    return (
      <img
        src={user.avatar_url}
        alt={decorative ? "" : label + " avatar"}
        onError={() => setImageFailed(true)}
        className={base + " border border-rule bg-shade object-cover"}
      />
    );
  }

  return (
    <div
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label + " avatar"}
      aria-hidden={decorative || undefined}
      className={
        base +
        " flex items-center justify-center bg-brand-tint font-serif font-bold text-brand"
      }
    >
      {initial}
    </div>
  );
}

export default Avatar;
