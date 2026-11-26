import {
  ArrowLeftIcon,
  CalendarIcon,
  CheckIcon,
  ChevronRightIcon,
  FileTextIcon,
} from "lucide-react";
import { type SubmitEvent, useId, useState } from "react";
import { Link, useRoute } from "wouter";
import { sendJson } from "../api/sendJson.ts";
import EmailDialog from "../components/EmailDialog.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Me } from "../types/User.ts";

const CARD = "rounded-2xl border border-secondary/20 bg-white shadow-sm",
  INPUT =
    "rounded-xl border border-secondary/30 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink/50 focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none",
  SUCCESS =
    "flex items-center gap-2 rounded-xl bg-primary/15 px-3.5 py-2 text-sm font-medium text-primary-dark",

  FIELDS = [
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
  label: string;
  name: string;
  type: string;
}

interface EmailCardProps {
  email: string;
  isChanged: boolean;
}

interface AccountFormProps {
  me: Me;
  onSaved: () => void;
}

function Field({ autoComplete, defaultValue, label, name, type }: FieldProps) {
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

function EmailCard({ email, isChanged }: EmailCardProps) {
  return (
    <section className={`flex flex-col gap-3 p-4 ${CARD}`}>
      <h2 className="text-lg font-bold text-ink">Adresse e-mail</h2>
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-sm text-ink">{email}</span>
        <Link
          className="shrink-0 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-sm font-semibold text-ink shadow-sm transition-transform active:scale-[0.98]"
          href="/settings/email"
        >
          Modifier
        </Link>
      </div>
      {isChanged && (
        <p className={SUCCESS}>
          <CheckIcon aria-hidden className="size-4" />
          Votre adresse e-mail a été modifiée.
        </p>
      )}
    </section>
  );
}

function TermsLink() {
  return (
    <Link
      className={`flex items-center gap-3 px-4 py-3.5 text-sm font-semibold text-ink transition-colors active:bg-accent/30 ${CARD}`}
      href="/conditions"
    >
      <FileTextIcon aria-hidden className="size-5 text-primary-dark" />
      <span className="flex-1">Conditions d'utilisation</span>
      <ChevronRightIcon aria-hidden className="size-5 text-secondary/45" />
    </Link>
  );
}

function AccountForm({ me, onSaved }: AccountFormProps) {
  const [error, setError] = useState(""),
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
        />
      ))}
      {error !== "" && (
        <p className="rounded-xl bg-red-100 px-3.5 py-2 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      {isSaved && (
        <p className={SUCCESS}>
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
  const me = useFetch<Me>("/api/me"),
    [isEmailDialog] = useRoute("/settings/email"),
    [isEmailChanged, setIsEmailChanged] = useState(false);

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
      <EmailCard email={me.data.email} isChanged={isEmailChanged} />
      <AccountForm me={me.data} onSaved={me.retry} />
      <TermsLink />
      {isEmailDialog && (
        <EmailDialog
          currentEmail={me.data.email}
          onChanged={() => {
            setIsEmailChanged(true);
            me.retry();
          }}
        />
      )}
    </>
  );
}

export default SettingsPage;
