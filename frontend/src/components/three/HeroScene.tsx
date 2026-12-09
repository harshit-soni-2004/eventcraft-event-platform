import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import * as THREE from "three";
import { TicketMesh } from "./TicketMesh";
import {
  HERO_CATEGORIES,
  type HeroCategoryPreset,
  type ParticleKind,
} from "./heroPresets";

const BASE_ROT_X = THREE.MathUtils.degToRad(-8);
const BASE_ROT_Y = THREE.MathUtils.degToRad(14);
const BASE_ROT_Z = THREE.MathUtils.degToRad(4);
const MAX_TILT = THREE.MathUtils.degToRad(10);

function createRoundedCardGeometry(w = 0.85, h = 1.06, r = 0.08) {
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  const geo = new THREE.ShapeGeometry(shape, 12);
  // Normalize UVs to [0, 1]
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (pos.getX(i) + hw) / w;
    uvs[i * 2 + 1] = (pos.getY(i) + hh) / h;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return geo;
}

function drawCardCanvas(
  preset: HeroCategoryPreset,
  img?: HTMLImageElement
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  if (img) {
    const scale = Math.max(512 / img.width, 640 / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (512 - dw) / 2, (640 - dh) / 2, dw, dh);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 512, 640);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(0.55, preset.keyColor);
    grad.addColorStop(1, "#090d16");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 640);

    // Subtle decorative rings on placeholder
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 250, 120, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(256, 250, 72, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Dark bottom gradient overlay for readability
  const overlay = ctx.createLinearGradient(0, 320, 0, 640);
  overlay.addColorStop(0, "rgba(9, 13, 22, 0)");
  overlay.addColorStop(0.6, "rgba(9, 13, 22, 0.72)");
  overlay.addColorStop(1, "rgba(9, 13, 22, 0.94)");
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 320, 512, 320);

  // Category chip + label
  ctx.fillStyle = preset.keyColor;
  ctx.beginPath();
  ctx.roundRect(36, 496, 18, 18, 9);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 34px 'Plus Jakarta Sans', Inter, sans-serif";
  ctx.fillText(preset.label, 68, 516);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "500 22px Inter, sans-serif";
  ctx.fillText(preset.ticketTitle, 36, 562);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFeatheredShaftTexture(colorHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 80, 12, 128, 260, 240);
  grad.addColorStop(0, colorHex);
  grad.addColorStop(0.45, `${colorHex}44`);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function SoftLightShafts({
  keyColor,
  rimColor,
  isDark,
}: {
  keyColor: string;
  rimColor: string;
  isDark: boolean;
}) {
  const tex1 = useMemo(() => createFeatheredShaftTexture(keyColor), [keyColor]);
  const tex2 = useMemo(() => createFeatheredShaftTexture(rimColor), [rimColor]);

  useEffect(() => {
    return () => {
      tex1.dispose();
      tex2.dispose();
    };
  }, [tex1, tex2]);

  return (
    <group position={[0, 1.4, -2.5]}>
      <mesh position={[-0.9, 0, 0]} rotation={[0, 0, -0.22]}>
        <planeGeometry args={[3.4, 6.2]} />
        <meshBasicMaterial
          map={tex1}
          transparent
          opacity={isDark ? 0.36 : 0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[1.1, 0.2, -0.4]} rotation={[0, 0, 0.18]}>
        <planeGeometry args={[3.0, 5.8]} />
        <meshBasicMaterial
          map={tex2}
          transparent
          opacity={isDark ? 0.28 : 0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function CategoryParticles({
  kind,
  keyColor,
  rimColor,
  count,
  isDark,
  reducedMotion,
}: {
  kind: ParticleKind;
  keyColor: string;
  rimColor: string;
  count: number;
  isDark: boolean;
  reducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c1 = new THREE.Color(keyColor);
    const c2 = new THREE.Color(rimColor);
    const gold = new THREE.Color("#fbbf24");

    for (let i = 0; i < count; i++) {
      pos[i * 3] = Math.sin(i * 17.3) * 3.6;
      pos[i * 3 + 1] = Math.cos(i * 41.7) * 2.2;
      pos[i * 3 + 2] = -0.4 - (i % 6) * 0.45;
      const c =
        kind === "lanterns"
          ? gold
          : i % 3 === 0
            ? c2
            : c1;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [kind, keyColor, rimColor, count]);

  useFrame((_, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    const attr = pointsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    const speedMult =
      kind === "streaks" ? 0.85 : kind === "confetti" ? 0.35 : 0.16;

    for (let i = 0; i < count; i++) {
      let y = attr.getY(i);
      let x = attr.getX(i);

      if (kind === "confetti") {
        y -= delta * (0.2 + (i % 4) * 0.08);
        x += Math.sin(y * 2 + i) * delta * 0.15;
        if (y < -2.4) y = 2.4;
      } else if (kind === "streaks") {
        y += delta * (speedMult + (i % 3) * 0.25);
        x += delta * 0.35;
        if (y > 2.4) {
          y = -2.4;
          x = Math.sin(i * 17.3) * 3.6;
        }
      } else {
        y += delta * (speedMult + (i % 4) * 0.04);
        if (y > 2.4) y = -2.4;
      }

      attr.setY(i, y);
      attr.setX(i, x);
    }
    attr.needsUpdate = true;
  });

  const size = kind === "lanterns" ? 0.11 : kind === "sparkles" ? 0.075 : 0.06;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        vertexColors
        transparent
        opacity={isDark ? 0.65 : 0.38}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

const ARC_SLOTS: { pos: [number, number, number]; rotY: number; scale: number }[] = [
  { pos: [-1.85, 0.82, -1.2], rotY: 0.36, scale: 0.92 },
  { pos: [1.85, 0.78, -1.3], rotY: -0.34, scale: 0.9 },
  { pos: [-2.15, -0.68, -1.8], rotY: 0.42, scale: 0.82 },
  { pos: [2.1, -0.72, -1.9], rotY: -0.38, scale: 0.82 },
  { pos: [-1.15, 1.35, -2.5], rotY: 0.2, scale: 0.72 },
  { pos: [1.18, 1.32, -2.6], rotY: -0.22, scale: 0.72 },
  { pos: [-1.25, -1.32, -3.1], rotY: 0.24, scale: 0.66 },
  { pos: [1.22, -1.28, -3.2], rotY: -0.24, scale: 0.66 },
];

function ArcEventCard({
  preset,
  slot,
  active,
  geometry,
  viewportScale,
  reducedMotion,
  onSelect,
}: {
  preset: HeroCategoryPreset;
  slot: { pos: [number, number, number]; rotY: number; scale: number };
  active: boolean;
  geometry: THREE.ShapeGeometry;
  viewportScale: number;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [texture, setTexture] = useState<THREE.CanvasTexture>(() => drawCardCanvas(preset));

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      const loadedTex = drawCardCanvas(preset, img);
      setTexture((prev) => {
        prev.dispose();
        return loadedTex;
      });
    };
    img.src = preset.imageFile;
    return () => {
      cancelled = true;
    };
  }, [preset]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame(({ clock, pointer }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const depthFactor = Math.abs(slot.pos[2]) * 0.08;
    const targetY =
      slot.pos[1] * viewportScale +
      (reducedMotion ? 0 : Math.sin(t * 0.7 + slot.pos[0]) * 0.08) +
      (hovered ? 0.12 : 0);
    const targetX =
      slot.pos[0] * viewportScale + (reducedMotion ? 0 : pointer.x * depthFactor);

    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, targetX, 0.08);
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, 0.08);
  });

  const depthOpacity = active ? 0.96 : hovered ? 0.92 : Math.max(0.45, 1 + slot.pos[2] * 0.14);

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      position={[
        slot.pos[0] * viewportScale,
        slot.pos[1] * viewportScale,
        slot.pos[2],
      ]}
      rotation={[0, slot.rotY, 0]}
      scale={slot.scale * viewportScale * (hovered || active ? 1.06 : 1)}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      <meshStandardMaterial
        map={texture}
        transparent
        opacity={depthOpacity}
        roughness={0.5}
        metalness={0.1}
      />
    </mesh>
  );
}

function MainHeroTicket({
  preset,
  scale,
  maxAnisotropy,
  reducedMotion,
  isDark,
}: {
  preset: HeroCategoryPreset;
  scale: number;
  maxAnisotropy: number;
  reducedMotion: boolean;
  isDark: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const flipSpin = useRef(0);
  const prevId = useRef(preset.id);

  useEffect(() => {
    if (!reducedMotion && prevId.current !== preset.id) {
      flipSpin.current = Math.PI * 2;
      prevId.current = preset.id;
    }
  }, [preset.id, reducedMotion]);

  useFrame(({ pointer }, delta) => {
    if (!groupRef.current) return;
    if (flipSpin.current > 0.01) {
      flipSpin.current = THREE.MathUtils.lerp(flipSpin.current, 0, Math.min(1, delta * 7));
    } else {
      flipSpin.current = 0;
    }

    const targetX = reducedMotion
      ? BASE_ROT_X
      : BASE_ROT_X + THREE.MathUtils.clamp(-pointer.y * MAX_TILT, -MAX_TILT, MAX_TILT);
    const targetY = reducedMotion
      ? BASE_ROT_Y
      : BASE_ROT_Y +
        THREE.MathUtils.clamp(pointer.x * MAX_TILT, -MAX_TILT, MAX_TILT) +
        flipSpin.current;

    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.09);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, 0.09);
    groupRef.current.rotation.z = BASE_ROT_Z;
  });

  const ticket = (
    <group
      ref={groupRef}
      scale={scale}
      rotation={[BASE_ROT_X, BASE_ROT_Y, BASE_ROT_Z]}
    >
      <TicketMesh
        eventName={preset.ticketTitle}
        ticketId={preset.ticketCode}
        dateLine={preset.ticketDate}
        venueLine={preset.ticketVenue}
        accentHex={preset.keyColor}
        maxAnisotropy={maxAnisotropy}
        emissiveIntensity={isDark ? 0.16 : 0.08}
      />
    </group>
  );

  if (reducedMotion) return ticket;

  return (
    <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.26}>
      {ticket}
    </Float>
  );
}

