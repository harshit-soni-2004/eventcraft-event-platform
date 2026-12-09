import { useEffect, useRef, useState } from "react";

interface MosaicTile {
  src: string;
  aspect: "4/5" | "1/1" | "5/4";
  crop: string;
  eager?: boolean;
}

const COL_1: MosaicTile[] = [
  { src: "/hero/concert-confetti.webp", aspect: "4/5", crop: "object-center", eager: true },
  { src: "/hero/wedding-lanterns.webp", aspect: "1/1", crop: "object-bottom", eager: true },
  { src: "/hero/dj-sunset.webp", aspect: "5/4", crop: "object-top" },
  { src: "/hero/party-discoball.webp", aspect: "4/5", crop: "object-center" },
  { src: "/hero/launch-orange.webp", aspect: "1/1", crop: "object-bottom" },
];

const COL_2: MosaicTile[] = [
  { src: "/hero/launch-orange.webp", aspect: "4/5", crop: "object-center", eager: true },
  { src: "/hero/dj-blue.webp", aspect: "5/4", crop: "object-center", eager: true },
  { src: "/hero/decor-lanterns.webp", aspect: "1/1", crop: "object-top" },
  { src: "/hero/dj-turntables.webp", aspect: "4/5", crop: "object-center" },
  { src: "/hero/concert-confetti.webp", aspect: "1/1", crop: "object-top" },
];

const COL_3: MosaicTile[] = [
  { src: "/hero/dj-sunset.webp", aspect: "4/5", crop: "object-center" },
  { src: "/hero/party-discoball.webp", aspect: "1/1", crop: "object-center" },
  { src: "/hero/wedding-lanterns.webp", aspect: "5/4", crop: "object-top" },
  { src: "/hero/dj-turntables.webp", aspect: "1/1", crop: "object-center" },
  { src: "/hero/decor-lanterns.webp", aspect: "4/5", crop: "object-bottom" },
];

function Tile({
  tile,
  cursor,
}: {
  tile: MosaicTile;
  cursor: { x: number; y: number } | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    if (!cursor || !ref.current) {
      setLit(false);
      return;
    }
    const r = ref.current.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dist = Math.hypot(cursor.x - cx, cursor.y - cy);
    setLit(dist < 160);
  }, [cursor]);

  const aspectClass =
    tile.aspect === "4/5"
      ? "aspect-[4/5]"
      : tile.aspect === "5/4"
        ? "aspect-[5/4]"
        : "aspect-square";

  return (
    <div
      ref={ref}
      className={`relative w-full overflow-hidden rounded-[14px] border border-white/[0.08] bg-slate-900 ${aspectClass}`}
    >
      <img
        src={tile.src}
        alt=""
        width={320}
        height={400}
        loading={tile.eager ? "eager" : "lazy"}
        decoding="async"
        className={`h-full w-full object-cover ${tile.crop} transition-[filter] duration-300 ${
          lit
            ? "brightness-[0.7] saturate-100 blur-[0.5px]"
            : "brightness-[0.4] saturate-[0.9] blur-[1px]"
        }`}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-25 mix-blend-soft-light"
        style={{
          background: "linear-gradient(135deg, #FF6A3D 0%, #E11D74 100%)",
        }}
      />
    </div>
  );
}

export function MosaicBackground({
  mouseOffset,
}: {
  mouseOffset: { x: number; y: number };
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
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

    const onMove = (e: MouseEvent) => setCursor({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const playState = paused ? "paused" : "running";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 left-0 md:left-[38%] overflow-hidden opacity-55 md:opacity-100"
      style={{
        maskImage:
          "radial-gradient(ellipse 75% 75% at 58% 50%, black 32%, transparent 92%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 75% 75% at 58% 50%, black 32%, transparent 92%)",
      }}
    >
      <div
        className="h-full w-full grid grid-cols-2 md:grid-cols-3 gap-1.5 -rotate-8 scale-[1.15] transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${-mouseOffset.x * 12}px, ${-mouseOffset.y * 8}px, 0) rotate(-8deg) scale(1.15)`,
        }}
      >
        <div
          className="space-y-1.5 marquee-animate"
          style={{
            animation: "marquee-up 64s linear infinite",
            animationPlayState: playState,
          }}
        >
          {[...COL_1, ...COL_1].map((t, i) => (
            <Tile key={`c1-${i}`} tile={t} cursor={cursor} />
          ))}
        </div>

        <div
          className="space-y-1.5 marquee-animate"
          style={{
            animation: "marquee-down 72s linear infinite",
            animationPlayState: playState,
          }}
        >
          {[...COL_2, ...COL_2].map((t, i) => (
            <Tile key={`c2-${i}`} tile={t} cursor={cursor} />
          ))}
        </div>

        <div
          className="hidden md:block space-y-1.5 marquee-animate"
          style={{
            animation: "marquee-up 68s linear infinite",
            animationPlayState: playState,
          }}
        >
          {[...COL_3, ...COL_3].map((t, i) => (
            <Tile key={`c3-${i}`} tile={t} cursor={cursor} />
          ))}
        </div>
      </div>
    </div>
  );
}
