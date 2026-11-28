import { XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "wouter";

interface DialogProps {
  children: ReactNode;
  closeHref: string;
  title: string;
}

function Dialog({ children, closeHref, title }: DialogProps) {
  return (
    <div
      aria-label={title}
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
      role="dialog"
    >
      <div className="flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto rounded-2xl border border-secondary/20 bg-[color-mix(in_srgb,var(--color-accent)_25%,white)] p-4 shadow-xl">
        <div className="flex items-center justify-between gap-3 border-b border-secondary/20 pb-3">
          <h2 className="text-xl font-bold tracking-tight text-ink">{title}</h2>
          <Link
            aria-label="Fermer"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-secondary/20 bg-white text-ink shadow-sm transition-transform active:scale-95"
            href={closeHref}
          >
            <XIcon className="size-5" />
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}

export default Dialog;
