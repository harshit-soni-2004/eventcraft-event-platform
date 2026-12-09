import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import * as THREE from "three";
import { TicketMesh } from "./TicketMesh";
import type { TicketPreset } from "./ticketPresets";

const BASE_ROT_X = THREE.MathUtils.degToRad(-8);
const BASE_ROT_Y = THREE.MathUtils.degToRad(14);
const BASE_ROT_Z = THREE.MathUtils.degToRad(4);
const MAX_TILT = THREE.MathUtils.degToRad(10);

function WarmDust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = Math.sin(i * 12.7) * 3.0;
      arr[i * 3 + 1] = Math.cos(i * 31.3) * 2.0;
      arr[i * 3 + 2] = -0.6 - (i % 4) * 0.4;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const attr = ref.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) + delta * (0.1 + (i % 3) * 0.04);
      if (y > 2.2) y = -2.2;
      attr.setY(i, y);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        color="#fbbf24"
        transparent
        opacity={0.45}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function createRadialGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 126);
  grad.addColorStop(0, "rgba(168, 85, 247, 0.55)");
  grad.addColorStop(0.45, "rgba(236, 72, 153, 0.2)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBottomShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.save();
  ctx.translate(128, 64);
  ctx.scale(1, 0.45);
  const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, 124);
  grad.addColorStop(0, "rgba(3, 5, 12, 0.78)");
  grad.addColorStop(0.45, "rgba(3, 5, 12, 0.42)");
  grad.addColorStop(1, "rgba(3, 5, 12, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(-128, -144, 256, 288);
  ctx.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTopSpotlightTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 88, 6, 128, 118, 122);
  grad.addColorStop(0, "rgba(254, 243, 199, 0.36)");
  grad.addColorStop(0.4, "rgba(167, 139, 250, 0.14)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function SecondaryFloatingTicket({
  position,
  rotation,
  scale,
  eventName,
  dateLine,
  venueLine,
  ticketId,
  accentHex,
  phase,
  maxAnisotropy,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  eventName: string;
  dateLine: string;
  venueLine: string;
  ticketId: string;
  accentHex: string;
  phase: number;
  maxAnisotropy: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock, pointer }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() + phase;
    ref.current.position.y = position[1] + Math.sin(t * 0.85) * 0.12;
    ref.current.position.x = position[0] + pointer.x * 0.1;
  });

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      <TicketMesh
        eventName={eventName}
        dateLine={dateLine}
        venueLine={venueLine}
        ticketId={ticketId}
        accentHex={accentHex}
        opacity={0.62}
        emissiveIntensity={0.04}
        maxAnisotropy={maxAnisotropy}
        showFoil={false}
      />
    </group>
  );
}

