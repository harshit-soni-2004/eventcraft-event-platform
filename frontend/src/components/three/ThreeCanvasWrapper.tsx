import { lazy, Suspense } from "react";
import { useRenderCapabilities } from "./useWebGLSupport";
import { DUOTONE_SCENES } from "./duotoneScenes";

const DuotoneHeroScene = lazy(() => import("./DuotoneHeroScene"));
const ConfirmationScene = lazy(() => import("./ConfirmationScene"));
const ImmersiveBackgroundScene = lazy(() => import("./ImmersiveBackgroundScene"));

type ThreeVariant =
  | {
      variant: "duotoneHero";
      sceneIndex: number;
    }
  | { variant: "immersive"; primaryColor?: string }
  | {
      variant: "confirmation";
      eventName?: string;
      registrationCode?: string;
      accentColor?: string;
    };

function StaticDuotoneFallback({ sceneIndex }: { sceneIndex: number }) {
  const scene = DUOTONE_SCENES[sceneIndex];
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#07080C] pointer-events-none">
      <img
        src={scene.photo}
        alt=""
        className="h-full w-full object-cover grayscale contrast-125 brightness-75"
      />
      <div
        className="absolute inset-0 mix-blend-multiply opacity-85"
        style={{
          background: `linear-gradient(135deg, ${scene.shadowHex} 0%, ${scene.midHex} 50%, ${scene.highlightHex} 100%)`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 60% 45%, transparent 25%, rgba(7,8,12,0.9) 92%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(224,185,58,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(224,185,58,0.2) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      {/* Static SVG candlestick bars */}
      <svg
        viewBox="0 0 400 200"
        className="absolute right-6 bottom-8 w-[55%] max-w-lg opacity-45"
      >
        {Array.from({ length: 14 }, (_, i) => {
          const x = 20 + i * 26;
          const h = 24 + ((i * 19) % 70) + i * 3;
          const y = 175 - h - i * 4;
          const isGreen = i % 4 !== 2;
          return (
            <g key={i}>
              <line
                x1={x + 5}
                y1={y - 10}
                x2={x + 5}
                y2={y + h + 10}
                stroke={isGreen ? "#22C55E" : "#EF4444"}
                strokeWidth="2"
              />
              <rect
                x={x}
                y={y}
                width="10"
                height={h}
                rx="2"
                fill={isGreen ? "#22C55E" : "#EF4444"}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function LazyThreeBackground(props: ThreeVariant) {
  const { canRender, reducedMotion, isMobile } = useRenderCapabilities();

  if (props.variant === "duotoneHero") {
    if (!canRender || reducedMotion) {
      return <StaticDuotoneFallback sceneIndex={props.sceneIndex} />;
    }
    return (
      <div className="h-full w-full pointer-events-none" aria-hidden="true">
        <Suspense fallback={<StaticDuotoneFallback sceneIndex={props.sceneIndex} />}>
          <DuotoneHeroScene sceneIndex={props.sceneIndex} isMobile={isMobile} />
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
