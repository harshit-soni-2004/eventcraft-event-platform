import { lazy, Suspense } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useCanRender3D } from "./useWebGLSupport";

const HeroScene = lazy(() => import("./HeroScene"));
const AuthBackgroundScene = lazy(() => import("./AuthBackgroundScene"));
const ConfirmationScene = lazy(() => import("./ConfirmationScene"));
const ImmersiveBackgroundScene = lazy(() => import("./ImmersiveBackgroundScene"));

type ThreeVariant =
  | { variant: "hero" }
  | { variant: "auth" }
  | { variant: "immersive"; primaryColor?: string }
  | {
      variant: "confirmation";
      eventName?: string;
      registrationCode?: string;
      accentColor?: string;
    };

export function LazyThreeBackground(props: ThreeVariant) {
  const canRender = useCanRender3D();
  const { resolvedTheme } = useTheme();
  if (!canRender) {
    return null;
  }

  return (
    <div
      className="h-full w-full pointer-events-none"
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        {props.variant === "hero" && <HeroScene isDark={resolvedTheme === "dark"} />}
        {props.variant === "auth" && <AuthBackgroundScene />}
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
