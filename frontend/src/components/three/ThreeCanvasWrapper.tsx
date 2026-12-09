import { lazy, Suspense } from "react";
import { useRenderCapabilities } from "./useWebGLSupport";
import type { TicketPreset } from "./ticketPresets";

const HeroTicketScene = lazy(() => import("./HeroTicketScene"));
const ConfirmationScene = lazy(() => import("./ConfirmationScene"));
const ImmersiveBackgroundScene = lazy(() => import("./ImmersiveBackgroundScene"));

type ThreeVariant =
  | {
      variant: "heroTicket";
      preset: TicketPreset;
      onHoverChange: (hovered: boolean) => void;
    }
  | { variant: "immersive"; primaryColor?: string }
  | {
      variant: "confirmation";
      eventName?: string;
      registrationCode?: string;
      accentColor?: string;
    };

function StaticTicketFallback({ preset }: { preset: TicketPreset }) {
  return (
    <div className="h-full w-full flex items-center justify-center p-4">
      <div
        className="w-full max-w-md rounded-2xl p-6 text-white shadow-2xl border border-white/20 transition-transform duration-300 hover:[transform:perspective(800px)_rotateX(-4deg)_rotateY(8deg)]"
        style={{
          background:
            "linear-gradient(135deg, #312e81 0%, #4f46e5 55%, #be185d 100%)",
        }}
      >
        <p className="text-[11px] font-bold tracking-widest uppercase text-indigo-200">
          EVENTCRAFT
        </p>
        <p className="mt-2 font-display text-2xl sm:text-3xl font-extrabold">
          {preset.title}
        </p>
        <p className="mt-1 text-xs text-indigo-100">
          {preset.dateLine} &middot; {preset.venueLine}
        </p>
        <div className="mt-5 flex items-center justify-between border-t border-dashed border-white/30 pt-3 text-xs font-mono">
          <span className="rounded-full bg-amber-400 px-3 py-0.5 font-sans font-bold text-slate-950">
            FREE ENTRY · ADMIT ONE
          </span>
          <span>{preset.code}</span>
        </div>
      </div>
    </div>
  );
}

export function LazyThreeBackground(props: ThreeVariant) {
  const { canRender, reducedMotion, isMobile } = useRenderCapabilities();

  if (props.variant === "heroTicket") {
    if (!canRender || reducedMotion) {
      return <StaticTicketFallback preset={props.preset} />;
    }
    return (
      <div className="h-full w-full" aria-hidden="true">
        <Suspense fallback={null}>
          <HeroTicketScene
            preset={props.preset}
            isMobile={isMobile}
            onHoverChange={props.onHoverChange}
          />
        </Suspense>
      </div>
    );
  }

  if (!canRender || reducedMotion || isMobile) {
    return null;
  }

  return (
    <div className="h-full w-full" aria-hidden="true">
      <Suspense fallback={null}>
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
