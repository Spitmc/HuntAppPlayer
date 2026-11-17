import { useEffect, useState } from "react";
import { fetchJson } from "../api/fetchJson.ts";
import type { Collection } from "../types/Collection.ts";
import type { FetchResult } from "./useFetch.ts";

interface StoredResult<T> {
  key: string;
  result: FetchResult<T[]>;
}

type FetchAllResult<T> = FetchResult<T[]> & { retry: () => void };

const LOADING = { data: null, error: null, status: "loading" } as const;

async function fetchAllPages<T>(
  path: string,
  signal: AbortSignal,
): Promise<T[]> {
  const page = await fetchJson<Collection<T>>(path, signal),
    next = page.view?.next;

  if (typeof next !== "string") {
    return page.member;
  }

  return [...page.member, ...(await fetchAllPages<T>(next, signal))];
}

export function useFetchAll<T>(path: string): FetchAllResult<T> {
  const [attempt, setAttempt] = useState(0),
    [stored, setStored] = useState<StoredResult<T>>({
      key: "",
      result: LOADING,
    }),
    key = `${path}#${String(attempt)}`;

  useEffect(() => {
    const controller = new AbortController();

    fetchAllPages<T>(path, controller.signal)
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
