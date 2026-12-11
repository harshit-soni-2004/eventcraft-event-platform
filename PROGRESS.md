# EventCraft — Progress Log

Standalone full-stack event management and free-ticket registration platform built with **Spring Boot 3 (Java 21)**, **PostgreSQL + Flyway**, **React 18 + Vite + TypeScript + Tailwind CSS**, and **Three.js**.

## Completed Modules

- **Auth & Tenant Isolation**: Organization signup (with optional Supabase Storage logo upload), login, logout, `/me`, BCrypt hashing, stateless JWT in `httpOnly` cookie (`SameSite` & `Secure` env-configurable), active/role checks, and strict `getOwnedEvent(eventId, orgId)` isolation returning `404` for cross-org access.
- **Dashboard & Event Creation**: Stat TicketCards, registrations-over-time Recharts area chart, upcoming/past event grids, recent registrations table, slug uniqueness with random suffix, and 5-step creation wizard.
- **Tickets & Capacity**: Ticket category CRUD, `maxRegistrations` consistency validation, registration window (`regStart`/`regEnd`), remaining seat calculations, and auto-stop after event date or sell-out.
- **Landing Page Builder**: 7 reorderable section types (`about`, `schedule`, `speakers`, `sponsors`, `venue`, `faqs`, `contact`), `dnd-kit` drag-and-drop + arrow controls, show/hide toggles, theme/font/template controls, starter looks, device-width preview switcher, image uploads, and shared `<LandingRenderer />`.
- **Form Builder & Public Registration**: 9 field types (`TEXT`, `TEXTAREA`, `EMAIL`, `PHONE`, `NUMBER`, `DROPDOWN`, `RADIO`, `CHECKBOX`, `DATE`), runtime Zod + server validation, transactional pessimistic-locked registration (`SELECT ... FOR UPDATE`), duplicate-email prevention, readable registration code, `@Async` Mailtrap SMTP confirmation email.
- **Event Management & Exports**: Per-event stats, participant search across JSONB answers (`name`, `email`, `phone`), category/date filtering, detail drawer, formula-injection-safe CSV export (`'=`/`'+`/`'-`/`'@` neutralization), and publish/unpublish/close/cancel/delete actions.
- **Confirmation & 3D Layer**: Lazy-loaded Three.js hero ticket over calm `#0B1020` CSS gradient & grid (no third-party photos), 3D confirmation ticket + confetti, QR PNG ticket download, and `.ics` calendar invite download.
- **UI/UX & Theme System**: Dark/light/system theme toggle with CSS variables, AppShell collapsible sidebar, responsive layouts verified at 375/768/1280px with zero horizontal overflow, loading skeletons, empty/error states, and zero anonymous `/api/auth/me` console noise.

## Verification Status

- `mvn test`: `ConcurrencyRegistrationTest` (10 parallel registrations for 3 seats -> 3 succeed, 7 conflict) passing.
- `npm run build`: TypeScript + Vite production build passing with Three.js isolated in async chunks.
- **Live End-to-End Checks**: Signup logo upload & event banner upload verified on Supabase Storage (`200 image/png`); confirmation email verified in Mailtrap Sandbox SMTP; CSV formula injection neutralized; Playwright UI registration -> confirmation -> `.ics`/QR PNG download verified with zero console errors.

## Skipped / Deferred

- **Admin Panel UI & Endpoints**: `ADMIN` account seeding exists, but management endpoints/UI are deferred.
- **SSR Link-Preview Meta Tags**: Client-rendered SPA does not emit per-event OpenGraph tags for non-JS crawlers.
- **Extended Backend Test Suite**: Beyond the parallel-registration concurrency test, additional unit/controller tests are deferred.

## Next Steps

- Deployed frontend on Vercel: https://frontend-kohl-pi-13.vercel.app
- Update `frontend/vercel.json` with the live Render backend URL, redeploy Vercel, and run live incognito end-to-end verification.
- Keep commits small (`feat:`, `fix:`, `docs:`, `chore:`), verify no secrets are tracked, and push to `origin main`.
