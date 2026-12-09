import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Globe,
  Lock,
  ShieldCheck,
  Sparkles,
  Ticket,
  TrendingUp,
} from "lucide-react";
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
        className="pointer-events-none absolute top-1/3 -right-24 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl"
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

      {/* Stage */}
      <div className="relative z-10 my-auto py-5">
        {slide === 0 && (
          <div
            key="slide-0"
            className="hero-animate space-y-3.5 [animation:hero-slide-in_0.45s_ease-out]"
          >
            {/* Primary Glass Card */}
            <div className="hero-animate relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.09] p-5 backdrop-blur-xl shadow-xl [animation:glass-float_7s_ease-in-out_infinite]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-indigo-200">
                  TechFest 2027 &middot; Live Seats
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <TrendingUp className="h-3 w-3" />
                  +24.6%
                </span>
              </div>

              <div className="mt-2 flex items-end justify-between gap-4">
                <div>
                  <div className="font-display text-3xl font-extrabold tracking-tight">
                    412 <span className="text-lg font-semibold text-slate-400">/ 500</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-medium text-emerald-200">
                      412 Confirmed
                    </span>
                    <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 font-medium text-amber-200">
                      88 Remaining
                    </span>
                  </div>
                </div>

                {/* Mini Sparkline */}
                <svg viewBox="0 0 110 42" className="h-11 w-28 shrink-0">
                  <defs>
                    <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#818cf8" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M2,36 L20,30 L38,32 L56,20 L74,22 L92,10 L108,4 L108,42 L2,42 Z"
                    fill="url(#sparkFill)"
                  />
                  <polyline
                    points="2,36 20,30 38,32 56,20 74,22 92,10 108,4"
                    fill="none"
                    stroke="#a5b4fc"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="108" cy="4" r="3" fill="#fbbf24" />
                </svg>
              </div>

              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-indigo-400 via-violet-400 to-amber-400" />
              </div>
            </div>

            {/* Staggered Floating Registration Pills */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="hero-animate flex items-center justify-between rounded-xl border border-white/15 bg-white/[0.07] px-3.5 py-2.5 text-xs backdrop-blur-md shadow-lg [animation:hero-float-reverse_6s_ease-in-out_infinite]">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/25 text-indigo-200 border border-indigo-400/20">
                    <Ticket className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-semibold">Aisha Patel</p>
                    <p className="text-[11px] text-slate-300">VIP Pass &middot; 2m ago</p>
                  </div>
                </div>
                <span className="font-mono text-[11px] font-semibold text-emerald-300">
                  TF27-8K3QZ
                </span>
              </div>

              <div className="hero-animate flex items-center justify-between rounded-xl border border-white/15 bg-white/[0.07] px-3.5 py-2.5 text-xs backdrop-blur-md shadow-lg [animation:glass-float_6.5s_ease-in-out_0.6s_infinite]">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/25 text-amber-200 border border-amber-400/20">
                    <Ticket className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-semibold">Rahul Verma</p>
                    <p className="text-[11px] text-slate-300">Student &middot; Just now</p>
                  </div>
                </div>
                <span className="font-mono text-[11px] font-semibold text-emerald-300">
                  TF27-4M9PL
                </span>
              </div>
            </div>
          </div>
        )}

        {slide === 1 && (
          <div
            key="slide-1"
            className="hero-animate space-y-3.5 [animation:hero-slide-in_0.45s_ease-out]"
          >
            <div className="hero-animate rounded-2xl border border-white/15 bg-white/[0.09] p-5 backdrop-blur-xl shadow-xl space-y-4 [animation:glass-float_7s_ease-in-out_infinite]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-indigo-200">
                  Ticket Tier Breakdown
                </span>
                <span className="rounded-full border border-indigo-400/25 bg-indigo-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-100">
                  Free Tiers
                </span>
              </div>

              <div className="flex items-center gap-5">
                <div className="relative h-24 w-24 shrink-0">
                  <svg viewBox="0 0 100 100" className="h-24 w-24 -rotate-90">
                    <circle
                      cx="50"
                      cy="50"
                      r="38"
                      fill="none"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="12"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="38"
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray="106 240"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="38"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray="70 240"
                      strokeDashoffset="-110"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="38"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray="54 240"
                      strokeDashoffset="-184"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-base font-bold">500</span>
                    <span className="text-[9px] uppercase tracking-wider text-slate-400">
                      Seats
                    </span>
                  </div>
                </div>

                <div className="flex-1 space-y-2.5 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="flex items-center gap-1.5 text-slate-200">
                        <span className="h-2 w-2 rounded-full bg-indigo-500" />
                        General
                      </span>
                      <span className="font-semibold">45%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-[45%] rounded-full bg-indigo-500" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="flex items-center gap-1.5 text-slate-200">
                        <span className="h-2 w-2 rounded-full bg-amber-400" />
                        VIP Pass
                      </span>
                      <span className="font-semibold">30%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-[30%] rounded-full bg-amber-400" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="flex items-center gap-1.5 text-slate-200">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        Student
                      </span>
                      <span className="font-semibold">25%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-[25%] rounded-full bg-emerald-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <div className="hero-animate inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-2 text-xs text-indigo-100 backdrop-blur-md shadow-lg [animation:hero-float-reverse_6s_ease-in-out_infinite]">
                <Globe className="h-3.5 w-3.5 text-amber-400" />
                Live preview matches <span className="font-mono text-white">/event/techfest-2027</span>
              </div>
            </div>
          </div>
        )}

        {slide === 2 && (
          <div
            key="slide-2"
            className="hero-animate space-y-3.5 [animation:hero-slide-in_0.45s_ease-out]"
          >
            <div className="hero-animate rounded-2xl border border-white/15 bg-white/[0.09] p-5 backdrop-blur-xl shadow-xl space-y-3 [animation:glass-float_7s_ease-in-out_infinite]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-indigo-200">
                  Registration Form &amp; Capacity
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <Lock className="h-3 w-3" />
                  Row Locked
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {[
                  { label: "Full Name", meta: "Text · Required" },
                  { label: "Work Email", meta: "Unique per event" },
                  { label: "T-Shirt Size", meta: "Dropdown · 4 options" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5"
                  >
                    <div>
                      <p className="font-semibold text-white">{item.label}</p>
                      <p className="text-[11px] text-slate-300">{item.meta}</p>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  </div>
                ))}
              </div>
            </div>

            <div className="hero-animate inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-2 text-xs text-emerald-100 backdrop-blur-md shadow-lg [animation:hero-float-reverse_6s_ease-in-out_infinite]">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>
                <strong className="text-white">0 oversold seats</strong> under concurrent requests
              </span>
              <Sparkles className="h-3 w-3 text-amber-400" />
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