function TicketStage({
  preset,
  isMobile,
  onHoverChange,
}: {
  preset: TicketPreset;
  isMobile: boolean;
  onHoverChange: (hovered: boolean) => void;
}) {
  const { gl, viewport } = useThree();
  const maxAnisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy());
  const scale = Math.min(1.02, Math.max(0.6, viewport.width / 4.2));
  const glowTex = useMemo(() => createRadialGlowTexture(), []);
  const shadowTex = useMemo(() => createBottomShadowTexture(), []);
  const topSpotTex = useMemo(() => createTopSpotlightTexture(), []);

  useEffect(() => {
    return () => {
      glowTex.dispose();
      shadowTex.dispose();
      topSpotTex.dispose();
    };
  }, [glowTex, shadowTex, topSpotTex]);

  const groupRef = useRef<THREE.Group>(null);
  const shineRef = useRef<THREE.Mesh>(null);
  const introProgress = useRef(0);
  const flipX = useRef(0);
  const shineProgress = useRef(-1);
  const prevTitle = useRef(preset.title);

  useEffect(() => {
    if (prevTitle.current !== preset.title) {
      flipX.current = Math.PI;
      prevTitle.current = preset.title;
    }
  }, [preset.title]);

  useFrame(({ pointer }, delta) => {
    if (!groupRef.current) return;

    if (introProgress.current < 1) {
      introProgress.current = Math.min(1, introProgress.current + delta);
    }
    const eased = 1 - Math.pow(1 - introProgress.current, 3);
    groupRef.current.scale.setScalar(scale * (0.88 + 0.12 * eased));

    if (flipX.current > 0.005) {
      flipX.current = THREE.MathUtils.lerp(flipX.current, 0, Math.min(1, delta * 9));
    } else {
      flipX.current = 0;
    }

    const targetX =
      BASE_ROT_X +
      THREE.MathUtils.clamp(-pointer.y * MAX_TILT, -MAX_TILT, MAX_TILT) +
      flipX.current;
    const targetY =
      BASE_ROT_Y +
      THREE.MathUtils.clamp(pointer.x * MAX_TILT, -MAX_TILT, MAX_TILT);

    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.08);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, 0.08);
    groupRef.current.rotation.z = BASE_ROT_Z;

    if (shineRef.current && shineProgress.current >= 0) {
      shineProgress.current += delta * 1.9;
      shineRef.current.position.x = -1.8 + shineProgress.current * 3.6;
      if (shineProgress.current >= 1) {
        shineProgress.current = -1;
        shineRef.current.visible = false;
      }
    }
  });

  return (
    <>
      <Environment preset="night" environmentIntensity={0.35} />
      <ambientLight intensity={0.42} />
      <spotLight
        position={[0.15, 4.2, 2.4]}
        angle={0.55}
        penumbra={0.85}
        intensity={3.4}
        color="#fef3c7"
        distance={10}
      />
      <directionalLight position={[-4, 4, 5]} intensity={1.15} color="#8b5cf6" />
      <pointLight position={[3.5, -1.5, 2.5]} intensity={1.35} color="#f59e0b" />

      {/* Soft radial glow behind ticket (zero hard edges) */}
      <mesh position={[0, 0, -1.5]}>
        <planeGeometry args={[5.4, 4.4]} />
        <meshBasicMaterial
          map={glowTex}
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Soft overhead spotlight glow on top of ticket */}
      <mesh position={[0, 1.05 * scale, -0.45]}>
        <planeGeometry args={[3.8 * scale, 2.8 * scale]} />
        <meshBasicMaterial
          map={topSpotTex}
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Soft grounded shadow beneath ticket */}
      <mesh position={[0, -1.06 * scale, -0.25]} rotation={[-Math.PI / 2 + 0.28, 0, 0]}>
        <planeGeometry args={[3.6 * scale, 1.45 * scale]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          opacity={0.9}
          depthWrite={false}
        />
      </mesh>

      {!isMobile && (
        <>
          <SecondaryFloatingTicket
            position={[-1.45, 0.92, -1.2]}
            rotation={[0.14, 0.36, -0.14]}
            scale={0.44 * scale}
            eventName="Neon Nights"
            dateLine="CONCERT · AUG 14"
            venueLine="RED ROCKS"
            ticketId="NN27-9X4KP"
            accentHex="#e11d74"
            phase={0.4}
            maxAnisotropy={maxAnisotropy}
          />
          <SecondaryFloatingTicket
            position={[1.45, -0.88, -1.9]}
            rotation={[-0.12, -0.32, 0.16]}
            scale={0.42 * scale}
            eventName="TechFest 2027"
            dateLine="CONFERENCE · MAY 20"
            venueLine="HALL A"
            ticketId="TF27-8K3QZ"
            accentHex="#6366f1"
            phase={2.2}
            maxAnisotropy={maxAnisotropy}
          />
        </>
      )}

      <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.25}>
        <group
          ref={groupRef}
          scale={scale * 0.88}
          rotation={[BASE_ROT_X, BASE_ROT_Y, BASE_ROT_Z]}
          onPointerEnter={() => {
            onHoverChange(true);
            if (shineRef.current) {
              shineProgress.current = 0;
              shineRef.current.visible = true;
            }
          }}
          onPointerLeave={() => onHoverChange(false)}
        >
          <TicketMesh
            eventName={preset.title}
            ticketId="TF27-8K3QZ"
            dateLine={preset.dateLine}
            venueLine={preset.venueLine}
            accentHex="#6366f1"
            maxAnisotropy={maxAnisotropy}
            emissiveIntensity={0.05}
          />
          <mesh ref={shineRef} position={[-1.8, 0, 0.072]} visible={false}>
            <planeGeometry args={[0.45, 1.48]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.24}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      </Float>

      <WarmDust count={isMobile ? 10 : 20} />
    </>
  );
}

export default function HeroTicketScene({
  preset,
  isMobile,
  onHoverChange,
}: {
  preset: TicketPreset;
  isMobile: boolean;
  onHoverChange: (hovered: boolean) => void;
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

  return (
    <div ref={containerRef} className="h-full w-full">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={frameloop}
        camera={{ position: [0, 0, 7.4], fov: 30 }}
        gl={{ alpha: true, antialias: true }}
        style={{ background: "transparent" }}
      >
        <TicketStage
          preset={preset}
          isMobile={isMobile}
          onHoverChange={onHoverChange}
        />
      </Canvas>
    </div>
  );
}
