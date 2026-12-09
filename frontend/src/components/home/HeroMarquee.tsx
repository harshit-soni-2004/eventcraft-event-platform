import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { CheckCircle2, Sparkles, Ticket, Users } from "lucide-react";

interface MarqueePhoto {
  id: string;
  label: string;
  src: string;
  aspect: "portrait" | "square";
  gradient: string;
}

const COL_A: MarqueePhoto[] = [
  {
    id: "concert",
    label: "Concerts",
    src: "/hero/concert.webp",
    aspect: "portrait",
    gradient: "from-rose-600 via-fuchsia-700 to-slate-950",
  },
  {
    id: "wedding",
    label: "Weddings",
    src: "/hero/wedding.webp",
    aspect: "square",
    gradient: "from-amber-500 via-orange-700 to-slate-950",
  },
  {
    id: "conference",
    label: "Conferences",
    src: "/hero/conference.webp",
    aspect: "portrait",
    gradient: "from-orange-500 via-rose-700 to-slate-950",
  },
  {
    id: "tradeshow",
    label: "Trade Shows",
    src: "/hero/tradeshow.webp",
    aspect: "square",
    gradient: "from-violet-600 via-indigo-800 to-slate-950",
  },
];

const COL_B: MarqueePhoto[] = [
  {
    id: "launch",
    label: "Product Launches",
    src: "/hero/launch.webp",
    aspect: "square",
    gradient: "from-fuchsia-600 via-purple-800 to-slate-950",
  },
  {
    id: "sports",
    label: "Sports & Runs",
    src: "/hero/sports.webp",
    aspect: "portrait",
    gradient: "from-emerald-500 via-teal-800 to-slate-950",
  },
  {
    id: "workshop",
    label: "Party & DJ",
    src: "/hero/workshop.webp",
    aspect: "portrait",
    gradient: "from-pink-600 via-rose-800 to-slate-950",
  },
  {
    id: "meetup",
    label: "Meetups",
    src: "/hero/meetup.webp",
    aspect: "square",
    gradient: "from-amber-500 via-red-700 to-slate-950",
  },
];

const LIVE_TOASTS = [
  "Aisha just registered · VIP",
  "Rahul just registered · Student Pass",
  "Maya just registered · General",
  "Liam just registered · VIP",
];

const TIERS = ["General", "Student", "VIP"] as const;

