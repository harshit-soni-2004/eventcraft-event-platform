CREATE TABLE organizations (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(150) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    phone         VARCHAR(30),
    password_hash VARCHAR(255) NOT NULL,
    logo_url      TEXT,
    description   TEXT,
    active        BOOLEAN NOT NULL DEFAULT TRUE,
    role          VARCHAR(20) NOT NULL DEFAULT 'ORG',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE events (
    id                BIGSERIAL PRIMARY KEY,
    org_id            BIGINT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name              VARCHAR(200) NOT NULL,
    slug              VARCHAR(220) NOT NULL UNIQUE,
    description       TEXT,
    category          VARCHAR(100),
    event_date        DATE NOT NULL,
    start_time        TIME,
    end_time          TIME,
    venue             VARCHAR(300),
    mode              VARCHAR(20) NOT NULL DEFAULT 'OFFLINE',
    organizer_name    VARCHAR(150),
    contact_email     VARCHAR(255),
    contact_phone     VARCHAR(30),
    banner_url        TEXT,
    logo_url          TEXT,
    status            VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    max_registrations INTEGER,
    reg_start         TIMESTAMPTZ,
    reg_end           TIMESTAMPTZ,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_events_org_id ON events(org_id);
CREATE INDEX idx_events_status ON events(status);

CREATE TABLE landing_pages (
    id         BIGSERIAL PRIMARY KEY,
    event_id   BIGINT NOT NULL UNIQUE REFERENCES events(id) ON DELETE CASCADE,
    template   VARCHAR(50) NOT NULL DEFAULT 'modern',
    theme      JSONB NOT NULL DEFAULT '{}'::jsonb,
    sections   JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE form_fields (
    id         BIGSERIAL PRIMARY KEY,
    event_id   BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    label      VARCHAR(200) NOT NULL,
    type       VARCHAR(30) NOT NULL,
    required   BOOLEAN NOT NULL DEFAULT FALSE,
    options    JSONB NOT NULL DEFAULT '[]'::jsonb,
    sort_order INTEGER NOT NULL DEFAULT 0,
    validation JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_form_fields_event_sort ON form_fields(event_id, sort_order);

CREATE TABLE ticket_categories (
    id         BIGSERIAL PRIMARY KEY,
    event_id   BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    name       VARCHAR(150) NOT NULL,
    quantity   INTEGER NOT NULL CHECK (quantity >= 0),
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_ticket_categories_event_sort ON ticket_categories(event_id, sort_order);

CREATE TABLE registrations (
    id                 BIGSERIAL PRIMARY KEY,
    event_id           BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    ticket_category_id BIGINT NOT NULL REFERENCES ticket_categories(id),
    registration_code  VARCHAR(30) NOT NULL UNIQUE,
    email              VARCHAR(255) NOT NULL,
    answers            JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_registrations_event_email ON registrations(event_id, LOWER(email));
CREATE INDEX idx_registrations_event_id ON registrations(event_id);
CREATE INDEX idx_registrations_category_id ON registrations(ticket_category_id);
