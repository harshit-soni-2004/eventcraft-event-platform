import { lazy, Suspense } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useRenderCapabilities } from "./useWebGLSupport";
import { HERO_CATEGORIES, type HeroCategoryPreset } from "./heroPresets";

const HeroScene = lazy(() => import("./HeroScene"));
const ConfirmationScene = lazy(() => import("./ConfirmationScene"));
const ImmersiveBackgroundScene = lazy(() => import("./ImmersiveBackgroundScene"));

type ThreeVariant =
  | {
      variant: "hero";
      activeCategory: HeroCategoryPreset;
      onSelectCategory: (id: string) => void;
    }
  | { variant: "immersive"; primaryColor?: string }
  | {
      variant: "confirmation";
      eventName?: string;
      registrationCode?: string;
      accentColor?: string;
    };

function StaticHeroFallback({
  activeCategory,
  onSelectCategory,
}: {
  activeCategory: HeroCategoryPreset;
  onSelectCategory: (id: string) => void;
}) {
  return (
    <div className="relative h-full w-full flex flex-col items-center justify-center gap-4 p-4">
      <div
        className="w-full max-w-sm rounded-2xl p-5 text-white shadow-xl border border-white/20"
        style={{
          background: `linear-gradient(135deg, ${activeCategory.keyColor}, ${activeCategory.rimColor})`,
        }}
      >
        <p className="text-[11px] font-bold tracking-widest uppercase opacity-80">
          EVENTCRAFT · {activeCategory.label}
        </p>
        <p className="mt-2 font-display text-2xl font-extrabold">
          {activeCategory.ticketTitle}
        </p>
        <p className="mt-1 text-xs opacity-90">
          {activeCategory.ticketDate} &middot; {activeCategory.ticketVenue}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-dashed border-white/30 pt-3 text-xs font-mono">
          <span className="rounded-full bg-amber-400 px-2.5 py-0.5 font-sans font-bold text-slate-950">
            FREE ENTRY
          </span>
          <span>{activeCategory.ticketCode}</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 w-full max-w-sm">
        {HERO_CATEGORIES.slice(0, 4).map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className="rounded-lg border border-border bg-card/80 px-2 py-1.5 text-[11px] font-medium text-foreground hover:border-primary"
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function LazyThreeBackground(props: ThreeVariant) {
  const { canRender, reducedMotion, isMobile } = useRenderCapabilities();
  const { resolvedTheme } = useTheme();

  if (props.variant === "hero" && (!canRender || reducedMotion)) {
    return (
      <StaticHeroFallback
        activeCategory={props.activeCategory}
        onSelectCategory={props.onSelectCategory}
      />
    );
  }

  if (!canRender || (props.variant !== "hero" && (reducedMotion || isMobile))) {
    return null;
  }

  return (
    <div className="h-full w-full" aria-hidden="true">
      <Suspense fallback={null}>
        {props.variant === "hero" && (
          <HeroScene
            activeCategory={props.activeCategory}
            onSelectCategory={props.onSelectCategory}
            isDark={resolvedTheme === "dark"}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
        )}
        {props.variant === "immersive" && (
          <ImmersiveBackgroundScene primaryColor={props.primaryColor} />
        )}
        {props.variant === "confirmation" && (
          <ConfirmationScene
            eventName={props.eventName}
            registrationCode={props.registrationCode}
            accentColor={props.accentColor}
          />
        )}
      </Suspense>
    </div>
  );
}