function MarqueeCard({ photo }: { photo: MarqueePhoto }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[20px] border border-white/10 bg-gradient-to-br ${photo.gradient} shadow-lg ${
        photo.aspect === "portrait" ? "aspect-[4/5]" : "aspect-square"
      }`}
    >
      {!imgFailed && (
        <img
          src={photo.src}
          alt={photo.label}
          loading="lazy"
          width={640}
          height={photo.aspect === "portrait" ? 800 : 640}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
      <span className="absolute bottom-3 left-3.5 rounded-full bg-slate-950/60 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm border border-white/10">
        {photo.label}
      </span>
    </div>
  );
}

export function HeroMarquee() {
  const [qrUrl, setQrUrl] = useState<string>("");
  const [toastIdx, setToastIdx] = useState(0);
  const [selectedTier, setSelectedTier] = useState<(typeof TIERS)[number]>("VIP");

  useEffect(() => {
    QRCode.toDataURL("TF27-8K3QZ", {
      width: 120,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then(setQrUrl)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const id = setInterval(() => {
      setToastIdx((i) => (i + 1) % LIVE_TOASTS.length);
    }, 4000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative w-full">
      {/* Warm spotlight glow behind marquee */}
      <div
        className="pointer-events-none absolute -inset-8 rounded-full opacity-55 dark:opacity-70 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(255,106,61,0.32) 0%, rgba(225,29,116,0.22) 45%, transparent 72%)",
        }}
        aria-hidden="true"
      />

      {/* Desktop: 2-Column Tilted Vertical Marquee */}
      <div
        className="group relative hidden md:block ml-auto w-full max-w-[620px] h-[580px] lg:h-[620px] overflow-hidden lg:translate-x-6"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)",
        }}
      >
        <div className="grid grid-cols-2 gap-4 px-12 -rotate-6 -skew-y-2 scale-[0.94]">
          <div className="space-y-4 marquee-animate group-hover:[animation-play-state:paused] [animation:marquee-up_44s_linear_infinite]">
            {[...COL_A, ...COL_A].map((photo, idx) => (
              <MarqueeCard key={`a-${photo.id}-${idx}`} photo={photo} />
            ))}
          </div>
          <div className="space-y-4 marquee-animate group-hover:[animation-play-state:paused] [animation:marquee-down_50s_linear_infinite]">
            {[...COL_B, ...COL_B].map((photo, idx) => (
              <MarqueeCard key={`b-${photo.id}-${idx}`} photo={photo} />
            ))}
          </div>
        </div>
      </div>

      {/* Mobile: Single Horizontal Marquee Row */}
      <div
        className="md:hidden relative w-full overflow-hidden py-2"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        }}
      >
        <div className="flex gap-3 w-max marquee-animate [animation:marquee-left_36s_linear_infinite]">
          {[...COL_A, ...COL_B, ...COL_A, ...COL_B].map((photo, idx) => (
            <div key={`m-${photo.id}-${idx}`} className="w-40 shrink-0">
              <MarqueeCard photo={photo} />
            </div>
          ))}
        </div>
      </div>

      {/* Floating Glass Product Cards */}
      {/* a) "You're in!" registration card */}
      <div
        className="marquee-animate hidden md:flex items-center gap-3.5 absolute top-8 left-2 lg:left-4 z-20 rounded-2xl border border-white/15 bg-slate-950/75 p-3.5 text-white shadow-2xl backdrop-blur-md [animation:glass-float_6s_ease-in-out_infinite]"
      >
        {qrUrl && (
          <img
            src={qrUrl}
            alt="Sample ticket QR code"
            width={56}
            height={56}
            className="h-14 w-14 rounded-lg bg-white p-1 shrink-0"
          />
        )}
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            You&apos;re in!
          </div>
          <p className="font-display text-sm font-bold">TechFest 2027</p>
          <p className="font-mono text-xs text-amber-300">TF27-8K3QZ</p>
        </div>
      </div>

      {/* b) Seats Pill */}
      <div
        className="marquee-animate absolute bottom-6 left-2 md:bottom-16 md:left-2 lg:left-4 z-20 rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2.5 text-white shadow-xl backdrop-blur-md [animation:glass-float_7s_ease-in-out_1s_infinite] min-w-[180px]"
      >
        <div className="flex items-center justify-between text-xs font-medium mb-1.5">
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-orange-400" />
            42 seats left
          </span>
          <span className="text-[11px] text-slate-300">84%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
          <div className="h-full w-[84%] rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-violet-500" />
        </div>
      </div>

      {/* c) Live Registration Toast */}
      <div
        className="marquee-animate absolute top-4 right-2 md:top-16 md:-right-4 z-20 rounded-full border border-white/15 bg-slate-950/80 px-3.5 py-1.5 text-xs text-white shadow-xl backdrop-blur-md flex items-center gap-2 [animation:glass-float_5.5s_ease-in-out_0.5s_infinite]"
      >
        <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
        <span className="truncate max-w-[210px]">{LIVE_TOASTS[toastIdx]}</span>
      </div>

      {/* d) Mini Ticket-Category Selector */}
      <div
        className="marquee-animate hidden md:flex items-center gap-1.5 absolute bottom-10 -right-4 z-20 rounded-xl border border-white/15 bg-slate-950/75 p-2 text-white shadow-xl backdrop-blur-md [animation:glass-float_6.5s_ease-in-out_1.5s_infinite]"
      >
        <Ticket className="h-3.5 w-3.5 text-rose-400 ml-1 mr-0.5 shrink-0" />
        {TIERS.map((tier) => (
          <button
            key={tier}
            type="button"
            onClick={() => setSelectedTier(tier)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
              selectedTier === tier
                ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white"
                : "text-slate-300 hover:bg-white/10"
            }`}
          >
            {tier}
          </button>
        ))}
      </div>
    </div>
  );
}
