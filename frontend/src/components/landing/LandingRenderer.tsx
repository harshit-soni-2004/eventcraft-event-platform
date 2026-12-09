import { type ReactNode } from "react";
import { Calendar, Clock, Globe, Mail, MapPin, Phone } from "lucide-react";
import type { EventItem, LandingPageConfig, LandingSection } from "@/types/event";

interface LandingRendererProps {
  event: EventItem;
  config: LandingPageConfig;
  mode: "preview" | "public";
  registrationSlot?: ReactNode;
  immersiveHeroBg?: ReactNode;
}

function asString(val: unknown, fallback = ""): string {
  return typeof val === "string" ? val : fallback;
}

function asArray<T = Record<string, unknown>>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function SectionBlock({
  section,
  primaryColor,
}: {
  section: LandingSection;
  primaryColor: string;
}) {
  const c = section.content;

  switch (section.type) {
    case "about": {
      const highlights = asArray<string>(c.highlights);
      return (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold" style={{ color: primaryColor }}>
            {asString(c.heading, "About This Event")}
          </h2>
          <p className="text-slate-700 whitespace-pre-line leading-relaxed">
            {asString(c.body)}
          </p>
          {highlights.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {highlights.map((h, i) => (
                <span
                  key={i}
                  className="rounded-full px-3 py-1 text-xs font-medium text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  {h}
                </span>
              ))}
            </div>
          )}
        </section>
      );
    }

    case "schedule": {
      const items = asArray<{
        time?: string;
        title?: string;
        speaker?: string;
        description?: string;
      }>(c.items);
      return (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold" style={{ color: primaryColor }}>
            {asString(c.heading, "Schedule")}
          </h2>
          <div className="divide-y rounded-lg border bg-white/80">
            {items.length === 0 ? (
              <p className="p-4 text-sm text-slate-500">Schedule coming soon.</p>
            ) : (
              items.map((item, i) => (
                <div key={i} className="p-4 flex flex-col sm:flex-row sm:gap-6">
                  <div className="w-32 shrink-0 font-mono text-xs font-semibold text-slate-500 pt-0.5">
                    {item.time || "TBD"}
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    {item.speaker && (
                      <p className="text-xs font-medium text-slate-600">
                        {item.speaker}
                      </p>
                    )}
                    {item.description && (
                      <p className="text-sm text-slate-600">{item.description}</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      );
    }

    case "speakers": {
      const items = asArray<{
        name?: string;
        role?: string;
        bio?: string;
        imageUrl?: string;
      }>(c.items);
      return (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold" style={{ color: primaryColor }}>
            {asString(c.heading, "Speakers")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((sp, i) => (
              <div key={i} className="rounded-lg border bg-white/85 p-4 space-y-2">
                {sp.imageUrl && (
                  <img
                    src={sp.imageUrl}
                    alt={sp.name || "Speaker"}
                    className="h-36 w-full rounded-md object-cover"
                  />
                )}
                <p className="font-semibold text-slate-900">{sp.name}</p>
                {sp.role && (
                  <p className="text-xs font-medium" style={{ color: primaryColor }}>
                    {sp.role}
                  </p>
                )}
                {sp.bio && <p className="text-sm text-slate-600">{sp.bio}</p>}
              </div>
            ))}
          </div>
        </section>
      );
    }

    case "sponsors": {
      const items = asArray<{
        name?: string;
        tier?: string;
        logoUrl?: string;
        websiteUrl?: string;
      }>(c.items);
      return (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold" style={{ color: primaryColor }}>
            {asString(c.heading, "Sponsors & Partners")}
          </h2>
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((sp, i) => (
              <div
                key={i}
                className="rounded-lg border bg-white/85 p-4 flex flex-col items-center text-center gap-2"
              >
                {sp.logoUrl && (
                  <img
                    src={sp.logoUrl}
                    alt={sp.name || "Sponsor"}
                    className="h-12 object-contain"
                  />
                )}
                <p className="font-medium text-sm text-slate-900">{sp.name}</p>
                {sp.tier && (
                  <span className="text-xs text-slate-500">{sp.tier}</span>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    case "venue": {
      return (
        <section className="space-y-3">
          <h2 className="text-2xl font-bold" style={{ color: primaryColor }}>
            {asString(c.heading, "Venue")}
          </h2>
          <div className="rounded-lg border bg-white/85 p-5 space-y-2">
            <p className="font-medium text-slate-900 flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0" style={{ color: primaryColor }} />
              {asString(c.address, "Venue details coming soon")}
            </p>
            {asString(c.directions) && (
              <p className="text-sm text-slate-600 whitespace-pre-line">
                {asString(c.directions)}
              </p>
            )}
          </div>
        </section>
      );
    }

    case "faqs": {
      const items = asArray<{ question?: string; answer?: string }>(c.items);
      return (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold" style={{ color: primaryColor }}>
            {asString(c.heading, "Frequently Asked Questions")}
          </h2>
          <div className="space-y-3">
            {items.map((faq, i) => (
              <div key={i} className="rounded-lg border bg-white/85 p-4 space-y-1">
                <p className="font-semibold text-slate-900">{faq.question}</p>
                <p className="text-sm text-slate-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case "contact": {
      return (
        <section className="space-y-3">
          <h2 className="text-2xl font-bold" style={{ color: primaryColor }}>
            {asString(c.heading, "Contact Organizer")}
          </h2>
          <div className="rounded-lg border bg-white/85 p-5 space-y-2 text-sm text-slate-700">
            {asString(c.note) && <p>{asString(c.note)}</p>}
            <div className="flex flex-wrap gap-4 pt-1">
              {asString(c.email) && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-4 w-4" style={{ color: primaryColor }} />
                  {asString(c.email)}
                </span>
              )}
              {asString(c.phone) && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-4 w-4" style={{ color: primaryColor }} />
                  {asString(c.phone)}
                </span>
              )}
            </div>
          </div>
        </section>
      );
    }
  }
}

export function LandingRenderer({
  event,
  config,
  mode,
  registrationSlot,
  immersiveHeroBg,
}: LandingRendererProps) {
  const primaryColor = config.theme?.primaryColor || "#2563eb";
  const backgroundColor = config.theme?.backgroundColor || "#ffffff";
  const fontFamily = config.theme?.fontFamily || "Inter, sans-serif";
  const visibleSections = (config.sections || []).filter((s) => s.visible);

  return (
    <div
      className="min-h-full text-slate-900"
      style={{ backgroundColor, fontFamily }}
    >
      <header
        className="relative overflow-hidden text-white py-14 px-6"
        style={{
          background: event.bannerUrl
            ? `linear-gradient(rgba(15,23,42,0.72), rgba(15,23,42,0.82)), url(${event.bannerUrl}) center/cover`
            : `linear-gradient(135deg, ${primaryColor}, #0f172a)`,
        }}
      >
        {immersiveHeroBg}
        <div className="relative z-10 mx-auto max-w-4xl space-y-4">
          <div className="flex items-center gap-3">
            {event.logoUrl && (
              <img
                src={event.logoUrl}
                alt={event.name}
                className="h-12 w-12 rounded-lg object-cover bg-white p-1"
              />
            )}
            {event.category && (
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium uppercase tracking-wider">
                {event.category}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
            {event.name}
          </h1>

          {event.description && (
            <p className="max-w-2xl text-sm sm:text-base text-white/90">
              {event.description}
            </p>
          )}

          <div className="flex flex-wrap gap-4 pt-2 text-xs sm:text-sm text-white/90">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {event.eventDate}
            </span>
            {(event.startTime || event.endTime) && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {event.startTime || ""}
                {event.endTime ? ` - ${event.endTime}` : ""}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              {event.mode === "ONLINE" ? (
                <Globe className="h-4 w-4" />
              ) : (
                <MapPin className="h-4 w-4" />
              )}
              {event.venue || event.mode}
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-12 space-y-12">
        {visibleSections.map((section) => (
          <SectionBlock
            key={section.id}
            section={section}
            primaryColor={primaryColor}
          />
        ))}

        <section id="register" className="pt-4 border-t">
          {registrationSlot ? (
            registrationSlot
          ) : (
            <div className="rounded-xl border-2 border-dashed p-8 text-center space-y-2 bg-slate-50/70">
              <p className="font-semibold text-slate-800">
                {mode === "preview"
                  ? "Registration Form Area"
                  : "Registration"}
              </p>
              <p className="text-sm text-slate-500">
                Attendees will pick their free ticket tier and submit your
                custom registration form here.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
