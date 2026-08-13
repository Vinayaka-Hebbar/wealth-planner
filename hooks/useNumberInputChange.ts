import * as React from "react";

/** Stable onChange handler for a numeric <input>, avoiding a fresh closure on every render. */
export function useNumberInputChange(setter: (value: number) => void) {
  return React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => setter(Number(event.target.value)),
    [setter],
  );
}
