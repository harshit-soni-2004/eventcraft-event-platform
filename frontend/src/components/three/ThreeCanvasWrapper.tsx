import { lazy, Suspense } from "react";
import { useCanRender3D } from "./useWebGLSupport";

const HeroScene = lazy(() => import("./HeroScene"));
const AuthBackgroundScene = lazy(() => import("./AuthBackgroundScene"));
const ConfirmationScene = lazy(() => import("./ConfirmationScene"));

export function LazyThreeBackground({
  variant,
}: {
  variant: "hero" | "auth" | "confirmation";
}) {
  const canRender = useCanRender3D();
  if (!canRender) {
    return null;
  }

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <Suspense fallback={null}>
        {variant === "hero" && <HeroScene />}
        {variant === "auth" && <AuthBackgroundScene />}
        {variant === "confirmation" && <ConfirmationScene />}
      </Suspense>
    </div>
  );
}
