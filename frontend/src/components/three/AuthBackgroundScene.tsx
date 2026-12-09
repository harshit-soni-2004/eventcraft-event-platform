import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Mesh, Points } from "three";

function SweepingSpotlights() {
  const cone1 = useRef<Mesh>(null);
  const cone2 = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (cone1.current) {
      cone1.current.rotation.z = Math.sin(t * 0.25) * 0.22 + 0.3;
    }
    if (cone2.current) {
      cone2.current.rotation.z = Math.cos(t * 0.2) * 0.22 - 0.35;
    }
  });

  return (
    <>
      <mesh ref={cone1} position={[-2.4, 2.2, -2]}>
        <coneGeometry args={[2.2, 6, 24, 1, true]} />
        <meshBasicMaterial color="#6366f1" transparent opacity={0.09} depthWrite={false} />
      </mesh>
      <mesh ref={cone2} position={[2.4, 2.4, -2.2]}>
        <coneGeometry args={[2.0, 6, 24, 1, true]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.08} depthWrite={false} />
      </mesh>
    </>
  );
}

function FaintParticles() {
  const ref = useRef<Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(30 * 3);
    for (let i = 0; i < 30; i++) {
      arr[i * 3] = Math.sin(i * 4.1) * 4.5;
      arr[i * 3 + 1] = Math.cos(i * 7.3) * 3;
      arr[i * 3 + 2] = -2;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = Math.sin(clock.getElapsedTime() * 0.2) * 0.15;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={30} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#c7d2fe" transparent opacity={0.35} />
    </points>
  );
}

export default function AuthBackgroundScene() {
  return (
    <Canvas dpr={[1, 1.25]} camera={{ position: [0, 0, 5], fov: 45 }} className="pointer-events-none">
      <SweepingSpotlights />
      <FaintParticles />
    </Canvas>
  );
}
