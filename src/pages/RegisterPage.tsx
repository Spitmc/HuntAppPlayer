import { useState } from "react";
import { Link, useLocation } from "wouter";
import { sendJson } from "../api/sendJson.ts";
import FormField from "../components/FormField.tsx";

function RegisterPage() {
  const [, setLocation] = useLocation();
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const form = new FormData(event.currentTarget);
    const userEmail = String(form.get("email"));
    const password = String(form.get("password"));

    try {
      await sendJson("/api/register", {
        password,
        userEmail,
        userFirstName: String(form.get("firstName")),
        userLastName: String(form.get("lastName")),
        userNickname: String(form.get("nickname")),
      });

      const { token } = await sendJson<{ token: string }>("/api/login_check", {
        password,
        userEmail,
      });

      localStorage.setItem("jwt_token", token);
      setLocation("/home");
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Inscription impossible.",
      );
    }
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
          className="mt-auto self-center rounded bg-primary px-8 py-2"
          type="submit"
        >
          Valider
        </button>
      </form>
    </main>
  );
}

export default RegisterPage;