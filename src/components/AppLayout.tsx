import type { ReactNode } from "react";
import { Redirect } from "wouter";
import MainNav from "./MainNav.tsx";

interface AppLayoutProps {
  children: ReactNode;
}

function AppLayout({ children }: AppLayoutProps) {
  if (localStorage.getItem("jwt_token") === null) {
    return <Redirect to="/login" />;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-accent/25 text-ink">
      <a
        className="sr-only rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-white shadow focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50"
        href="#main-content"
      >
        Aller au contenu
      </a>
      <MainNav />
      <main
        className="flex flex-1 flex-col gap-4 px-4 py-5 pb-8"
        id="main-content"
      >
        {children}
      </main>
    </div>
  );
}

export default AppLayout;
