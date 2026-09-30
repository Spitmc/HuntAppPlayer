import HuntCard from "../components/HuntCard.tsx";

/**
 * fake data until the page is connected to the API.
 */
const hunts = [
  {
    description: "Partez à la découvertede l'IUT",
    difficulty: "Facile",
    estimatedMinutes: 84,
    id: 1,
    title: "Les secrets de l'IUT",
  },
  {
    description: "Une chasse rapide entre la U10 et la U10bis",
    difficulty: "Moyenne",
    estimatedMinutes: 45,
    id: 2,
    title: "Chasse de la U10",
  },
  {
    description: "La clim perdue du batiment U",
    difficulty: "Difficile",
    estimatedMinutes: 120,
    id: 3,
    title: "Le clim perdue",
  },
];

function HuntListPage() {
  return (
    <>
      <h1>Liste des chasses</h1>
      <ul className="flex flex-col gap-3">
        {hunts.map((hunt) => (
          <li key={hunt.id}>
            <HuntCard
              description={hunt.description}
              difficulty={hunt.difficulty}
              estimatedMinutes={hunt.estimatedMinutes}
              id={hunt.id}
              title={hunt.title}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
export default HuntListPage;
