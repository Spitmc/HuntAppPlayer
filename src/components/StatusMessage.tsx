import { LoaderCircleIcon } from "lucide-react";
import type { ReactNode } from "react";

interface StatusMessageProps {
  children: ReactNode;
  isLoading?: boolean;
  onRetry?: () => void;
}

/**
 * Centered message shown instead of a page content: loading, error or empty list.
 */
function StatusMessage({
  children,
  isLoading = false,
  onRetry,
}: StatusMessageProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      {isLoading && <LoaderCircleIcon className="size-8 animate-spin" />}
      <p>{children}</p>
      {onRetry && (
        <button
          className="rounded-lg bg-primary px-4 py-2"
          onClick={onRetry}
          type="button"
        >
          Réessayer
        </button>
      )}
    </div>
  );
}

export default StatusMessage;
