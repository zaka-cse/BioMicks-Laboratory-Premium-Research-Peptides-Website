"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState, reveal } from "@/lib/scrollState";

function makeSoftSprite() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(
    size / 2, size / 2, 0,
    size / 2, size / 2, size / 2
  );
  g.addColorStop(0, "rgba(255,245,242,1)");
  g.addColorStop(0.35, "rgba(255,235,228,0.55)");
  g.addColorStop(1, "rgba(255,235,228,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Microscopic dust suspended in the lab air.
 * Two layers rotating at slightly different speeds for parallax depth.
 */
export default function Particles({ count = 420 }: { count?: number }) {
  const near = useRef<THREE.Points>(null);
  const far = useRef<THREE.Points>(null);
  const nearMat = useRef<THREE.PointsMaterial>(null);
  const farMat = useRef<THREE.PointsMaterial>(null);

  const sprite = useMemo(makeSoftSprite, []);

  const [nearGeo, farGeo] = useMemo(() => {
    const make = (n: number, spread: number) => {
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        pos[i * 3] = (Math.random() - 0.5) * spread;
        pos[i * 3 + 1] = (Math.random() - 0.5) * spread * 0.6;
        pos[i * 3 + 2] = (Math.random() - 0.5) * spread;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      return geo;
    };
    return [make(Math.floor(count * 0.4), 14), make(Math.floor(count * 0.6), 26)];
  }, [count]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const p = scrollState.smooth;
    // Particles are the first thing to appear (0% → 10%),
    // and they thin out slightly as the camera pushes through at the end.
    const presence = reveal(p, 0.0, 0.08) * (1 - reveal(p, 0.94, 1) * 0.7);

    if (near.current) {
      near.current.rotation.y = t * 0.016 + p * 0.6;
      near.current.position.y = Math.sin(t * 0.11) * 0.25;
    }
    if (far.current) {
      far.current.rotation.y = -t * 0.009 + p * 0.35;
      far.current.position.y = Math.cos(t * 0.08) * 0.35;
    }
    if (nearMat.current) nearMat.current.opacity = 0.5 * presence;
    if (farMat.current) farMat.current.opacity = 0.3 * presence;
  });

  return (
    <group>
      <points ref={near} geometry={nearGeo}>
        <pointsMaterial
          ref={nearMat}
          map={sprite}
          size={0.075}
          sizeAttenuation
          transparent
          opacity={0}
          depthWrite={false}
          color="#fff5f2"
        />
      </points>
      <points ref={far} geometry={farGeo}>
        <pointsMaterial
          ref={farMat}
          map={sprite}
          size={0.14}
          sizeAttenuation
          transparent
          opacity={0}
          depthWrite={false}
          color="#ffe9df"
        />
      </points>
    </group>
  );
}
