import { Canvas } from "@react-three/fiber";
import { Float } from "@react-three/drei";

export default function AuthBackgroundScene() {
  return (
    <Canvas
      dpr={[1, 1.25]}
      camera={{ position: [0, 0, 6], fov: 45 }}
      className="pointer-events-none"
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 4, 5]} intensity={0.8} />
      <Float speed={0.8} rotationIntensity={0.3} floatIntensity={0.5}>
        <mesh position={[-2.8, 1.2, -1]}>
          <octahedronGeometry args={[0.7, 0]} />
          <meshStandardMaterial color="#93c5fd" transparent opacity={0.45} roughness={0.4} />
        </mesh>
      </Float>
      <Float speed={0.7} rotationIntensity={0.25} floatIntensity={0.4}>
        <mesh position={[2.8, -1.1, -1.5]}>
          <torusGeometry args={[0.8, 0.18, 12, 24]} />
          <meshStandardMaterial color="#a5b4fc" transparent opacity={0.4} roughness={0.4} />
        </mesh>
      </Float>
    </Canvas>
  );
}
