import * as React from "react";

/** Stable onCheckedChange handler for a Checkbox, avoiding a fresh closure on every render. */
export function useCheckedChange(setter: (value: boolean) => void) {
  return React.useCallback((checked: boolean) => setter(Boolean(checked)), [setter]);
}
