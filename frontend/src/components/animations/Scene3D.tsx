import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';
import { useRef } from 'react';
import type { Group } from 'three';

export type SceneVariant = 'paw' | 'orb';

function Pad({ position, scale }: { position: [number, number, number]; scale: [number, number, number] }) {
  return (
    <mesh position={position} scale={scale}>
      <sphereGeometry args={[1, 40, 40]} />
      <meshPhysicalMaterial color="#c9a6ff" emissive="#6d3df0" emissiveIntensity={0.55} roughness={0.15} metalness={0.15} clearcoat={1} clearcoatRoughness={0.1} />
    </mesh>
  );
}

function Paw() {
  return (
    <group rotation={[0.2, -0.3, 0.15]}>
      <Pad position={[0, -0.55, 0]} scale={[1.15, 0.95, 0.55]} />
      <Pad position={[-1.15, 0.35, 0]} scale={[0.42, 0.55, 0.38]} />
      <Pad position={[-0.42, 0.95, 0]} scale={[0.42, 0.6, 0.4]} />
      <Pad position={[0.42, 0.95, 0]} scale={[0.42, 0.6, 0.4]} />
      <Pad position={[1.15, 0.35, 0]} scale={[0.42, 0.55, 0.38]} />
    </group>
  );
}

function Orb() {
  return (
    <mesh>
      <icosahedronGeometry args={[1.5, 24]} />
      <MeshDistortMaterial color="#b9a2ff" emissive="#8b6cf6" emissiveIntensity={0.3} roughness={0.2} metalness={0.1} distort={0.38} speed={1.8} />
    </mesh>
  );
}

function Ring({ radius, tilt, speed, color }: { radius: number; tilt: [number, number, number]; speed: number; color: string }) {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * speed;
  });
  return (
    <group rotation={tilt}>
      <group ref={ref}>
        <mesh>
          <torusGeometry args={[radius, 0.035, 16, 120]} />
          <meshBasicMaterial color={color} transparent opacity={0.85} />
        </mesh>
        <mesh position={[radius, 0, 0]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
}

function Rig({ children }: { children: React.ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y += (state.pointer.x * 0.6 - ref.current.rotation.y) * 0.06;
    ref.current.rotation.x += (-state.pointer.y * 0.35 - ref.current.rotation.x) * 0.06;
  });
  return <group ref={ref}>{children}</group>;
}

export default function Scene3D({ variant = 'paw' }: { variant?: SceneVariant }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 8.5], fov: 42 }} gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 5, 5]} intensity={2.2} color="#ffffff" />
      <pointLight position={[-5, -2, 3]} intensity={18} color="#f3c9ff" />
      <pointLight position={[5, -3, -2]} intensity={14} color="#cfe6ff" />
      <Rig>
        <group position={variant === 'paw' ? [1.6, 1.15, -0.5] : [0, 0, 0]} scale={variant === 'paw' ? 0.62 : 1}>
          <Float speed={1.6} rotationIntensity={0.5} floatIntensity={1.2}>
            {variant === 'paw' ? <Paw /> : <Orb />}
          </Float>
        </group>
        <Ring radius={2.35} tilt={[1.15, 0.2, 0]} speed={0.6} color="#d8c4ff" />
        <Ring radius={2.9} tilt={[1.0, -0.5, 0.4]} speed={-0.4} color="#f1d5ff" />
      </Rig>
    </Canvas>
  );
}
