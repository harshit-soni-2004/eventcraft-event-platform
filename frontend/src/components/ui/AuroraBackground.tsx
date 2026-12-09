import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface AuroraBackgroundProps {
  intensity?: "hero" | "subtle";
  className?: string;
  tintPrimary?: string;
  tintSecondary?: string;
}

export function AuroraBackground({
  intensity = "hero",
  className,
  tintPrimary,
  tintSecondary,
}: AuroraBackgroundProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    let inView = true;
    const obs = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        setPaused(!inView || document.hidden);
      },
      { threshold: 0.02 }
    );
    obs.observe(el);

    const onVis = () => setPaused(!inView || document.hidden);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      obs.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (reduced || isTouch) return;

    let targetX = window.innerWidth * 0.65;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.07;
      currentY += (targetY - currentY) * 0.07;
      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${currentX - 250}px, ${currentY - 250}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const isHero = intensity === "hero";
  const playState = paused ? "paused" : "running";

  const primaryHsl = tintPrimary || "var(--primary)";
  const secondaryHsl = tintSecondary || "var(--accent-foreground)";

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-background transition-colors duration-700",
        className
      )}
      style={
        isHero
          ? {
              maskImage: "linear-gradient(to bottom, black 75%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, black 75%, transparent 100%)",
            }
          : undefined
      }
    >
      {/* Shifting Base Mesh Gradient */}
      <div
        className="aurora-animate absolute inset-0 opacity-60 dark:opacity-80"
        style={{
          backgroundImage:
            "radial-gradient(at 20% 25%, hsl(var(--primary) / 0.16), transparent 55%), radial-gradient(at 80% 70%, hsl(var(--accent-foreground) / 0.14), transparent 55%)",
          backgroundSize: "200% 200%",
          animation: "aurora-mesh 22s ease-in-out infinite",
          animationPlayState: playState,
        }}
      />

      {/* Drifting Aurora Blobs */}
      <div
        className={cn(
          "aurora-animate absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full blur-[95px] will-change-transform transition-all duration-700",
          "dark:mix-blend-screen",
          isHero ? "opacity-30 dark:opacity-50" : "opacity-15 dark:opacity-25"
        )}
        style={{
          background: `radial-gradient(circle, hsl(${primaryHsl} / 0.85), transparent 70%)`,
          animation: "aurora-drift-1 22s ease-in-out infinite alternate",
          animationPlayState: playState,
        }}
      />

      <div
        className={cn(
          "aurora-animate absolute top-1/4 -right-24 h-[460px] w-[460px] rounded-full blur-[110px] will-change-transform transition-all duration-700",
          "dark:mix-blend-screen",
          isHero ? "opacity-25 dark:opacity-45" : "opacity-15 dark:opacity-25"
        )}
        style={{
          background: `radial-gradient(circle, hsl(${secondaryHsl} / 0.75), transparent 70%)`,
          animation: "aurora-drift-2 26s ease-in-out infinite alternate",
          animationPlayState: playState,
        }}
      />

      <div
        className={cn(
          "aurora-animate absolute -bottom-24 left-1/3 h-[380px] w-[380px] rounded-full blur-[100px] will-change-transform",
          "dark:mix-blend-screen",
          isHero ? "opacity-20 dark:opacity-35" : "opacity-10 dark:opacity-20"
        )}
        style={{
          background: "radial-gradient(circle, hsl(var(--warning) / 0.65), transparent 70%)",
          animation: "aurora-drift-3 28s ease-in-out infinite alternate",
          animationPlayState: playState,
        }}
      />

      {/* Cursor-following soft spotlight */}
      <div
        ref={spotlightRef}
        className={cn(
          "hidden md:block absolute top-0 left-0 h-[500px] w-[500px] rounded-full blur-[80px] will-change-transform",
          isHero ? "opacity-20 dark:opacity-30" : "opacity-10 dark:opacity-15"
        )}
        style={{
          background: "radial-gradient(circle, hsl(var(--primary) / 0.55), transparent 70%)",
        }}
      />

      {/* Subtle SVG noise overlay (~4% opacity) */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
        <filter id="aurora-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#aurora-noise)" />
      </svg>
    </div>
  );
}
