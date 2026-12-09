import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { ArrowRight, CalendarDays, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AuroraBackground } from "@/components/ui/AuroraBackground";
import { LazyThreeBackground } from "@/components/three/ThreeCanvasWrapper";
import { NIGHT_MODES, type EventNightMode } from "@/components/three/nightModes";

const HomeSections = lazy(() => import("@/components/home/HomeSections"));

export function HomePage() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [modeId, setModeId] = useState<EventNightMode>("concert");
  const [autoCycle, setAutoCycle] = useState(true);
  const [burstSignal, setBurstSignal] = useState({ seq: 0, ndcX: 0.45, ndcY: 0.1 });

  const activeMode = NIGHT_MODES.find((m) => m.id === modeId) ?? NIGHT_MODES[0];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Automatic intro confetti burst once after mount
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const t = setTimeout(() => {
      setBurstSignal({ seq: 1, ndcX: 0.45, ndcY: 0.15 });
    }, 900);
    return () => clearTimeout(t);
  }, []);

  // Auto-cycle modes every 8s until user interacts
  useEffect(() => {
    if (!autoCycle) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const id = setInterval(() => {
      if (document.hidden) return;
      setModeId((prev) => {
        const idx = NIGHT_MODES.findIndex((m) => m.id === prev);
        return NIGHT_MODES[(idx + 1) % NIGHT_MODES.length].id;
      });
    }, 8000);
    return () => clearInterval(id);
  }, [autoCycle]);

  function selectMode(id: EventNightMode) {
    setModeId(id);
    setAutoCycle(false);
    setBurstSignal((b) => ({ seq: b.seq + 1, ndcX: 0.45, ndcY: 0.15 }));
  }

  function handleHeroClick(e: React.MouseEvent<HTMLElement>) {
    if ((e.target as HTMLElement).closest("a, button")) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    setBurstSignal((b) => ({ seq: b.seq + 1, ndcX, ndcY }));
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
        {/* Floating Glass Navbar */}
        <header
          className={cn(
            "fixed top-0 left-0 right-0 z-40 transition-all duration-200",
            scrolled
              ? "border-b border-border/80 bg-background/85 backdrop-blur-md shadow-sm"
              : "bg-transparent"
          )}
        >
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
            <Link
              to="/"
              className={cn(
                "flex items-center gap-2 font-display font-bold text-lg",
                scrolled ? "text-foreground" : "text-white"
              )}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 via-fuchsia-600 to-amber-500 text-white">
                <CalendarDays className="h-4 w-4" />
              </span>
              <span>EventCraft</span>
            </Link>

            <nav
              className={cn(
                "hidden md:flex items-center gap-6 text-sm font-medium",
                scrolled ? "text-muted-foreground" : "text-slate-200"
              )}
            >
              <a href="#features" className="hover:text-primary transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="hover:text-primary transition-colors">
                How it works
              </a>
              <a href="#faq" className="hover:text-primary transition-colors">
                FAQ
              </a>
            </nav>

            <div className="flex items-center gap-2">
              <ThemeToggle compact />
              {user ? (
                <Link to="/dashboard">
                  <Button size="sm">Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(!scrolled && "text-white hover:bg-white/10 hover:text-white")}
                    >
                      Log in
                    </Button>
                  </Link>
                  <Link to="/signup">
                    <Button size="sm">Get started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Interactive Event Night Hero (stays dark in both themes) */}
        <section
          onClick={handleHeroClick}
          className="dark relative isolate overflow-hidden bg-[#070B16] text-white pt-28 pb-20 sm:pt-36 sm:pb-28 cursor-crosshair select-none"
        >
          <AuroraBackground
            intensity="hero"
            tintPrimary={activeMode.auroraPrimary}
            tintSecondary={activeMode.auroraSecondary}
            className="bg-[#070B16]"
          />

          {/* Full-bleed Event Night 3D Canvas */}
          <div className="absolute inset-0 z-0">
            <LazyThreeBackground
              variant="eventNight"
              mode={activeMode}
              burstSignal={burstSignal}
            />
          </div>

          <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-xl space-y-6 text-center md:text-left">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-medium text-amber-200 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                No-code Event Pages &amp; Registration
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
                Launch{" "}
                <span className="bg-gradient-to-r from-orange-400 via-rose-400 to-violet-400 bg-clip-text text-transparent">
                  unforgettable
                </span>{" "}
                events in minutes.
              </h1>

              <p className="text-base sm:text-lg text-slate-300">
                Design custom landing pages, build dynamic registration forms,
                enforce free ticket capacity, and manage attendees from one unified
                workspace.
              </p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
                <Link to={user ? "/dashboard" : "/signup"}>
                  <Button size="lg">
                    {user ? "Go to Dashboard" : "Start Hosting Free"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <a href="#features">
                  <Button
                    size="lg"
                    variant="outline"
                    className="bg-transparent text-white border-white/25 hover:bg-white/10 hover:text-white"
                  >
                    Explore Features
                  </Button>
                </a>
              </div>

              {/* Segmented Mode Switch */}
              <div className="pt-2 flex flex-col sm:flex-row items-center md:items-start gap-3">
                <div
                  role="group"
                  aria-label="Event night mode"
                  className="inline-flex rounded-full border border-white/15 bg-slate-950/70 p-1 backdrop-blur"
                >
                  {NIGHT_MODES.map((m) => {
                    const active = m.id === activeMode.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => selectMode(m.id)}
                        className={cn(
                          "rounded-full px-3.5 py-1 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
                          active
                            ? "bg-white text-slate-950 shadow-sm"
                            : "text-slate-300 hover:text-white"
                        )}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] text-slate-400 self-center">
                  Click anywhere for confetti
                </span>
              </div>

              <p className="inline-flex items-center justify-center md:justify-start gap-2 text-xs text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Free for organizers. No payment gateway needed.
              </p>
            </div>
          </div>
        </section>

        <Suspense fallback={<div className="py-24 text-center text-sm text-muted-foreground">Loading...</div>}>
          <HomeSections isLoggedIn={Boolean(user)} />
        </Suspense>
      </div>
    </MotionConfig>
  );
}
