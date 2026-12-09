import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import * as THREE from "three";
import type { EventNightMode, NightModeConfig } from "./nightModes";

function createFeatheredBeamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "rgba(255,255,255,0.65)");
  grad.addColorStop(0.55, "rgba(255,255,255,0.18)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  // Horizontal edge feather
  ctx.globalCompositeOperation = "destination-in";
  const hGrad = ctx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0, "rgba(255,255,255,0)");
  hGrad.addColorStop(0.3, "rgba(255,255,255,1)");
  hGrad.addColorStop(0.7, "rgba(255,255,255,1)");
  hGrad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.4, "rgba(255,255,255,0.45)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function DiscoBall({
  facetCount,
  position,
  scale,
  sparkleTexture,
}: {
  facetCount: number;
  position: [number, number, number];
  scale: number;
  sparkleTexture: THREE.CanvasTexture;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const facetsRef = useRef<THREE.InstancedMesh>(null);
  const sparklesRef = useRef<THREE.Points>(null);

  const facetGeo = useMemo(() => new THREE.PlaneGeometry(0.085, 0.085), []);
  const facetMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#e2e8f0",
        metalness: 1,
        roughness: 0.1,
        side: THREE.DoubleSide,
      }),
    []
  );

  useEffect(() => {
    if (!facetsRef.current) return;
    const dummy = new THREE.Object3D();
    const radius = 0.78;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < facetCount; i++) {
      const y = 1 - (i / (facetCount - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      dummy.position.set(x * radius, y * radius, z * radius);
      dummy.lookAt(x * 2, y * 2, z * 2);
      dummy.updateMatrix();
      facetsRef.current.setMatrixAt(i, dummy.matrix);
    }
    facetsRef.current.instanceMatrix.needsUpdate = true;
  }, [facetCount]);

  useEffect(() => {
    return () => {
      facetGeo.dispose();
      facetMat.dispose();
    };
  }, [facetGeo, facetMat]);

  const sparklePositions = useMemo(() => {
    const count = 40;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 0.92 + (i % 3) * 0.08;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi);
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, []);

  useFrame(({ pointer }, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.28;
    const targetRotX = THREE.MathUtils.clamp(-pointer.y * 0.08, -0.08, 0.08);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.05);
  });

  return (
    <group position={position} scale={scale}>
      {/* Hanging cable */}
      <mesh position={[0, 1.8, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 2.2, 6]} />
        <meshBasicMaterial color="#475569" />
      </mesh>

      <group ref={groupRef}>
        <mesh>
          <sphereGeometry args={[0.75, 24, 24]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
        </mesh>
        <instancedMesh ref={facetsRef} args={[facetGeo, facetMat, facetCount]} />
        <points ref={sparklesRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={40} array={sparklePositions} itemSize={3} />
          </bufferGeometry>
          <pointsMaterial
            map={sparkleTexture}
            size={0.18}
            color="#ffffff"
            transparent
            opacity={0.75}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      </group>
    </group>
  );
}

function PodiumSilhouette({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Podium stand */}
      <mesh position={[0, -0.45, 0]}>
        <boxGeometry args={[0.75, 1.1, 0.5]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.14, 0.05]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[0.92, 0.06, 0.65]} />
        <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.6} />
      </mesh>
      {/* Speaker silhouette */}
      <mesh position={[0, 0.45, -0.15]}>
        <capsuleGeometry args={[0.18, 0.38, 6, 12]} />
        <meshStandardMaterial color="#090d16" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.88, -0.15]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshStandardMaterial color="#090d16" roughness={0.8} />
      </mesh>
    </group>
  );
}

