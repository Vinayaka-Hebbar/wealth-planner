# Milestones Bug Fix + Google/GitHub OAuth (Better Auth) + Neon/Drizzle + Onboarding + Firebase App Hosting

> Project-local copy of the approved plan, kept in-repo so any tool/session picking this up reads this file + `PROGRESS.md` at repo root instead of re-scanning the codebase.

## Context

Three pieces of work on the investment-planner app (Next.js 16.2.6 App Router / React 19 / TypeScript):

1. **Bug**: changing "Target duration" in Settings doesn't update the Milestones timeline. Root-caused: `hooks/useMilestones.ts` never reads `targetDurationMonths`, so its `useMemo` doesn't invalidate, and it never overrides `solveMilestones`'s hardcoded 240-month default horizon — the milestone search window is fully decoupled from the goal duration the user set. **[DONE — Stage 0]**
2. **Auth**: the app currently has zero authentication. The user wants email+password sign-in (no verification required to start) as the primary/always-available method, **plus** Google and **GitHub** OAuth sign-in, each auto-enabling independently only when their respective env var pair is actually set (so provider console setup is deferred per-provider, never a blocker), plus a dev-only "Sign in as Demo User" bypass, and deployment to Firebase. Neon Postgres + Drizzle is the database/adapter. Firebase **App Hosting** (not classic static Hosting) since Better Auth needs live server routes/SSR, which App Hosting supports via Cloud Run. Firebase itself has no native Postgres — Neon is a separate managed Postgres provider the Firebase-hosted app connects to over `DATABASE_URL`; nothing Postgres-related "deploys to Firebase". **[Stage 1 DONE, Stages 2-3 pending]**
3. **Data migration + onboarding**: once real user accounts exist, financial data (accounts/goals/settings/allocation) moves from browser-local IndexedDB to the same Neon Postgres database, keyed per-user. New users get a full onboarding wizard instead of the hardcoded demo profile; the dev demo-bypass user still gets pre-seeded directly (skips the wizard). **[Stages 4-6 pending]**

Confirmed from `node_modules/next/dist/docs`: Next.js 16 renamed Middleware to **Proxy** — use `proxy.ts` exporting `proxy()`, not `middleware.ts`. `.gitignore` already covers `.env*`.

The project has a `create-auth` skill (`.agents/skills/create-auth/SKILL.md`) and a `better-auth-best-practices` skill — authoritative for exact package names/config shape/CLI commands.

**Workflow rule**: implement one stage at a time, stop after each, report a commit message in the format `type(scope): subject\n- desc\n- desc`, and wait for "next stage" before continuing. See `PROGRESS.md` at repo root for current status.

## Part A — Milestones bug fix (Stage 0) ✅ DONE

In `hooks/useMilestones.ts`: read `targetDurationMonths` via `useSimulationState`, add to the `useMemo` deps, pass as `solveMilestones`'s third arg (`maxMonths`, was hardcoded 240 in `lib/calculations/milestones.ts`), and set `pf.months: targetDurationMonths` (was hardcoded 240), mirroring `providers/ProjectionStoreProvider.tsx`'s existing pattern.

## Part B — Google/GitHub OAuth via Better Auth + Neon/Drizzle + Firebase App Hosting

**Legend**: **[AGENT]** = implement directly. **[USER]** = requires interactive/authenticated access outside agent reach.

### Stage 1 — Auth core ✅ DONE
- Installed `better-auth`, `drizzle-orm`, `@neondatabase/serverless`, `-D drizzle-kit dotenv`.
- `.env.local` populated: real Neon `DATABASE_URL`, generated `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=http://localhost:3000`, real `GITHUB_CLIENT_ID`/`SECRET`, `GOOGLE_CLIENT_ID`/`SECRET` left empty (deferred).
- `lib/db/index.ts` — Neon HTTP driver + Drizzle.
- `drizzle.config.ts` — loads `.env.local` explicitly via `dotenv`'s `config({ path: ".env.local" })` (plain `import "dotenv/config"` only loads `.env`, not `.env.local` — learned this the hard way, `drizzle-kit migrate` failed with `url: undefined` until fixed).
- `lib/auth.ts` — `betterAuth()` with Drizzle adapter (`provider: "pg"`), `emailAndPassword: { enabled: true, requireEmailVerification: false }`, `socialProviders` conditionally spread (`hasGoogleCreds`/`hasGithubCreds` booleans from env), `plugins: [admin(), nextCookies()]`.
- `lib/auth-flags.ts` — `googleSignInEnabled`/`githubSignInEnabled` booleans, kept separate from `lib/auth.ts` so Client Components can read them without bundling the server-only `db`/`drizzleAdapter` import chain.
- `lib/auth-client.ts` — `createAuthClient` from `better-auth/react`, exports `signIn`/`signUp`/`signOut`/`useSession`.
- `app/api/auth/[...all]/route.ts` — `toNextJsHandler(auth)`.
- Ran `npx @better-auth/cli@latest generate --output lib/db/auth-schema.ts` (needed a placeholder `lib/db/auth-schema.ts` file to exist first, since `lib/db/index.ts` imports it and the CLI has to load `lib/auth.ts` → `lib/db/index.ts` to introspect — chicken-and-egg, solved with a throwaway `export {}` stub before the real generate).
- Ran `npx drizzle-kit generate` then `npx drizzle-kit migrate` — **applied to the real Neon DB**. `user`/`session`/`account`/`verification` tables now live.
- Verified: `npm run typecheck` clean, `/api/auth/ok` → `{"ok":true}`, dashboard still renders normally (no route protection yet).

