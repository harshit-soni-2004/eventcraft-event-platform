import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import * as THREE from "three";
import { TicketMesh } from "./TicketMesh";

const BASE_ROT_X = THREE.MathUtils.degToRad(-8);
const BASE_ROT_Y = THREE.MathUtils.degToRad(14);
const BASE_ROT_Z = THREE.MathUtils.degToRad(4);
const MAX_TILT = THREE.MathUtils.degToRad(10);

function DriftingDust({
  count,
  isDark,
  reducedMotion,
}: {
  count: number;
  isDark: boolean;
  reducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const violet = new THREE.Color(isDark ? "#a78bfa" : "#6366f1");
    const amber = new THREE.Color("#f59e0b");

    for (let i = 0; i < count; i++) {
      pos[i * 3] = Math.sin(i * 12.9898) * 3.8;
      pos[i * 3 + 1] = Math.cos(i * 78.233) * 2.4;
      pos[i * 3 + 2] = -0.8 - (i % 5) * 0.45;
      const c = i % 3 === 0 ? amber : violet;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [count, isDark]);

  useFrame((_, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    const attr = pointsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) + delta * (0.12 + (i % 4) * 0.03);
      if (y > 2.5) y = -2.5;
      attr.setY(i, y);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        vertexColors
        transparent
        opacity={isDark ? 0.55 : 0.35}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function StageBeams({ isDark }: { isDark: boolean }) {
  return (
    <group position={[0, 2.8, -2.2]}>
      <mesh rotation={[0, 0, -0.22]} position={[-0.7, 0, 0]}>
        <coneGeometry args={[1.4, 6.2, 24, 1, true]} />
        <meshBasicMaterial
          color="#6366f1"
          transparent
          opacity={isDark ? 0.08 : 0.04}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh rotation={[0, 0, 0.18]} position={[0.8, 0, -0.3]}>
        <coneGeometry args={[1.2, 6.0, 24, 1, true]} />
        <meshBasicMaterial
          color="#f59e0b"
          transparent
          opacity={isDark ? 0.05 : 0.025}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function MainHeroTicket({
  scale,
  maxAnisotropy,
  reducedMotion,
  isDark,
}: {
  scale: number;
  maxAnisotropy: number;
  reducedMotion: boolean;
  isDark: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const shineRef = useRef<THREE.Mesh>(null);
  const introProgress = useRef(reducedMotion ? 1 : 0);
  const shineProgress = useRef(-1);

  useFrame(({ pointer }, delta) => {
    if (!groupRef.current) return;

    if (!reducedMotion && introProgress.current < 1) {
      introProgress.current = Math.min(1, introProgress.current + delta / 1.1);
    }
    const eased = 1 - Math.pow(1 - introProgress.current, 3);
    const currentScale = scale * (0.85 + 0.15 * eased);
    groupRef.current.scale.setScalar(currentScale);

    const targetX = reducedMotion
      ? BASE_ROT_X
      : BASE_ROT_X + THREE.MathUtils.clamp(-pointer.y * MAX_TILT, -MAX_TILT, MAX_TILT);
    const targetY = reducedMotion
      ? BASE_ROT_Y
      : BASE_ROT_Y +
        THREE.MathUtils.clamp(pointer.x * MAX_TILT, -MAX_TILT, MAX_TILT) +
        (1 - eased) * -0.45;

    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.08);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, 0.08);
    groupRef.current.rotation.z = BASE_ROT_Z;

    if (shineRef.current && shineProgress.current >= 0) {
      shineProgress.current += delta * 1.8;
      shineRef.current.position.x = -1.8 + shineProgress.current * 3.6;
      if (shineProgress.current >= 1) {
        shineProgress.current = -1;
        shineRef.current.visible = false;
      }
    }
  });

  const ticketContent = (
    <group
      ref={groupRef}
      scale={reducedMotion ? scale : scale * 0.85}
      rotation={[BASE_ROT_X, BASE_ROT_Y, BASE_ROT_Z]}
      onPointerEnter={() => {
        if (!reducedMotion && shineRef.current) {
          shineProgress.current = 0;
          shineRef.current.visible = true;
        }
      }}
    >
      <TicketMesh
        eventName="TechFest 2027"
        ticketId="TF27-8K3QZ"
        accentHex="#6366f1"
        maxAnisotropy={maxAnisotropy}
        emissiveIntensity={isDark ? 0.16 : 0.08}
      />

      {/* Hover Shine Sweep */}
      <mesh ref={shineRef} position={[-1.8, 0, 0.072]} visible={false}>
        <planeGeometry args={[0.45, 1.48]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );

  if (reducedMotion) {
    return ticketContent;
  }

  return (
    <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.28}>
      {ticketContent}
    </Float>
  );
}

function SecondaryTicket({
  position,
  rotation,
  scale,
  eventName,
  ticketId,
  accentHex,
  phase,
  maxAnisotropy,
  reducedMotion,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  eventName: string;
  ticketId: string;
  accentHex: string;
  phase: number;
  maxAnisotropy: number;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock, pointer }) => {
    if (reducedMotion || !ref.current) return;
    const t = clock.getElapsedTime() + phase;
    ref.current.position.y = position[1] + Math.sin(t * 0.8) * 0.12;
    ref.current.position.x = position[0] + pointer.x * 0.12;
  });

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      <TicketMesh
        eventName={eventName}
        ticketId={ticketId}
        accentHex={accentHex}
        opacity={0.55}
        emissiveIntensity={0.06}
        maxAnisotropy={maxAnisotropy}
        showFoil={false}
      />
    </group>
  );
}

function ResponsiveHeroStage({
  isDark,
  isMobile,
  reducedMotion,
}: {
  isDark: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const { gl, viewport } = useThree();
  const maxAnisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy());
  const ticketScale = Math.min(1.0, Math.max(0.62, viewport.width / 4.4));

  return (
    <>
      <Environment preset="night" environmentIntensity={isDark ? 0.35 : 0.2} />
      <ambientLight intensity={isDark ? 0.45 : 0.75} />
      <directionalLight position={[-4, 4, 5]} intensity={isDark ? 1.15 : 0.85} color="#8b5cf6" />
      <pointLight position={[3.5, -1.5, 2.5]} intensity={isDark ? 1.4 : 0.7} color="#f59e0b" />

      <StageBeams isDark={isDark} />

      <MainHeroTicket
        scale={ticketScale}
        maxAnisotropy={maxAnisotropy}
        reducedMotion={reducedMotion}
        isDark={isDark}
      />

      {!isMobile && (
        <>
          <SecondaryTicket
            position={[-1.35, 0.78, -1.2]}
            rotation={[0.14, 0.38, -0.12]}
            scale={0.48 * ticketScale}
            eventName="Design Summit"
            ticketId="DS27-19A"
            accentHex="#8b5cf6"
            phase={0.5}
            maxAnisotropy={maxAnisotropy}
            reducedMotion={reducedMotion}
          />
          <SecondaryTicket
            position={[1.45, -0.78, -2.2]}
            rotation={[-0.12, -0.32, 0.16]}
            scale={0.44 * ticketScale}
            eventName="Dev Meetup"
            ticketId="DM27-44B"
            accentHex="#f59e0b"
            phase={2.1}
            maxAnisotropy={maxAnisotropy}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      <DriftingDust
        count={isMobile ? 12 : 25}
        isDark={isDark}
        reducedMotion={reducedMotion}
      />

      {/* Soft ground glow plane */}
      <mesh position={[0, -1.25, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.5, 2.2]} />
        <meshBasicMaterial
          color={isDark ? "#6366f1" : "#818cf8"}
          transparent
          opacity={isDark ? 0.12 : 0.06}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

export default function HeroScene({
  isDark = true,
  isMobile = false,
  reducedMotion = false,
}: {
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
        dpr={[1, 2]}
        frameloop={frameloop}
        camera={{ position: [0, 0, 7.6], fov: 30 }}
        gl={{ alpha: true, antialias: true }}
        style={{ background: "transparent" }}
      >
        <ResponsiveHeroStage
          isDark={isDark}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
