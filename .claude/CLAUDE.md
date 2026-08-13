# Project Conventions

## Comments

- Do not narrate what code does. Names, types, and structure should already make that clear.
- Do not explain standard language/library/framework behavior.
- No comments describing what you just fixed, changed, or your reasoning process (that belongs in the commit message, not the file).
- Only comment non-obvious intent, constraints, invariants, or a workaround for a specific bug/limitation.
- When uncertain whether a comment is needed, don't write it.

## Clean code

- No async IIFEs. Use a named `async function load(signal) { ... }` declared then called, not `(async () => { ... })()`.
- Cancellation: create an `AbortController` in the effect, pass `controller.signal` into the async function as a parameter, check `signal.aborted` inside — don't reach out to `controller.signal` from a closure.
- No inline arrow functions or `.bind()` in JSX props (enforced by `react/jsx-no-bind`, scoped to exclude `components/ui/**`). Extract a named handler or wrap in `useCallback`. For handlers needing a per-list-item value, use a `data-*` attribute + one shared handler reading `event.currentTarget.dataset`, not a per-item closure.
- Replace ad-hoc `Record<Variant, string>` style/label lookup tables with `cva()` when the mapping drives className output (matches how `components/ui/*` already does variants).
- Never edit files under `components/ui/**` — that tree is shadcn-managed and gets overwritten by `shadcn` CLI updates. If a shadcn component has a bug, work around it in the consuming code instead (see e.g. the Tabs animation-exit issue handled by driving panel visibility with a controlled `value` instead of `TabsContent`).
- Use the `@/...` path alias for imports outside the current directory. Same-directory imports (`./file`) are fine; avoid `../../file`-style relative climbs.
- Don't add comments/docs files, planning docs, or status write-ups unless explicitly asked. Work from conversation context.
