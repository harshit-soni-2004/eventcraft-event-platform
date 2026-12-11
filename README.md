# EventCraft — Event Management & Registration Platform

Full-stack multi-tenant event management and free-ticket registration platform built with **Spring Boot 3 (Java 21)**, **PostgreSQL + Flyway**, **React 18 + TypeScript + Tailwind CSS**, and **Three.js**.

- **Live Frontend**: https://frontend-kohl-pi-13.vercel.app
- **Live Backend**: https://eventcraft-event-platform.onrender.com
- **Repository**: https://github.com/harshit-soni-2004/eventcraft-event-platform

## Overview

Organizations can sign up, manage their events from a central dashboard, design no-code public event landing pages with live draft preview, configure dynamic registration forms (9 field types), set free ticket tiers with capacity limits, publish at readable URLs (`/event/<slug>`), and manage/export attendees.

## Tech Stack & Rationale

- **Java 21 + Spring Boot 3.4**: Strongly typed REST API, Bean Validation, Spring Security with stateless JWT in an `httpOnly` (`SameSite=Lax`) cookie, BCrypt password hashing, `@Async` confirmation emails via Spring Mail, and `springdoc-openapi` Swagger UI.
- **PostgreSQL 16 + JSONB + Flyway**: Relational integrity for organizations, events, ticket categories, and registrations, paired with `JSONB` for flexible landing-page sections, dynamic form-field options/validation rules, and registration answers without schema migrations per form change. Flyway owns all DDL (`ddl-auto: validate`).
- **React 18 + Vite + TypeScript + TanStack Query + React Hook Form + Zod**: Fast SPA with shared `<LandingRenderer />` for both builder preview and public pages, and runtime Zod schema generation matching server-side `DynamicFormValidator`.
- **Three.js (`@react-three/fiber` + `@react-three/drei`)**: Lazy-loaded in separate async chunks for the home hero, auth background, optional `"immersive"` template, and confirmation page, with automatic `prefers-reduced-motion`, mobile, and no-WebGL CSS gradient fallbacks.

