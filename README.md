# East African Universities (EAU)

A multilingual Next.js platform helping students across East Africa **discover, compare, and apply** to universities — with admissions guidance, visa & passport tools, scholarships (with a profile-matching engine), pre-departure preparation, safety information, and a student dashboard.

## Features

- **University Discovery** (`/discover`) — filter by country, field, budget, and duration; plus country guides (`/countries/[country]`).
- **Compare** (`/compare`) — side-by-side comparison of up to three universities.
- **Admission Checker** (`/checker`) — nationality → destination → university → programme requirement checks.
- **Apply & Student Dashboard** (`/apply`, `/dashboard`) — profile, applications with status tracking, document vault, visa tracker, and messages.
- **Payments** (`/payments`) — mock payment gateway (M-Pesa / card) for application fees and tuition deposits, with a university selector, application-linked checkout (via the dashboard "Pay fee" button), receipts, and history.
- **Deadline Reminders** (`/deadlines`) — scholarship, university and general admission deadlines, with a deadline-aware reminder button.
- **Scholarships** (`/scholarships`) — filterable directory plus a **"Match my profile"** scoring engine (`ScholarshipMatcher`), with saved scholarships.
- **User Reviews** — students can submit university reviews (star rating + text) that are **moderated by admins** before they appear.
- **Visa & Passport** (`/visa`, `/passport`) — per-country student visa guides and travel-document checks.
- **Prepare** (`/prepare`) — interactive pre-departure & arrival checklist (persisted per session).
- **Safety** (`/safety`) — emergency contacts and helplines by country.
- **Accommodation** (`/accommodations`), **Events** (`/events`), **News** (`/news`), **Chat** (`/chat`), **Budget** (`/budget`).
- **Student ID** (`/id`) — digital student card with QR code.
- **Admin** (`/admin`) — role-protected back-office for applications, contact messages, users, university CRUD (with moderation), scholarship CRUD, and review moderation.
- **Localization** — 6 locales (en, sw, fr, rw, lg, ar); nav & UI chrome fully translated.
- **Notifications** — a `sendNotification` service (`src/lib/notify.ts`) dispatches email/SMS/push records for apply, contact, payment, reminder and review events.
- **Push & Install** — `usePush` and `useInstallPrompt` hooks wired into Settings for browser notifications and PWA install.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19
- **Internationalization:** next-intl
- **Styling:** Tailwind CSS v4
- **Language:** TypeScript
- **Auth:** scrypt password hashing + signed (HMAC) session cookies
- **Storage:** JSON files under `storage/` (see [Data layer](#data-layer))

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Script              | Description                             |
| ------------------- | --------------------------------------- |
| `npm run dev`       | Start the development server            |
| `npm run build`     | Production build                        |
| `npm start`         | Run the production build                |
| `npm run lint`      | ESLint                                  |
| `npm run typecheck` | `tsc --noEmit`                          |
| `npm test`          | Run tests (Vitest)                      |
| `npm run test:watch`| Run tests in watch mode                 |
| `npm run ci`        | Lint + typecheck + tests in sequence    |

### Environment variables

Copy `.env.example` to `.env.local` and fill in what you need:

| Variable       | Required | Purpose                                              |
| -------------- | -------- | ---------------------------------------------------- |
| `AUTH_SECRET`  | yes\*    | Signs session cookies. **Must be changed in production** — the app refuses to run with the default value when `NODE_ENV=production`. |
| `BLOB_READ_WRITE_TOKEN` | no† | When set, server persistence uses **Vercel Blob** instead of local files. Required for Vercel deployments (added automatically by Vercel when you attach Blob storage). |
| `PAYMENT_PROVIDER` | no   | `mock` (default) — the only provider wired in currently. |
| `NOTIFY_PROVIDER`  | no   | `file` (default) — writes notification records to `storage/notifications`. `console` logs instead. **`smtp` sends real email** via the SMTP vars below and auto-forwards new applications to the university's admissions address. |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | no | SMTP credentials for `NOTIFY_PROVIDER=smtp`. Works with Resend (`smtp.resend.com`, port 465) or SendGrid (`smtp.sendgrid.net`, port 587). |
| `AUTH_TRUST_HOST` | no   | `true` on Vercel/Render/Railway — derives the app origin from the request instead of `AUTH_URL`. |

\* Required in production. The dev default is insecure by design.
† No Blob token locally → JSON files; no Blob token on Vercel → in-memory fallback so the app still runs (data resets on cold start).

## Data Layer

Server persistence funnels through `src/lib/fileStore.ts` as **typed JSON repositories** (`userStore.ts`, `leads.ts`, `paymentStore.ts`, `reviewStore.ts`, `scholarshipStore.ts`, `notify.ts`, `userData.ts`) exposing the same `list/get/add/update/remove` API. The backend is selected automatically:

- **`BLOB_READ_WRITE_TOKEN` set** → **Vercel Blob** (`storage/*.json` pathnames; overwrite-enabled). This is the production path on Vercel — persistent, read-only-filesystem-safe.
- **No token, non-production** (local dev/build) → **atomic JSON files** in the git-ignored `storage/` directory (temp file + `rename`, so readers never see a half-written file).
- **No token, production** (e.g. Vercel without Blob) → **in-memory fallback**; writes that fail on a read-only filesystem are kept in memory so requests never crash.

Read-modify-write operations are serialized per store with an in-process lock to reduce lost updates. Client-side preferences (saved items, applications, checklist) live in `localStorage` through hooks in `src/lib/` (session-scoped via `scopedStorageKey`).

**Migrating to a database:** all server persistence funnels through `src/lib/fileStore.ts`. To move to Postgres (recommended via Prisma), swap `fileStore` implementations for the repositories — the API routes and admin pages should not need changes. Admin pages are `force-dynamic`, so no server data is written during static prerendering.

## Project Structure

```
.
├── .github/workflows/ci.yml   # Lint + typecheck + tests + build on push/PR
├── storage/                   # Local JSON persistence for development (git-ignored; Vercel Blob in production)
└── src/
    ├── app/
    │   ├── [locale]/          # Localized pages (all routes)
    │   ├── api/               # Route handlers (auth, apply, contact, payments, reviews, reminders, admin)
    │   ├── sitemap.ts         # SEO sitemap
    │   └── globals.css        # Theme tokens & utilities
    ├── components/            # Shared UI components (+ __tests__)
    ├── data/                  # Static seed data (+ __tests__/dataIntegrity)
    ├── i18n/                  # next-intl routing & request config
    ├── lib/                   # Hooks, auth, storage repositories, services (+ __tests__)
    └── messages/              # Translation catalogs (6 locales)
```

## Testing

Vitest + React Testing Library (jsdom). Test suites cover:

- the scholarship match engine (`computeMatches`, `fitLabel`);
- the payment service (`buildReference`, `createPaymentIntent`, confirm/fail lifecycle, fee presets);
- the `CountryFlag` component (known-country rendering, fallback, prop merging);
- data integrity across scholarships, universities, events, news, deadlines, notifications, accommodations, visa and living-costs datasets.

Run with `npm test` (`npm run test:watch` while developing). CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests, and a production build on every push and pull request.

## Deployment

The app is a standard Next.js project — deployable on Vercel (recommended), Render, or Railway. Checklist:

1. **Push to GitHub**, import the repo on Vercel (`npm run build` / `npm start` preset is auto-detected).
2. **Set environment variables** in the Vercel project dashboard (Settings → Environment Variables):
   - `AUTH_SECRET` — `openssl rand -base64 32` (required; the app refuses to start with the default in production)
   - `AUTH_TRUST_HOST=true`
   - `ADMIN_EMAIL=admin@eastafricanuniversities.education`, `ADMIN_PASSWORD=EAU@Admin2026`
   - `NOTIFY_PROVIDER=smtp` + `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS`/`SMTP_FROM` (see Email below)
   - `BLOB_READ_WRITE_TOKEN` — attached automatically when you add **Vercel Blob Storage**; without it data resets on cold start
3. **Google OAuth for production:** in Google Cloud Console → Credentials, add an OAuth 2.0 Web Client with authorized redirect URIs:
   - `https://eastafricanuniversities.education/api/auth/callback/google`
   - `http://localhost:3000/api/auth/callback/google` (keep for local dev)
   Put the new client ID/secret into `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET`. Repeat for Facebook/LinkedIn if you configure those providers.
4. **Domain:** point `eastafricanuniversities.education` DNS at Vercel (A record `76.76.21.21` or the CNAME your Vercel dashboard gives you) and add it in the project's Domains settings. `sitemap.xml`/`robots.txt` already reference this domain.
5. **Email:** any SMTP provider works. With Resend, use `smtp.resend.com`, port `465`, username `resend`, password your API key. Then send a test application — the student gets a confirmation email and the university's admissions office gets the forwarded application automatically.
6. **After deploy:** run the audit smoke tests (`node C:\Users\willa\AppData\Local\Temp\opencode\i18n-check.js`, `href-check.js`) against the production URL and complete one logged-in browser pass (apply → payment → admin outbox).

## Roadmap

- [x] Storage abstraction layer — typed repositories on `fileStore` with local-file, Vercel Blob, and in-memory backends
- [x] Payments — mock gateway + checkout flow + dashboard receipts, with university & application association ready for settlement (`/payments`)
- [x] Notifications — notify service + deadline reminders + contact/apply confirmations
- [x] User reviews — submit flow (`UniversityReviews`) + admin moderation
- [x] Admin CRUD for scholarships (`/admin/scholarships`) and universities
- [x] Tests (Vitest + RTL), CI workflow, npm scripts
- [x] Observability (`src/lib/logger.ts`) + `AUTH_SECRET` production hardening
- [ ] Integrate a real payment provider behind `src/lib/payments.ts` (e.g., M-Pesa Daraja, Stripe)
- [x] Connect a real email transport behind `src/lib/notify.ts` (SMTP — Resend/SendGrid compatible; `file`/`console` still available)
- [ ] SMS gateway behind `src/lib/notify.ts` (SMS remains queued records only)
- [ ] Translate page content into the 6 locales (nav & UI chrome are already localized)
- [ ] Real messaging transport for Chat (`AiChat`, `PeerChat` are simulated)
- [ ] Connect application status to real university systems (currently self-managed by students)

## Known Limitations

- **Payments** are a mocked prototype (M-Pesa/card UI with a simulated gateway).
- **Email** uses SMTP when `NOTIFY_PROVIDER=smtp` (real delivery + university auto-forward); default `file` still only writes records.
- **SMS** is queued records only — no SMS gateway connected.
- **Content is English-only** — page content is not yet translated to the 6 locales.
- **Chat** is simulated; no real messaging transport yet.
- **Application status** is self-managed by the student.
- University/scholarship/event data is curated seed data — freshness needs a maintenance path.

## License

Proprietary. © East African Universities Education.
