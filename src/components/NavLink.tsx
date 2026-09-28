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
      className={isActive ? "font-bold" : ""}
      href={href}
    >
      {children}
    </Link>
  );
}

export default NavLink;
