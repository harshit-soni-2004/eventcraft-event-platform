# EventCraft — Event Management & Registration Platform

Full-stack multi-tenant event management and free-ticket registration platform built with **Spring Boot 3 (Java 21)**, **PostgreSQL + Flyway**, **React 18 + TypeScript + Tailwind CSS**, and **Three.js**.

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

### 2. Configure Environment Variables
Copy `backend/.env.example` and `frontend/.env.example` if you want to customize database, JWT, Mailtrap SMTP, or Cloudinary credentials.
- In `backend/.env.example`: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `PORT`, `CORS_ALLOWED_ORIGINS`, `JWT_SECRET`, `MAIL_*`, `CLOUDINARY_*`.
- In `frontend/.env.example`: `VITE_API_BASE_URL` (defaults to `http://localhost:8085`).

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

- **Auth (Module 1)**: Org signup (with optional Cloudinary logo), login, logout, `/me`, BCrypt, `httpOnly` JWT cookie, active & role checks.
- **Dashboard & Event Wizard (Modules 2–3)**: Org stats, upcoming/past events, 10 most recent registrations, 5-step creation wizard, unique slug generation.
- **Ticket Categories & Capacity (Module 6)**: CRUD tiers, `maxRegistrations` consistency check, registration window, remaining seat calculations.
- **Landing Page Builder (Module 4)**: Theme & template controls, 7 section types (`about`, `schedule`, `speakers`, `sponsors`, `venue`, `faqs`, `contact`), reorder/toggle/edit/image-upload, live preview & full-screen preview via shared `<LandingRenderer />`.
- **Form Builder & Public Registration (Modules 5, 7, 8)**: 9 field types, runtime Zod + server validation, transactional capacity check with pessimistic lock (`SELECT ... FOR UPDATE`), duplicate-email prevention, readable `registrationCode`, `@Async` confirmation email.
- **Per-Event Management (Module 9)**: Event stats, participant search/filter/pagination, detail drawer, RFC-4180 CSV export, publish/unpublish/close/cancel/delete actions.
- **Three.js Layer (Module 11)**: Lazy-loaded 3D scenes on Home hero, Login/Signup, `"immersive"` template, and Confirmation page with reduced-motion & WebGL fallbacks.

## Known Issues & Assumptions

- **No SSR Link-Preview Meta Tags**: Because the frontend is a client-rendered React SPA, social crawlers that do not execute JavaScript will not see per-event OpenGraph (`og:title`, `og:image`) tags on `/event/:slug`. Adding a lightweight edge/backend meta-tag proxy or migrating public pages to SSR would resolve this.
- **Optional External Services in Local Dev**: If `CLOUDINARY_*` or `MAIL_USERNAME` are left blank locally, image uploads are skipped with a warning log and confirmation emails are logged instead of sent over SMTP.

## Deployment Notes

- **Backend**: Build with [backend/Dockerfile](file:///c:/Users/ihars/Desktop/Workspace/eventcraft/backend/Dockerfile) and deploy to **Render** or **Railway** with a managed PostgreSQL database. Set `SPRING_PROFILES_ACTIVE=prod`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, `MAIL_*`, and `CLOUDINARY_*`.
- **Frontend**: Deploy `/frontend` to **Vercel** or **Netlify** (`npm run build`, output `dist/`) with `VITE_API_BASE_URL` pointing to the deployed backend URL.

## Photo Credits

Drop free-license 4:5 portrait photos (`640x800`, `<80KB`) into `frontend/public/hero/` (`conference.webp`, `concert.webp`, `wedding.webp`, `tradeshow.webp`, `launch.webp`, `sports.webp`, `workshop.webp`, `meetup.webp`) and list your Unsplash/Pexels photographer credits here:

- `conference.webp`: _Pending source_
- `concert.webp`: _Pending source_
- `wedding.webp`: _Pending source_
- `tradeshow.webp`: _Pending source_
- `launch.webp`: _Pending source_
- `sports.webp`: _Pending source_
- `workshop.webp`: _Pending source_
- `meetup.webp`: _Pending source_
