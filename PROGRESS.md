# Auth + Data Migration Progress

- [x] Stage 0 — Milestones bug fix (hooks/useMilestones.ts now threads targetDurationMonths through as maxMonths)
- [x] Stage 1 — Auth core (packages, env, lib/auth.ts, lib/auth-client.ts, route handler). Auth schema migrated to Neon (user/session/account/verification tables live). /api/auth/ok returns {"ok":true}.
- [x] Stage 2 — Route protection + sign-in page + dev bypass (proxy.ts, app/(dashboard)/layout.tsx session guard, app/(auth)/sign-in/{page,sign-in-form,actions}.tsx with dev bypass via admin impersonation).
- [x] Stage 3 — User menu + Firebase App Hosting config scaffold (components/app-shell/UserMenu.tsx mounted in AppSidebar footer, apphosting.yaml scaffolded).
- [x] Stage 4 — Financial-data Postgres schema + Server Actions (lib/db/schema.ts, lib/db/session.ts, lib/db/{accounts,goals,settings,allocation}.actions.ts created; migration 0001_slim_grim_reaper.sql applied to Neon).
- [x] Stage 5 — Provider migration (IndexedDB → Postgres) + IndexedDB removal (PortfolioStoreProvider, GoalStoreProvider, SimulationStoreProvider, AllocationStoreProvider updated to Server Actions; lib/indexeddb deleted).
- [x] Stage 6 — Onboarding wizard (app/onboarding/page.tsx, components/onboarding/OnboardingWizard.tsx, lib/db/onboarding.ts, lib/db/seedDemoUser.ts, layout guard redirect).
- [ ] Stage 7 — Firebase deploy (mostly [USER] manual steps)

Notes: DATABASE_URL (Neon) and GITHUB_CLIENT_ID/SECRET already supplied by user. GOOGLE creds unset (deferred, optional). Data persistence completely migrated from browser IndexedDB to Neon Postgres DB keyed per user.