Confirmed exact Better Auth 1.6.27 API surface used above by reading `node_modules/better-auth` types directly (not just the skill docs): `better-auth/adapters/drizzle`'s `drizzleAdapter(db, { provider: "pg" | "mysql" | "sqlite" })`, `better-auth/next-js`'s `toNextJsHandler`/`nextCookies`, `better-auth/plugins/admin`'s `impersonateUser` endpoint (`POST /admin/impersonate-user`, body `{ userId: string }`), and the client's dynamically-inferred `signIn.email`/`signIn.social`/`signUp.email`/`signOut` (path-to-camelCase mapping from server routes `/sign-in/email`, `/sign-in/social`, `/sign-up/email`, `/sign-out`).

### Stage 2 — Route protection, sign-in page, dev bypass (PENDING — next up)

**Layer 1** — `proxy.ts` (repo root; Next 16 renamed `middleware.ts` → `proxy.ts`, exports `proxy()` not `middleware()`), optimistic cookie check via `better-auth/cookies`'s `getSessionCookie(request)`:
```ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  const isAuthRoute = request.nextUrl.pathname.startsWith("/sign-in");

  if (!sessionCookie && !isAuthRoute) return NextResponse.redirect(new URL("/sign-in", request.url));
  if (sessionCookie && isAuthRoute) return NextResponse.redirect(new URL("/", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"] };
```

**Layer 2** — `app/(dashboard)/layout.tsx` becomes an async Server Component:
```ts
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  return (
    <UiStoreProvider>
      <AppShell user={session.user}>{children}</AppShell>
    </UiStoreProvider>
  );
}
```
Both layers matter: Proxy is fast but not authoritative; the layout's `getSession()` is the real guard and supplies `session.user`.

**Sign-in page**: `app/(auth)/sign-in/page.tsx` (Server Component, reads `googleSignInEnabled`/`githubSignInEnabled` from `lib/auth-flags.ts`, passes as props) + `app/(auth)/sign-in/sign-in-form.tsx` (Client Component — email/password sign-in/sign-up toggle using `signIn.email`/`authClient.signUp.email`, conditionally rendered "Sign in with Google"/"Sign in with GitHub" buttons using `signIn.social({ provider, callbackURL: "/" })`, and a dev-only "Sign in as Demo User" form). **Follow this project's `react/jsx-no-bind` rule and `.claude/CLAUDE.md` conventions**: no inline arrow handlers — use `useTextInputChange`/`useNumberInputChange` (`hooks/`) for form fields, `useCallback` for click handlers, named `async function` (not IIFE) if any async setup effect is needed.

**Dev bypass**: `app/(auth)/sign-in/actions.ts`, `"use server"`, `devSignInAction()` — hard-guarded by `if (process.env.NODE_ENV === "production") throw new Error(...)`, lazily creates a fixed demo user (email `demo@investment-planner.local`) if it doesn't exist, then calls `auth.api.impersonateUser({ body: { userId }, headers: await headers() })` to establish a real session, then `redirect("/")`.

**Stage 2 checkpoint**: signed-out `/` redirects to `/sign-in`; email/password sign-up+sign-in works; GitHub button appears (creds set) and completes OAuth; Google button absent (creds unset); demo bypass works locally, blocked when `NODE_ENV=production`.

### Stage 3 — User menu + Firebase config scaffold (PENDING)

`components/app-shell/UserMenu.tsx` — `useSession()`/`signOut()`, avatar+name/email+sign-out, mounted in `components/app-shell/AppSidebar.tsx`'s `SidebarFooter` next to `Disclaimer`. `DashboardLayout` passes `session.user` into `AppShell` as a prop for SSR paint; `UserMenu` still uses the client hook for live reactivity.

