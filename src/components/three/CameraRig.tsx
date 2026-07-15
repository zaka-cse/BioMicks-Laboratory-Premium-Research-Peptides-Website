"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState, damp } from "@/lib/scrollState";

/**
 * Scroll-driven cinematic camera path.
 * Keyframes follow the creative brief:
 *  0–10%  hold wide in the particle field
 *  10–35% slow push-in and orbit around the DNA
 *  35–50% continue the arc as glassware emerges
 *  50–80% pull back and rise to frame the full laboratory
 *  80–100% glide forward/down, handing off into the Shop section
 */
const KEYS = [
  { t: 0.0, pos: new THREE.Vector3(0, 0.2, 11), look: new THREE.Vector3(0, 0, 0), fov: 42 },
  { t: 0.12, pos: new THREE.Vector3(0.4, 0.3, 9), look: new THREE.Vector3(0, 0.1, 0), fov: 42 },
  { t: 0.24, pos: new THREE.Vector3(2.4, 0.6, 7.2), look: new THREE.Vector3(0, 0.2, 0), fov: 40 },
  { t: 0.38, pos: new THREE.Vector3(3.6, 1.2, 4.6), look: new THREE.Vector3(-0.2, 0.3, 0), fov: 40 },
  { t: 0.52, pos: new THREE.Vector3(1.8, 1.6, 6.4), look: new THREE.Vector3(0, 0.2, -0.6), fov: 44 },
  { t: 0.68, pos: new THREE.Vector3(-1.2, 1.2, 7.6), look: new THREE.Vector3(0.2, 0.4, -0.8), fov: 46 },
  { t: 0.84, pos: new THREE.Vector3(0, 0.6, 8.4), look: new THREE.Vector3(0, 0.3, 0), fov: 46 },
  { t: 1.0, pos: new THREE.Vector3(0, -1.6, 5.2), look: new THREE.Vector3(0, -2.4, 0), fov: 50 },
];

const easeInOut = (t: number) => t * t * (3 - 2 * t);

function sample(p: number, out: { pos: THREE.Vector3; look: THREE.Vector3; fov: number }) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].t) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = easeInOut(Math.min(1, Math.max(0, (p - a.t) / (b.t - a.t))));
  out.pos.lerpVectors(a.pos, b.pos, t);
  out.look.lerpVectors(a.look, b.look, t);
  out.fov = a.fov + (b.fov - a.fov) * t;
}

const tmp = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 42 };
const lookTarget = new THREE.Vector3();

export default function CameraRig() {
  const { camera, pointer } = useThree();
  const sway = useRef({ x: 0, y: 0 });

  useFrame((_, dt) => {
    // Damp the raw scroll progress once per frame — every scene component
    // reads scrollState.smooth so all motion shares the same inertia.
    scrollState.smooth = damp(scrollState.smooth, scrollState.progress, 4.2, dt);
    const p = scrollState.smooth;

    sample(p, tmp);

    // Gentle pointer parallax — barely there, like a handheld dolly.
    sway.current.x = damp(sway.current.x, pointer.x * 0.28, 2.4, dt);
    sway.current.y = damp(sway.current.y, pointer.y * 0.16, 2.4, dt);

    camera.position.set(
      tmp.pos.x + sway.current.x,
      tmp.pos.y + sway.current.y,
      tmp.pos.z
    );
    lookTarget.copy(tmp.look);
    camera.lookAt(lookTarget);

    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(cam.fov - tmp.fov) > 0.01) {
      cam.fov = damp(cam.fov, tmp.fov, 3, dt);
      cam.updateProjectionMatrix();
    }
  });

  return null;
}
