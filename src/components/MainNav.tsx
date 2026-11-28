import { ClipboardListIcon, MapIcon, UserIcon, UsersIcon } from "lucide-react";
import { useEffect } from "react";
import logo from "../assets/logo.webp";
import { useFetch } from "../hooks/useFetch.ts";
import type { FriendRequests } from "../types/Friend.ts";
import NavLink from "./NavLink.tsx";

function MainNav() {
  const requests = useFetch<FriendRequests>("/api/me/friend_requests"),
    { retry } = requests,
    hasNotifications =
      requests.status === "success" && requests.data.received.length > 0;

  useEffect(() => {
    const handleUpdate = () => {
      retry();
    };

    window.addEventListener("friend-requests-changed", handleUpdate);
    return () => {
      window.removeEventListener("friend-requests-changed", handleUpdate);
    };
  }, [retry]);

  return (
    <nav
      aria-label="Navigation principale"
      className="sticky bottom-0 z-40 order-last border-t border-secondary/20 bg-white/95 shadow-[0_-4px_12px_rgba(107,74,47,0.08)] backdrop-blur-sm"
    >
      <ul className="flex items-end px-1 pt-2 pb-2.5 text-center text-[11px] leading-tight">
        <li className="flex flex-1 justify-center">
          <NavLink href="/hunts">
            <span className="flex flex-col items-center gap-1">
              <ClipboardListIcon className="size-5" />
              Chasses
            </span>
          </NavLink>
        </li>
        <li className="flex flex-1 justify-center">
          <NavLink href="/runs">
            <span className="flex flex-col items-center gap-1">
              <MapIcon className="size-5" />
              Mes chasses
            </span>
          </NavLink>
        </li>
        <li className="flex flex-1 justify-center">
          <NavLink href="/home">
            <span className="-mt-8 flex size-14 items-center justify-center rounded-full border border-secondary/20 bg-white p-2 shadow-md transition-transform active:scale-95">
              <img
                alt="Accueil"
                className="h-full w-full object-contain"
                src={logo}
              />
            </span>
          </NavLink>
        </li>
        <li className="flex flex-1 justify-center">
          <NavLink href="/team">
            <span className="flex flex-col items-center gap-1">
              <span className="relative">
                <UsersIcon className="size-5" />
                {hasNotifications && (
                  <span
                    aria-label="Nouvelles notifications"
                    className="absolute -top-0.5 -right-1 size-2.5 rounded-full bg-red-500 ring-2 ring-white"
                  />
                )}
              </span>
              Équipe
            </span>
          </NavLink>
        </li>
        <li className="flex flex-1 justify-center">
          <NavLink href="/profile">
            <span className="flex flex-col items-center gap-1">
              <UserIcon className="size-5" />
              Profil
            </span>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
}

export default MainNav;