function StageBeams({
  mode,
  beamTex,
  glowTex,
}: {
  mode: NightModeConfig;
  beamTex: THREE.CanvasTexture;
  glowTex: THREE.CanvasTexture;
}) {
  const beamRefs = useRef<(THREE.Mesh | null)[]>([]);
  const color1 = useMemo(() => new THREE.Color(mode.beamPrimary), [mode.beamPrimary]);
  const color2 = useMemo(() => new THREE.Color(mode.beamSecondary), [mode.beamSecondary]);
  const liveC1 = useRef(new THREE.Color(mode.beamPrimary));
  const liveC2 = useRef(new THREE.Color(mode.beamSecondary));

  const anchors: [number, number, number][] = [
    [-2.4, 3.2, -1.8],
    [-0.9, 3.2, -1.4],
    [0.8, 3.2, -1.2],
    [2.1, 3.2, -1.6],
    [3.2, 3.2, -2.0],
  ];

  useFrame(({ clock, pointer }, delta) => {
    const t = clock.getElapsedTime();
    liveC1.current.lerp(color1, Math.min(1, delta * 3));
    liveC2.current.lerp(color2, Math.min(1, delta * 3));

    beamRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.color.copy(idx % 2 === 0 ? liveC1.current : liveC2.current);

      if (idx >= 3) {
        const targetZ = THREE.MathUtils.clamp(-pointer.x * 0.45, -0.5, 0.5);
        mesh.rotation.z = THREE.MathUtils.lerp(mesh.rotation.z, targetZ, 0.05);
      } else {
        mesh.rotation.z = Math.sin(t * (0.35 + idx * 0.1) + idx * 1.4) * 0.32;
      }
    });
  });

  return (
    <group>
      {anchors.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh
            ref={(el) => {
              beamRefs.current[idx] = el;
            }}
            position={[0, -3.1, 0]}
          >
            <coneGeometry args={[1.25, 6.4, 24, 1, true]} />
            <meshBasicMaterial
              alphaMap={beamTex}
              color={idx % 2 === 0 ? mode.beamPrimary : mode.beamSecondary}
              transparent
              opacity={mode.id === "conference" ? 0.16 : 0.22}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* Faint floor light pools */}
      {[-1.5, 0.9, 2.5].map((x, i) => (
        <mesh key={i} position={[x, -2.25, -1.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.2, 1.4]} />
          <meshBasicMaterial
            map={glowTex}
            color={i % 2 === 0 ? mode.beamPrimary : mode.beamSecondary}
            transparent
            opacity={0.18}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function CrowdSilhouettes({
  isMobile,
  mode,
}: {
  isMobile: boolean;
  mode: EventNightMode;
}) {
  const count = isMobile ? 22 : 68;
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const headRef = useRef<THREE.InstancedMesh>(null);

  const bodyGeo = useMemo(() => new THREE.CapsuleGeometry(0.11, 0.26, 4, 8), []);
  const headGeo = useMemo(() => new THREE.SphereGeometry(0.085, 8, 8), []);
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#070910", roughness: 0.9 }),
    []
  );

  const crowdData = useMemo(() => {
    const rows = isMobile ? 1 : 3;
    return Array.from({ length: count }, (_, i) => {
      const row = i % rows;
      const x = -1.2 + ((i * 0.67) % 4.6);
      const z = -0.3 - row * 0.55;
      const y = -2.05 + row * 0.08;
      const phase = (i * 1.73) % (Math.PI * 2);
      return { x, y, z, phase };
    });
  }, [count, isMobile]);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      headGeo.dispose();
      mat.dispose();
    };
  }, [bodyGeo, headGeo, mat]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    if (!bodyRef.current || !headRef.current) return;
    const t = clock.getElapsedTime();
    const pulseSpeed = mode === "concert" ? 12.56 : mode === "wedding" ? 6.28 : 3.0;
    const amp = mode === "concert" ? 0.055 : mode === "wedding" ? 0.025 : 0.008;

    for (let i = 0; i < count; i++) {
      const c = crowdData[i];
      const bob = Math.abs(Math.sin(t * (pulseSpeed * 0.5) + c.phase)) * amp;
      dummy.position.set(c.x, c.y + bob, c.z);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      bodyRef.current.setMatrixAt(i, dummy.matrix);

      dummy.position.set(c.x, c.y + 0.28 + bob, c.z);
      dummy.updateMatrix();
      headRef.current.setMatrixAt(i, dummy.matrix);
    }
    bodyRef.current.instanceMatrix.needsUpdate = true;
    headRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[bodyGeo, mat, count]} />
      <instancedMesh ref={headRef} args={[headGeo, mat, count]} />
    </group>
  );
}

function WeddingLanterns({
  glowTex,
  count,
}: {
  glowTex: THREE.CanvasTexture;
  count: number;
}) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = -1.5 + Math.sin(i * 19.1) * 3.8;
      arr[i * 3 + 1] = -2.0 + ((i * 0.37) % 4.4);
      arr[i * 3 + 2] = -0.8 - (i % 5) * 0.5;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const attr = ref.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) + delta * (0.14 + (i % 4) * 0.04);
      if (y > 2.4) y = -2.0;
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
        map={glowTex}
        size={0.22}
        color="#FFB84D"
        transparent
        opacity={0.72}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

interface ConfettiPiece {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  spin: THREE.Vector3;
  color: THREE.Color;
}

