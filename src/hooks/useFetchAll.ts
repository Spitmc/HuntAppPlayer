import { useEffect, useState } from "react";
import { fetchJson } from "../api/fetchJson.ts";
import type { Collection } from "../types/Collection.ts";
import type { FetchResult } from "./useFetch.ts";

interface StoredResult<T> {
  key: string;
  result: FetchResult<T[]>;
}

const LOADING = { data: null, error: null, status: "loading" } as const;

async function fetchAllPages<T>(
  path: string,
  signal: AbortSignal,
): Promise<T[]> {
  const items: T[] = [];
  let nextPath: string | undefined = path;

  while (nextPath !== undefined) {
    const page: Collection<T> = await fetchJson<Collection<T>>(
      nextPath,
      signal,
    );

    items.push(...page.member);
    nextPath = page.view?.next;
  }

  return items;
}

export function useFetchAll<T>(
  path: string,
): FetchResult<T[]> & { retry: () => void } {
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
