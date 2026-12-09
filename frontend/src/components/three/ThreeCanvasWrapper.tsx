import { lazy, Suspense } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useRenderCapabilities } from "./useWebGLSupport";

const HeroScene = lazy(() => import("./HeroScene"));
const ConfirmationScene = lazy(() => import("./ConfirmationScene"));
const ImmersiveBackgroundScene = lazy(() => import("./ImmersiveBackgroundScene"));

type ThreeVariant =
  | { variant: "hero" }
  | { variant: "immersive"; primaryColor?: string }
  | {
      variant: "confirmation";
      eventName?: string;
      registrationCode?: string;
      accentColor?: string;
    };

export function LazyThreeBackground(props: ThreeVariant) {
  const { canRender, reducedMotion, isMobile } = useRenderCapabilities();
  const { resolvedTheme } = useTheme();

  if (!canRender) {
    return null;
  }

  if (props.variant !== "hero" && (reducedMotion || isMobile)) {
    return null;
  }

  return (
    <div className="h-full w-full" aria-hidden="true">
      <Suspense fallback={null}>
        {props.variant === "hero" && (
          <HeroScene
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
