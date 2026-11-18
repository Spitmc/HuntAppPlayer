import { useState } from "react";
import { Link, useLocation } from "wouter";
import FormField from "../components/FormField.tsx";

function LoginPage() {
  const [, setLocation] = useLocation(),
    [error, setError] = useState(""),
    handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      setError("");

      const formData = new FormData(event.currentTarget),
        userEmail = formData.get("username"),
        password = formData.get("password");

      fetch("/api/login_check", {
        body: JSON.stringify({ password, userEmail }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
        .then(async (response) => {
          if (!response.ok) {
            setError("Identifiants incorrects.");
            return;
          }

          const data = (await response.json()) as { token: string };

          localStorage.setItem("jwt_token", data.token);
          setLocation("/home");
        })
        .catch(() => {
          setError("Impossible de joindre le serveur d'authentification.");
        });
    };

  return (
    <main className="flex min-h-dvh flex-col gap-6 p-4">
      <h1>Se connecter</h1>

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
          className="mt-auto self-center rounded bg-primary px-8 py-2"
          type="submit"
        >
          Valider
        </button>
      </form>
    </main>
  );
}

export default LoginPage;
