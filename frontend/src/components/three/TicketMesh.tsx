import { useMemo } from "react";
import * as THREE from "three";

export function createNotchedTicketGeometry(width = 3.2, height = 1.65, radius = 0.16, notchRadius = 0.14) {
  const hw = width / 2;
  const hh = height / 2;
  const shape = new THREE.Shape();

  shape.moveTo(-hw + radius, -hh);
  shape.lineTo(hw - radius, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + radius);
  shape.lineTo(hw, -notchRadius);
  shape.absarc(hw, 0, notchRadius, -Math.PI / 2, Math.PI / 2, true);
  shape.lineTo(hw, hh - radius);
  shape.quadraticCurveTo(hw, hh, hw - radius, hh);
  shape.lineTo(-hw + radius, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - radius);
  shape.lineTo(-hw, notchRadius);
  shape.absarc(-hw, 0, notchRadius, Math.PI / 2, -Math.PI / 2, true);
  shape.lineTo(-hw, -hh + radius);
  shape.quadraticCurveTo(-hw, -hh, -hw + radius, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.02,
    bevelThickness: 0.02,
  });
  geo.center();
  return geo;
}

export function createTicketTexture(
  eventName: string,
  ticketId: string,
  accentHex = "#6366f1"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 768, 384);
  grad.addColorStop(0, "#0f172a");
  grad.addColorStop(1, "#1e1b4b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 384);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 768, 12);

  // Dashed perforation line
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(540, 24);
  ctx.lineTo(540, 360);
  ctx.stroke();
  ctx.restore();

  // Brand
  ctx.fillStyle = "#a5b4fc";
  ctx.font = "bold 20px Inter, sans-serif";
  ctx.fillText("EVENTCRAFT", 42, 68);

  // Event name
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 36px Inter, sans-serif";
  const clippedName = eventName.length > 22 ? eventName.slice(0, 21) + "…" : eventName;
  ctx.fillText(clippedName, 42, 155);

  // Seat / ID line
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "600 22px monospace";
  ctx.fillText(`PASS · ${ticketId}`, 42, 230);

  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 18px Inter, sans-serif";
  ctx.fillText("ADMIT ONE · FREE ENTRY", 42, 316);

  // Deterministic QR-like grid on right stub
  const startX = 578;
  const startY = 104;
  const cell = 14;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(startX - 10, startY - 10, 148, 148);
  ctx.fillStyle = "#0f172a";
  const seed = ticketId.split("").reduce((acc, c) => acc + c.charCodeAt(0), 7);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const corner = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
      const fill = corner || ((r * 13 + c * 7 + seed) % 3 === 0);
      if (fill) {
        ctx.fillRect(startX + c * cell, startY + r * cell, cell - 2, cell - 2);
      }
    }
  }

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 14px monospace";
  ctx.fillText(ticketId, 586, 290);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function TicketMesh({
  eventName,
  ticketId,
  accentHex = "#6366f1",
}: {
  eventName: string;
  ticketId: string;
  accentHex?: string;
}) {
  const geometry = useMemo(() => createNotchedTicketGeometry(), []);
  const texture = useMemo(
    () => createTicketTexture(eventName, ticketId, accentHex),
    [eventName, ticketId, accentHex]
  );

  return (
    <group>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color="#1e293b"
          roughness={0.35}
          metalness={0.35}
          emissive={accentHex}
          emissiveIntensity={0.12}
        />
      </mesh>
      <mesh position={[0, 0, 0.062]}>
        <planeGeometry args={[2.95, 1.48]} />
        <meshStandardMaterial map={texture} roughness={0.4} metalness={0.1} />
      </mesh>
    </group>
  );
}
