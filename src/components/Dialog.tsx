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
      className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
    >
      <div className="flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto rounded-3xl border-2 bg-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg">{title}</h2>
          <Link aria-label="Fermer" href={closeHref}>
            <XIcon className="size-7 rounded-full border" />
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}

export default Dialog;
