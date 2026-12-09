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
      <ambientLight intensity={0.45} />
      <directionalLight position={[-4, 4, 5]} intensity={1.2} color="#8b5cf6" />
      <pointLight position={[3.5, -1.5, 2.5]} intensity={1.45} color="#f59e0b" />

      {/* Soft glow plane behind ticket */}
      <mesh position={[0, 0, -1.2]}>
        <planeGeometry args={[5.2, 3.0]} />
        <meshBasicMaterial
          color="#a855f7"
          transparent
          opacity={0.14}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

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
            accentHex="#d946ef"
            maxAnisotropy={maxAnisotropy}
            emissiveIntensity={0.18}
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
