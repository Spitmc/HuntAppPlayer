import { useId } from "react";
import ImagePlaceholder from "../components/ImagePlaceholder.tsx";

/**
 * fake data until the page is connected to the API.
 */
const riddle = {
  position: 9,
  statement:
    "Je suis au bout du couloir du premier étage et on me consulte avant chaque cours. Qui suis-je ?",
};

function RiddlePage() {
  const answerId = useId();

  return (
    <>
      <h1 className="border-b pb-2 text-2xl">Énigme n°{riddle.position}</h1>
      <ImagePlaceholder className="h-48 w-full rounded-2xl" />
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <label className="text-lg" htmlFor={answerId}>
          {riddle.statement}
        </label>
        <textarea
          className="rounded-md border px-3 py-2 resize-none"
          id={answerId}
          name="answer"
          placeholder="Tapez votre réponse ici…"
          required
          rows={3}
        />
        <button
          className="rounded-lg bg-primary px-4 py-3 text-lg"
          type="submit"
        >
          Valider
        </button>
      </form>
    </>
  );
}

export default RiddlePage;