## Entity-Relationship Diagram

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ EVENTS : "hosts"
    EVENTS ||--|| LANDING_PAGES : "has"
    EVENTS ||--o{ FORM_FIELDS : "defines"
    EVENTS ||--o{ TICKET_CATEGORIES : "offers"
    EVENTS ||--o{ REGISTRATIONS : "receives"
    TICKET_CATEGORIES ||--o{ REGISTRATIONS : "assigns"

    ORGANIZATIONS {
        bigint id PK
        varchar name
        varchar email UK
        varchar phone
        varchar password_hash
        text logo_url
        boolean active
        varchar role
    }
    EVENTS {
        bigint id PK
        bigint org_id FK
        varchar name
        varchar slug UK
        date event_date
        varchar mode
        varchar status
        int max_registrations
        timestamptz reg_start
        timestamptz reg_end
    }
    LANDING_PAGES {
        bigint id PK
        bigint event_id UK
        varchar template
        jsonb theme
        jsonb sections
    }
    FORM_FIELDS {
        bigint id PK
        bigint event_id FK
        varchar label
        varchar type
        boolean required
        jsonb options
        int sort_order
        jsonb validation
    }
    TICKET_CATEGORIES {
        bigint id PK
        bigint event_id FK
        varchar name
        int quantity
        int sort_order
    }
    REGISTRATIONS {
        bigint id PK
        bigint event_id FK
        bigint ticket_category_id FK
        varchar registration_code UK
        varchar email
        jsonb answers
        timestamptz created_at
    }
```

## Local Setup

### Prerequisites
- Docker (for PostgreSQL)
- Java 21 & Maven 3.9+
- Node.js 20+ & npm

### 1. Start PostgreSQL
```powershell
docker compose up -d
```
Postgres listens on `localhost:5433` (`event_platform`).

### 2. Environment Variables
Copy `backend/.env.example` and `frontend/.env.example` to configure local or production settings:

| App | Variable | Purpose / Default |
| :--- | :--- | :--- |
| Backend | `PORT` | HTTP server port (`8085`) |
| Backend | `SPRING_PROFILES_ACTIVE` | Spring profile (`dev` or `prod`) |
| Backend | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | PostgreSQL JDBC URL & credentials (`localhost:5433/event_platform`) |
| Backend | `CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins (`http://localhost:5173`) |
| Backend | `JWT_SECRET`, `JWT_EXPIRATION_MS` | HMAC signing secret (32+ chars) & token TTL (`86400000` ms) |
| Backend | `JWT_COOKIE_SECURE`, `JWT_COOKIE_SAMESITE` | `httpOnly` cookie flags (`false` / `Lax` locally; `true` / `None` cross-site prod) |
| Backend | `APP_SEED_DEMO` | Seed demo accounts on startup (`false`; set `true` to seed in prod) |
| Backend | `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_SMTP_AUTH`, `MAIL_SMTP_STARTTLS`, `MAIL_FROM` | SMTP / Mailtrap config for `@Async` registration confirmation emails |
| Backend | `SUPABASE_URL`, `SUPABASE_BUCKET`, `SUPABASE_SERVICE_KEY` | Supabase Storage REST API config for org logo, event banner/logo, and section images |
| Frontend | `VITE_API_BASE_URL` | Backend base URL (`http://localhost:8085`, or empty if proxied via `vercel.json`) |

### 3. Run Backend
```powershell
cd backend
$env:DB_PASSWORD = "postgres"   # if DB_PASSWORD is set globally on your machine
mvn spring-boot:run
```
Backend runs on `http://localhost:8085` (Swagger UI at `/swagger-ui.html`).

### 4. Run Frontend
```powershell
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

## Dev Seed Credentials (`dev` profile)

- **Organization**: `org@eventcraft.dev` / `Password123!`
- **Admin**: `admin@eventcraft.dev` / `Admin123!`

## Features Completed (Core Modules 1–9 + 3D Layer)

- **Auth (Module 1)**: Org signup (with optional Supabase Storage logo), login, logout, `/me`, BCrypt, `httpOnly` JWT cookie, active & role checks.
- **Dashboard & Event Wizard (Modules 2–3)**: Org stats, upcoming/past events, 10 most recent registrations, 5-step creation wizard, unique slug generation.
- **Ticket Categories & Capacity (Module 6)**: CRUD tiers, `maxRegistrations` consistency check, registration window, remaining seat calculations.
- **Landing Page Builder (Module 4)**: Theme & template controls, 7 section types (`about`, `schedule`, `speakers`, `sponsors`, `venue`, `faqs`, `contact`), reorder/toggle/edit/image-upload, live preview & full-screen preview via shared `<LandingRenderer />`.
- **Form Builder & Public Registration (Modules 5, 7, 8)**: 9 field types, runtime Zod + server validation, transactional capacity check with pessimistic lock (`SELECT ... FOR UPDATE`), duplicate-email prevention, readable `registrationCode`, `@Async` confirmation email.
- **Per-Event Management (Module 9)**: Event stats, participant search/filter/pagination, detail drawer, RFC-4180 CSV export, publish/unpublish/close/cancel/delete actions.
- **Three.js Layer (Module 11)**: Lazy-loaded 3D scenes on Home hero, Login/Signup, `"immersive"` template, and Confirmation page with reduced-motion & WebGL fallbacks.

## Skipped Features

- **Admin Panel**: Role-based `ADMIN` account seeding exists, but the dedicated admin UI/endpoints for deactivating organizations, taking down events, and viewing platform-wide totals were omitted to keep core Modules 1–9 focused and reliable.
- **SSR Link-Preview Meta Tags**: Public event pages (`/event/:slug`) are client-rendered by React/Vite, so crawlers that do not execute JS will not see per-event OpenGraph tags.
- **Comprehensive Backend Test Suite**: Beyond the parallel-registration concurrency test (`mvn test`), full controller/service unit test coverage was deferred in favor of end-to-end API and Playwright verification.

## How Access Control and Capacity Locking Work

- **Server-Side Tenant Isolation**: Every authenticated endpoint reads the organization ID strictly from the `@AuthenticationPrincipal` JWT principal—never from a path or request body. Every org-scoped service method calls `eventService.getOwnedEvent(eventId, orgId)`, which looks up the event and returns `404 Not Found` (rather than `403`, avoiding resource-existence leaks) if the event does not exist or belongs to another organization.
- **Transactional Capacity Locking**: Public registration runs inside a single `@Transactional` method (`RegistrationService.register`) that acquires a pessimistic write lock (`SELECT ... FOR UPDATE` via `@Lock(LockModeType.PESSIMISTIC_WRITE)`) on the `Event` row before checking event status (`PUBLISHED`), event date, `regStart`/`regEnd` window, event-wide `maxRegistrations`, and category `quantity`, then inserts the `Registration` row. Concurrent requests for the last seat serialize on the database row lock so overselling cannot happen.

## Assumptions & Known Issues

- **Assumptions**: Registrations are always free (no payment gateway integration); one email address may register once per event (`UNIQUE (event_id, lower(email))`); attendees receive a readable registration code and QR ticket rather than multi-ticket cart checkout.
- **No SSR Link-Preview Meta Tags**: Because the frontend is a client-rendered React SPA, social crawlers that do not execute JavaScript will not see per-event OpenGraph (`og:title`, `og:image`) tags on `/event/:slug`.
- **Free-Tier Cold Start**: On free hosting tiers (such as Render free web services and Neon scale-to-zero), the first request after an idle period can take 30–60 seconds while the server and database wake up.
- **Optional External Services in Local Dev**: If `SUPABASE_*` or `MAIL_USERNAME` are left blank locally, image uploads are skipped with a warning log and confirmation emails are logged instead of sent over SMTP.

## Deployment Notes

1. **PostgreSQL (Neon)**:
   - Create a Neon PostgreSQL 16 project and copy the pooled JDBC URL (`jdbc:postgresql://<host>/<db>?sslmode=require`), username, and password. Flyway runs all migrations automatically on startup.
2. **Backend (Render or Railway)**:
   - Create a Web Service from `/backend` using [backend/Dockerfile](backend/Dockerfile) (multi-stage Maven build -> Eclipse Temurin 21 JRE).
   - Set environment variables: `SPRING_PROFILES_ACTIVE=prod`, `PORT=8080` (or platform-assigned `PORT`), `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` (32+ chars), `CORS_ALLOWED_ORIGINS` (your Vercel URL), `JWT_COOKIE_SECURE=true`, `JWT_COOKIE_SAMESITE=Lax` (if using Vercel `/api/*` proxy) or `None` (if calling cross-origin), `MAIL_*`, `SUPABASE_*`, and optionally `APP_SEED_DEMO=true`.
   - Verify health at `GET https://<backend-url>/api/health`.
3. **Frontend (Vercel)**:
   - Update the `/api/:path*` destination in [frontend/vercel.json](frontend/vercel.json) to point to your deployed backend URL (same-origin `/api/*` proxy avoids third-party cookie restrictions).
   - Import the repo in Vercel with Root Directory `frontend`, Build Command `npm run build`, Output Directory `dist`. Leave `VITE_API_BASE_URL` empty when using the `vercel.json` proxy, or set it to your backend URL for direct CORS requests.

## Photo Credits

No third-party photos are used.
