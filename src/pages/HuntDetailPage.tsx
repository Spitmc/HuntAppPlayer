import { useParams } from "wouter";

function HuntDetailPage() {
  const { id } = useParams<"/hunts/:id">();

  return <h1>Détail de la chasse n° {id}</h1>;
}

export default HuntDetailPage;
