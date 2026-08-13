import * as React from "react";
import type { ReactStore } from "@base-ui/utils/store";

/**
 * Persists a selector's value to storage after it settles, but only once
 * `hydrated` is true — otherwise the constructor's seed data would race
 * the async IndexedDB load and overwrite real persisted data.
 */
export function useDebouncedPersistence<Value>(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  store: ReactStore<any, any, any>,
  key: string,
  saveFn: (value: Value) => void | Promise<void>,
  hydrated: boolean,
  delayMs = 500,
) {
  React.useEffect(() => {
    if (!hydrated) return;

    let timer: ReturnType<typeof setTimeout> | undefined;

    const unsubscribe = store.observe(key as never, (value: Value) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        void saveFn(value);
      }, delayMs);
    });

    return () => {
      if (timer) clearTimeout(timer);
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, hydrated]);
}
