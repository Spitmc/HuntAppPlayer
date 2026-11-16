import { useState } from "react";
import { Link, useLocation } from "wouter";
import FormField from "../components/FormField.tsx";

function LoginPage() {
  const [, setLocation] = useLocation();
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);
    const userEmail = formData.get("username"); 
    const password = formData.get("password");

    try {
      const response = await fetch("http://127.0.0.1:8000/api/login_check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userEmail, password }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("jwt_token", data.token);
        setLocation("/home");
      } else {
        setError("Identifiants incorrects.");
      }
    } catch (err) {
      setError("Impossible de joindre le serveur d'authentification.");
    }
  };

  return (
    <main className="flex min-h-dvh flex-col gap-6 p-4">
      <h1>Se connecter</h1>
      
      {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
      
      <form
        className="flex flex-1 flex-col gap-4"
        onSubmit={handleSubmit}
      >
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