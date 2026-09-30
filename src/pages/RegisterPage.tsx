import { Link } from "wouter";
import FormField from "../components/FormField.tsx";

function RegisterPage() {
  return (
    <main className="flex min-h-dvh flex-col gap-6 p-4">
      <h1>S'inscrire</h1>
      <form
        className="flex flex-1 flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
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
