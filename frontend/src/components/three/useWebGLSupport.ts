import { useEffect, useState } from "react";

export interface RenderCapabilities {
  canRender: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
}

export function useRenderCapabilities(): RenderCapabilities {
  const [caps, setCaps] = useState<RenderCapabilities>({
    canRender: false,
    reducedMotion: false,
    isMobile: false,
  });

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    const lowCores =
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 2;

    if (lowCores) {
      setCaps({ canRender: false, reducedMotion, isMobile });
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      setCaps({ canRender: Boolean(gl), reducedMotion, isMobile });
    } catch {
      setCaps({ canRender: false, reducedMotion, isMobile });
    }
  }, []);

  return caps;
}

export function useCanRender3D(): boolean {
  const { canRender, reducedMotion, isMobile } = useRenderCapabilities();
  return canRender && !reducedMotion && !isMobile;
}
