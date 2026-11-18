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
    <div className="flex min-h-dvh flex-col">
      <a className="sr-only focus:not-sr-only" href="#main-content">
        Aller au contenu
      </a>
      <MainNav />
      <main className="flex flex-1 flex-col gap-4 px-4 py-6" id="main-content">
        {children}
      </main>
    </div>
  );
}

export default AppLayout;
