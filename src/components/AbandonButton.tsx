import { useState } from "react";
import { useLocation } from "wouter";
import { errorMessage } from "../api/errorMessage.ts";
import { sendJson } from "../api/sendJson.ts";

interface AbandonButtonProps {
  runId: string;
}

function AbandonButton({ runId }: AbandonButtonProps) {
  const [, setLocation] = useLocation(),
    [error, setError] = useState(""),
    [isConfirming, setIsConfirming] = useState(false),
    [isSending, setIsSending] = useState(false);

  function abandon() {
    setError("");
    setIsSending(true);
    sendJson(`/api/runs/${runId}/abandon`, {}, "PATCH")
      .then(() => {
        setLocation("/runs");
      })
      .catch((abandonError: unknown) => {
        setError(
          errorMessage(abandonError, "Impossible d'abandonner la chasse."),
        );
        setIsSending(false);
      });
  }

  if (!isConfirming) {
    return (
      <button
        className="self-center text-sm underline"
        onClick={() => {
          setIsConfirming(true);
        }}
        type="button"
      >
        Abandonner la chasse
      </button>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2 text-sm">
      <p>Abandonner ? Votre score sera de 0.</p>
      {error !== "" && <p className="text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button
          className="rounded border px-3 py-1 disabled:opacity-50"
          disabled={isSending}
          onClick={() => {
            setIsConfirming(false);
          }}
          type="button"
        >
          Continuer
        </button>
        <button
          className="rounded bg-red-600 px-3 py-1 text-white disabled:opacity-50"
          disabled={isSending}
          onClick={abandon}
          type="button"
        >
          Abandonner
        </button>
      </div>
    </div>
  );
}

export default AbandonButton;
