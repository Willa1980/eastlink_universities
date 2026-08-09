# EastLink University Finder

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
| `NOTIFY_PROVIDER`  | no   | `file` (default) — writes notification records to `storage/notifications`. `console` logs instead. |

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

## Roadmap

- [x] Storage abstraction layer — typed repositories on `fileStore` with local-file, Vercel Blob, and in-memory backends
- [x] Payments — mock gateway + checkout flow + dashboard receipts, with university & application association ready for settlement (`/payments`)
- [x] Notifications — notify service + deadline reminders + contact/apply confirmations
- [x] User reviews — submit flow (`UniversityReviews`) + admin moderation
- [x] Admin CRUD for scholarships (`/admin/scholarships`) and universities
- [x] Tests (Vitest + RTL), CI workflow, npm scripts
- [x] Observability (`src/lib/logger.ts`) + `AUTH_SECRET` production hardening
- [ ] Integrate a real payment provider behind `src/lib/payments.ts` (e.g., M-Pesa Daraja, Stripe)
- [ ] Connect a real notification transport behind `src/lib/notify.ts` (Resend, SMTP, or SMS gateway)
- [ ] Translate page content into the 6 locales (nav & UI chrome are already localized)
- [ ] Real messaging transport for Chat (`AiChat`, `PeerChat` are simulated)
- [ ] Connect application status to real university systems (currently self-managed by students)

## Known Limitations

- **Payments** are a mocked prototype (M-Pesa/card UI with a simulated gateway).
- **Email/SMS** notifications write records to the store (local file / Blob). Connect a provider in `src/lib/notify.ts`.
- **Content is English-only** — page content is not yet translated to the 6 locales.
- **Chat** is simulated; no real messaging transport yet.
- **Application status** is self-managed by the student.
- University/scholarship/event data is curated seed data — freshness needs a maintenance path.

## License

Proprietary. © EastLink Education.
