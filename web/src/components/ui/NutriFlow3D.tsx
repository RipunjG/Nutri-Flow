import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MeshTransmissionMaterial, Environment, Float } from "@react-three/drei";
import * as THREE from "three";
import { NutriFlowMark } from "./NutriFlowLogo";

/** Creates the water-drop 3D geometry via Three.js Shape + ExtrudeGeometry */
function useDropGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 1.85);
    shape.bezierCurveTo(0.02, 1.35, 1.2, 0.45, 1.2, -0.55);
    shape.bezierCurveTo(1.2, -1.62, -1.2, -1.62, -1.2, -0.55);
    shape.bezierCurveTo(-1.2, 0.45, -0.02, 1.35, 0, 1.85);
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.5,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelSegments: 4,
    });
  }, []);
}

function DropMesh({ isLight }: { isLight: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geo = useDropGeometry();

  // Slow cursor-reactive Y rotation
  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    meshRef.current.rotation.y = Math.sin(t * 0.3) * 0.15;
  });

  return (
    <mesh ref={meshRef} geometry={geo} position={[-0.25, 0.05, 0]} castShadow>
      <MeshTransmissionMaterial
        color={isLight ? "#059669" : "#0ABF8A"}
        transmission={0.92}
        thickness={0.65}
        roughness={0.04}
        chromaticAberration={0.1}
        anisotropy={0.35}
        distortion={0.18}
        distortionScale={0.5}
        temporalDistortion={0.07}
        iridescence={0.85}
        iridescenceIOR={1.35}
        iridescenceThicknessRange={[0, 1200] as [number, number]}
        envMapIntensity={1.4}
      />
    </mesh>
  );
}

function Scene({ isLight }: { isLight: boolean }) {
  return (
    <>
      <ambientLight intensity={isLight ? 0.65 : 0.3} />
      <directionalLight position={[5, 6, 5]}  intensity={isLight ? 2.2 : 1.8} castShadow />
      <directionalLight position={[-3, -2, -3]} intensity={0.5}
        color={isLight ? "#4ade80" : "#0ABF8A"} />
      <Environment preset="city" />
      <Float speed={1.5} rotationIntensity={0.45} floatIntensity={0.75}>
        <DropMesh isLight={isLight} />
      </Float>
    </>
  );
}

interface Props {
  size?: number;
  isLight?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * 3D crystal water-drop hero.
 * This component is expected to be lazy-loaded by the consumer.
 */
export default function NutriFlow3D({ size = 380, isLight = false, className, style }: Props) {
  return (
    <div
      className={className}
      style={{ width: size, height: size, ...style }}
      aria-hidden
    >
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 42 }}
        dpr={[1, 1.5]}
        style={{ width: size, height: size, background: "transparent" }}
        gl={{ antialias: true, alpha: true }}
      >
        <Scene isLight={isLight} />
      </Canvas>
    </div>
  );
}

/** Lightweight fallback shown while the 3D scene loads */
export function NutriFlow3DFallback({ size = 380 }: { size?: number }) {
  return (
    <div style={{
      width: size, height: size,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <NutriFlowMark
        size={size * 0.22}
        style={{ animation: "float 3s ease-in-out infinite" } as React.CSSProperties}
      />
    </div>
  );
}
