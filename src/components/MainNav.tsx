import NavLink from "./NavLink.tsx";

function MainNav() {
  return (
    <nav
      aria-label="Navigation principale"
      className="sticky bottom-0 order-last border-t bg-white md:top-0 md:bottom-auto md:order-none md:border-t-0 md:border-b"
    >
      <ul className="flex items-center justify-around py-2 text-center text-sm">
        <li>
          <NavLink href="/hunts">Liste des chasses</NavLink>
        </li>
        <li>
          <NavLink href="/runs">Mes chasses</NavLink>
        </li>
        <li>
          <NavLink href="/home">Accueil</NavLink>
        </li>
        <li>
          <NavLink href="/score">Score</NavLink>
        </li>
        <li>
          <NavLink href="/profile">Profil</NavLink>
        </li>
      </ul>
    </nav>
  );
}

export default MainNav;
