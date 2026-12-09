import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import type { Mesh } from "three";

function SpinningTicket() {
  const meshRef = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.7;
    }
  });

  return (
    <Float speed={1.5} floatIntensity={0.6}>
      <mesh ref={meshRef} position={[0, 0.2, 0]} rotation={[0.15, 0, 0.08]}>
        <boxGeometry args={[1.6, 0.9, 0.12]} />
        <meshStandardMaterial color="#10b981" roughness={0.25} metalness={0.4} />
      </mesh>
    </Float>
  );
}

const CONFETTI_POSITIONS: [number, number, number, string][] = [
  [-2.2, 1.2, -0.5, "#f59e0b"],
  [2.1, 1.0, -0.6, "#3b82f6"],
  [-1.8, -1.1, -0.4, "#ec4899"],
  [2.0, -1.0, -0.5, "#8b5cf6"],
  [0.0, 1.6, -0.8, "#14b8a6"],
];

export default function ConfirmationScene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5], fov: 45 }}
      className="pointer-events-none"
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 5, 4]} intensity={1.0} />
      <SpinningTicket />
      {CONFETTI_POSITIONS.map(([x, y, z, color], idx) => (
        <Float key={idx} speed={1.8 + idx * 0.2} floatIntensity={0.8}>
          <mesh position={[x, y, z]}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color={color} roughness={0.3} />
          </mesh>
        </Float>
      ))}
    </Canvas>
  );
}
