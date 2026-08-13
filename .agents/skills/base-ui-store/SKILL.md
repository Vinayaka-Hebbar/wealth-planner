---

name: base-ui-store-architecture
description: Conventions for building React and TypeScript state stores using Base UI's ReactStore pattern, with stores, contexts, providers, and hooks kept in separate folders.
---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# Base UI Store Architecture

Use this skill when creating or modifying React/TypeScript state management based on Base UI's `ReactStore` from `@base-ui/utils/store`.

Follow the Base UI store pattern while keeping application architecture clean and separated.

## Core Store Pattern

Use:

```ts
import { ReactStore } from '@base-ui/utils/store';
```

Define store state, context values, selectors, and store behavior separately.

A store should primarily contain:

* State definition.
* Selectors.
* Initial state creation.
* Store actions and domain behavior.
* Calls to `set`, `update`, `select`, `observe`, and other `ReactStore` APIs.

Example:

```ts
type State = {
  open: boolean;
  selectedId: string | null;
};

type Context = {
  onOpenChange?: (open: boolean) => void;
};

const selectors = {
  open: (state: State) => state.open,
  selectedId: (state: State) => state.selectedId,
};

export class ExampleStore extends ReactStore<
  Readonly<State>,
  Context,
  typeof selectors
> {
  constructor(initialState?: Partial<State>, context: Context = {}) {
    super(
      createInitialState(initialState),
      context,
      selectors,
    );
  }

  setOpen(open: boolean) {
    this.context.onOpenChange?.(open);
    this.set('open', open);
  }

  setSelectedId(selectedId: string | null) {
    this.set('selectedId', selectedId);
  }
}

function createInitialState(initialState?: Partial<State>): State {
  return {
    open: false,
    selectedId: null,
    ...initialState,
  };
}
```

## Project Structure

Do not put contexts, providers, or React hooks in the store folder.

Use a structure such as:

```text
src/
├── stores/
│   └── example/
│       └── ExampleStore.ts
│
├── contexts/
│   └── ExampleStoreContext.ts
│
├── providers/
│   └── ExampleStoreProvider.tsx
│
└── hooks/
    ├── useExampleStore.ts
    └── useExampleState.ts
```

For larger features, equivalent feature-scoped directories are acceptable as long as responsibilities remain separated.

Do not create structures such as:

```text
stores/
└── example/
    ├── ExampleStore.ts
    ├── ExampleStoreContext.ts
    ├── ExampleStoreProvider.tsx
    └── useExampleStore.ts
```

Contexts belong in `contexts`.

Providers belong in `providers`.

Hooks belong in `hooks`.

Stores belong in `stores`.

## Context

Create the React context in the `contexts` folder.

The context should expose the store instance, not duplicate store state.

```ts
import * as React from 'react';
import type { ExampleStore } from '@/stores/example/ExampleStore';

export const ExampleStoreContext =
  React.createContext<ExampleStore | null>(null);
```

Do not put provider logic into the context file.

Do not create a context containing individual state fields when the store itself is the state owner.

Avoid:

```ts
React.createContext({
  open: false,
  setOpen: () => {},
});
```

Prefer:

```ts
React.createContext<ExampleStore | null>(null);
```

## Provider

Create providers in the `providers` folder.

The provider owns creation of the store and provides the store instance through its context.

```tsx
'use client';

import * as React from 'react';
import { ExampleStoreContext } from '@/contexts/ExampleStoreContext';
import { ExampleStore } from '@/stores/example/ExampleStore';

type ExampleStoreProviderProps = {
  children: React.ReactNode;
};

export function ExampleStoreProvider({
  children,
}: ExampleStoreProviderProps) {
  const [store] = React.useState(
    () => new ExampleStore(),
  );

  return (
    <ExampleStoreContext.Provider value={store}>
      {children}
    </ExampleStoreContext.Provider>
  );
}
```

## Store Creation

Create a store using `useState` or `useMemo`.

Prefer `useState` when the store should be created exactly once for the lifetime of the provider.

```tsx
const [store] = React.useState(
  () => new ExampleStore(),
);
```

`useMemo` may be used when store creation intentionally depends on constructor dependencies.

```tsx
const store = React.useMemo(
  () => new ExampleStore(initialState, context),
  [initialState, context],
);
```

Do not use `useRef` to construct the store.

Avoid:

```tsx
const storeRef = React.useRef<ExampleStore>();

if (!storeRef.current) {
  storeRef.current = new ExampleStore();
}
```

Avoid:

```tsx
const store = React.useRef(new ExampleStore()).current;
```

Prefer:

```tsx
const [store] = React.useState(
  () => new ExampleStore(),
);
```

## Initial Props and Controlled Values

When props only provide the initial state, pass them into the store constructor.

