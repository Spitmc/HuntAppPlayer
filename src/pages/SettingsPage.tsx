import { ArrowLeftIcon, CalendarIcon, CheckIcon } from "lucide-react";
import { type SubmitEvent, useId, useState } from "react";
import { Link, useLocation } from "wouter";
import { sendJson } from "../api/sendJson.ts";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Me } from "../types/User.ts";

const CARD = "rounded-2xl border border-secondary/20 bg-white shadow-sm",
  INPUT =
    "rounded-xl border border-secondary/30 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink/50 focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none",
  // Field names of the API (PATCH /api/users/{id}) and of the form.
  FIELDS = [
    {
      autoComplete: "email",
      label: "Adresse e-mail",
      name: "userEmail",
      type: "email",
      value: (me: Me) => me.email,
    },
    {
      autoComplete: "username",
      label: "Pseudonyme",
      name: "userNickname",
      type: "text",
      value: (me: Me) => me.nickname,
    },
    {
      autoComplete: "family-name",
      label: "Nom",
      name: "userLastName",
      type: "text",
      value: (me: Me) => me.lastName,
    },
    {
      autoComplete: "given-name",
      label: "Prénom",
      name: "userFirstName",
      type: "text",
      value: (me: Me) => me.firstName,
    },
  ];

interface FieldProps {
  autoComplete: string;
  defaultValue: string;
  hint?: string;
  label: string;
  name: string;
  type: string;
}

interface AccountFormProps {
  me: Me;
  onSaved: () => void;
}

function Field({
  autoComplete,
  defaultValue,
  hint,
  label,
  name,
  type,
}: FieldProps) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-semibold text-ink" htmlFor={id}>
        {label}
      </label>
      <input
        autoComplete={autoComplete}
        className={INPUT}
        defaultValue={defaultValue}
        id={id}
        maxLength={80}
        name={name}
        required
        type={type}
      />
      {typeof hint === "string" && (
        <p className="text-xs text-ink/70">{hint}</p>
      )}
    </div>
  );
}

// Fields whose value differs from the current one, ready for the API.
function readChanges(formData: FormData, me: Me): Record<string, string> {
  const changes: Record<string, string> = {};

  for (const field of FIELDS) {
    const entry = formData.get(field.name),
      value = typeof entry === "string" ? entry.trim() : "";
    if (value !== field.value(me)) {
      changes[field.name] = value;
    }
  }

  return changes;
}

/**
 * Only the changed fields are sent. The login token holds the e-mail address,
 * so after changing it the player has to log in again.
 */
function AccountForm({ me, onSaved }: AccountFormProps) {
  const [, setLocation] = useLocation(),
    [error, setError] = useState(""),
    [isSaved, setIsSaved] = useState(false),
    [isSending, setIsSending] = useState(false),
    handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();

      const changes = readChanges(new FormData(event.currentTarget), me);

      setError("");
      setIsSaved(false);
      if (Object.keys(changes).length === 0) {
        setIsSaved(true);
        return;
      }

      setIsSending(true);
      sendJson(`/api/users/${String(me.id)}`, changes, "PATCH")
        .then(() => {
          setIsSending(false);
          if ("userEmail" in changes) {
            localStorage.removeItem("jwt_token");
            setLocation("/login");
            return;
          }
          setIsSaved(true);
          onSaved();
        })
        .catch((saveError: unknown) => {
          setIsSending(false);
          setError(
            saveError instanceof Error
              ? saveError.message
              : "Impossible d'enregistrer vos informations.",
          );
        });
    };

  return (
    <form className={`flex flex-col gap-4 p-4 ${CARD}`} onSubmit={handleSubmit}>
      <h2 className="text-lg font-bold text-ink">Mon compte</h2>
      {FIELDS.map((field) => (
        <Field
          autoComplete={field.autoComplete}
          defaultValue={field.value(me)}
          key={field.name}
          label={field.label}
          name={field.name}
          type={field.type}
          {...(field.name === "userEmail"
            ? { hint: "Après un changement d'e-mail, reconnectez-vous." }
            : {})}
        />
      ))}
      {error !== "" && (
        <p className="rounded-xl bg-red-100 px-3.5 py-2 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      {isSaved && (
        <p className="flex items-center gap-2 rounded-xl bg-primary/15 px-3.5 py-2 text-sm font-medium text-primary-dark">
          <CheckIcon aria-hidden className="size-4" />
          Vos informations sont à jour.
        </p>
      )}
      <button
        className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform active:scale-[0.98] disabled:opacity-50"
        disabled={isSending}
        type="submit"
      >
        Enregistrer les modifications
      </button>
    </form>
  );
}

function SettingsPage() {
  const me = useFetch<Me>("/api/me");

  if (me.status === "loading") {
    return <StatusMessage isLoading>Chargement…</StatusMessage>;
  }

  if (me.status === "error") {
    return (
      <StatusMessage onRetry={me.retry}>
        Impossible de charger vos informations.
      </StatusMessage>
    );
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <Link
          aria-label="Retour au profil"
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-secondary/20 bg-white text-ink shadow-sm transition-transform active:scale-95"
          href="/profile"
        >
          <ArrowLeftIcon className="size-5" />
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Paramètres
        </h1>
      </div>
      {me.data.registeredAt !== null && (
        <p
          className={`flex items-center gap-2 px-4 py-3 text-sm text-ink/75 ${CARD}`}
        >
          <CalendarIcon aria-hidden className="size-4 text-primary-dark" />
          Inscrit depuis le{" "}
          {new Date(me.data.registeredAt).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      )}
      <AccountForm me={me.data} onSaved={me.retry} />
    </>
  );
}

export default SettingsPage;
