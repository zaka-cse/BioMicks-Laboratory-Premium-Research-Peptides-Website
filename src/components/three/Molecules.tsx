"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState, reveal } from "@/lib/scrollState";

/**
 * Peptide-inspired molecular clusters floating into view at ~65% scroll.
 * Each molecule is a small ball-and-stick cluster with coral glass atoms.
 */

type Atom = { p: [number, number, number]; r: number };

function makeMolecule(seed: number): { atoms: Atom[]; bonds: [number, number][] } {
  // Deterministic pseudo-random chain so SSR/CSR match.
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  const count = 5 + Math.floor(rand() * 4);
  const atoms: Atom[] = [{ p: [0, 0, 0], r: 0.16 + rand() * 0.06 }];
  const bonds: [number, number][] = [];

  for (let i = 1; i < count; i++) {
    const parent = Math.floor(rand() * atoms.length);
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const d = 0.34 + rand() * 0.1;
    const pp = atoms[parent].p;
    atoms.push({
      p: [
        pp[0] + Math.sin(phi) * Math.cos(theta) * d,
        pp[1] + Math.sin(phi) * Math.sin(theta) * d,
        pp[2] + Math.cos(phi) * d,
      ],
      r: 0.09 + rand() * 0.07,
    });
    bonds.push([parent, i]);
  }
  return { atoms, bonds };
}

function Molecule({
  seed,
  position,
  from,
  to,
}: {
  seed: number;
  position: [number, number, number];
  from: number;
  to: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const { atoms, bonds } = useMemo(() => makeMolecule(seed), [seed]);

  const atomMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#f99a7a",
        roughness: 0.08,
        transmission: 0.55,
        thickness: 0.4,
        ior: 1.45,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        emissive: "#f98c72",
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0,
      }),
    []
  );
  const bondMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#fff5f2",
        roughness: 0.25,
        emissive: "#ffe4da",
        emissiveIntensity: 0.12,
        transparent: true,
        opacity: 0,
      }),
    []
  );

  const bondTransforms = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    return bonds.map(([ai, bi]) => {
      const a = new THREE.Vector3(...atoms[ai].p);
      const b = new THREE.Vector3(...atoms[bi].p);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const dir = b.clone().sub(a);
      const len = dir.length();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.normalize());
      return { mid, quat, len };
    });
  }, [atoms, bonds]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + seed;
    const p = scrollState.smooth;
    const appear = reveal(p, from, to);
    const g = ref.current;
    if (!g) return;
    g.visible = appear > 0.005;
    g.position.set(
      position[0] + Math.sin(t * 0.27) * 0.18,
      position[1] + (1 - appear) * -1.8 + Math.cos(t * 0.22) * 0.16,
      position[2] + Math.sin(t * 0.18) * 0.14
    );
    g.rotation.x = t * 0.09;
    g.rotation.y = t * 0.13 + seed;
    g.scale.setScalar(0.7 + appear * 0.3);
    atomMat.opacity = appear * 0.95;
    bondMat.opacity = appear * 0.8;
  });

  return (
    <group ref={ref} visible={false}>
      {atoms.map((a, i) => (
        <mesh key={i} position={a.p} material={atomMat}>
          <sphereGeometry args={[a.r, 20, 20]} />
        </mesh>
      ))}
      {bondTransforms.map((b, i) => (
        <mesh key={i} position={b.mid} quaternion={b.quat} material={bondMat}>
          <cylinderGeometry args={[0.028, 0.028, b.len, 8]} />
        </mesh>
      ))}
    </group>
  );
}

export default function Molecules() {
  return (
    <group>
      <Molecule seed={1234} position={[-2.6, 1.6, -1.2]} from={0.6} to={0.74} />
      <Molecule seed={5678} position={[3.0, 0.3, -0.8]} from={0.62} to={0.76} />
      <Molecule seed={91011} position={[-3.4, -0.6, 0.2]} from={0.64} to={0.78} />
      <Molecule seed={121314} position={[2.2, 2.2, -2.6]} from={0.66} to={0.8} />
      <Molecule seed={151617} position={[0.8, -1.9, -0.4]} from={0.63} to={0.77} />
    </group>
  );
}
