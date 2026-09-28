import { useParams } from "wouter";

function RiddlePage() {
  const { id } = useParams<"/runs/:id">();

  return <h1>Énigme en cours (partie n° {id})</h1>;
}

export default RiddlePage;