function ResponsiveEventStage({
  activeCategory,
  onSelectCategory,
  isDark,
  isMobile,
  reducedMotion,
}: {
  activeCategory: HeroCategoryPreset;
  onSelectCategory: (id: string) => void;
  isDark: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const { gl, viewport } = useThree();
  const maxAnisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy());
  const viewportScale = Math.min(1.0, Math.max(0.58, viewport.width / 4.6));
  const cardGeo = useMemo(() => createRoundedCardGeometry(), []);

  useEffect(() => () => cardGeo.dispose(), [cardGeo]);

  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const targetKey = useMemo(() => new THREE.Color(activeCategory.keyColor), [activeCategory.keyColor]);
  const targetRim = useMemo(() => new THREE.Color(activeCategory.rimColor), [activeCategory.rimColor]);

  useFrame((_, delta) => {
    if (keyLightRef.current) {
      keyLightRef.current.color.lerp(targetKey, Math.min(1, delta * 4));
    }
    if (rimLightRef.current) {
      rimLightRef.current.color.lerp(targetRim, Math.min(1, delta * 4));
    }
  });

  const visibleCards = isMobile ? HERO_CATEGORIES.slice(0, 3) : HERO_CATEGORIES;

  return (
    <>
      <Environment preset="night" environmentIntensity={isDark ? 0.35 : 0.2} />
      <ambientLight intensity={isDark ? 0.45 : 0.78} />
      <directionalLight
        ref={keyLightRef}
        position={[-4, 4, 5]}
        intensity={isDark ? 1.25 : 0.85}
        color={activeCategory.keyColor}
      />
      <pointLight
        ref={rimLightRef}
        position={[3.5, -1.5, 2.5]}
        intensity={isDark ? 1.45 : 0.7}
        color={activeCategory.rimColor}
      />

      <SoftLightShafts
        keyColor={activeCategory.keyColor}
        rimColor={activeCategory.rimColor}
        isDark={isDark}
      />

      {visibleCards.map((cat, idx) => (
        <ArcEventCard
          key={cat.id}
          preset={cat}
          slot={ARC_SLOTS[idx]}
          active={cat.id === activeCategory.id}
          geometry={cardGeo}
          viewportScale={viewportScale}
          reducedMotion={reducedMotion}
          onSelect={() => onSelectCategory(cat.id)}
        />
      ))}

      <MainHeroTicket
        preset={activeCategory}
        scale={viewportScale * 0.92}
        maxAnisotropy={maxAnisotropy}
        reducedMotion={reducedMotion}
        isDark={isDark}
      />

      <CategoryParticles
        kind={activeCategory.particleType}
        keyColor={activeCategory.keyColor}
        rimColor={activeCategory.rimColor}
        count={isMobile ? 25 : 55}
        isDark={isDark}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default function HeroScene({
  activeCategory,
  onSelectCategory,
  isDark = true,
  isMobile = false,
  reducedMotion = false,
}: {
  activeCategory: HeroCategoryPreset;
  onSelectCategory: (id: string) => void;
  isDark?: boolean;
  isMobile?: boolean;
  reducedMotion?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const frameloop = reducedMotion || !inView || !tabVisible ? "demand" : "always";

  return (
    <div ref={containerRef} className="h-full w-full">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={frameloop}
        camera={{ position: [0, 0, 7.6], fov: 30 }}
        gl={{ alpha: true, antialias: true }}
        style={{ background: "transparent" }}
      >
        <ResponsiveEventStage
          activeCategory={activeCategory}
          onSelectCategory={onSelectCategory}
          isDark={isDark}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
