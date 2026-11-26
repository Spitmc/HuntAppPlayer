import { type SubmitEvent, useId, useState } from "react";
import { Link, useLocation } from "wouter";
import { sendJson } from "../api/sendJson.ts";
import Dialog from "./Dialog.tsx";

const INPUT =
  "rounded-xl border border-secondary/30 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink/50 focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none";

interface EmailDialogProps {
  currentEmail: string;
  onChanged: () => void;
}

function readField(formData: FormData, name: string): string {
  const entry = formData.get(name);

  return typeof entry === "string" ? entry : "";
}

function EmailDialog({ currentEmail, onChanged }: EmailDialogProps) {
  const [, setLocation] = useLocation(),
    emailId = useId(),
    passwordId = useId(),
    [error, setError] = useState(""),
    [isSending, setIsSending] = useState(false),
    handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();

      const formData = new FormData(event.currentTarget);

      setError("");
      setIsSending(true);
      sendJson<{ token: string }>("/api/me/email", {
        email: readField(formData, "email").trim(),
        password: readField(formData, "password"),
      })
        .then(({ token }) => {
          localStorage.setItem("jwt_token", token);
          setLocation("/settings");
          onChanged();
        })
        .catch((sendError: unknown) => {
          setIsSending(false);
          setError(
            sendError instanceof Error
              ? sendError.message
              : "Impossible de modifier l'adresse e-mail.",
          );
        });
    };

  return (
    <Dialog closeHref="/settings" title="Modifier l'e-mail">
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <p className="text-sm text-ink/75">
          Adresse actuelle :{" "}
          <span className="font-semibold text-ink">{currentEmail}</span>
        </p>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-ink" htmlFor={emailId}>
            Nouvelle adresse e-mail
          </label>
          <input
            autoComplete="email"
            className={INPUT}
            id={emailId}
            maxLength={180}
            name="email"
            required
            type="email"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            className="text-sm font-semibold text-ink"
            htmlFor={passwordId}
          >
            Mot de passe
          </label>
          <input
            autoComplete="current-password"
            className={INPUT}
            id={passwordId}
            name="password"
            required
            type="password"
          />
          <p className="text-xs text-ink/70">
            Pour votre sécurité, confirmez avec votre mot de passe.
          </p>
        </div>
        {error !== "" && (
          <p className="rounded-xl bg-red-100 px-3.5 py-2 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            className="rounded-xl border border-secondary/30 bg-white px-4 py-3 text-center text-sm font-semibold text-ink shadow-sm transition-transform active:scale-[0.98]"
            href="/settings"
          >
            Annuler
          </Link>
          <button
            className="rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow-sm transition-transform active:scale-[0.98] disabled:opacity-50"
            disabled={isSending}
            type="submit"
          >
            Valider
          </button>
        </div>
      </form>
    </Dialog>
  );
}

export default EmailDialog;
