import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import type { Group } from "three";

function StageShapes() {
  const groupRef = useRef<Group>(null);

  useFrame(({ pointer }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += (pointer.x * 0.25 - groupRef.current.rotation.y) * 0.04;
    groupRef.current.rotation.x += (-pointer.y * 0.15 - groupRef.current.rotation.x) * 0.04;
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.5} rotationIntensity={0.6} floatIntensity={0.8}>
        <mesh position={[-2.4, 0.4, -1]}>
          <icosahedronGeometry args={[0.75, 0]} />
          <meshStandardMaterial color="#818cf8" roughness={0.35} metalness={0.2} />
        </mesh>
      </Float>

      <Float speed={1.2} rotationIntensity={0.8} floatIntensity={0.6}>
        <mesh position={[2.5, -0.3, -1.2]} rotation={[0.5, 0.4, 0]}>
          <torusGeometry args={[0.65, 0.2, 16, 32]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.3} metalness={0.3} />
        </mesh>
      </Float>

      <Float speed={1.8} rotationIntensity={0.4} floatIntensity={0.9}>
        <mesh position={[0.2, 1.3, -2.2]} rotation={[0.2, 0.5, 0.2]}>
          <boxGeometry args={[1.1, 0.65, 0.12]} />
          <meshStandardMaterial color="#f472b6" roughness={0.3} metalness={0.25} />
        </mesh>
      </Float>
    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5], fov: 45 }}
      className="pointer-events-none"
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 5, 4]} intensity={1.1} />
      <StageShapes />
    </Canvas>
  );
}
