You are helping me build EventCraft, a standalone full-stack Event Management & Registration Platform. I have about 2 days. A smaller app that works end to end beats a large app that breaks. I must be able to explain and modify every line live in an interview, so keep code simple, readable and consistently structured.

## Product
Organizations sign up, create events, build a public landing page per event (no code), define a dynamic registration form, set free ticket categories with capacity, publish at a readable URL (/event/techfest-2027), collect registrations, and manage them from a dashboard. Registrations are free, no payments.

## Tech stack (fixed)
Backend: Java 21, Spring Boot 3.x, Spring Web, Spring Security, Spring Data JPA (Hibernate), PostgreSQL, Flyway migrations, Bean Validation, BCrypt, JWT in an httpOnly cookie (SameSite=Lax), Spring Mail (SMTP/Mailtrap), Cloudinary SDK for uploads, springdoc-openapi, Lombok optional.
Frontend: React 18 + Vite + TypeScript, React Router, TanStack Query, React Hook Form + Zod, Tailwind CSS + shadcn/ui, dnd-kit (bonus), Recharts (bonus), three + @react-three/fiber + @react-three/drei for the 3D layer.
Repo layout: /backend and /frontend in one monorepo, with a root README.md and .env.example files. Never commit secrets.

## Backend architecture
Packages by feature: auth, organization, event, landingpage, formfield, ticket, registration, admin, common.
Layers: controller -> service -> repository. DTOs for all requests/responses (never expose entities). Global @RestControllerAdvice returning a consistent JSON error shape {status, message, fieldErrors}.
REST under /api. Public endpoints: /api/public/events/{slug} and POST /api/public/events/{slug}/register. Everything else requires auth.

## Data model
- Organization: id, name, email (unique), phone, passwordHash, logoUrl, description, active, role (ORG|ADMIN)
- Event: id, org_id, name, slug (unique), description, category, eventDate, startTime, endTime, venue, mode (ONLINE|OFFLINE), organizerName, contactEmail, contactPhone, bannerUrl, logoUrl, status (DRAFT|PUBLISHED|CLOSED|CANCELLED), maxRegistrations, regStart, regEnd
- LandingPage: event_id (1:1), template, theme (JSONB: colors, font), sections (JSONB ordered array of {id, type, visible, content}). Types: about, schedule, speakers, sponsors, venue, faqs, contact. Reordering = reordering the array.
- FormField: id, event_id, label, type (TEXT|TEXTAREA|EMAIL|PHONE|NUMBER|DROPDOWN|RADIO|CHECKBOX|DATE), required, options (JSONB), sortOrder, validation (JSONB)
- TicketCategory: id, event_id, name, quantity, sortOrder
- Registration: id, event_id, ticket_category_id, registrationCode (unique, readable e.g. TF27-8K3QZ), answers (JSONB keyed by form field id), createdAt, unique (event_id, lower(email))

## Non-negotiable rules
1. ACCESS CONTROL on the server: the org id always comes from the authenticated principal, never from the request body or path. Use a helper like getOwnedEvent(eventId, orgId) in every org-scoped service method; return 404 (not 403) for other orgs' resources.
2. CAPACITY: the seat check (category quantity, event-wide max, regStart/regEnd, event status PUBLISHED) and the insert happen in ONE @Transactional method, with a pessimistic lock on the event row (or category row) to prevent overselling.
3. VALIDATION on both sides: Bean Validation on DTOs; for the dynamic form, build validation at runtime from the FormField rows on the server (required, email/phone format, number range, option membership) and an equivalent Zod schema built at runtime on the client.
4. Slugs: slugify the name, append a short random suffix if taken.
5. Passwords hashed with BCrypt. Inactive organizations cannot log in. CORS only for the configured frontend origin.
6. Every screen has loading, empty and error states, and is responsive (mobile/tablet/desktop).
7. The landing-page preview and the public page use the SAME React renderer component, fed by draft config vs. published config.

## Three.js rules (keep it contained)
Use 3D only in: the marketing home hero, the login/signup background, an optional "Immersive" landing template, and a confetti/ticket animation on the confirmation page. NEVER in the dashboard, builders or tables.
All 3D components are lazy-loaded (React.lazy + Suspense), capped at ~60fps, respect prefers-reduced-motion, and fall back to a CSS gradient on mobile/low-power devices or if WebGL is unavailable. Keep scenes tiny (a few meshes, drei helpers); no heavy assets.

## Working style
For each task: first give a short plan and list the files you will create/change, wait for my OK, then implement in a vertical slice that runs end to end. Keep commits small with meaningful messages (feat:, fix:, chore:). After each slice, tell me how to run and manually test it. Do not add features beyond the current slice.
