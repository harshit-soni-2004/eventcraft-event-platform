import { lazy, Suspense } from "react";
import { useRenderCapabilities } from "./useWebGLSupport";
import type { NightModeConfig } from "./nightModes";

const EventNightScene = lazy(() => import("./EventNightScene"));
const ConfirmationScene = lazy(() => import("./ConfirmationScene"));
const ImmersiveBackgroundScene = lazy(() => import("./ImmersiveBackgroundScene"));

type ThreeVariant =
  | {
      variant: "eventNight";
      mode: NightModeConfig;
      burstSignal: { seq: number; ndcX: number; ndcY: number };
    }
  | { variant: "immersive"; primaryColor?: string }
  | {
      variant: "confirmation";
      eventName?: string;
      registrationCode?: string;
      accentColor?: string;
    };

function StaticNightFallback({ mode }: { mode: NightModeConfig }) {
  return (
    <div className="relative h-full w-full overflow-hidden pointer-events-none">
      {/* Soft CSS beam gradients */}
      <div
        className="absolute -top-16 right-[14%] h-[420px] w-48 -rotate-12 blur-2xl opacity-30"
        style={{
          background: `linear-gradient(to bottom, ${mode.beamPrimary}, transparent)`,
        }}
      />
      <div
        className="absolute -top-16 right-[26%] h-[420px] w-40 rotate-12 blur-2xl opacity-25"
        style={{
          background: `linear-gradient(to bottom, ${mode.beamSecondary}, transparent)`,
        }}
      />
      {/* CSS disco-ball-style radial sphere */}
      <div
        className="hidden md:block absolute top-24 right-[16%] h-44 w-44 rounded-full border border-white/20 shadow-2xl"
        style={{
          background:
            "radial-gradient(circle at 35% 30%, #ffffff 0%, #94a3b8 35%, #1e293b 78%, #020617 100%)",
          boxShadow: `0 0 80px ${mode.beamPrimary}55`,
        }}
      />
    </div>
  );
}

export function LazyThreeBackground(props: ThreeVariant) {
  const { canRender, reducedMotion, isMobile } = useRenderCapabilities();

  if (props.variant === "eventNight") {
    if (!canRender || reducedMotion) {
      return <StaticNightFallback mode={props.mode} />;
    }
    return (
      <div className="h-full w-full pointer-events-none" aria-hidden="true">
        <Suspense fallback={null}>
          <EventNightScene
            mode={props.mode}
            isMobile={isMobile}
            burstSignal={props.burstSignal}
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
