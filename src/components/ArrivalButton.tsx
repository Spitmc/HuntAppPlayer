import { useState } from "react";
import { ApiError } from "../api/fetchJson.ts";
import { sendJson } from "../api/sendJson.ts";

interface ArrivalButtonProps {
  locationLabel?: string;
  onArrived: () => void;
  stepId: number;
}

function ArrivalButton({
  locationLabel,
  onArrived,
  stepId,
}: ArrivalButtonProps) {
  const [error, setError] = useState(""),
    [isSending, setIsSending] = useState(false);

  function confirmArrival() {
    setIsSending(true);
    setError("");
    sendJson(`/api/steps/${String(stepId)}/arrive`, {}, "PATCH")
      .then(onArrived)
      .catch((arrivalError: unknown) => {
        setIsSending(false);
        setError(
          arrivalError instanceof ApiError
            ? arrivalError.message
            : "Impossible de valider votre arrivée.",
        );
      });
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-lg">
        Rendez-vous sur place
        {typeof locationLabel === "string" ? ` : ${locationLabel}` : ""}. Le
        chronomètre démarre quand vous validez votre arrivée.
      </p>
      {error !== "" && <p className="text-sm text-red-600">{error}</p>}
      <button
        className="rounded-lg bg-primary px-4 py-3 text-lg disabled:opacity-50"
        disabled={isSending}
        onClick={confirmArrival}
        type="button"
      >
        Je suis arrivé
      </button>
    </div>
  );
}

export default ArrivalButton;
