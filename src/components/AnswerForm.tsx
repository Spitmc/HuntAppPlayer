import { type SubmitEvent, useState } from "react";
import { ApiError } from "../api/fetchJson.ts";
import { sendJson } from "../api/sendJson.ts";
import type { AnswerResult, CurrentStep } from "../types/Step.ts";

interface AnswerFormProps {
  onSolved: (result: AnswerResult) => void;
  step: CurrentStep;
}

interface AnswerFieldProps {
  step: CurrentStep;
}

// Without a timeout, the search can last forever and leave the button disabled
const GEOLOCATION_TIMEOUT_MS = 15000;

function readPosition(): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Votre appareil ne permet pas de vous localiser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve(
          `${String(position.coords.latitude)},${String(position.coords.longitude)}`,
        );
      },
      () => {
        reject(
          new Error(
            "Impossible de récupérer votre position. Vérifiez que la localisation est autorisée, puis réessayez.",
          ),
        );
      },
      { enableHighAccuracy: true, timeout: GEOLOCATION_TIMEOUT_MS },
    );
  });
}

function AnswerField({ step }: AnswerFieldProps) {
  if (step.riddleType === "RIDDLE_TYPE_GPS") {
    return (
      <p className="text-lg">
        Rendez-vous sur place, puis envoyez votre position.
      </p>
    );
  }

  if (step.riddleType === "RIDDLE_TYPE_MCQ") {
    return (
      <fieldset className="flex flex-col gap-2">
        {step.choices.map((choice) => (
          <label
            className="flex items-center gap-3 rounded-md border px-3 py-2"
            key={choice.id}
          >
            <input name="answer" required type="radio" value={choice.id} />
            {choice.label}
          </label>
        ))}
      </fieldset>
    );
  }

  return (
    <textarea
      className="resize-none rounded-md border px-3 py-2"
      name="answer"
      placeholder="Tapez votre réponse ici…"
      required
      rows={3}
    />
  );
}

function AnswerForm({ onSolved, step }: AnswerFormProps) {
  const [message, setMessage] = useState(""),
    [isSending, setIsSending] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSending(true);
    setMessage("");

    const typed = new FormData(event.currentTarget).get("answer"),
      answer =
        step.riddleType === "RIDDLE_TYPE_GPS"
          ? readPosition()
          : Promise.resolve(typeof typed === "string" ? typed : "");

    answer
      .then((value) =>
        sendJson<AnswerResult>(`/api/steps/${String(step.stepId)}/answer`, {
          answer: value,
        }),
      )
      .then((result) => {
        if (result.correct) {
          onSolved(result);
          return;
        }
        setIsSending(false);
        setMessage(
          `Mauvaise réponse. Tentatives : ${String(result.attemptCount)}`,
        );
      })
      .catch((answerError: unknown) => {
        setIsSending(false);
        setMessage(
          answerError instanceof ApiError || answerError instanceof Error
            ? answerError.message
            : "Impossible d'envoyer la réponse.",
        );
      });
  }

  return (
    <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
      <AnswerField step={step} />
      {message !== "" && <p className="text-sm text-red-600">{message}</p>}
      <button
        className="rounded-lg bg-primary px-4 py-3 text-lg disabled:opacity-50"
        disabled={isSending}
        type="submit"
      >
        {step.riddleType === "RIDDLE_TYPE_GPS"
          ? "Envoyer ma position"
          : "Valider"}
      </button>
    </form>
  );
}

export default AnswerForm;
