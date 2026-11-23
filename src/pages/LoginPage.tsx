import { useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { logIn } from "../api/logIn.ts";
import FormField from "../components/FormField.tsx";

// FormData.get() also returns File or null: only a text value is kept
function readField(form: FormData, name: string) {
  const value = form.get(name);

  return typeof value === "string" ? value : "";
}

function LoginPage() {
  const [, setLocation] = useLocation(),
    // Set by the register page when the account was created but the login failed
    isRegistered = new URLSearchParams(useSearch()).has("registered"),
    [error, setError] = useState(""),
    [isSending, setIsSending] = useState(false),
    handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      setError("");
      setIsSending(true);

      const formData = new FormData(event.currentTarget);

      logIn(readField(formData, "username"), readField(formData, "password"))
        .then(() => {
          setLocation("/home");
        })
        .catch((loginError: unknown) => {
          setError(
            loginError instanceof Error
              ? loginError.message
              : "Connexion impossible.",
          );
          setIsSending(false);
        });
    };

  return (
    <main className="flex min-h-dvh flex-col gap-6 p-4">
      <h1>Se connecter</h1>

      {isRegistered && error === "" && (
        <p className="text-sm font-medium text-green-700">
          Votre compte a été créé. Connectez-vous pour continuer.
        </p>
      )}
      {error && <p className="text-sm font-medium text-red-500">{error}</p>}

      <form className="flex flex-1 flex-col gap-4" onSubmit={handleSubmit}>
        <FormField
          autoComplete="username"
          label="Nom d'utilisateur ou email"
          name="username"
          required
        />
        <FormField
          autoComplete="current-password"
          label="Mot de passe"
          name="password"
          required
          type="password"
        />
        <p className="text-sm">
          Pas encore de compte ? <Link href="/register">S'inscrire</Link>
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

export default LoginPage;
