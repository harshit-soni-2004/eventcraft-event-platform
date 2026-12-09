import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, Lock, Sparkles, Ticket, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

const SLIDES = [
  {
    title: "Live registration flow",
    subtitle: "Track free ticket claims, seat capacity, and attendee sign-ups in real time.",
  },
  {
    title: "Ticket tiers & page builder",
    subtitle: "Compose no-code landing pages and multiple ticket categories with ease.",
  },
  {
    title: "Zero-oversell capacity lock",
    subtitle: "Transactional row locking and dual client-server form validation built in.",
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

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex h-full min-h-[540px] flex-col justify-between overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-slate-950 via-indigo-950/90 to-slate-900 p-7 text-white shadow-xl"
      role="region"
      aria-label="EventCraft product tour"
    >
      {/* Ambient glow pools */}
      <div
        className="pointer-events-none absolute -top-20 -left-20 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl"
        aria-hidden="true"
      />

      {/* Brand header */}
      <div className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs backdrop-blur-md">
        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-indigo-500 to-violet-600">
          <CalendarDays className="h-3 w-3 text-white" />
        </span>
        <span className="font-display font-bold">EventCraft</span>
        <span className="text-indigo-200/80">&middot; Event Platform</span>
      </div>

      {/* Stage */}
      <div className="relative z-10 my-auto py-6">
        {slide === 0 && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-5 backdrop-blur-md shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-indigo-200">
                  TechFest 2027 &middot; Live Seats
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <TrendingUp className="h-3 w-3" />
                  +24.6%
                </span>
              </div>
              <div className="font-display text-3xl font-extrabold">412 / 500</div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-emerald-200">
                  412 Confirmed
                </span>
                <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-amber-200">
                  88 Remaining
                </span>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-xs backdrop-blur">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/25 text-indigo-200">
                    <Ticket className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="font-semibold">Aisha Patel</p>
                    <p className="text-[11px] text-slate-300">VIP Pass</p>
                  </div>
                </div>
                <span className="font-mono text-emerald-300">TF27-8K3QZ</span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-xs backdrop-blur">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/25 text-amber-200">
                    <Ticket className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="font-semibold">Rahul Verma</p>
                    <p className="text-[11px] text-slate-300">Student Pass</p>
                  </div>
                </div>
                <span className="font-mono text-emerald-300">TF27-4M9PL</span>
              </div>
            </div>
          </div>
        )}

        {slide === 1 && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-5 backdrop-blur-md shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-indigo-200">
                  Ticket Tier Breakdown
                </span>
                <span className="rounded-full bg-indigo-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-200">
                  Free Tiers
                </span>
              </div>

              <div className="flex items-center gap-5">
                <svg viewBox="0 0 100 100" className="h-24 w-24 shrink-0">
                  <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="12" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#6366f1" strokeWidth="12" strokeDasharray="108 240" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#f59e0b" strokeWidth="12" strokeDasharray="72 240" strokeDashoffset="-108" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#10b981" strokeWidth="12" strokeDasharray="60 240" strokeDashoffset="-180" />
                </svg>
                <div className="flex-1 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-200">General Admission</span>
                    <span className="font-semibold">45%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-200">VIP Pass</span>
                    <span className="font-semibold">30%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-200">Student Pass</span>
                    <span className="font-semibold">25%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-2 text-xs text-indigo-100 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Live preview matches public <span className="font-mono">/event/slug</span>
            </div>
          </div>
        )}

        {slide === 2 && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-5 backdrop-blur-md shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-indigo-200">
                  Registration Form &amp; Capacity
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <Lock className="h-3 w-3" />
                  Row Locked
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {["Full Name (Required Text)", "Work Email (Duplicate Protected)", "T-Shirt Size (Dropdown)"].map(
                  (item) => (
                    <div
                      key={item}
                      className="flex items-center justify-between rounded-lg bg-white/[0.06] px-3 py-2"
                    >
                      <span>{item}</span>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom caption + slide dots */}
      <div className="relative z-10 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            {SLIDES[slide].title}
          </h2>
          <p className="text-xs text-slate-300 mt-1">{SLIDES[slide].subtitle}</p>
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
                "h-2 rounded-full transition-all",
                slide === idx ? "w-6 bg-amber-400" : "w-2 bg-white/30 hover:bg-white/50"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