```tsx
const [store] = React.useState(
  () =>
    new ExampleStore({
      open: defaultOpen,
    }),
);
```

Do not recreate the store because an ordinary controlled value changes.

For values that must remain synchronized with React props, use the synchronization APIs provided by `ReactStore`.

For example:

```tsx
store.useSyncedValue('open', open);
```

For multiple stable keys:

```tsx
store.useSyncedValues({
  open,
  selectedId,
});
```

For controlled state:

```tsx
store.useControlledProp('open', open);
```

The same synchronization methods must be called consistently on every render where the store participates in that lifecycle.

## Context Callbacks

Non-reactive values such as callbacks, refs, and integration objects belong in the store's `Context` generic when appropriate.

```ts
type Context = {
  onOpenChange?: (open: boolean) => void;
};
```

Use Base UI's stable callback integration when callbacks need to follow React props without recreating the store:

```tsx
store.useContextCallback('onOpenChange', onOpenChange);
```

Do not recreate a store merely because a callback prop received a new function reference.

## Hooks

Create all consumer hooks in the `hooks` folder.

A basic store hook:

```ts
import * as React from 'react';
import { ExampleStoreContext } from '@/contexts/ExampleStoreContext';

export function useExampleStore() {
  const store = React.useContext(ExampleStoreContext);

  if (store === null) {
    throw new Error(
      'useExampleStore must be used within ExampleStoreProvider.',
    );
  }

  return store;
}
```

Use selector-based hooks for reactive state.

```ts
import { useExampleStore } from './useExampleStore';

export function useExampleOpen() {
  return useExampleStore().useState('open');
}
```

Prefer selector subscriptions over exposing the complete state object.

Use:

```ts
const open = store.useState('open');
```

instead of creating consumers that subscribe to everything.

## Selectors

Define selectors close to the store because they describe the store's state model.

```ts
const selectors = {
  open: (state: State) => state.open,
  selectedId: (state: State) => state.selectedId,
};
```

Selectors should:

* Be pure.
* Return only the data required by the consumer.
* Avoid mutating state.
* Avoid performing side effects.
* Avoid creating unnecessary objects when stable identity matters.
* Prefer reusable named selectors over repeated ad-hoc state access.

Use:

```ts
const open = store.useState('open');
```

for reactive React consumers.

Use:

```ts
const open = store.select('open');
```

when a non-reactive current value is needed.

Do not use `select` when the component must rerender when the value changes.

## Store Actions

Domain state transitions belong on the store.

Prefer:

```ts
export class ExampleStore extends ReactStore<...> {
  setOpen(open: boolean) {
    this.set('open', open);
  }

  selectItem(id: string) {
    this.update({
      selectedId: id,
      open: true,
    });
  }
}
```

Avoid moving domain transitions into components:

```tsx
store.update({
  selectedId: id,
  open: true,
});
```

when the operation represents reusable application behavior.

Components should generally invoke intent:

```tsx
store.selectItem(id);
```

rather than manually reproducing state transitions.

## State Mutations

Use `set` for a single state key.

```ts
this.set('open', true);
```

Use `update` when multiple related fields change together.

```ts
this.update({
  open: false,
  selectedId: null,
});
```

Avoid directly mutating:

```ts
this.state.open = true;
```

Treat state as immutable from consumers.

Use `Readonly<State>` as the `ReactStore` state generic where appropriate.

```ts
export class ExampleStore extends ReactStore<
  Readonly<State>,
  Context,
  typeof selectors
> {}
```

## Store Context vs React Context

These are different concepts.

The `ReactStore` context generic:

```ts
ReactStore<State, Context, Selectors>
```

contains non-reactive values associated with the store.

Examples:

```ts
type Context = {
  elementRef: React.RefObject<HTMLElement | null>;
  onChange?: (value: string) => void;
};
```

The React context:

```ts
React.createContext<ExampleStore | null>(null);
```

is used to provide the store through the React component tree.

Do not confuse or combine these responsibilities.

## Provider Synchronization

A provider may configure a stable store using store hooks.

Example:

```tsx
export function ExampleStoreProvider({
  children,
  open,
  onOpenChange,
}: ExampleStoreProviderProps) {
  const [store] = React.useState(
    () =>
      new ExampleStore({
        open: open ?? false,
      }),
  );

  store.useControlledProp('open', open);
  store.useContextCallback('onOpenChange', onOpenChange);

  return (
    <ExampleStoreContext.Provider value={store}>
      {children}
    </ExampleStoreContext.Provider>
  );
}
```

This is preferred over recreating the store whenever `open` or `onOpenChange` changes.

## Base UI Store APIs

Use the existing `ReactStore` APIs where appropriate rather than rebuilding equivalent React behavior.

### `useState`

Subscribe to a selector.

