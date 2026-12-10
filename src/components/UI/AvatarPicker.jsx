import { useId, useState } from "react";
import { generateRandomAvatarUrl } from "../../utils/avatar";
import Avatar from "./Avatar";

function AvatarPicker({
  value,
  onChange,
  name = "",
  username = "",
  disabled = false,
}) {
  const inputId = useId();
  const helpId = inputId + "-help";
  const statusId = inputId + "-status";
  const [status, setStatus] = useState("");

  const previewUser = {
    name: name || username || "Avatar preview",
    username,
    avatar_url: value,
  };

  const handleGenerate = () => {
    const nextAvatar = generateRandomAvatarUrl(username || name);
    onChange(nextAvatar);
    setStatus("Generated a new avatar. You can keep it or generate another.");
  };

  const handleClear = () => {
    onChange("");
    setStatus("Avatar removed. Your initials will be used instead.");
  };

  const handleUrlChange = (event) => {
    onChange(event.target.value);
    setStatus("");
  };

  return (
    <fieldset className="border-t border-rule pt-4">
      <legend className="label float-left w-full">Profile picture</legend>

      <div className="clear-both flex flex-col gap-4 pt-3 sm:flex-row sm:items-center">
        <Avatar user={previewUser} size="lg" />

        <div className="min-w-0 flex-1">
          <p id={helpId} className="hint">
            Generate an initials avatar in your browser, paste a direct image
            URL, or leave it empty to use your initial.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={disabled}
              className="btn btn-secondary btn-sm"
            >
              Generate avatar
            </button>

            {value && (
              <button
                type="button"
                onClick={handleClear}
                disabled={disabled}
                className="btn btn-quiet btn-sm"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      <label htmlFor={inputId} className="label mt-4">
        Or paste an image URL
      </label>
      <input
        id={inputId}
        type="url"
        value={value}
        onChange={handleUrlChange}
        disabled={disabled}
        placeholder="https://example.com/avatar.jpg"
        aria-describedby={helpId + " " + statusId}
        className="field mt-1"
      />

      <p id={statusId} aria-live="polite" className="meta mt-2 min-h-5">
        {status}
      </p>
    </fieldset>
  );
}

export default AvatarPicker;
