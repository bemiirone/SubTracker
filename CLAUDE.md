# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

We are building the app as described in spec.md. Read that file for general architecture tasks. Or to check the exact database structure, tech stack or application architecture.

Keep the replies very concise by conveying the key information. No unnecessary side info or long code snippets

## Commands

```bash
npm start          # Dev server at http://localhost:4200
npm run build      # Production build → dist/
npm test           # Run unit tests with Karma/Jasmine
ng test --include='**/path/to/file.spec.ts'  # Run a single test file
ng generate component features/foo/bar       # Scaffold a standalone component
```

## Architecture

This is an Angular 19 SPA using **standalone components only** (no NgModules). The app is in early scaffolding — `src/app/` contains only the shell (`AppComponent`, `app.routes.ts`, `app.config.ts`). All feature work goes into the structure below.

### Planned folder structure (`src/app/`)

```
core/
  guards/        # auth.guard.ts — protects dashboard routes
  services/      # supabase.service.ts, auth.service.ts
features/
  auth/          # login/, register/ components
  dashboard/     # stats cards, doughnut chart, upcoming-payment alert
  subscriptions/ # subscription-list/, subscription-form/ (add/edit modal)
shared/
  models/        # subscription.model.ts and other interfaces
```

### Key patterns enforced throughout

- **State:** Angular Signals (`signal`, `computed`, `effect`) — not RxJS `BehaviorSubject`
- **DI:** `inject(Service)` in the component/service body — not constructor injection
- **Templates:** Built-in control flow (`@if`, `@for`, `@switch`) — not `*ngIf`/`*ngFor`
- **Typing:** Strict TypeScript (`strict: true`, `strictTemplates: true`) — no `any`

### Backend

Supabase (PostgreSQL + Auth). Credentials live in `src/environments/environment.ts` (not committed). Row Level Security is enabled on both `profiles` and `subscriptions` tables — every query is automatically scoped to `auth.uid()`.

### Styling

Tailwind CSS v4 via `@tailwindcss/postcss` (configured in `.postcssrc.json`). No separate `tailwind.config.js` — v4 uses CSS-first configuration. Global styles entry point is `src/styles.css`.

### Charts & notifications

- `ng2-charts` (Chart.js wrapper) for the dashboard doughnut chart
- `ngx-toastr` for CRUD success/error toasts

### `next_payment_date` logic

When a subscription is created or edited, `next_payment_date` must be computed client-side using `date-fns` from `start_date` + `cycle` (`weekly` / `monthly` / `yearly`) before writing to Supabase.
