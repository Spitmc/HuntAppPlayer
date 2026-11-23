import { useState } from "react";
import { Link, useLocation } from "wouter";
import { logIn } from "../api/logIn.ts";
import { sendJson } from "../api/sendJson.ts";
import FormField from "../components/FormField.tsx";

// FormData.get() also returns File or null: only a text value is kept
function readField(form: FormData, name: string) {
  const value = form.get(name);

  return typeof value === "string" ? value : "";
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

      sendJson("/api/register", {
        password,
        userEmail,
        userFirstName: readField(form, "firstName"),
        userLastName: readField(form, "lastName"),
        userNickname: readField(form, "nickname"),
      }).then(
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
          setError(
            registerError instanceof Error && registerError.message !== ""
              ? registerError.message
              : "Inscription impossible.",
          );
          setIsSending(false);
        },
      );
    };

  return (
    <main className="flex min-h-dvh flex-col gap-6 p-4">
      <h1>S'inscrire</h1>

      {error && <p className="text-sm font-medium text-red-500">{error}</p>}

      <form className="flex flex-1 flex-col gap-4" onSubmit={handleSubmit}>
        <FormField
          autoComplete="username"
          label="Nom d'utilisateur"
          name="nickname"
          required
        />
        <FormField
          autoComplete="given-name"
          label="Prénom"
          name="firstName"
          required
        />
        <FormField
          autoComplete="family-name"
          label="Nom"
          name="lastName"
          required
        />
        <FormField
          autoComplete="email"
          label="Email"
          name="email"
          required
          type="email"
        />
        <FormField
          autoComplete="new-password"
          label="Mot de passe"
          name="password"
          required
          type="password"
        />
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