```ts
const open = store.useState('open');
```

This is reactive and causes rerenders when the selected value changes.

### `select`

Read the current selector result without creating a React subscription.

```ts
const open = store.select('open');
```

### `useSyncedValue`

Synchronize one external React value.

```ts
store.useSyncedValue('value', value);
```

### `useSyncedValueWithCleanup`

Synchronize a value that should reset to `undefined` when the component unmounts.

```ts
store.useSyncedValueWithCleanup('element', element);
```

Only use this for state keys whose type permits `undefined`.

### `useSyncedValues`

Synchronize a stable subset of state fields.

```ts
store.useSyncedValues({
  disabled,
  readOnly,
});
```

The set of keys must remain stable between renders.

### `useControlledProp`

Track controlled/uncontrolled state semantics.

```ts
store.useControlledProp('open', open);
```

### `useContextCallback`

Keep callbacks in store context stable while following the latest React callback.

```ts
store.useContextCallback(
  'onOpenChange',
  onOpenChange,
);
```

### `useStateSetter`

Create a stable setter for a state key.

This is especially useful for ref-like callbacks.

```ts
const setTriggerElement =
  store.useStateSetter('triggerElement');
```

### `observe`

Use `observe` for imperative reactions to store changes.

```ts
return store.observe(
  'open',
  (open, previousOpen) => {
    // React to the transition.
  },
);
```

Do not use `observe` as a replacement for React rendering subscriptions.

## Component Usage

Components should retrieve the store through a hook.

```tsx
function ExampleTrigger() {
  const store = useExampleStore();
  const open = store.useState('open');

  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={() => store.setOpen(!open)}
    >
      Toggle
    </button>
  );
}
```

Do not import a singleton store directly into components.

Avoid:

```ts
import { exampleStore } from '@/stores/exampleStore';
```

when the state belongs to a provider lifecycle.

Use:

```ts
const store = useExampleStore();
```

## No Global Singleton by Default

Do not create module-level singleton stores unless the state is intentionally global for the entire application lifetime.

Avoid:

```ts
export const exampleStore = new ExampleStore();
```

Prefer provider-scoped ownership:

```tsx
const [store] = React.useState(
  () => new ExampleStore(),
);
```

This keeps:

* SSR boundaries safe.
* Tests isolated.
* Multiple provider instances independent.
* State ownership explicit.

## Store Files Must Not Become React Component Files

A store may use React-related APIs exposed by `ReactStore`, but do not put provider components or consumer hooks into the store file simply for convenience.

Avoid:

```ts
// ExampleStore.ts
export class ExampleStore ...
export const ExampleContext = ...
export function ExampleProvider() ...
export function useExampleStore() ...
```

Split those responsibilities across their respective folders.

## Naming

Use descriptive domain names.

Good:

```text
InvestmentPlannerStore
PortfolioStore
AssetAllocationStore
ProjectionStore
ScenarioStore
```

Avoid generic names such as:

```text
AppStore
DataStore
GlobalStore
StateStore
```

unless they genuinely describe the scope.

Match related files:

```text
stores/portfolio/PortfolioStore.ts
contexts/PortfolioStoreContext.ts
providers/PortfolioStoreProvider.tsx
hooks/usePortfolioStore.ts
```

## Comments

Do not add comments that merely repeat the code.

Avoid:

```ts
// Set the open state.
this.set('open', true);
```

Comments should explain non-obvious constraints, lifecycle behavior, interoperability issues, or architectural intent.

Keep comments concise.

Use JSDoc for public store APIs only when the contract or behavior is not obvious from the TypeScript signature.

Do not mechanically document every selector, property, constructor parameter, or simple setter.

## Do Not

Do not:

* Put contexts inside the store folder.
* Put providers inside the store folder.
* Put hooks inside the store folder.
* Create stores with `useRef`.
* Recreate stores on every render.
* Put changing callback props directly into constructor dependencies when `useContextCallback` is appropriate.
* Duplicate store state inside React context.
* Expose mutable store state directly.
* Subscribe components to the complete store state when a selector can be used.
* Use `select` when reactive rerendering is required.
* Put reusable domain transitions inside components.
* Directly mutate `store.state`.
* Create global singleton stores by default.
* Create custom subscription infrastructure when `ReactStore` already provides it.
* Add excessive comments around straightforward store code.

## Preferred Architecture

When implementing a new Base UI-backed store, default to:

```text
State
  ↓
Selectors
  ↓
ReactStore subclass
  ↓
React Context
  ↓
Provider
  ↓
Hooks
  ↓
Components
```

The provider owns the store lifecycle.

The React context transports the store.

Hooks provide safe access.

Selectors define reactive subscriptions.

The store owns state transitions and domain behavior.

Components consume state and express user intent.
