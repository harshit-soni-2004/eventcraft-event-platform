import { useEffect, useMemo } from "react";
import * as THREE from "three";
import QRCode from "qrcode";

export function createNotchedTicketGeometry(
  width = 3.2,
  height = 1.65,
  radius = 0.16,
  notchRadius = 0.14
) {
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
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.018,
    bevelThickness: 0.018,
  });
  geo.center();
  return geo;
}

export function createTicketTexture(
  eventName: string,
  ticketId: string,
  options: {
    dateLine?: string;
    venueLine?: string;
    accentHex?: string;
    maxAnisotropy?: number;
  } = {}
): THREE.CanvasTexture {
  const {
    dateLine = "MAY 20, 2027 · 10:00 AM",
    venueLine = "CONVENTION HALL A",
    accentHex = "#6366f1",
    maxAnisotropy = 8,
  } = options;

  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Rich indigo-to-violet gradient face (distinct from dark background)
  const grad = ctx.createLinearGradient(0, 0, 2048, 1024);
  grad.addColorStop(0, "#312e81");
  grad.addColorStop(0.55, "#4f46e5");
  grad.addColorStop(1, "#7c3aed");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 2048, 1024);

  // Subtle top highlight stripe
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(0, 0, 2048, 22);

  // Dashed perforation line
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.38)";
  ctx.setLineDash([20, 18]);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1450, 56);
  ctx.lineTo(1450, 968);
  ctx.stroke();
  ctx.restore();

  // Wordmark
  ctx.fillStyle = "#e0e7ff";
  ctx.font = "700 42px 'Plus Jakarta Sans', Inter, sans-serif";
  ctx.fillText("EVENTCRAFT", 110, 165);

  // Large event title
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 102px 'Plus Jakarta Sans', Inter, sans-serif";
  const clippedName = eventName.length > 18 ? eventName.slice(0, 17) + "…" : eventName;
  ctx.fillText(clippedName, 110, 380);

  // Date and venue line
  ctx.fillStyle = "#e0e7ff";
  ctx.font = "500 40px Inter, sans-serif";
  ctx.fillText(`${dateLine}  ·  ${venueLine}`, 110, 485);

  // Amber badge: FREE ENTRY - ADMIT ONE
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.roundRect(110, 680, 620, 96, 48);
  ctx.fill();
  ctx.fillStyle = "#0f172a";
  ctx.font = "800 34px Inter, sans-serif";
  ctx.fillText("FREE ENTRY · ADMIT ONE", 156, 740);

  // Stub: real QR code generated via qrcode library
  const qr = QRCode.create(ticketId, { errorCorrectionLevel: "M" });
  const modules = qr.modules;
  const size = modules.size;
  const qrBoxSize = 420;
  const qrOriginX = 1538;
  const qrOriginY = 190;
  const pad = 26;

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(
    qrOriginX - pad,
    qrOriginY - pad,
    qrBoxSize + pad * 2,
    qrBoxSize + pad * 2,
    24
  );
  ctx.fill();

  const cellSize = qrBoxSize / size;
  ctx.fillStyle = "#0f172a";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules.get(r, c)) {
        ctx.fillRect(
          qrOriginX + c * cellSize,
          qrOriginY + r * cellSize,
          Math.ceil(cellSize),
          Math.ceil(cellSize)
        );
      }
    }
  }

  // Monospace ID below QR
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 44px monospace";
  ctx.fillText(ticketId, 1570, 755);

  ctx.fillStyle = accentHex === "#6366f1" ? "#c7d2fe" : "#fde68a";
  ctx.font = "600 28px Inter, sans-serif";
  ctx.fillText("SCAN AT CHECK-IN", 1595, 815);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createNotchedFaceGeometry(
  width = 3.16,
  height = 1.61,
  radius = 0.15,
  notchRadius = 0.135
) {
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

  const geo = new THREE.ShapeGeometry(shape, 16);
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (pos.getX(i) + hw) / width;
    uvs[i * 2 + 1] = (pos.getY(i) + hh) / height;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return geo;
}

export function TicketMesh({
  eventName,
  ticketId,
  dateLine,
  venueLine,
  accentHex = "#6366f1",
  opacity = 1,
  emissiveIntensity = 0.05,
  maxAnisotropy = 8,
  showFoil = true,
}: {
  eventName: string;
  ticketId: string;
  dateLine?: string;
  venueLine?: string;
  accentHex?: string;
  opacity?: number;
  emissiveIntensity?: number;
  maxAnisotropy?: number;
  showFoil?: boolean;
}) {
  const geometry = useMemo(() => createNotchedTicketGeometry(), []);
  const faceGeometry = useMemo(() => createNotchedFaceGeometry(), []);
  const texture = useMemo(
    () =>
      createTicketTexture(eventName, ticketId, {
        dateLine,
        venueLine,
        accentHex,
        maxAnisotropy,
      }),
    [eventName, ticketId, dateLine, venueLine, accentHex, maxAnisotropy]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      faceGeometry.dispose();
      texture.dispose();
    };
  }, [geometry, faceGeometry, texture]);

  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#1e1b4b"
          roughness={0.28}
          metalness={0.45}
          clearcoat={0.9}
          clearcoatRoughness={0.15}
          sheen={0.5}
          sheenColor="#c4b5fd"
          emissive={accentHex}
          emissiveIntensity={emissiveIntensity}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>

      {/* Main Notched Face */}
      <mesh geometry={faceGeometry} position={[0, 0, 0.061]}>
        <meshPhysicalMaterial
          map={texture}
          roughness={0.32}
          metalness={0.08}
          clearcoat={0.75}
          clearcoatRoughness={0.18}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>

      {/* Holographic Foil Strip */}
      {showFoil && (
        <mesh position={[0.64, 0, 0.064]}>
          <planeGeometry args={[0.055, 1.5]} />
          <meshPhysicalMaterial
            color="#c4b5fd"
            roughness={0.15}
            metalness={0.7}
            iridescence={1}
            iridescenceIOR={1.5}
            iridescenceThicknessRange={[140, 520]}
            clearcoat={1}
            transparent
            opacity={0.72 * opacity}
          />
        </mesh>
      )}
    </group>
  );
}
