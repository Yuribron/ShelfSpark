<div align="center">

<img src="assets/banner.svg" alt="ShelfSpark — one product photo, a complete visual pack" width="100%" />

<br />

[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.1-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![next-intl](https://img.shields.io/badge/i18n-en%20%2F%20ru-7aa2ff?style=for-the-badge)](https://next-intl.dev/)

[![Stage](https://img.shields.io/badge/stage-1A%20scaffold%20accepted-2ea043?style=for-the-badge)](#status)
[![Tests](https://img.shields.io/badge/tests-Vitest%20%2B%20Playwright-6E9F18?style=for-the-badge)](package.json)
[![License](https://img.shields.io/badge/license-proprietary-lightgrey?style=for-the-badge)](#license)

**Turn one product photo into a ready-to-publish visual pack for sellers.**

[English](README.md) · [Русский](README.ru.md)

</div>

---

## What is ShelfSpark?

ShelfSpark is a multilingual SaaS for small e-commerce brands and sellers. A seller uploads a few real photos of a product, picks a scenario and a marketplace format, and gets a consistent set of visuals — product shots, lifestyle scenes, benefit cards and short template animations — ready to review and export.

The product is built around **product preservation**: the real product is cut out and composited over a generated background or a template, while text and logos are rendered by code rather than painted by a model. That keeps labels readable, text editable and the brand consistent.

> **Status:** this repository is an early **1A scaffold** — a localized Next.js UI and a verified toolchain. Auth, workspaces, uploads, AI generation, billing and payments are **not implemented yet**. See [Status](#status) and [Roadmap](#roadmap).

---

## Highlights

- **Multilingual from day one** — `en` / `ru` locale routing, ICU messages, English fallback, pseudo-localization checks.
- **Honest UI** — the landing screen does not pretend to be a working cabinet; unknown locales and paths return real HTTP 404.
- **Accessible by default** — keyboard focus states, reduced-motion support, contrast-checked palette, 375px mobile layout.
- **Strict toolchain** — Next.js 16.5, React 19.1, TypeScript 5.8 strict, ESLint 10 flat config, Vitest 5, Playwright 1.55.
- **Reproducible install** — pinned Node `>=22.15.0 <23`, npm `10.9.2`, clean-install runbook in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, `src/proxy.ts`) |
| UI | React 19.1 |
| Language | TypeScript 5.8 (strict) |
| i18n | next-intl 4.14 (`en`, `ru`) |
| Lint | ESLint 10.16 + `eslint-config-next` 16.5 (flat config) |
| Unit tests | Vitest 5.1 + Vite 6.4 |
| E2E tests | Playwright 1.55 (Chromium, production server) |
| Runtime | Node.js `>=22.15.0 <23`, npm `10.9.2` |

Planned for the next slices (not installed yet): PostgreSQL + Drizzle/SQL migrations, Better Auth (candidate), private S3-compatible storage, a Node worker and a PostgreSQL-backed queue.

---

## Quick start

```bash
# 1. Install dependencies
npm install
# (if package-lock.json is present, use `npm ci` instead)

# 2. Start the dev server
npm run dev
# open http://localhost:3000 — it redirects to /en or /ru

# 3. Run the checks
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

> `npm run test:e2e` starts the production server (`next start`) and runs Chromium tests. Install the browser once with `npm exec -- playwright install chromium`.

---

## Project structure

```text
src/
  app/[locale]/          localized App Router pages, layout, error, not-found
  components/            LanguageSwitcher, LoadingState
  i18n/                  routing, request config, catalog fallback
  proxy.ts               locale routing and 404 policy (Next.js 16 proxy)
messages/
  en.json, ru.json       UI dictionaries
e2e/
  home.spec.ts           locale, 404, keyboard, mobile, pseudo-localization checks
docs/
  PRODUCT.md             product scope, UX, i18n, MVP boundaries
  ARCHITECTURE.md        target stack, pipeline, billing, security
  AI-PROVIDERS.md        runtime provider criteria and evals
  BUSINESS.md            subscription and unit-economics hypotheses
  COMPLIANCE-OPERATIONS.md  Australia, privacy, operations, release gates
  DEVELOPMENT.md         local setup and verification runbook
  STATUS.md              current state and next task
  TASK-1B-PLAN.md        plan for auth / workspace / private upload
```

---

## Status

| Area | State |
| --- | --- |
| 1A scaffold (R1–R3) | ✅ Accepted after independent review |
| Localized UI (`en` / `ru`) | ✅ Implemented |
| Lint / typecheck / unit / build / E2E | ✅ Passing on the verified tree |
| Auth & workspace (1B.1) | 🗓 Planned |
| Private projects & PostgreSQL (1B.2) | 🗓 Planned |
| Private photo upload / delete (1B.3) | 🗓 Planned |
| AI generation, credits, queue | 🗓 Future slices |
| Billing & payments | 🗓 Future slices |

The current checks and known limitations are tracked in [docs/STATUS.md](docs/STATUS.md). `npm audit` reported 0 known findings at the time of verification — that is not a guarantee of security.

---

## Roadmap

```mermaid
flowchart LR
    A["1A · Scaffold<br/>Next.js · i18n · tests"] --> B["1B · Auth & workspace"]
    B --> C["1B · Private projects<br/>PostgreSQL + RLS"]
    C --> D["1B · Private upload<br/>quarantine · S3"]
    D --> E["2A · Credits & queue<br/>ledger · worker"]
    E --> F["2B · Image pipeline<br/>product-preserving"]
    F --> G["2C · Motion Ad<br/>template animation"]
    G --> H["3 · Billing & beta"]
```

- **1A — done.** Localized scaffold, verified toolchain, production E2E.
- **1B — next.** Auth, personal workspace, private projects, safe photo upload and delete.
- **2A — credits & queue.** Append-only ledger, reservations, outbox, worker, fixture adapter.
- **2B — image pipeline.** Product-preserving composition, editable text renderer, brand kit.
- **2C — Motion Ad.** Controlled template animation; generative video stays off until evaluated.
- **3 — billing & beta.** Hosted checkout, webhooks, legal pages, closed beta.

---

## Documentation

| Document | What is inside |
| --- | --- |
| [PRODUCT](docs/PRODUCT.md) | Scenarios, MVP scope, UX, i18n and design direction |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Target stack, modules, pipeline, billing invariants, security |
| [AI-PROVIDERS](docs/AI-PROVIDERS.md) | Runtime provider criteria, capability registry, evals |
| [BUSINESS](docs/BUSINESS.md) | Subscription hypotheses, credits, unit economics |
| [COMPLIANCE-OPERATIONS](docs/COMPLIANCE-OPERATIONS.md) | Australia, privacy, retention, release gates, runbooks |
| [DEVELOPMENT](docs/DEVELOPMENT.md) | Local setup, clean-install runbook, playbooks |
| [STATUS](docs/STATUS.md) | Current state, verified checks, next task |
| [TASK-1B-PLAN](docs/TASK-1B-PLAN.md) | Decisions and plan for the next slice |

---

## Principles

- **The product is the hero.** One clear CTA, a large result area, minimal chrome.
- **Honest states.** No fake timers, no fake "100% approved" badges, no hidden stubs in the working path.
- **Private by default.** Client photos are private, signed URLs are short-lived, logs never contain secrets or signed URLs.
- **Tenant isolation on the server.** Proxy/middleware is not an authorization boundary; membership checks live in server handlers and data access.
- **Money is append-only.** Credits are integer units with reservations and a ledger, never a mutable balance.
- **No paid calls in CI.** Runtime AI providers and payment providers are not selected yet.

---

## License

Proprietary — © 2026 Yuribron. All rights reserved. The name ShelfSpark is a working title; trademarks, domain and company registration are not finalized.
