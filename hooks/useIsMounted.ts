import * as React from "react";

const emptySubscribe = () => () => {};

/** Custom hook to detect whether the component is mounted on the client (avoids SSR hydration mismatch). */
export function useIsMounted(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}
