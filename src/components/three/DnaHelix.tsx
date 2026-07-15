"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState, reveal } from "@/lib/scrollState";

const HELIX_TURNS = 2.6;
const RUNGS = 26;
const HELIX_HEIGHT = 5.2;
const HELIX_RADIUS = 0.85;

/**
 * Translucent coral DNA helix with a soft internal glow.
 * Backbone strands are tube geometry; rungs and base-pair nodes are instanced.
 */
export default function DnaHelix() {
  const group = useRef<THREE.Group>(null);
  const nodeMat = useRef<THREE.MeshPhysicalMaterial>(null);
  const rungMat = useRef<THREE.MeshPhysicalMaterial>(null);
  const coreMat = useRef<THREE.MeshBasicMaterial>(null);

  // One material shared by both backbone strands so opacity animates in lockstep.
  const strandMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#f98c72",
        roughness: 0.12,
        metalness: 0,
        transmission: 0.55,
        thickness: 0.6,
        ior: 1.42,
        clearcoat: 1,
        clearcoatRoughness: 0.15,
        transparent: true,
        opacity: 0,
        emissive: "#f97c5e",
        emissiveIntensity: 0.22,
      }),
    []
  );

  const { strandA, strandB, rungs } = useMemo(() => {
    const ptsA: THREE.Vector3[] = [];
    const ptsB: THREE.Vector3[] = [];
    const rungList: { mid: THREE.Vector3; quat: THREE.Quaternion; len: number; a: THREE.Vector3; b: THREE.Vector3 }[] = [];

    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * Math.PI * 2 * HELIX_TURNS;
      const y = (t - 0.5) * HELIX_HEIGHT;
      ptsA.push(new THREE.Vector3(Math.cos(angle) * HELIX_RADIUS, y, Math.sin(angle) * HELIX_RADIUS));
      ptsB.push(new THREE.Vector3(Math.cos(angle + Math.PI) * HELIX_RADIUS, y, Math.sin(angle + Math.PI) * HELIX_RADIUS));
    }

    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < RUNGS; i++) {
      const t = (i + 0.5) / RUNGS;
      const angle = t * Math.PI * 2 * HELIX_TURNS;
      const y = (t - 0.5) * HELIX_HEIGHT;
      const a = new THREE.Vector3(Math.cos(angle) * HELIX_RADIUS, y, Math.sin(angle) * HELIX_RADIUS);
      const b = new THREE.Vector3(Math.cos(angle + Math.PI) * HELIX_RADIUS, y, Math.sin(angle + Math.PI) * HELIX_RADIUS);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const dir = b.clone().sub(a).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir);
      rungList.push({ mid, quat, len: a.distanceTo(b), a, b });
    }

    return {
      strandA: new THREE.CatmullRomCurve3(ptsA),
      strandB: new THREE.CatmullRomCurve3(ptsB),
      rungs: rungList,
    };
  }, []);

  const rungMatrices = useMemo(() => {
    const scale = new THREE.Vector3();
    return rungs.map((r) => {
      const m = new THREE.Matrix4();
      scale.set(1, r.len * 0.82, 1);
      m.compose(r.mid, r.quat, scale);
      return m;
    });
  }, [rungs]);

  const nodeMatrices = useMemo(() => {
    const list: THREE.Matrix4[] = [];
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(1, 1, 1);
    rungs.forEach((r) => {
      list.push(new THREE.Matrix4().compose(r.a, q, s));
      list.push(new THREE.Matrix4().compose(r.b, q, s));
    });
    return list;
  }, [rungs]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const p = scrollState.smooth;

    // 10% — light reveals the DNA; 20% — rotation ramps in.
    const appear = reveal(p, 0.08, 0.2);
    const spin = reveal(p, 0.16, 0.35);

    if (group.current) {
      // Slow inertial rotation: base drift + scroll-driven turn.
      group.current.rotation.y = t * 0.05 * spin + p * Math.PI * 1.35;
      group.current.rotation.z = 0.16 + Math.sin(t * 0.18) * 0.02;
      group.current.position.y = Math.sin(t * 0.3) * 0.08;
      const s = 0.86 + appear * 0.14;
      group.current.scale.setScalar(s);
      group.current.visible = appear > 0.005;
    }

    const strandOpacity = appear * 0.92;
    strandMat.opacity = strandOpacity;
    if (rungMat.current) rungMat.current.opacity = appear * 0.75;
    if (nodeMat.current) nodeMat.current.opacity = appear * 0.95;
    if (coreMat.current) {
      // Subtle breathing of the internal glow.
      coreMat.current.opacity = appear * (0.14 + Math.sin(t * 0.8) * 0.035);
    }
  });

  return (
    <group ref={group} visible={false}>
      {/* Backbone strands — translucent coral glass */}
      <mesh material={strandMat}>
        <tubeGeometry args={[strandA, 220, 0.085, 14, false]} />
      </mesh>
      <mesh material={strandMat}>
        <tubeGeometry args={[strandB, 220, 0.085, 14, false]} />
      </mesh>

      {/* Base-pair rungs */}
      <instancedMesh
        args={[undefined, undefined, RUNGS]}
        ref={(mesh) => {
          if (!mesh) return;
          rungMatrices.forEach((m, i) => mesh.setMatrixAt(i, m));
          mesh.instanceMatrix.needsUpdate = true;
        }}
      >
        <cylinderGeometry args={[0.032, 0.032, 1, 10]} />
        <meshPhysicalMaterial
          ref={rungMat}
          color="#fff5f2"
          roughness={0.2}
          transmission={0.4}
          thickness={0.3}
          transparent
          opacity={0}
          emissive="#ffd9cc"
          emissiveIntensity={0.15}
        />
      </instancedMesh>

      {/* Base-pair nodes */}
      <instancedMesh
        args={[undefined, undefined, RUNGS * 2]}
        ref={(mesh) => {
          if (!mesh) return;
          nodeMatrices.forEach((m, i) => mesh.setMatrixAt(i, m));
          mesh.instanceMatrix.needsUpdate = true;
        }}
      >
        <sphereGeometry args={[0.11, 18, 18]} />
        <meshPhysicalMaterial
          ref={nodeMat}
          color="#f99a7a"
          roughness={0.08}
          transmission={0.5}
          thickness={0.5}
          ior={1.45}
          clearcoat={1}
          clearcoatRoughness={0.1}
          transparent
          opacity={0}
          emissive="#f98c72"
          emissiveIntensity={0.3}
        />
      </instancedMesh>

      {/* Internal glow core */}
      <mesh>
        <cylinderGeometry args={[0.5, 0.5, HELIX_HEIGHT * 0.92, 20, 1, true]} />
        <meshBasicMaterial
          ref={coreMat}
          color="#ffb59d"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
