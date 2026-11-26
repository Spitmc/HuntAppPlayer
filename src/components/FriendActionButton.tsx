import { useState } from "react";
import { sendJson } from "../api/sendJson.ts";

const VARIANT_STYLES = {
  danger: "bg-red-100 text-red-700",
  primary: "bg-primary text-white shadow-sm",
  secondary: "border border-secondary/30 bg-white text-ink",
};

interface FriendActionButtonProps {
  body?: Record<string, number>;
  children: string;
  method: "DELETE" | "PATCH" | "POST";
  onDone: () => void;
  path: string;
  variant?: keyof typeof VARIANT_STYLES;
}

function FriendActionButton({
  body = {},
  children,
  method,
  onDone,
  path,
  variant = "primary",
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
        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-transform active:scale-95 disabled:opacity-50 ${VARIANT_STYLES[variant]}`}
        disabled={isSending}
        onClick={handleClick}
        type="button"
      >
        {children}
      </button>
      {error !== "" && (
        <span className="max-w-40 text-right text-xs font-medium text-red-700">
          {error}
        </span>
      )}
    </span>
  );
}

export default FriendActionButton;
