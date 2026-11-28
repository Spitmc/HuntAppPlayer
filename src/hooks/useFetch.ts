import { useEffect, useState } from "react";
import { fetchJson } from "../api/fetchJson.ts";

export type FetchResult<T> =
  | { data: null; error: Error; status: "error" }
  | { data: null; error: null; status: "loading" }
  | { data: T; error: null; status: "success" };

interface StoredResult<T> {
  key: string;
  result: FetchResult<T>;
}

const LOADING = { data: null, error: null, status: "loading" } as const;

/**
 * Loads JSON from the API and tracks the request status.
 */
export function useFetch<T>(
  path: string,
): FetchResult<T> & { retry: () => void } {
  const [attempt, setAttempt] = useState(0),
    [stored, setStored] = useState<StoredResult<T>>({
      key: "",
      result: LOADING,
    }),
    key = `${path}#${String(attempt)}`;

  useEffect(() => {
    const controller = new AbortController();

    fetchJson<T>(path, controller.signal)
      .then((data) => {
        setStored({ key, result: { data, error: null, status: "success" } });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setStored({
          key,
          result: {
            data: null,
            error: error instanceof Error ? error : new Error(String(error)),
            status: "error",
          },
        });
      });

    return () => {
      controller.abort();
    };
  }, [key, path]);

  return {
    ...(stored.key === key ? stored.result : LOADING),
    retry: () => {
      setAttempt((count) => count + 1);
    },
  };
}
