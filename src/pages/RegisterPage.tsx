import { useState } from "react";
import { Link, useLocation } from "wouter";
import { errorMessage } from "../api/errorMessage.ts";
import { logIn } from "../api/logIn.ts";
import { sendJson } from "../api/sendJson.ts";
import FormField from "../components/FormField.tsx";

// FormData.get() also returns File or null: only a text value is kept
function readField(form: FormData, name: string) {
  const value = form.get(name);

  return typeof value === "string" ? value : "";
}

function createAccount(form: FormData) {
  // An old token must not be sent: a refused one would look like an expired session.
  localStorage.removeItem("jwt_token");

  return sendJson("/api/register", {
    password: readField(form, "password"),
    userEmail: readField(form, "email"),
    userFirstName: readField(form, "firstName"),
    userLastName: readField(form, "lastName"),
    userNickname: readField(form, "nickname"),
  });
}

function TermsNotice() {
  return (
    <p className="text-sm">
      En créant un compte, vous acceptez les{" "}
      <Link className="underline" href="/conditions">
        conditions d'utilisation
      </Link>
      .
    </p>
  );
}

function RegisterPage() {
  const [, setLocation] = useLocation(),
    [error, setError] = useState(""),
    [isSending, setIsSending] = useState(false),
    handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      setError("");
      setIsSending(true);

      const form = new FormData(event.currentTarget),
        password = readField(form, "password"),
        userEmail = readField(form, "email");

      createAccount(form).then(
        // The account exists from here: if the login fails, the user must
        // log in by hand rather than register again.
        () =>
          logIn(userEmail, password).then(
            () => {
              setLocation("/home");
            },
            () => {
              setLocation("/login?registered=1");
            },
          ),
        (registerError: unknown) => {
          setError(errorMessage(registerError, "Inscription impossible."));
          setIsSending(false);
        },
      );
    };

  return (
    <main className="flex min-h-dvh flex-col gap-6 p-4">
      <h1>S'inscrire</h1>

      {error && <p className="text-sm font-medium text-red-500">{error}</p>}

      {/* The limits below mirror the back-end constraints on User */}
      <form className="flex flex-1 flex-col gap-4" onSubmit={handleSubmit}>
        <FormField
          autoComplete="username"
          label="Nom d'utilisateur"
          maxLength={180}
          name="nickname"
          // No "@": the login tells an email from a nickname with it
          pattern="[^@]+"
          required
          title="Le nom d'utilisateur ne peut pas contenir @."
        />
        <FormField
          autoComplete="given-name"
          label="Prénom"
          maxLength={80}
          name="firstName"
          required
        />
        <FormField
          autoComplete="family-name"
          label="Nom"
          maxLength={80}
          name="lastName"
          required
        />
        <FormField
          autoComplete="email"
          label="Email"
          maxLength={180}
          name="email"
          required
          type="email"
        />
        <FormField
          autoComplete="new-password"
          label="Mot de passe"
          minLength={6}
          name="password"
          required
          type="password"
        />
        <TermsNotice />
        <p className="text-sm">
          Déjà un compte ? <Link href="/login">Se connecter</Link>
        </p>
        <button
          className="mt-auto self-center rounded bg-primary px-8 py-2 disabled:opacity-50"
          disabled={isSending}
          type="submit"
        >
          Valider
        </button>
      </form>
    </main>
  );
}

export default RegisterPage;
