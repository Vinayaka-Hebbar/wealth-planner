import * as React from "react";

/** Stable onChange handler for a text <input>, avoiding a fresh closure on every render. */
export function useTextInputChange(setter: (value: string) => void) {
  return React.useCallback((event: React.ChangeEvent<HTMLInputElement>) => setter(event.target.value), [setter]);
}
