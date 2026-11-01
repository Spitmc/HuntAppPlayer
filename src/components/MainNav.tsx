import {
  ClipboardListIcon,
  MapIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react";
import logo from "../assets/logo.png";
import NavLink from "./NavLink.tsx";

function MainNav() {
  return (
    <nav
      aria-label="Navigation principale"
      className="sticky bottom-0 order-last border-t bg-white md:top-0 md:bottom-auto md:order-none md:border-t-0 md:border-b"
    >
      <ul className="flex items-end px-1 py-2 text-center text-xs md:items-center">
        <li className="flex flex-1 justify-center">
          <NavLink href="/hunts">
            <span className="flex flex-col items-center gap-1">
              <ClipboardListIcon className="size-6" />
              Liste des chasses
            </span>
          </NavLink>
        </li>
        <li className="flex flex-1 justify-center">
          <NavLink href="/runs">
            <span className="flex flex-col items-center gap-1">
              <MapIcon className="size-6" />
              Mes chasses
            </span>
          </NavLink>
        </li>
        <li className="flex flex-1 justify-center">
          <NavLink href="/home">
            <img
              alt="Accueil"
              className="-mt-10 h-16 md:mt-0 md:h-10"
              src={logo}
            />
          </NavLink>
        </li>
        <li className="flex flex-1 justify-center">
          <NavLink href="/team">
            <span className="flex flex-col items-center gap-1">
              <UsersIcon className="size-6" />
              Équipe
            </span>
          </NavLink>
        </li>
        <li className="flex flex-1 justify-center">
          <NavLink href="/profile">
            <span className="flex flex-col items-center gap-1">
              <UserIcon className="size-6" />
              Profil
            </span>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
}

export default MainNav;