"use client";

import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Eye,
  Layers,
  Maximize2,
  Minimize2,
  Palette,
  RotateCcw,
  RotateCw,
  Sparkles,
} from "lucide-react";
import { useRef, useState } from "react";
import * as THREE from "three";

interface Product3DViewerProps {
  modelUrl?: string;
  productName: string;
  productImage?: string;
}

type MaterialFinish = "gold" | "rosegold" | "silver" | "stealth";

const FINISHES: Record<
  MaterialFinish,
  { name: string; bezel: string; accent: string; case: string; dial: string }
> = {
  gold: {
    name: "Yellow Gold",
    bezel: "#d4af37",
    accent: "#fef08a",
    case: "#14171d",
    dial: "#070a0f",
  },
  rosegold: {
    name: "Rose Gold",
    bezel: "#e8a584",
    accent: "#ffd1bd",
    case: "#231816",
    dial: "#120b0a",
  },
  silver: {
    name: "Polished Steel",
    bezel: "#e2e8f0",
    accent: "#ffffff",
    case: "#1e293b",
    dial: "#080d1a",
  },
  stealth: {
    name: "Stealth Carbon",
    bezel: "#334155",
    accent: "#94a3b8",
    case: "#0f172a",
    dial: "#020617",
  },
};

function DetailedWatchModel({
  isAutoRotating,
  isExploded,
  finish,
}: {
  isAutoRotating: boolean;
  isExploded: boolean;
  finish: MaterialFinish;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const secondHandRef = useRef<THREE.Group>(null);

  // Exploded view lerp offset target (0 = normal, 1 = exploded)
  const explodedProgress = useRef(0);

  // Individual mesh refs for exploded translation
  const glassRef = useRef<THREE.Mesh>(null);
  const bezelRef = useRef<THREE.Group>(null);
  const handsRef = useRef<THREE.Group>(null);
  const dialRef = useRef<THREE.Group>(null);
  const movementRef = useRef<THREE.Group>(null);
  const backCaseRef = useRef<THREE.Mesh>(null);

  const colors = FINISHES[finish];

  useFrame((_, delta) => {
    // 1. Auto rotation
    if (groupRef.current && isAutoRotating) {
      groupRef.current.rotation.y += delta * 0.45;
    }

    // 2. Smooth second hand sweep
    if (secondHandRef.current) {
      secondHandRef.current.rotation.y -= delta * 1.6;
    }

    // 3. Exploded view animation lerp
    const target = isExploded ? 1 : 0;
    explodedProgress.current = THREE.MathUtils.lerp(
      explodedProgress.current,
      target,
      delta * 4,
    );

    const exp = explodedProgress.current;

    if (glassRef.current) glassRef.current.position.y = 0.22 + exp * 0.7;
    if (bezelRef.current) bezelRef.current.position.y = 0.18 + exp * 0.5;
    if (handsRef.current) handsRef.current.position.y = 0.14 + exp * 0.35;
    if (dialRef.current) dialRef.current.position.y = 0.1 + exp * 0.2;
    if (movementRef.current) movementRef.current.position.y = 0.0 + exp * 0.05;
    if (backCaseRef.current) backCaseRef.current.position.y = -0.16 - exp * 0.4;
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* 1. Main Outer Watch Body / Mid Case */}
      <group ref={movementRef}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[1.06, 1.06, 0.26, 64]} />
          <meshPhysicalMaterial
            color={colors.case}
            metalness={0.94}
            roughness={0.12}
            clearcoat={0.3}
            envMapIntensity={2.2}
          />
        </mesh>

        {/* 4 Curved Watch Lugs (Horns) */}
        {[
          { x: -0.82, z: 0.98, rotY: 0.25 },
          { x: 0.82, z: 0.98, rotY: -0.25 },
          { x: -0.82, z: -0.98, rotY: -0.25 },
          { x: 0.82, z: -0.98, rotY: 0.25 },
        ].map((lug, i) => (
          <group
            key={i}
            position={[lug.x, -0.02, lug.z]}
            rotation={[0, lug.rotY, 0]}
          >
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.22, 0.24, 0.45]} />
              <meshPhysicalMaterial
                color={colors.case}
                metalness={0.94}
                roughness={0.15}
                envMapIntensity={2}
              />
            </mesh>
          </group>
        ))}

        {/* Side Crown Button & Chronograph Pushers */}
        <group position={[1.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.18, 32]} />
            <meshStandardMaterial
              color={colors.bezel}
              metalness={0.96}
              roughness={0.1}
              envMapIntensity={2}
            />
          </mesh>
        </group>
        <mesh
          position={[1.05, 0, 0.45]}
          rotation={[0, 0.4, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.06, 0.06, 0.14, 24]} />
          <meshStandardMaterial
            color={colors.bezel}
            metalness={0.92}
            roughness={0.1}
          />
        </mesh>
        <mesh
          position={[1.05, 0, -0.45]}
          rotation={[0, -0.4, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.06, 0.06, 0.14, 24]} />
          <meshStandardMaterial
            color={colors.bezel}
            metalness={0.92}
            roughness={0.1}
          />
        </mesh>
      </group>

      {/* 2. Fluted Luxury Bezel */}
      <group ref={bezelRef} position={[0, 0.18, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[1.08, 1.05, 0.08, 64]} />
          <meshPhysicalMaterial
            color={colors.bezel}
            metalness={0.96}
            roughness={0.08}
            clearcoat={0.6}
            envMapIntensity={2.5}
          />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <torusGeometry args={[1.06, 0.035, 16, 64]} />
          <meshStandardMaterial
            color={colors.accent}
            metalness={0.98}
            roughness={0.05}
          />
        </mesh>
      </group>

      {/* 3. Detailed Sunburst Dial Surface & Markings */}
      <group ref={dialRef} position={[0, 0.1, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.96, 0.96, 0.02, 64]} />
          <meshStandardMaterial
            color={colors.dial}
            metalness={0.8}
            roughness={0.2}
            envMapIntensity={1.5}
          />
        </mesh>

        {/* Sunray Inner Ring */}
        <mesh position={[0, 0.012, 0]}>
          <ringGeometry args={[0.35, 0.94, 64]} />
          <meshStandardMaterial
            color={colors.dial}
            metalness={0.9}
            roughness={0.12}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* 60 Minute Scale Track */}
        {Array.from({ length: 60 }).map((_, i) => {
          const rad = (i * 6 * Math.PI) / 180;
          const isFive = i % 5 === 0;
          const r = 0.9;
          return (
            <mesh
              key={i}
              position={[Math.cos(rad) * r, 0.012, Math.sin(rad) * r]}
              rotation={[0, -rad, 0]}
            >
              <boxGeometry args={[0.012, 0.005, isFive ? 0.04 : 0.018]} />
              <meshStandardMaterial
                color={isFive ? colors.bezel : "#94a3b8"}
                metalness={0.8}
              />
            </mesh>
          );
        })}

        {/* 12 Hour Markers */}
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
          (angle) => {
            const rad = (angle * Math.PI) / 180;
            const r = 0.81;
            const x = Math.cos(rad) * r;
            const z = Math.sin(rad) * r;
            const isMain = angle % 90 === 0;
            return (
              <group
                key={angle}
                position={[x, 0.02, z]}
                rotation={[0, -rad, 0]}
              >
                <mesh castShadow>
                  <boxGeometry
                    args={[isMain ? 0.07 : 0.04, 0.025, isMain ? 0.16 : 0.1]}
                  />
                  <meshStandardMaterial
                    color={colors.bezel}
                    metalness={0.96}
                    roughness={0.08}
                  />
                </mesh>
                <mesh position={[0, 0.013, 0]}>
                  <boxGeometry
                    args={[isMain ? 0.035 : 0.02, 0.005, isMain ? 0.11 : 0.06]}
                  />
                  <meshStandardMaterial
                    color="#e0f2fe"
                    emissive="#bae6fd"
                    emissiveIntensity={0.25}
                  />
                </mesh>
              </group>
            );
          },
        )}

        {/* 3 Sub-Dials */}
        {[
          { x: -0.38, z: 0 },
          { x: 0.38, z: 0 },
          { x: 0, z: 0.38 },
        ].map((sub, i) => (
          <group key={i} position={[sub.x, 0.015, sub.z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.22, 32]} />
              <meshStandardMaterial
                color="#020408"
                metalness={0.88}
                roughness={0.3}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.001]}>
              <ringGeometry args={[0.2, 0.22, 32]} />
              <meshStandardMaterial color={colors.bezel} metalness={0.95} />
            </mesh>
            <mesh position={[0, 0.008, 0]} rotation={[0, i * 1.7 + 0.4, 0]}>
              <boxGeometry args={[0.015, 0.008, 0.16]} />
              <meshStandardMaterial color={colors.accent} />
            </mesh>
          </group>
        ))}

        {/* Date Window */}
        <group position={[0.45, 0.015, 0]}>
          <mesh>
            <boxGeometry args={[0.18, 0.015, 0.15]} />
            <meshStandardMaterial color={colors.bezel} metalness={0.95} />
          </mesh>
          <mesh position={[0, 0.002, 0]}>
            <boxGeometry args={[0.14, 0.015, 0.11]} />
            <meshStandardMaterial color="#ffffff" roughness={0.2} />
          </mesh>
        </group>
      </group>

      {/* 4. Watch Hands */}
      <group ref={handsRef} position={[0, 0.14, 0]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.04, 32]} />
          <meshStandardMaterial color={colors.bezel} metalness={0.98} />
        </mesh>
        <mesh position={[0, 0.015, 0.2]} rotation={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[0.045, 0.018, 0.45]} />
          <meshStandardMaterial
            color={colors.accent}
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
        <mesh position={[0, 0.022, -0.24]} rotation={[0, -0.7, 0]} castShadow>
          <boxGeometry args={[0.035, 0.018, 0.65]} />
          <meshStandardMaterial
            color={colors.accent}
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
        <group ref={secondHandRef}>
          <mesh position={[0, 0.03, 0.1]} castShadow>
            <boxGeometry args={[0.015, 0.012, 0.82]} />
            <meshStandardMaterial
              color={colors.bezel}
              metalness={0.98}
              roughness={0.05}
            />
          </mesh>
        </group>
      </group>

      {/* 5. Curved Sapphire Crystal Glass Dome */}
      <mesh ref={glassRef} position={[0, 0.22, 0]}>
        <cylinderGeometry args={[1.02, 1.02, 0.02, 64]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.3}
          roughness={0.02}
          transmission={0.94}
          thickness={0.15}
          ior={1.52}
          reflectivity={0.95}
          envMapIntensity={2.5}
        />
      </mesh>

      {/* 6. Back Case Plate */}
      <mesh ref={backCaseRef} position={[0, -0.16, 0]} castShadow>
        <cylinderGeometry args={[1.02, 1.02, 0.05, 64]} />
        <meshStandardMaterial
          color="#0f172a"
          metalness={0.95}
          roughness={0.1}
        />
      </mesh>

      {/* 7. Watch Band / Straps with Dual-Tone Links */}
      {[-1.52, 1.52].map((zPos, idx) => (
        <group key={idx} position={[0, -0.04, zPos]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.78, 0.16, 0.5]} />
            <meshPhysicalMaterial
              color={colors.case}
              metalness={0.92}
              roughness={0.15}
              envMapIntensity={1.8}
            />
          </mesh>
          <mesh position={[0, 0.01, 0]} castShadow>
            <boxGeometry args={[0.26, 0.17, 0.5]} />
            <meshStandardMaterial
              color={colors.bezel}
              metalness={0.96}
              roughness={0.08}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Product3DViewer({
  modelUrl,
  productName,
  productImage,
}: Product3DViewerProps) {
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const [isExploded, setIsExploded] = useState(false);
  const [finish, setFinish] = useState<MaterialFinish>("gold");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const orbitRef = useRef<any>(null);

  const resetCamera = () => {
    if (orbitRef.current) {
      orbitRef.current.reset();
    }
  };

  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4 backdrop-blur-xl"
          : "w-full h-full min-h-[460px] bg-gradient-to-b from-slate-950 via-slate-900 to-black rounded-2xl overflow-hidden relative group border border-gold/20 shadow-2xl shadow-black/80"
      }
    >
      {/* Header Info Overlay */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-3">
        <div className="bg-black/70 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-gold/30 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-gold animate-pulse" />
          <span className="text-xs font-semibold text-gold tracking-wider uppercase">
            3D zeetches Studio
          </span>
        </div>
      </div>

      {/* Top Right Actions */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <button
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="p-2.5 bg-black/70 hover:bg-gold/20 text-white hover:text-gold rounded-full border border-slate-700 hover:border-gold/50 backdrop-blur-md transition-all"
          title={isFullscreen ? "Exit Fullscreen" : "Fullscreen View"}
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* 3D R3F Canvas */}
      <div className="w-full h-full relative cursor-grab active:cursor-grabbing">
        <Canvas camera={{ position: [0, 1.8, 3.8], fov: 45 }} shadows>
          <color attach="background" args={["#080a0f"]} />
          <fog attach="fog" args={["#080a0f", 4, 15]} />

          {/* HDR Environment Map for Realistic Metallic Reflection */}
          <Environment preset="city" environmentIntensity={1.2} />

          {/* Lighting Rig */}
          <ambientLight intensity={0.6} />
          <directionalLight
            position={[5, 8, 5]}
            intensity={2.8}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight
            position={[-5, 4, -5]}
            intensity={1.2}
            color="#ffffff"
          />
          <pointLight
            position={[0, -2, 3]}
            intensity={1.5}
            color={FINISHES[finish].bezel}
          />

          {/* Interactive Orbit Controls */}
          <OrbitControls
            ref={orbitRef}
            enablePan={false}
            minDistance={2}
            maxDistance={7}
            maxPolarAngle={Math.PI / 1.7}
          />

          {/* 3D Watch Model */}
          <DetailedWatchModel
            isAutoRotating={isAutoRotating}
            isExploded={isExploded}
            finish={finish}
          />

          {/* Floor Contact Shadow */}
          <ContactShadows
            position={[0, -1.2, 0]}
            opacity={0.85}
            scale={8}
            blur={2}
            far={10}
            color="#000000"
          />
        </Canvas>
      </div>

      {/* Bottom Control Bar */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-2 bg-black/80 backdrop-blur-xl border border-white/15 px-4 py-2.5 rounded-2xl shadow-xl max-w-[95%]">
        {/* Auto Rotate Toggle */}
        <button
          onClick={() => setIsAutoRotating(!isAutoRotating)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
            isAutoRotating
              ? "bg-gold/20 text-gold border border-gold/40"
              : "text-slate-400 hover:text-white bg-slate-800/50"
          }`}
        >
          <RotateCw
            className={`w-3.5 h-3.5 ${isAutoRotating ? "animate-spin" : ""}`}
          />
          <span>360° Spin</span>
        </button>

        {/* Anatomy / Deconstruct View Toggle */}
        <button
          onClick={() => setIsExploded(!isExploded)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
            isExploded
              ? "bg-amber-500/30 text-amber-300 border border-amber-500/50 shadow-md shadow-amber-500/20"
              : "text-slate-400 hover:text-white bg-slate-800/50"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{isExploded ? "Assemble" : "Anatomy View"}</span>
        </button>

        {/* Material Finish Selector */}
        <div className="flex items-center gap-1.5 bg-slate-900/80 px-2 py-1 rounded-xl border border-slate-700/50">
          <Palette className="w-3.5 h-3.5 text-slate-400 mr-1" />
          {(Object.keys(FINISHES) as MaterialFinish[]).map((key) => (
            <button
              key={key}
              onClick={() => setFinish(key)}
              className={`w-5 h-5 rounded-full border transition-all ${
                finish === key
                  ? "scale-110 border-white ring-2 ring-gold/60"
                  : "border-slate-600 opacity-70 hover:opacity-100"
              }`}
              style={{ backgroundColor: FINISHES[key].bezel }}
              title={FINISHES[key].name}
            />
          ))}
        </div>

        {/* Reset View */}
        <button
          onClick={resetCamera}
          className="p-1.5 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-700/60 rounded-xl transition-all"
          title="Reset View"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Helper Prompt Banner */}
      <div className="absolute bottom-16 left-4 z-10 pointer-events-none hidden sm:block">
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg text-[11px] text-slate-400 border border-slate-800">
          <Eye className="w-3 h-3 text-gold" />
          <span>Drag to rotate • Pinch / Scroll to zoom</span>
        </div>
      </div>
    </div>
  );
}
