import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Points } from "three";

function TintedParticles({ color }: { color: string }) {
  const ref = useRef<Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(55 * 3);
    for (let i = 0; i < 55; i++) {
      arr[i * 3] = Math.sin(i * 9.7) * 5;
      arr[i * 3 + 1] = Math.cos(i * 5.3) * 3;
      arr[i * 3 + 2] = -1 - (i % 4) * 0.5;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.035;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={55} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.07} color={color} transparent opacity={0.55} />
    </points>
  );
}

export default function ImmersiveBackgroundScene({
  primaryColor = "#6366f1",
}: {
  primaryColor?: string;
}) {
  return (
    <Canvas dpr={[1, 1.25]} camera={{ position: [0, 0, 5], fov: 45 }} className="pointer-events-none">
      <TintedParticles color={primaryColor} />
    </Canvas>
  );
}