function ConfettiCannon({
  burstSignal,
  palette,
  burstCount,
}: {
  burstSignal: { seq: number; ndcX: number; ndcY: number };
  palette: string[];
  burstCount: number;
}) {
  const MAX_POOL = 300;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(0.08, 0.045), []);
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    []
  );

  const pool = useRef<ConfettiPiece[]>(
    Array.from({ length: MAX_POOL }, () => ({
      active: false,
      pos: new THREE.Vector3(0, -10, 0),
      vel: new THREE.Vector3(),
      rot: new THREE.Euler(),
      spin: new THREE.Vector3(),
      color: new THREE.Color("#ffffff"),
    }))
  );
  const cursor = useRef(0);

  useEffect(() => () => {
    geo.dispose();
    mat.dispose();
  }, [geo, mat]);

  useEffect(() => {
    if (burstSignal.seq === 0) return;
    const originX = burstSignal.ndcX * 3.2;
    const originY = burstSignal.ndcY * 1.8;

    for (let i = 0; i < burstCount; i++) {
      const p = pool.current[cursor.current];
      cursor.current = (cursor.current + 1) % MAX_POOL;

      const angle = Math.random() * Math.PI * 2;
      const speed = 1.4 + Math.random() * 2.6;
      p.active = true;
      p.pos.set(originX, originY, (Math.random() - 0.5) * 0.8);
      p.vel.set(
        Math.cos(angle) * speed,
        Math.sin(angle) * speed + 1.8,
        (Math.random() - 0.5) * 1.6
      );
      p.rot.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      p.spin.set(
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 8
      );
      p.color.set(palette[i % palette.length]);
    }
  }, [burstSignal, burstCount, palette]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const dt = Math.min(delta, 0.05);

    for (let i = 0; i < MAX_POOL; i++) {
      const p = pool.current[i];
      if (!p.active) {
        dummy.position.set(0, -20, 0);
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
        continue;
      }

      p.vel.y -= 4.2 * dt;
      p.vel.multiplyScalar(1 - 0.6 * dt);
      p.pos.addScaledVector(p.vel, dt);
      p.rot.x += p.spin.x * dt;
      p.rot.y += p.spin.y * dt;
      p.rot.z += p.spin.z * dt;

      if (p.pos.y < -3.0) {
        p.active = false;
      }

      dummy.position.copy(p.pos);
      dummy.rotation.copy(p.rot);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, p.color);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return <instancedMesh ref={meshRef} args={[geo, mat, MAX_POOL]} />;
}

function StageContent({
  mode,
  isMobile,
  burstSignal,
}: {
  mode: NightModeConfig;
  isMobile: boolean;
  burstSignal: { seq: number; ndcX: number; ndcY: number };
}) {
  const { camera } = useThree();
  const beamTex = useMemo(() => createFeatheredBeamTexture(), []);
  const glowTex = useMemo(() => createSoftGlowTexture(), []);

  useEffect(() => {
    return () => {
      beamTex.dispose();
      glowTex.dispose();
    };
  }, [beamTex, glowTex]);

  useFrame(({ pointer }) => {
    const targetX = THREE.MathUtils.clamp(pointer.x * 0.22, -0.25, 0.25);
    const targetY = THREE.MathUtils.clamp(pointer.y * 0.14, -0.15, 0.15);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.04);
  });

  const focalX = isMobile ? 0 : 1.35;

  return (
    <>
      <Environment preset="night" environmentIntensity={0.3} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[0, 3, -3]} intensity={1.2} color={mode.beamPrimary} />
      <pointLight position={[focalX, 1.0, 2.0]} intensity={1.0} color={mode.beamSecondary} />

      <StageBeams mode={mode} beamTex={beamTex} glowTex={glowTex} />

      {mode.id === "conference" ? (
        <PodiumSilhouette position={[focalX, -1.0, -0.4]} />
      ) : (
        <DiscoBall
          facetCount={isMobile ? 300 : 580}
          position={[focalX, isMobile ? 0.85 : 0.7, 0]}
          scale={isMobile ? 0.72 : 1.0}
          sparkleTexture={glowTex}
        />
      )}

      {mode.id === "wedding" && (
        <WeddingLanterns glowTex={glowTex} count={isMobile ? 40 : 80} />
      )}

      <CrowdSilhouettes isMobile={isMobile} mode={mode.id} />

      <ConfettiCannon
        burstSignal={burstSignal}
        palette={mode.palette}
        burstCount={isMobile ? 60 : 150}
      />
    </>
  );
}

export default function EventNightScene({
  mode,
  isMobile,
  burstSignal,
}: {
  mode: NightModeConfig;
  isMobile: boolean;
  burstSignal: { seq: number; ndcX: number; ndcY: number };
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
        camera={{ position: [0, 0, 5.6], fov: 42 }}
        gl={{ alpha: true, antialias: true }}
        style={{ background: "transparent" }}
      >
        <StageContent mode={mode} isMobile={isMobile} burstSignal={burstSignal} />
      </Canvas>
    </div>
  );
}
