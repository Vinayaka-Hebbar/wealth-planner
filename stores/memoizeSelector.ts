/**
 * Selectors that allocate a new object/array must return a stable reference
 * for an unchanged state object, otherwise ReactStore's useSyncExternalStore-based
 * useState() loops forever (getSnapshot never settles). Since store state is
 * replaced wholesale on every set/update, caching by state reference is safe.
 */
export function memoizeSelector<State, Args extends unknown[], Result>(
  fn: (state: State, ...args: Args) => Result,
): (state: State, ...args: Args) => Result {
  let lastState: State | undefined;
  let lastArgs: Args | undefined;
  let lastResult: Result;
  let hasResult = false;

  return (state: State, ...args: Args) => {
    if (
      hasResult &&
      state === lastState &&
      lastArgs !== undefined &&
      args.length === lastArgs.length &&
      args.every((a, i) => a === lastArgs![i])
    ) {
      return lastResult;
    }
    lastState = state;
    lastArgs = args;
    lastResult = fn(state, ...args);
    hasResult = true;
    return lastResult;
  };
}
