import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";

interface NavLinkProps {
  children: ReactNode;
  href: string;
}

function NavLink({ children, href }: NavLinkProps) {
  const [location] = useLocation(),
    isActive = location === href || location.startsWith(`${href}/`);

  return (
    <Link
      aria-current={isActive ? "page" : false}
      className={
        isActive
          ? "flex w-full justify-center py-1 font-semibold text-primary-dark transition-transform active:scale-95"
          : "flex w-full justify-center py-1 font-medium text-ink/60 transition-transform active:scale-95"
      }
      href={href}
    >
      {children}
    </Link>
  );
}

export default NavLink;
