import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TicketMesh } from "./TicketMesh";

function FlippingTicket({
  eventName,
  registrationCode,
  accentColor,
}: {
  eventName: string;
  registrationCode: string;
  accentColor: string;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const progress = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current || progress.current >= 1) return;
    progress.current = Math.min(1, progress.current + delta * 1.1);
    const eased = 1 - Math.pow(1 - progress.current, 3);
    groupRef.current.rotation.y = (1 - eased) * Math.PI * 1.25;
    groupRef.current.position.y = (1 - eased) * -0.6;
  });

  return (
    <group ref={groupRef}>
      <TicketMesh
        eventName={eventName}
        ticketId={registrationCode}
        accentHex={accentColor}
      />
    </group>
  );
}

function OneTimeConfetti({ accentColor }: { accentColor: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const elapsed = useRef(0);

  const pieces = useMemo(() => {
    const colors = [accentColor, "#f59e0b", "#10b981", "#818cf8"];
    return Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * Math.PI * 2;
      const speed = 1.6 + (i % 4) * 0.45;
      return {
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 1.2,
        vz: ((i % 3) - 1) * 0.6,
        color: colors[i % colors.length],
      };
    });
  }, [accentColor]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    elapsed.current += delta;
    if (elapsed.current > 3.2) return;

    const t = elapsed.current;
    groupRef.current.children.forEach((child, idx) => {
      const p = pieces[idx];
      child.position.set(
        p.vx * t,
        p.vy * t - 2.2 * t * t,
        p.vz * t
      );
      child.rotation.x += delta * 3;
      child.rotation.z += delta * 2.5;
    });
  });

  return (
    <group ref={groupRef}>
      {pieces.map((p, i) => (
        <mesh key={i} position={[0, 0, 0.2]}>
          <planeGeometry args={[0.12, 0.08]} />
          <meshBasicMaterial color={p.color} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

export default function ConfirmationScene({
  eventName = "EventCraft Pass",
  registrationCode = "EV27-CONFIRMED",
  accentColor = "#10b981",
}: {
  eventName?: string;
  registrationCode?: string;
  accentColor?: string;
}) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.4], fov: 42 }} className="pointer-events-none">
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 5, 4]} intensity={1.1} />
      <FlippingTicket
        eventName={eventName}
        registrationCode={registrationCode}
        accentColor={accentColor}
      />
      <OneTimeConfetti accentColor={accentColor} />
    </Canvas>
  );
}
