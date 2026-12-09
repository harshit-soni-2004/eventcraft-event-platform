import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import QRCode from "qrcode";
import { ArrowRight, CalendarDays } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LazyThreeBackground } from "@/components/three/ThreeCanvasWrapper";
import { DUOTONE_SCENES } from "@/components/three/duotoneScenes";

const HomeSections = lazy(() => import("@/components/home/HomeSections"));

export function HomePage() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [progress, setProgress] = useState(0);
  const [regCounter, setRegCounter] = useState(1);
  const [qrUrl, setQrUrl] = useState("");

  const activeScene = DUOTONE_SCENES[sceneIdx];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    QRCode.toDataURL(activeScene.ticketCode, {
      width: 96,
      margin: 1,
      color: { dark: "#07080C", light: "#ffffff" },
    })
      .then(setQrUrl)
      .catch(() => {});
  }, [activeScene.ticketCode]);

  // 7-second scene auto-advance with progress bar
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || hovered) return;

    const tick = setInterval(() => {
      if (document.hidden) return;
      setProgress((p) => {
        if (p >= 100) {
          setSceneIdx((idx) => (idx + 1) % DUOTONE_SCENES.length);
          setRegCounter((c) => c + 1);
          return 0;
        }
        return p + 100 / 70; // 70 ticks * 100ms = 7s
      });
    }, 100);
    return () => clearInterval(tick);
  }, [hovered]);

  function jumpToScene(idx: number) {
    setSceneIdx(idx);
    setProgress(0);
    setRegCounter((c) => c + 1);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
        {/* Floating Navbar */}
        <header
          className={cn(
            "fixed top-0 left-0 right-0 z-40 transition-all duration-200",
            scrolled
              ? "border-b border-border/80 bg-background/90 backdrop-blur-md shadow-sm"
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
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 text-[#07080C]">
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
              <a href="#features" className="hover:text-amber-400 transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="hover:text-amber-400 transition-colors">
                How it works
              </a>
              <a href="#faq" className="hover:text-amber-400 transition-colors">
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
                    <Button size="sm" className="bg-amber-400 text-[#07080C] hover:bg-amber-300 font-semibold">
                      Get started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Cinematic Duotone Hero (always dark) */}
        <section
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="relative isolate min-h-[600px] sm:min-h-[660px] flex items-center overflow-hidden bg-[#07080C] text-white pt-24 pb-20"
        >
          {/* Full-bleed Duotone 3D Canvas */}
          <div className="absolute inset-0 z-0">
            <LazyThreeBackground variant="duotoneHero" sceneIndex={sceneIdx} />
          </div>

          {/* Left-to-transparent dark gradient scrim for AA headline contrast */}
          <div
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                "linear-gradient(90deg, rgba(7,8,12,0.92) 0%, rgba(7,8,12,0.72) 48%, rgba(7,8,12,0.18) 100%)",
            }}
            aria-hidden="true"
          />

          <div className="relative z-20 mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="max-w-[720px] space-y-5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="h-2 w-2 rounded-full bg-emerald-500/70" />
                  <span className="h-2 w-2 rounded-full bg-emerald-500/40" />
                </span>
                <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                  {activeScene.label} &middot; Live Platform
                </span>
              </div>

              <h1
                key={activeScene.id}
                className="uppercase tracking-[-0.5px] leading-[1.05] text-white font-extrabold"
                style={{
                  fontFamily: "'Montserrat', 'Plus Jakarta Sans', sans-serif",
                  fontSize: "clamp(36px, 5.2vw, 76px)",
                }}
              >
                {activeScene.headline}
              </h1>

              <p
                className="text-xl sm:text-2xl font-bold text-[#FBBF24]"
                style={{ fontFamily: "'Montserrat', sans-serif" }}
              >
                {activeScene.accentLine}
              </p>

              <p className="max-w-xl text-sm sm:text-base text-[#C9CCD6]">
                Build no-code event landing pages, custom registration forms, and
                transactional free-ticket capacity—ready to publish in minutes.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to={user ? "/dashboard" : "/signup"}>
                  <Button
                    size="lg"
                    className="bg-[#FBBF24] text-[#07080C] hover:bg-amber-300 font-bold"
                  >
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
            </div>
          </div>

          {/* Bottom-left Scene Dot Indicators + Progress Line */}
          <div className="absolute bottom-6 left-4 sm:left-8 z-20 flex flex-col gap-2">
            <div className="flex items-center gap-2" role="group" aria-label="Hero scenes">
              {DUOTONE_SCENES.map((s, idx) => {
                const active = idx === sceneIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Show ${s.label} scene`}
                    aria-pressed={active}
                    onClick={() => jumpToScene(idx)}
                    className={cn(
                      "h-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400",
                      active ? "w-7 bg-[#FBBF24]" : "w-2.5 bg-white/35 hover:bg-white/60"
                    )}
                  />
                );
              })}
            </div>
            <div className="h-0.5 w-36 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full bg-[#FBBF24] transition-[width] duration-100 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Lower-right Small Glass Ticket Accent + Live Counter (desktop only) */}
          <div className="hidden lg:flex flex-col items-end gap-2 absolute bottom-6 right-8 z-20">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-[#07080C]/80 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              +{regCounter} registered
            </span>

            <div className="w-[210px] rounded-xl border border-white/15 bg-[#07080C]/80 p-3 backdrop-blur-md shadow-xl flex items-center gap-3 transition-transform duration-300 hover:[transform:perspective(600px)_rotateX(-4deg)_rotateY(-6deg)]">
              {qrUrl && (
                <img
                  src={qrUrl}
                  alt="Sample ticket QR"
                  width={48}
                  height={48}
                  className="h-12 w-12 rounded bg-white p-0.5 shrink-0"
                />
              )}
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-amber-400 font-semibold">
                  {activeScene.label}
                </p>
                <p className="truncate text-xs font-bold text-white">
                  {activeScene.eventTitle}
                </p>
                <p className="font-mono text-[10px] text-slate-300">
                  {activeScene.ticketCode}
                </p>
              </div>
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
