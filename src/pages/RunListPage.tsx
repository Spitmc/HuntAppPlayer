import RunCard from "../components/RunCard.tsx";

/**
 * fake data until the page is connected to the API.
 */
const runs = [
  {
    id: 1,
    nextRiddlePosition: 9,
    solvedCount: 8,
    title: "Les secrets de l'IUT",
    totalCount: 13,
  },
  {
    id: 2,
    nextRiddlePosition: 3,
    solvedCount: 2,
    title: "Chasse de la U10",
    totalCount: 6,
  },
];

function RunListPage() {
  return (
    <>
      <h1>Mes chasses</h1>
      <ul className="flex flex-col gap-3">
        {runs.map((run) => (
          <li key={run.id}>
            <RunCard
              id={run.id}
              nextRiddlePosition={run.nextRiddlePosition}
              solvedCount={run.solvedCount}
              title={run.title}
              totalCount={run.totalCount}
            />
          </li>
        ))}
      </ul>
    </>
  );
}

export default RunListPage;
