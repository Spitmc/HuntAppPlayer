import { useState } from "react";
import { sendJson } from "../api/sendJson.ts";

interface FriendActionButtonProps {
  body?: Record<string, number>;
  children: string;
  method: "DELETE" | "PATCH" | "POST";
  onDone: () => void;
  path: string;
}

function FriendActionButton({
  body = {},
  children,
  method,
  onDone,
  path,
}: FriendActionButtonProps) {
  const [isSending, setIsSending] = useState(false),
    [error, setError] = useState("");

  function handleClick() {
    setIsSending(true);
    setError("");
    sendJson(path, body, method)
      .then(() => {
        setIsSending(false);
        onDone();
      })
      .catch((actionError: unknown) => {
        setIsSending(false);
        setError(
          actionError instanceof Error
            ? actionError.message
            : "Action impossible.",
        );
      });
  }

  return (
    <span className="flex shrink-0 flex-col items-end gap-1">
      <button
        className="rounded-lg bg-primary px-3 py-1 text-sm disabled:opacity-50"
        disabled={isSending}
        onClick={handleClick}
        type="button"
      >
        {children}
      </button>
      {error !== "" && <span className="text-xs text-red-600">{error}</span>}
    </span>
  );
}

export default FriendActionButton;
