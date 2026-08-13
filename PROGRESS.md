# Auth + Data Migration Progress

- [x] Stage 0 — Milestones bug fix (hooks/useMilestones.ts now threads targetDurationMonths through as maxMonths)
- [x] Stage 1 — Auth core (packages, env, lib/auth.ts, lib/auth-client.ts, route handler). Auth schema migrated to Neon (user/session/account/verification tables live). /api/auth/ok returns {"ok":true}.
- [ ] Stage 2 — Route protection + sign-in page + dev bypass
- [ ] Stage 3 — User menu + Firebase App Hosting config scaffold
- [ ] Stage 4 — Financial-data Postgres schema + Server Actions
- [ ] Stage 5 — Provider migration (IndexedDB → Postgres) + IndexedDB removal
- [ ] Stage 6 — Onboarding wizard
- [ ] Stage 7 — Firebase deploy (mostly [USER] manual steps)

Notes: DATABASE_URL (Neon) and GITHUB_CLIENT_ID/SECRET already supplied by user. GOOGLE creds unset (deferred, optional).