`apphosting.yaml` (repo root) — non-secret values inline, secrets reference Firebase Secret Manager entries (`database-url`, `better-auth-secret`, `google-client-id`/`secret`, `github-client-id`/`secret` — only scaffold ones actually filled in; app runs fine on email/password alone). No `next.config.ts` changes needed (App Hosting auto-detects Next.js).

**Stage 3 checkpoint**: user menu shows real name/email/avatar, sign-out works; `apphosting.yaml` scaffolded (not deployed yet — that's Stage 7, deferred until Stages 4-6 also done).

## Part C — Financial data migration (IndexedDB → Postgres) + onboarding wizard (PENDING)

Builds on Part B. Does not touch `lib/auth.ts`, `lib/db/auth-schema.ts`, or sign-in routes.

### Stage 4 — Financial-data Postgres schema + Server Actions

**`lib/db/schema.ts`** (alongside generated `auth-schema.ts`, off-limits to hand-edit):
- `accounts`, `goals`: one-to-many, `userId` FK → `user.id` cascade, PK = client-generated `crypto.randomUUID()` text (stores already generate/pass ids).
- `simulationSettings`, `allocationTargets`: singleton-per-user, `userId` as PK, real typed columns (not JSONB — small/flat/stable interfaces, consistency with accounts/goals, compile-time safety).
- `AccountType`/`AllocationPreset` unions → Drizzle `pgEnum`s.
- `EpfDetails` (nested on `FinancialAccount.epf`) → flattened into 6 nullable columns on `accounts` (only populated when `type === "epf"`).
- Money fields → `numeric` (Drizzle `mode: "number"`, avoids float rounding); rate/% fields → `real`.
- `createdAt`/`updatedAt` → `timestamp`, Server Actions convert to/from ISO strings at the boundary.
- No `activeGoalId` column (transient client-only state today, was never persisted even via IndexedDB).

Field lists:
- `accounts`: id, userId, name, type(enum), institution?, balance, annualReturn?, monthlyContribution?, liquid, taxable, includeInNetWorth, includeInGoalProjection, epfEmployeeBalance?, epfEmployerBalance?, epfMonthlyEmployeeContribution?, epfMonthlyEmployerContribution?, epfMonthlyEpsContribution?, epfPfAnnualRate?, createdAt, updatedAt — index on userId.
- `goals`: id, userId, name, targetAmount, targetDate, currentAmount, monthlyContribution, assumedAnnualReturn, createdAt, updatedAt — index on userId.
- `simulationSettings`: userId(pk), monthlyIncome, monthlyExpenses, monthlySip, annualSalaryGrowth, annualSipGrowth, investmentReturn, pfMonthlyContribution, pfAnnualRate, inflation, taxRate, targetAmount, targetDurationMonths, emergencyFundMonths, emergencyFundExcluded.
- `allocationTargets`: userId(pk), equity, debt, gold, preset(enum).

**Server Actions** (not REST — matches this project's dev-bypass convention from Stage 2; providers already call plain async functions; session read server-side, no `userId` param needed):
- `lib/db/session.ts` — `requireUserId(): Promise<string>`.
- `lib/db/accounts.actions.ts` — `getAccounts()`, `saveAccounts(accounts)` (delete-then-upsert scoped to userId, matches IndexedDB's `putAll` semantics).
- `lib/db/goals.actions.ts` — `getGoals()`, `saveGoals(goals)`, same pattern.
- `lib/db/settings.actions.ts` — `getSettings()`, `saveSettings(settings)` (upsert singleton).
- `lib/db/allocation.actions.ts` — `getAllocation()`, `saveAllocation(allocation)`, same singleton pattern.

**Stage 4 checkpoint**: schema migrated to Neon, Server Actions written, typecheck clean, but **not yet wired into providers** (app still on IndexedDB — Stage 5 swaps it).

### Stage 5 — Provider migration + IndexedDB removal

For each of `PortfolioStoreProvider.tsx`, `GoalStoreProvider.tsx`, `SimulationStoreProvider.tsx`, `AllocationStoreProvider.tsx`: swap the `lib/indexeddb/persistence` import for the matching `lib/db/*.actions` file; drop the "seed empty store with demo data" branch (handled by the Stage 6 onboarding redirect instead); everything else (`AbortController`/`load(signal)` skeleton, `hydrated` gate, `useDebouncedPersistence`) ports unchanged — a Server Action is just an async function.

Delete `lib/indexeddb/` entirely (db.ts, schema.ts, persistence.ts) — grep-verify no remaining references first.

**⚠️ Stage 5 checkpoint caveat**: at this point signed-in users with zero rows get an empty/broken dashboard (onboarding redirect isn't wired until Stage 6). **Do not ship/deploy between Stage 5 and Stage 6** — treat as one atomic unit if resuming here.

### Stage 6 — Onboarding wizard

**Route**: `app/onboarding/page.tsx` — top-level, NOT inside `(dashboard)` (avoids redirect loop). Own inline session guard. Self-contained local form state, no store consumption.

**Combined guard** in `app/(dashboard)/layout.tsx`: (1) session check → `/sign-in` (Stage 2, already there); (2) new `hasFinancialData(session.user.id)` (`lib/db/onboarding.ts`, cheap `SELECT id FROM accounts WHERE userId=? LIMIT 1`) → `/onboarding` if false; (3) else render normally.

**Demo user**: pre-seeded server-side at first-impersonation time (inside Stage 2's `devSignInAction`), skips the wizard — `lib/db/seedDemoUser.ts`'s `seedDemoUserData(userId)` inserts `demoAccounts`/`demoGoal`/`demoSettings`/`demoAllocation` (unchanged, still from `lib/seed/demoData.ts`) directly via Drizzle, guarded by `hasFinancialData` so repeat logins don't duplicate.

`lib/seed/demoData.ts` — repurposed not deleted: consumed by the demo-seed helper above, and as wizard field placeholder values (realistic example magnitudes, not pre-filled).

**Wizard → schema**: age, monthly income, savings capacity, bank balance, EPF employee/employer balances, employee/employer/EPS monthly PF contributions, goal target+duration. One `completeOnboarding(input: OnboardingInput)` Server Action in `lib/db/onboarding.ts`, single Drizzle transaction: insert bank account, insert EPF account (`pfAnnualRate` = `DEFAULT_PF_ANNUAL_RATE` from `lib/constants.ts`), insert goal (currentAmount = sum of the two accounts, assumedAnnualReturn defaults to 10), insert simulationSettings (monthlyExpenses derived as income − savings capacity, everything else defaults to the same constants `demoSettings` uses), insert allocationTargets (defaults to 60/30/10 balanced, not collected in wizard). Calls `redirect("/")` itself after commit. `age` is collected but not stored (nothing reads it today — drop rather than add an unused table).

**Components** (follow `react/jsx-no-bind` + this project's stable-handler-hook pattern, per `.claude/CLAUDE.md`):
- `app/onboarding/page.tsx` (Server Component, session guard) → `components/onboarding/OnboardingWizard.tsx` (`"use client"`, local step-index + form-state) → `components/onboarding/steps/{PersonalInfoStep,AccountsStep,ContributionsStep,GoalStep,ReviewStep}.tsx`.
- `types/onboarding.ts` — `OnboardingInput` (all-number fields).

**Stage 6 checkpoint**: fresh sign-up → onboarding → submit → dashboard populated with real data → hard refresh confirms persistence. Existing CRUD (add/edit/remove account/goal, settings/allocation sliders) still debounce-saves correctly, now to Postgres. Demo bypass: first login pre-seeds instantly (no wizard), second login doesn't duplicate.

### Stage 7 — Firebase deploy (PENDING, run last)

Execute Part B's Stage-3-scaffolded `apphosting.yaml` deploy: `firebase login` → create/select Firebase project (Blaze plan) → `firebase init apphosting` → `firebase apphosting:secrets:set <name>` for each secret actually in use → update `BETTER_AUTH_URL` once backend URL known, add matching OAuth redirect URIs → `firebase deploy --only apphosting` → verify `/api/auth/ok` → live smoke test. Deferred until Stages 0-6 are done so deploy happens once with everything working.

## Critical files
- `hooks/useMilestones.ts` (Stage 0 ✅)
- `lib/auth.ts`, `lib/auth-flags.ts`, `lib/auth-client.ts`, `lib/db/index.ts` (Stage 1 ✅)
- `drizzle.config.ts`, `app/api/auth/[...all]/route.ts` (Stage 1 ✅)
- `proxy.ts`, `app/(dashboard)/layout.tsx`, `app/(auth)/sign-in/{page,sign-in-form,actions}.tsx` (Stage 2)
- `components/app-shell/UserMenu.tsx`, `apphosting.yaml` (Stage 3)
- `lib/db/schema.ts`, `lib/db/{accounts,goals,settings,allocation}.actions.ts` (Stage 4)
- `providers/{Portfolio,Goal,Simulation,Allocation}StoreProvider.tsx` (Stage 5)
- `lib/db/onboarding.ts`, `lib/db/seedDemoUser.ts`, `components/onboarding/OnboardingWizard.tsx` (Stage 6)
