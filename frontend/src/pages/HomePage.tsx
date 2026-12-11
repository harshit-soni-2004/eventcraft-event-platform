import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { ArrowRight, CalendarDays, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AuroraBackground } from "@/components/ui/AuroraBackground";
import { LazyThreeBackground } from "@/components/three/ThreeCanvasWrapper";
import { TICKET_PRESETS } from "@/components/three/ticketPresets";

const HomeSections = lazy(() => import("@/components/home/HomeSections"));

export function HomePage() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [presetIdx, setPresetIdx] = useState(0);
  const [ticketHovered, setTicketHovered] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (ticketHovered) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const id = setInterval(() => {
      if (document.hidden) return;
      setPresetIdx((i) => (i + 1) % TICKET_PRESETS.length);
    }, 5000);
    return () => clearInterval(id);
  }, [ticketHovered]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
        {/* Floating Glass Navbar */}
        <header
          className={cn(
            "fixed top-0 left-0 right-0 z-40 transition-all duration-200",
            scrolled
              ? "border-b border-border/80 bg-background/85 text-foreground backdrop-blur-md shadow-sm"
              : "bg-transparent text-white"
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
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 via-rose-500 to-violet-600 text-white">
                <CalendarDays className="h-4 w-4" />
              </span>
              <span>EventCraft</span>
            </Link>

            <nav
              className={cn(
                "hidden md:flex items-center gap-6 text-sm font-medium",
                scrolled ? "text-muted-foreground" : "text-slate-300"
              )}
            >
              <a
                href="#features"
                className={cn("transition-colors", scrolled ? "hover:text-primary" : "hover:text-white")}
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className={cn("transition-colors", scrolled ? "hover:text-primary" : "hover:text-white")}
              >
                How it works
              </a>
              <a
                href="#faq"
                className={cn("transition-colors", scrolled ? "hover:text-primary" : "hover:text-white")}
              >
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
                      className={!scrolled ? "text-slate-100 hover:bg-white/10 hover:text-white" : undefined}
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

        {/* Hero Section: 3D Ticket over Calm Dark Navy Gradient & Faint Grid */}
        <section className="relative isolate overflow-hidden bg-[#0B1020] text-white pt-28 pb-16 sm:pt-32 sm:pb-24">
          <AuroraBackground
            intensity="hero"
            tintPrimary="239 84% 67%"
            tintSecondary="330 81% 60%"
          />

          {/* Soft warm indigo-to-magenta radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(60% 55% at 72% 45%, rgba(99, 102, 241, 0.22) 0%, rgba(236, 72, 153, 0.12) 45%, transparent 78%)",
            }}
          />

          {/* Faint architectural grid masked softly at edges */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-70"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
              maskImage: "radial-gradient(ellipse 85% 75% at 55% 45%, #000 35%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 85% 75% at 55% 45%, #000 35%, transparent 100%)",
            }}
          />

          <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <span className="inline-block rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-medium text-indigo-200">
                No-code Event Pages &amp; Registration
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
                Launch{" "}
                <span className="bg-gradient-to-r from-orange-500 via-rose-500 to-violet-500 bg-clip-text text-transparent">
                  unforgettable
                </span>{" "}
                events in minutes.
              </h1>

              <p className="mx-auto lg:mx-0 max-w-xl text-base sm:text-lg text-slate-300">
                Design custom landing pages, build dynamic registration forms,
                enforce free ticket capacity, and manage attendees from one unified
                workspace.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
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
                    className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                  >
                    Explore Features
                  </Button>
                </a>
              </div>

              <p className="inline-flex items-center justify-center lg:justify-start gap-2 text-xs text-slate-300">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Free for organizers. No payment gateway needed.
              </p>
            </div>

            <div className="lg:col-span-6 relative h-[280px] sm:h-[360px] lg:h-[460px] w-full">
              <LazyThreeBackground
                variant="heroTicket"
                preset={TICKET_PRESETS[presetIdx]}
                onHoverChange={setTicketHovered}
              />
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
