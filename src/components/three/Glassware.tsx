"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState, reveal } from "@/lib/scrollState";

/**
 * Premium laboratory glassware emerging from the background at ~50% scroll:
 * a flask, a beaker and two test tubes with softly glowing coral liquid.
 * Real transmission glass, gently drifting as if suspended.
 */

const GLASS = {
  color: "#ffffff",
  roughness: 0.04,
  metalness: 0,
  transmission: 1,
  thickness: 0.35,
  ior: 1.5,
  clearcoat: 1,
  clearcoatRoughness: 0.06,
  attenuationColor: "#ffd9cc",
  attenuationDistance: 2.5,
  transparent: true,
  depthWrite: false,
} as const;

const LIQUID = {
  color: "#f98c72",
  roughness: 0.15,
  transmission: 0.75,
  thickness: 1.2,
  ior: 1.33,
  emissive: "#f97c5e",
  transparent: true,
  depthWrite: false,
} as const;

function useDrift(
  ref: React.RefObject<THREE.Group | null>,
  base: [number, number, number],
  seed: number,
  from: number,
  to: number
) {
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + seed * 20;
    const p = scrollState.smooth;
    const appear = reveal(p, from, to);
    const g = ref.current;
    if (!g) return;
    g.visible = appear > 0.005;
    // Rise into place as it appears, then float.
    g.position.set(
      base[0] + Math.sin(t * 0.24) * 0.12,
      base[1] - (1 - appear) * 1.4 + Math.sin(t * 0.31 + seed) * 0.1,
      base[2] + Math.cos(t * 0.19) * 0.1
    );
    g.rotation.y = Math.sin(t * 0.12) * 0.14 + seed;
    g.rotation.z = Math.sin(t * 0.17 + seed) * 0.035;
    const s = 0.75 + appear * 0.25;
    g.scale.setScalar(s);
    // Fade all materials in the group.
    g.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        const m = o.material as THREE.MeshPhysicalMaterial;
        m.opacity = (m.userData.baseOpacity ?? 1) * appear;
      }
    });
  });
}

function Flask(props: { position: [number, number, number]; seed: number; from: number; to: number }) {
  const ref = useRef<THREE.Group>(null);
  useDrift(ref, props.position, props.seed, props.from, props.to);

  const glassGeo = useMemo(() => {
    // Erlenmeyer profile via lathe.
    const pts: THREE.Vector2[] = [];
    pts.push(new THREE.Vector2(0.001, 0));
    pts.push(new THREE.Vector2(0.62, 0));
    pts.push(new THREE.Vector2(0.6, 0.06));
    pts.push(new THREE.Vector2(0.16, 1.05));
    pts.push(new THREE.Vector2(0.15, 1.38));
    pts.push(new THREE.Vector2(0.18, 1.42));
    pts.push(new THREE.Vector2(0.16, 1.44));
    return new THREE.LatheGeometry(pts, 42);
  }, []);

  const liquidGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    pts.push(new THREE.Vector2(0.001, 0.04));
    pts.push(new THREE.Vector2(0.56, 0.04));
    pts.push(new THREE.Vector2(0.42, 0.42));
    pts.push(new THREE.Vector2(0.001, 0.42));
    return new THREE.LatheGeometry(pts, 36);
  }, []);

  return (
    <group ref={ref} visible={false}>
      <mesh geometry={glassGeo}>
        <meshPhysicalMaterial {...GLASS} opacity={0} userData={{ baseOpacity: 1 }} />
      </mesh>
      <mesh geometry={liquidGeo}>
        <meshPhysicalMaterial {...LIQUID} emissiveIntensity={0.4} opacity={0} userData={{ baseOpacity: 0.9 }} />
      </mesh>
    </group>
  );
}

function TestTube(props: { position: [number, number, number]; seed: number; from: number; to: number; fill?: number }) {
  const ref = useRef<THREE.Group>(null);
  useDrift(ref, props.position, props.seed, props.from, props.to);
  const fill = props.fill ?? 0.45;

  return (
    <group ref={ref} visible={false}>
      {/* tube wall */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 1, 24, 1, true]} />
        <meshPhysicalMaterial {...GLASS} side={THREE.DoubleSide} opacity={0} userData={{ baseOpacity: 1 }} />
      </mesh>
      {/* rounded bottom */}
      <mesh>
        <sphereGeometry args={[0.14, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshPhysicalMaterial {...GLASS} side={THREE.DoubleSide} opacity={0} userData={{ baseOpacity: 1 }} />
      </mesh>
      {/* glowing liquid column */}
      <mesh position={[0, fill / 2 - 0.02, 0]}>
        <cylinderGeometry args={[0.115, 0.115, fill, 20]} />
        <meshPhysicalMaterial {...LIQUID} emissiveIntensity={0.5} opacity={0} userData={{ baseOpacity: 0.92 }} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <sphereGeometry args={[0.115, 20, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshPhysicalMaterial {...LIQUID} emissiveIntensity={0.5} opacity={0} userData={{ baseOpacity: 0.92 }} />
      </mesh>
    </group>
  );
}

function Beaker(props: { position: [number, number, number]; seed: number; from: number; to: number }) {
  const ref = useRef<THREE.Group>(null);
  useDrift(ref, props.position, props.seed, props.from, props.to);

  return (
    <group ref={ref} visible={false}>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.42, 0.4, 0.9, 32, 1, true]} />
        <meshPhysicalMaterial {...GLASS} side={THREE.DoubleSide} opacity={0} userData={{ baseOpacity: 1 }} />
      </mesh>
      <mesh position={[0, 0.005, 0]}>
        <cylinderGeometry args={[0.4, 0.4, 0.02, 32]} />
        <meshPhysicalMaterial {...GLASS} opacity={0} userData={{ baseOpacity: 1 }} />
      </mesh>
      <mesh position={[0, 0.19, 0]}>
        <cylinderGeometry args={[0.375, 0.375, 0.34, 28]} />
        <meshPhysicalMaterial {...LIQUID} emissiveIntensity={0.35} opacity={0} userData={{ baseOpacity: 0.88 }} />
      </mesh>
    </group>
  );
}

export default function Glassware() {
  return (
    <group>
      <Flask position={[-3.1, -1.3, -1.6]} seed={0.4} from={0.44} to={0.58} />
      <Beaker position={[3.2, -1.1, -2.2]} seed={1.7} from={0.48} to={0.62} />
      <TestTube position={[-2.2, 0.6, -3.0]} seed={2.9} from={0.5} to={0.64} fill={0.5} />
      <TestTube position={[2.5, 1.1, -3.4]} seed={4.2} from={0.52} to={0.66} fill={0.38} />
    </group>
  );
}
