# East African Universities (EAU) — Full Audit Report

**Date:** 12 Aug 2026
**Stack:** Next.js 16.2.12 (Turbopack dev), next-intl (6 locales), next-auth v5 (OAuth), Tailwind, Vitest
**Scope:** Every route (30 static + dynamic pages × en/ar), i18n parity, internal links, external images, API endpoints, feature wiring, build, tests.

## Verdict: PASS — no blocking issues found

All 90 crawled routes (45 × en/ar) return 200 after canonical redirects; auth gate re-enabled and verified; i18n fully consistent; build clean; 38/38 tests pass.

## Verified green

| Check | Result |
|---|---|
| Route crawl (en+ar) | 90/90 → 200 (canonical 307/308 redirects: trailing slash, `as-needed` locale stripping) |
| `/en/id`, `/discover?program=cs\|med\|eng\|bus`, nested `university/[slug]/scholarships` | 200 |
| i18n parity | 1189 keys × 6 locales — identical key sets AND identical ICU placeholders |
| Internal hrefs | 29 unique literal hrefs (77 usages) — all resolve to existing routes |
| External images | 11/11 non-Wikimedia 200; Wikimedia spot-check 200 (1× 429 = rate limit, image fine) |
| API endpoints | `/api/auth/me` 200; `/api/payments` 200; `/api/sync`, `/api/reviews` 401 (auth-gated, correct); `/api/apply|contact|reminders` 405 on GET (POST-only, correct) |
| Auth gate (post-revert) | `/login`/`/signup` public 200; all else 307 → `/login?next=…`; `ar` → `/ar/login` (locale-aware) |
| Tests | 38/38 pass (dataIntegrity, payments, matchScholarships, CountryFlag) |
| Build | Clean — 0 errors/warnings, 2700+ university pages prerendered |
| Feature wiring | Compare (`UniversityCard` → `/compare?u=`), search (`SearchAutocomplete`), filters (accommodations/discover/scholarships), chat (AiChat/PeerChat/ChatWindow), fees PDF (`FeesDownload`), visa wizard, matcher, admission form, QR, deadlines reminders, reviews — all present in pages |

## Fixed during this audit

1. **Nested-route 404 (real bug):** `university/[slug]/scholarships` returned 404 in Turbopack dev when it had its own `generateStaticParams`. Fixed by removing `generateStaticParams` from the nested page (parent `university/[slug]` keeps its own — verified 200).
2. **Compare subtitle bug:** `t('subtitle', { max })` missing interpolation arg — fixed.
3. **PDF fees `FORMATTING_ERROR`:** missing `{name}` placeholder in `pdfTitle`/`pdfDisclaimer`/`pdfContact` — fixed (15 new `University.*` keys × 6 locales).

## Caveats / non-blocking

- **Dev-server flakiness (not app bugs):** Turbopack dev on this machine dies silently mid-cold-compile (3 crashes observed); first page compile 3–30 s; stale `_next` cache/OneDrive watcher occasionally yields transient 404/500 that vanish on restart. Use `npm run build && npm run start` for stable verification.
- **Wikimedia 429s:** throttled HEAD requests; images render in browsers.
- **npm audit:** 5 high-severity findings in transitive deps (pre-existing; `npm audit fix` advised before deploy).
- **Lint debt:** ~40 `react/no-unescaped-entities` warnings in `apply/page.tsx` (pre-existing, cosmetic).

## Not covered (needs real OAuth session / browser)

- End-to-end interaction: login/signup via Google OAuth, apply submission, chat send, compare MAX=3 flow, admin CRUD, payments checkout.
- Logic is unit-tested (38 suites) and all client components are verified wired; recommend one manual browser pass or a Playwright suite with a seeded session.

## Current state

- `src/proxy.ts` — `AUTH_BYPASS = false` (reverted; auth fully enforced).
- Dev server running on :3000 (logs: `%LOCALAPPDATA%\Temp\opencode\dev-v2-*.log`).
- Suggested next steps: `npm audit fix`, add Playwright E2E with seeded session, deploy preview for manual pass.
