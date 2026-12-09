import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import type { Group, Points } from "three";
import { TicketMesh } from "./TicketMesh";

function DriftingParticles({ color = "#818cf8" }: { color?: string }) {
  const pointsRef = useRef<Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(40 * 3);
    for (let i = 0; i < 40; i++) {
      arr[i * 3] = (Math.sin(i * 12.9898) * 0.5) * 6;
      arr[i * 3 + 1] = (Math.cos(i * 78.233) * 0.5) * 4;
      arr[i * 3 + 2] = -1.5 - (i % 5) * 0.4;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = clock.getElapsedTime() * 0.04;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={40}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.06} color={color} transparent opacity={0.65} />
    </points>
  );
}

function InteractiveTicket({ position = [0, 0, 0], scale = 1, eventName = "TechFest 2027", ticketId = "TF27-8K3QZ", accent = "#6366f1" }: {
  position?: [number, number, number];
  scale?: number;
  eventName?: string;
  ticketId?: string;
  accent?: string;
}) {
  const groupRef = useRef<Group>(null);

  useFrame(({ pointer }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += (pointer.x * 0.45 - 0.15 - groupRef.current.rotation.y) * 0.06;
    groupRef.current.rotation.x += (-pointer.y * 0.28 + 0.08 - groupRef.current.rotation.x) * 0.06;
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <Float speed={1.6} rotationIntensity={0.22} floatIntensity={0.45}>
        <TicketMesh eventName={eventName} ticketId={ticketId} accentHex={accent} />
      </Float>
    </group>
  );
}

export default function HeroScene({ isDark = true }: { isDark?: boolean }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.3], fov: 44 }}>
      <ambientLight intensity={isDark ? 0.8 : 1.05} />
      <directionalLight position={[4, 5, 4]} intensity={isDark ? 1.2 : 0.9} color="#ffffff" />
      <pointLight position={[-2.5, -1.5, 2]} intensity={isDark ? 1.1 : 0.5} color="#818cf8" />
      <InteractiveTicket scale={1.15} />
      <group position={[-2.2, 1.15, -1.8]} scale={0.42} rotation={[0.2, 0.4, -0.15]}>
        <Float speed={1.2} floatIntensity={0.6}>
          <TicketMesh eventName="Design Summit" ticketId="DS27-19A" accentHex="#8b5cf6" />
        </Float>
      </group>
      <group position={[2.1, -1.1, -2.0]} scale={0.38} rotation={[-0.15, -0.35, 0.2]}>
        <Float speed={1.4} floatIntensity={0.5}>
          <TicketMesh eventName="Dev Meetup" ticketId="DM27-44B" accentHex="#f59e0b" />
        </Float>
      </group>
      <DriftingParticles color={isDark ? "#a5b4fc" : "#6366f1"} />
    </Canvas>
  );
}
