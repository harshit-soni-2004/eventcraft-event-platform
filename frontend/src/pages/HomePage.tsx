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
import { HERO_CATEGORIES } from "@/components/three/heroPresets";

const HomeSections = lazy(() => import("@/components/home/HomeSections"));

export function HomePage() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState(HERO_CATEGORIES[0].id);
  const [autoCycle, setAutoCycle] = useState(true);
  const [heroHovered, setHeroHovered] = useState(false);

  const activeCategory =
    HERO_CATEGORIES.find((c) => c.id === activeId) ?? HERO_CATEGORIES[0];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!autoCycle || heroHovered) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const timer = setInterval(() => {
      if (document.hidden) return;
      setActiveId((prev) => {
        const idx = HERO_CATEGORIES.findIndex((c) => c.id === prev);
        return HERO_CATEGORIES[(idx + 1) % HERO_CATEGORIES.length].id;
      });
    }, 6000);
    return () => clearInterval(timer);
  }, [autoCycle, heroHovered]);

  function handleSelectCategory(id: string) {
    setActiveId(id);
    setAutoCycle(false);
  }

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
              className="flex items-center gap-2 font-display font-bold text-lg text-foreground"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
                <CalendarDays className="h-4 w-4" />
              </span>
              <span>EventCraft</span>
            </Link>

            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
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
                    <Button variant="ghost" size="sm">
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
        <section
          className="relative isolate overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24"
          onMouseEnter={() => setHeroHovered(true)}
          onMouseLeave={() => setHeroHovered(false)}
        >
          <AuroraBackground
            intensity="hero"
            tintPrimary={activeCategory.auroraPrimary}
            tintSecondary={activeCategory.auroraSecondary}
          />
          <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left relative z-10">
              <span className="inline-block rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-medium text-primary">
                No-code Event Pages &amp; Registration
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-foreground">
                Launch{" "}
                <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-500 bg-clip-text text-transparent">
                  unforgettable
                </span>{" "}
                events in minutes.
              </h1>

              <p className="mx-auto lg:mx-0 max-w-xl text-base sm:text-lg text-muted-foreground">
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
                  <Button size="lg" variant="outline">
                    Explore Features
                  </Button>
                </a>
              </div>

              {/* Category Switcher Chips */}
              <div
                className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-2"
                role="group"
                aria-label="Preview event category"
              >
                {HERO_CATEGORIES.map((cat) => {
                  const active = cat.id === activeCategory.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectCategory(cat.id)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-card/70 text-muted-foreground hover:text-foreground hover:border-primary/50"
                      )}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <p className="inline-flex items-center justify-center lg:justify-start gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Free for organizers. No payment gateway needed.
              </p>
            </div>

            {/* Full-Bleed 3D Ticket + 8-Card Arc Stage */}
            <div className="lg:col-span-6 relative h-[300px] sm:h-[380px] lg:h-[480px] w-full">
              <LazyThreeBackground
                variant="hero"
                activeCategory={activeCategory}
                onSelectCategory={handleSelectCategory}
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
