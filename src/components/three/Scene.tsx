"use client";

import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { EffectComposer, Bloom, DepthOfField, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import CameraRig from "./CameraRig";
import Particles from "./Particles";
import DnaHelix from "./DnaHelix";
import Glassware from "./Glassware";
import Molecules from "./Molecules";

/**
 * Bright peach studio: a soft procedural environment lights the glass,
 * three warm lights shape it, gentle bloom + DoF give the CGI polish.
 */
function StudioEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      {/* warm dome */}
      <color attach="background" args={["#f9c4b8"]} />
      {/* big soft key above */}
      <Lightformer intensity={2.4} color="#fff5f2" position={[0, 5, -2]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
      {/* warm side cards */}
      <Lightformer intensity={1.2} color="#ffd9c8" position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
      <Lightformer intensity={1.0} color="#ffe9df" position={[5, 0, 1]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
      {/* soft floor bounce */}
      <Lightformer intensity={0.7} color="#f9a98c" position={[0, -4, 0]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} />
    </Environment>
  );
}

function SceneContents({ quality }: { quality: "high" | "low" }) {
  return (
    <>
      <CameraRig />

      {/* Warm ambient + volumetric-feeling directional glow */}
      <ambientLight intensity={0.55} color="#ffe4d6" />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#fff5f2" />
      <directionalLight position={[-5, 2, -3]} intensity={0.5} color="#f99a7a" />
      <pointLight position={[0, 0, 2]} intensity={0.8} color="#ffb59d" distance={12} decay={2} />

      <StudioEnvironment />

      {/* Distance fog melts geometry into the gradient backdrop */}
      <fog attach="fog" args={["#f7b29e", 9, 24]} />

      <Particles count={quality === "high" ? 420 : 220} />
      <DnaHelix />
      <Glassware />
      <Molecules />

      {quality === "high" && (
        <EffectComposer multisampling={0}>
          <DepthOfField focusDistance={0.02} focalLength={0.06} bokehScale={2.4} />
          <Bloom intensity={0.35} luminanceThreshold={0.82} luminanceSmoothing={0.3} mipmapBlur />
          <Vignette eskil={false} offset={0.12} darkness={0.42} />
        </EffectComposer>
      )}
    </>
  );
}

export default function Scene() {
  // Lower fidelity on small screens / low-power devices for a steady 60fps.
  const quality = useMemo<"high" | "low">(() => {
    if (typeof window === "undefined") return "high";
    const smallScreen = window.innerWidth < 768;
    const lowCores = (navigator.hardwareConcurrency ?? 8) <= 4;
    return smallScreen || lowCores ? "low" : "high";
  }, []);

  return (
    <Canvas
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      dpr={[1, quality === "high" ? 2 : 1.5]}
      camera={{ position: [0, 0.2, 11], fov: 42, near: 0.1, far: 60 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Suspense fallback={null}>
        <SceneContents quality={quality} />
      </Suspense>
    </Canvas>
  );
}
