import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { DUOTONE_SCENES, type DuotoneSceneConfig } from "./duotoneScenes";

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform float uMix;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec3 uShadow;
  uniform vec3 uMid;
  uniform vec3 uHighlight;
  uniform float uEnableFx;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float luma(vec3 c) {
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  void main() {
    // Slow Ken Burns zoom (1.0 -> 1.06 over 20s loop)
    float zoom = 1.0 + 0.06 * (0.5 - 0.5 * cos(uTime * 0.314));
    vec2 centerUv = (vUv - 0.5) / zoom + 0.5;

    // Sample base luminance for pseudo-depth parallax
    vec3 rawA = texture2D(uTexA, centerUv).rgb;
    vec3 rawB = texture2D(uTexB, centerUv).rgb;
    float wipe = smoothstep(0.0, 1.0, clamp(uMix * 1.35 - (vUv.x * 0.35), 0.0, 1.0));
    float baseLum = mix(luma(rawA), luma(rawB), wipe);

    vec2 parallaxUv = centerUv;
    if (uEnableFx > 0.5) {
      parallaxUv += uMouse * (baseLum - 0.35) * 0.016;
    }

    vec3 colA = texture2D(uTexA, clamp(parallaxUv, 0.001, 0.999)).rgb;
    vec3 colB = texture2D(uTexB, clamp(parallaxUv, 0.001, 0.999)).rgb;
    float lum = mix(luma(colA), luma(colB), wipe);

    // Contrast boost
    lum = clamp((lum - 0.5) * 1.28 + 0.5, 0.0, 1.0);

    // 3-stop duotone grade
    vec3 duo = lum < 0.5
      ? mix(uShadow, uMid, lum * 2.0)
      : mix(uMid, uHighlight, (lum - 0.5) * 2.0);

    // Subtle bloom pulse during scene wipe
    float transitionPulse = sin(uMix * 3.14159) * 0.12;
    duo += uHighlight * transitionPulse;

    // Heavy vignette (dark edges, slightly lifted center)
    float dist = distance(vUv, vec2(0.56, 0.48));
    float vig = smoothstep(0.92, 0.18, dist);
    duo *= mix(0.25, 1.08, vig);

    if (uEnableFx > 0.5) {
      // Animated film grain (~6%)
      float grain = (hash(vUv * 512.0 + fract(uTime * 17.3)) - 0.5) * 0.06;
      duo += grain;

      // Faint horizontal scanlines
      float scan = sin(vUv.y * 540.0) * 0.025;
      duo -= scan;
    }

    gl_FragColor = vec4(clamp(duo, 0.0, 1.0), 1.0);
  }
`;

function createFallbackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 144;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(160, 64, 10, 140, 72, 160);
  grad.addColorStop(0, "#d9b83c");
  grad.addColorStop(0.5, "#5b4a14");
  grad.addColorStop(1, "#0a0c08");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 144);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftAmberTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(251, 191, 36, 0.85)");
  grad.addColorStop(0.45, "rgba(251, 191, 36, 0.25)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function DuotonePhotoPlane({
  sceneIndex,
  isMobile,
}: {
  sceneIndex: number;
  isMobile: boolean;
}) {
  const { viewport } = useThree();
  const fallbackTex = useMemo(() => createFallbackTexture(), []);
  const texturesRef = useRef<Map<number, THREE.Texture>>(new Map());
  const loader = useMemo(() => new THREE.TextureLoader(), []);

  const [texA, setTexA] = useState<THREE.Texture>(fallbackTex);
  const [texB, setTexB] = useState<THREE.Texture>(fallbackTex);
  const mixRef = useRef(1);
  const prevIndexRef = useRef(sceneIndex);
  const mouseRef = useRef(new THREE.Vector2(0, 0));

  const scene: DuotoneSceneConfig = DUOTONE_SCENES[sceneIndex];

  const uniforms = useMemo(
    () => ({
      uTexA: { value: fallbackTex as THREE.Texture },
      uTexB: { value: fallbackTex as THREE.Texture },
      uMix: { value: 1 },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uShadow: { value: new THREE.Color(scene.shadowHex) },
      uMid: { value: new THREE.Color(scene.midHex) },
      uHighlight: { value: new THREE.Color(scene.highlightHex) },
      uEnableFx: { value: isMobile ? 0 : 1 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fallbackTex]
  );

  function loadSceneTexture(idx: number, onReady?: (t: THREE.Texture) => void) {
    const cached = texturesRef.current.get(idx);
    if (cached) {
      onReady?.(cached);
      return;
    }
    loader.load(
      DUOTONE_SCENES[idx].photo,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.minFilter = THREE.LinearFilter;
        t.magFilter = THREE.LinearFilter;
        texturesRef.current.set(idx, t);
        onReady?.(t);
      },
      undefined,
      () => {
        onReady?.(fallbackTex);
      }
    );
  }

  // Load initial & preload next scene
  useEffect(() => {
    loadSceneTexture(sceneIndex, (t) => {
      if (prevIndexRef.current === sceneIndex) {
        setTexA(t);
        setTexB(t);
      } else {
        setTexB(t);
      }
    });
    const nextIdx = (sceneIndex + 1) % DUOTONE_SCENES.length;
    const idleId = window.setTimeout(() => loadSceneTexture(nextIdx), 800);
    return () => window.clearTimeout(idleId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneIndex]);

  useEffect(() => {
    if (prevIndexRef.current !== sceneIndex) {
      setTexA(texB);
      loadSceneTexture(sceneIndex, (t) => setTexB(t));
      mixRef.current = 0;
      prevIndexRef.current = sceneIndex;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneIndex]);

  useEffect(() => {
    return () => {
      fallbackTex.dispose();
      texturesRef.current.forEach((t) => t.dispose());
      texturesRef.current.clear();
    };
  }, [fallbackTex]);

  const targetShadow = useMemo(() => new THREE.Color(scene.shadowHex), [scene.shadowHex]);
  const targetMid = useMemo(() => new THREE.Color(scene.midHex), [scene.midHex]);
  const targetHighlight = useMemo(() => new THREE.Color(scene.highlightHex), [scene.highlightHex]);

  useFrame(({ clock, pointer }, delta) => {
    uniforms.uTime.value = clock.getElapsedTime();
    uniforms.uTexA.value = texA;
    uniforms.uTexB.value = texB;
    uniforms.uEnableFx.value = isMobile ? 0 : 1;

    if (mixRef.current < 1) {
      mixRef.current = Math.min(1, mixRef.current + delta / 1.2);
    }
    uniforms.uMix.value = mixRef.current;

    mouseRef.current.x = THREE.MathUtils.lerp(mouseRef.current.x, pointer.x, 0.05);
    mouseRef.current.y = THREE.MathUtils.lerp(mouseRef.current.y, pointer.y, 0.05);
    uniforms.uMouse.value.copy(mouseRef.current);

    uniforms.uShadow.value.lerp(targetShadow, Math.min(1, delta * 3));
    uniforms.uMid.value.lerp(targetMid, Math.min(1, delta * 3));
    uniforms.uHighlight.value.lerp(targetHighlight, Math.min(1, delta * 3));
  });

  const planeW = Math.max(viewport.width * 1.45, 12);
  const planeH = Math.max(viewport.height * 1.45, 7);

  return (
    <mesh position={[0, 0, -3.5]}>
      <planeGeometry args={[planeW, planeH]} />
      <shaderMaterial
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

function RegistrationCandlesticks({
  sceneIndex,
  greenRatio,
  isMobile,
}: {
  sceneIndex: number;
  greenRatio: number;
  isMobile: boolean;
}) {
  const count = isMobile ? 10 : 22;
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const wickRef = useRef<THREE.InstancedMesh>(null);

  const bodyGeo = useMemo(() => new THREE.BoxGeometry(0.14, 1, 0.08), []);
  const wickGeo = useMemo(() => new THREE.BoxGeometry(0.025, 1.45, 0.04), []);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const growthRef = useRef(0);

  const bars = useMemo(() => {
    const green = new THREE.Color("#22C55E");
    const red = new THREE.Color("#EF4444");
    return Array.from({ length: count }, (_, i) => {
      const t = i / Math.max(1, count - 1);
      const x = -0.5 + t * 4.4;
      const baseY = -1.6 + t * 2.6;
      const z = -2.0 + (i % 4) * 0.5;
      const baseH = 0.25 + (i % 5) * 0.14 + t * 0.35;
      const isGreen = ((i * 7 + sceneIndex * 3) % 10) / 10 < greenRatio;
      return {
        x,
        baseY,
        z,
        baseH,
        phase: i * 1.3,
        color: isGreen ? green : red,
      };
    });
  }, [count, greenRatio, sceneIndex]);

  useEffect(() => {
    growthRef.current = 0;
  }, [sceneIndex]);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      wickGeo.dispose();
      mat.dispose();
    };
  }, [bodyGeo, wickGeo, mat]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }, delta) => {
    if (!bodyRef.current || !wickRef.current) return;
    const elapsed = clock.getElapsedTime();
    growthRef.current = Math.min(1, growthRef.current + delta * 1.15);
    const eased = 1 - Math.pow(1 - growthRef.current, 3);

    for (let i = 0; i < count; i++) {
      const b = bars[i];
      const walk = 1 + Math.sin(elapsed * 1.2 + b.phase) * 0.18;
      const h = Math.max(0.08, b.baseH * walk * eased);

      dummy.position.set(b.x, b.baseY + h * 0.5, b.z);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      bodyRef.current.setMatrixAt(i, dummy.matrix);
      bodyRef.current.setColorAt(i, b.color);

      dummy.position.set(b.x, b.baseY + h * 0.5, b.z);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      wickRef.current.setMatrixAt(i, dummy.matrix);
      wickRef.current.setColorAt(i, b.color);
    }
    bodyRef.current.instanceMatrix.needsUpdate = true;
    wickRef.current.instanceMatrix.needsUpdate = true;
    if (bodyRef.current.instanceColor) bodyRef.current.instanceColor.needsUpdate = true;
    if (wickRef.current.instanceColor) wickRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[bodyGeo, mat, count]} />
      <instancedMesh ref={wickRef} args={[wickGeo, mat, count]} />
    </group>
  );
}

function AmberAtmosphere({ isMobile }: { isMobile: boolean }) {
  const glowTex = useMemo(() => createSoftAmberTexture(), []);
  const spotRef = useRef<THREE.Mesh>(null);
  const dustRef = useRef<THREE.Points>(null);

  const dustCount = isMobile ? 0 : 40;
  const dustPos = useMemo(() => {
    const arr = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      arr[i * 3] = Math.sin(i * 19.3) * 4.2;
      arr[i * 3 + 1] = Math.cos(i * 37.1) * 2.4;
      arr[i * 3 + 2] = -0.5 - (i % 4) * 0.5;
    }
    return arr;
  }, [dustCount]);

  useEffect(() => () => glowTex.dispose(), [glowTex]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (spotRef.current) {
      spotRef.current.position.x = Math.sin(t * 0.22) * 2.4 + 0.8;
    }
    if (dustRef.current && dustCount > 0) {
      const attr = dustRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        let y = attr.getY(i) + delta * (0.12 + (i % 4) * 0.03);
        if (y > 2.4) y = -2.4;
        attr.setY(i, y);
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <>
      <mesh ref={spotRef} position={[1.0, 0.3, -2.5]}>
        <planeGeometry args={[5.5, 4.2]} />
        <meshBasicMaterial
          map={glowTex}
          transparent
          opacity={0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {dustCount > 0 && (
        <points ref={dustRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={dustCount} array={dustPos} itemSize={3} />
          </bufferGeometry>
          <pointsMaterial
            map={glowTex}
            size={0.09}
            color="#FBBF24"
            transparent
            opacity={0.55}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      )}

      {/* Faint perspective grid floor */}
      <gridHelper
        args={[18, 24, "#E0B93A", "#33391E"]}
        position={[0, -2.1, -1.5]}
        rotation={[0.04, 0, 0]}
      />
    </>
  );
}

function CameraRig() {
  const { camera } = useThree();
  useFrame(({ pointer }) => {
    const tx = THREE.MathUtils.clamp(pointer.x * 0.16, -0.2, 0.2);
    const ty = THREE.MathUtils.clamp(pointer.y * 0.1, -0.12, 0.12);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, tx, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, ty, 0.04);
  });
  return null;
}

export default function DuotoneHeroScene({
  sceneIndex,
  isMobile,
}: {
  sceneIndex: number;
  isMobile: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.02 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const frameloop = !inView || !tabVisible ? "demand" : "always";
  const scene = DUOTONE_SCENES[sceneIndex];

  return (
    <div ref={containerRef} className="h-full w-full">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={frameloop}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        gl={{ alpha: false, antialias: true }}
      >
        <color attach="background" args={["#07080C"]} />
        <CameraRig />
        <DuotonePhotoPlane sceneIndex={sceneIndex} isMobile={isMobile} />
        <RegistrationCandlesticks
          sceneIndex={sceneIndex}
          greenRatio={scene.greenRatio}
          isMobile={isMobile}
        />
        <AmberAtmosphere isMobile={isMobile} />
      </Canvas>
    </div>
  );
}
