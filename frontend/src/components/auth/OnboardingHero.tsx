import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Sparkles, Ticket, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const SLIDES = [
  {
    title: "Concerts & nightlife at scale",
    subtitle: "Publish sleek event pages and manage free-entry passes without friction.",
    primaryGradient: "from-indigo-600/80 via-violet-700/70 to-slate-950",
    secondaryGradient: "from-fuchsia-600/70 via-purple-800/70 to-slate-950",
    primaryTag: "Live DJ Set",
    primaryTitle: "Midnight Boiler Room",
    primaryMeta: "412 / 500 Passes Claimed",
    floatingText: "Zero overselling under peak traffic",
  },
  {
    title: "Weddings & private gatherings",
    subtitle: "Curate beautiful guest-list pages with custom RSVP fields and QR passes.",
    primaryGradient: "from-amber-500/75 via-rose-600/70 to-slate-950",
    secondaryGradient: "from-rose-500/70 via-fuchsia-800/70 to-slate-950",
    primaryTag: "Celebration",
    primaryTitle: "Aarav & Meera Reception",
    primaryMeta: "180 Guests Confirmed",
    floatingText: "Custom RSVP & dietary fields built in",
  },
  {
    title: "Workshops, talks & meetups",
    subtitle: "Launch registration forms in minutes and export attendee CSVs in one click.",
    primaryGradient: "from-sky-500/75 via-indigo-700/70 to-slate-950",
    secondaryGradient: "from-emerald-500/65 via-teal-800/70 to-slate-950",
    primaryTag: "Community",
    primaryTitle: "Founders & Builders Summit",
    primaryMeta: "Free Admission · 3 Tiers",
    floatingText: "Instant QR pass & calendar invite",
  },
];

export function OnboardingHero() {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || paused) return;
    const id = setInterval(() => {
      setSlide((s) => (s + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(id);
  }, [paused]);

  const current = SLIDES[slide];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex h-full min-h-[560px] flex-col justify-between overflow-hidden rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-[#090d1f] via-[#13183b] to-[#0b1124] p-7 text-white shadow-2xl"
      role="region"
      aria-label="EventCraft product tour"
    >
      {/* Ambient glow pools */}
      <div
        className="pointer-events-none absolute -top-24 -left-20 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl"
        aria-hidden="true"
      />

      {/* Brand header */}
      <div className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-xs backdrop-blur-md shadow-sm">
        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-indigo-500 to-violet-600">
          <CalendarDays className="h-3 w-3 text-white" />
        </span>
        <span className="font-display font-bold tracking-tight">EventCraft</span>
        <span className="text-indigo-200/80">&middot; Event Platform</span>
      </div>

      {/* Photo Showcase Stage */}
      <div className="relative z-10 my-auto py-4">
        <div
          key={slide}
          className="hero-animate relative mx-auto max-w-[420px] [animation:hero-slide-in_0.45s_ease-out]"
        >
          {/* Main Gradient Card */}
          <div className="hero-animate relative w-[78%] overflow-hidden rounded-2xl border border-white/20 bg-slate-900 shadow-2xl [animation:glass-float_7s_ease-in-out_infinite]">
            <div className={cn("h-64 w-full bg-gradient-to-br relative", current.primaryGradient)}>
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
            <div className="absolute bottom-3.5 left-4 right-4 space-y-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-950">
                <Ticket className="h-3 w-3" />
                {current.primaryTag}
              </span>
              <p className="font-display text-base font-bold text-white">
                {current.primaryTitle}
              </p>
              <p className="flex items-center gap-1.5 text-[11px] text-slate-200">
                <Users className="h-3 w-3 text-emerald-400" />
                {current.primaryMeta}
              </p>
            </div>
          </div>

          {/* Secondary Overlapping Gradient Card */}
          <div className="hero-animate absolute -bottom-4 right-0 w-[48%] overflow-hidden rounded-2xl border border-white/25 bg-slate-900 shadow-2xl [animation:hero-float-reverse_6s_ease-in-out_infinite]">
            <div className={cn("h-36 w-full bg-gradient-to-br", current.secondaryGradient)} />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
            <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center gap-1 text-[10px] font-medium text-white/90">
              <MapPin className="h-3 w-3 text-amber-400 shrink-0" />
              <span className="truncate">Live on EventCraft</span>
            </div>
          </div>

          {/* Floating Glass Pill */}
          <div className="hero-animate mt-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.09] px-3.5 py-2 text-xs text-indigo-100 backdrop-blur-md shadow-lg">
            <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span>{current.floatingText}</span>
          </div>
        </div>
      </div>

      {/* Bottom caption + slide dots */}
      <div className="relative z-10 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            {current.title}
          </h2>
          <p className="text-xs text-slate-300 mt-1">{current.subtitle}</p>
        </div>

        <div className="flex items-center gap-2" role="group" aria-label="Onboarding slides">
          {SLIDES.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              aria-label={`Slide ${idx + 1}: ${s.title}`}
              aria-pressed={slide === idx}
              onClick={() => setSlide(idx)}
              className={cn(
                "h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400",
                slide === idx ? "w-6 bg-amber-400" : "w-2 bg-white/30 hover:bg-white/50"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
