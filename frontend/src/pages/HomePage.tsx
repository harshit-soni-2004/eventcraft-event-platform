import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { ArrowRight, CalendarDays, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LazyThreeBackground } from "@/components/three/ThreeCanvasWrapper";

const HomeSections = lazy(() => import("@/components/home/HomeSections"));

export function HomePage() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-background text-foreground">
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
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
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

        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white pt-28 pb-16 sm:pt-32 sm:pb-24">
          <div
            className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left relative z-10">
              <span className="inline-block rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-medium text-indigo-200">
                No-code Event Pages &amp; Registration
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                Launch{" "}
                <span className="bg-gradient-to-r from-indigo-400 via-violet-300 to-amber-300 bg-clip-text text-transparent">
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
                    className="bg-transparent text-white border-white/25 hover:bg-white/10 hover:text-white"
                  >
                    Explore Features
                  </Button>
                </a>
              </div>

              <p className="inline-flex items-center justify-center lg:justify-start gap-2 text-xs text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Free for organizers. No payment gateway needed.
              </p>
            </div>

            {/* Borderless 3D Ticket Stage */}
            <div className="lg:col-span-6 relative h-[260px] sm:h-[340px] lg:h-[420px] w-full">
              <div
                className="absolute inset-8 rounded-full bg-gradient-to-tr from-indigo-600/25 via-violet-500/20 to-amber-400/15 blur-3xl"
                aria-hidden="true"
              />
              <LazyThreeBackground variant="hero" />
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
