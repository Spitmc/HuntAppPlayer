import { Link } from "wouter";
import FormField from "../components/FormField.tsx";

function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-col gap-6 p-4">
      <h1>Se connecter</h1>
      <form
        className="flex flex-1 flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
        }}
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
