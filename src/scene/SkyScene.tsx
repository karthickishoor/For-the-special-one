import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { Sparkles, Stars } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import * as THREE from 'three';

type SkySceneProps = {
  entered: boolean;
  lit: boolean;
  ascending: boolean;
  celebration: boolean;
  onLanternClick: () => void;
  onLaunchComplete: () => void;
};

function Moon() {
  return (
    <group position={[-5.2, 3.2, -8]}>
      <mesh>
        <sphereGeometry args={[0.78, 40, 40]} />
        <meshStandardMaterial color="#fff1d2" emissive="#e9bb78" emissiveIntensity={0.35} roughness={0.8} />
      </mesh>
      <mesh scale={1.45}>
        <sphereGeometry args={[0.78, 32, 32]} />
        <meshBasicMaterial color="#ffe5b1" transparent opacity={0.08} side={THREE.BackSide} />
      </mesh>
      <pointLight color="#f6d4a0" intensity={18} distance={20} />
    </group>
  );
}

function Dust() {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const values = new Float32Array(420 * 3);
    for (let i = 0; i < 420; i++) {
      values[i * 3] = (Math.random() - 0.5) * 24;
      values[i * 3 + 1] = (Math.random() - 0.5) * 14;
      values[i * 3 + 2] = -Math.random() * 18;
    }
    return values;
  }, []);
  useFrame((_, delta) => {
    if (points.current) points.current.rotation.y += delta * 0.008;
  });
  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#e4c594" size={0.025} transparent opacity={0.52} sizeAttenuation depthWrite={false} />
    </points>
  );
}

function Lantern({
  entered,
  lit,
  ascending,
  finished,
  onClick,
  onComplete
}: {
  entered: boolean;
  lit: boolean;
  ascending: boolean;
  finished: boolean;
  onClick: () => void;
  onComplete: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const paper = useRef<THREE.MeshPhysicalMaterial>(null);
  const started = useRef(false);
  const revealStarted = useRef(false);
  const revealComplete = useRef(false);
  const profile = useMemo(() => [
    new THREE.Vector2(0.02, -1.12), new THREE.Vector2(0.38, -1.1),
    new THREE.Vector2(0.58, -0.82), new THREE.Vector2(0.72, -0.34),
    new THREE.Vector2(0.76, 0.08), new THREE.Vector2(0.7, 0.52),
    new THREE.Vector2(0.52, 0.92), new THREE.Vector2(0.38, 1.08),
    new THREE.Vector2(0.02, 1.1)
  ], []);

  useEffect(() => {
    if (!group.current || !entered || revealStarted.current) return;
    revealStarted.current = true;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.fromTo(group.current.scale, { x: 0.001, y: 0.001, z: 0.001 }, {
      x: 1, y: 1, z: 1, duration: reducedMotion ? 0.01 : 1.3, ease: 'back.out(1.25)',
      onComplete: () => { revealComplete.current = true; }
    });
  }, [entered]);

  useEffect(() => {
    if (!group.current || !ascending || started.current) return;
    started.current = true;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timeline = gsap.timeline({ onComplete });
    if (reducedMotion) {
      timeline.to(group.current.position, { y: 18, duration: 0.01 });
      return () => { timeline.kill(); };
    }
    timeline.to(group.current.rotation, { z: 0.035, duration: 0.35, yoyo: true, repeat: 3, ease: 'sine.inOut' });
    timeline.to(group.current.position, { y: 1.2, duration: 2.8, ease: 'power2.inOut' });
    timeline.to(group.current.position, { y: 18, duration: 8, ease: 'power1.in' });
    timeline.to(group.current.position, { y: 13, duration: 1.8, ease: 'power2.out' });
    return () => { timeline.kill(); };
  }, [ascending, onComplete]);

  useFrame(({ clock }, delta) => {
    if (!group.current || !entered || !revealComplete.current || ascending || finished) return;
    const t = clock.getElapsedTime();
    group.current.position.y = Math.sin(t * 0.7) * 0.11;
    group.current.rotation.z = Math.sin(t * 0.38) * 0.018;
    group.current.rotation.y += delta * 0.055;
    const breath = Math.sin(t * 1.2) * 0.003;
    group.current.scale.set(1 + breath, 1 + breath * 0.5, 1 + breath);
    if (light.current) light.current.intensity = THREE.MathUtils.damp(light.current.intensity, lit ? 7 : 2.4, 2.5, delta);
    if (paper.current) paper.current.emissiveIntensity = THREE.MathUtils.damp(paper.current.emissiveIntensity, lit ? 1.1 : 0.28, 2.5, delta);
  });

  const ringYs = [-1.03, -0.66, 0, 0.62, 1.03];
  return (
    <group
      ref={group}
      position={[window.innerWidth < 700 ? 0.8 : 0.35, finished ? 13 : 0, 0]}
      scale={entered ? (window.innerWidth < 700 ? 0.82 : 1) : 0.001}
      onClick={(event) => { event.stopPropagation(); onClick(); }}
      onPointerOver={(event) => { event.stopPropagation(); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'auto'; }}
    >
      <mesh castShadow receiveShadow>
        <latheGeometry args={[profile, 40]} />
        <meshPhysicalMaterial ref={paper} color="#f3bb76" emissive="#ff9b40" emissiveIntensity={0.28} transparent opacity={0.48} roughness={0.52} metalness={0.03} transmission={0.22} thickness={0.4} side={THREE.DoubleSide} />
      </mesh>
      {ringYs.map((y) => {
        const radius = y < -0.8 || y > 0.85 ? 0.4 : y < -0.3 ? 0.69 : y < 0.35 ? 0.75 : 0.61;
        return <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius, 0.025, 8, 48]} />
          <meshStandardMaterial color="#bd8a50" roughness={0.72} metalness={0.3} />
        </mesh>;
      })}
      {Array.from({ length: 10 }, (_, index) => (
        <mesh key={index} position={[0, 0, 0]} rotation={[0, (index / 10) * Math.PI * 2, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 2.12, 6]} />
          <meshStandardMaterial color="#9c7042" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, -0.88, 0]}>
        <cylinderGeometry args={[0.48, 0.48, 0.055, 32, 1, true]} />
        <meshStandardMaterial color="#a87948" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.65, 0]}>
        <coneGeometry args={[0.12, 0.42, 16]} />
        <meshBasicMaterial color="#ffd278" transparent opacity={lit ? 0.9 : 0.38} />
      </mesh>
      <pointLight ref={light} color="#ffb356" intensity={1.25} distance={7} decay={2} position={[0, -0.35, 0]} />
      {lit && <Sparkles count={34} scale={[2.8, 3.2, 2.8]} size={2.2} speed={0.38} color="#ffc977" position={[0, 0, 0]} />}
    </group>
  );
}

function CameraStory({ entered, ascending, celebration }: { entered: boolean; ascending: boolean; celebration: boolean }) {
  const { camera } = useThree();
  useEffect(() => {
    if (!entered) return;
    const mobile = window.innerWidth < 700;
    const target = mobile ? new THREE.Vector3(-0.65, 0.1, 9.5) : new THREE.Vector3(0, 0.1, 8.2);
    const timeline = gsap.timeline();
    if (ascending) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      timeline.to(camera.position, {
        x: 0, y: reducedMotion ? 0.1 : 12, z: reducedMotion ? (mobile ? 11 : 10) : 17,
        duration: reducedMotion ? 0.01 : 12, ease: 'sine.inOut',
        onUpdate: () => camera.lookAt(0, camera.position.y, 0)
      });
    } else if (celebration) {
      timeline.to(camera.position, { x: 0, y: 13, z: 26, duration: 1.8, ease: 'power2.inOut', onUpdate: () => camera.lookAt(0, 9, 0) });
    } else {
      timeline.to(camera.position, { x: target.x, y: target.y, z: target.z, duration: 2.3, ease: 'power3.inOut' });
    }
    return () => { timeline.kill(); };
  }, [entered, ascending, celebration, camera]);
  return null;
}

function FireworkField({ active }: { active: boolean }) {
  const bursts = useRef<THREE.Group>(null);
  const burstPositions = useMemo(() => Array.from({ length: 4 }, () => {
    const values = new Float32Array(95 * 3);
    for (let index = 0; index < 95; index++) {
      const direction = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
      direction.multiplyScalar(0.65 + Math.random() * 0.9);
      values.set(direction.toArray(), index * 3);
    }
    return values;
  }), []);
  useFrame((state) => {
    if (!bursts.current || !active) return;
    bursts.current.children.forEach((child, index) => {
      const delay = index * 1.1;
      const t = (state.clock.elapsedTime - delay) % 4.4;
      const expansion = t > 0.15 && t < 1.45 ? Math.sin(((t - 0.15) / 1.3) * Math.PI) : 0.001;
      child.scale.setScalar(expansion);
    });
  });
  return <group ref={bursts}>
    {[-4.5, -2.4, 2.5, 4.8].map((x, index) => <group key={x} position={[x, 2.8 + (index % 2) * 1.35, -7]}>
      <points>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[burstPositions[index], 3]} /></bufferGeometry>
        <pointsMaterial color={index % 2 ? '#f5cb91' : '#f1a4b8'} size={0.07} transparent opacity={0.9} sizeAttenuation depthWrite={false} />
      </points>
      <pointLight color={index % 2 ? '#f5cb91' : '#f1a4b8'} intensity={2.2} distance={3} />
    </group>)}
  </group>;
}

export default function SkyScene({ entered, lit, ascending, celebration, onLanternClick, onLaunchComplete }: SkySceneProps) {
  const mobile = typeof window !== 'undefined' && window.innerWidth < 700;
  return (
    <Canvas
      className="sky-canvas"
      camera={{ position: [0, 0, 12], fov: 42 }}
      dpr={mobile ? [1, 1.25] : [1, 1.7]}
      gl={{ antialias: !mobile, alpha: false, powerPreference: 'high-performance' }}
      shadows={!mobile}
      fallback={<div className="webgl-fallback" aria-live="polite">Your little world is ready. This device is showing the soft-light version.</div>}
    >
      <color attach="background" args={['#080c1c']} />
      <fog attach="fog" args={['#10152c', 14, 34]} />
      <ambientLight intensity={0.56} color="#7890c0" />
      <directionalLight position={[4, 7, 4]} intensity={1.3} color="#f8d7b1" castShadow={!mobile} />
      <Stars radius={85} depth={42} count={mobile ? 900 : 1750} factor={3.2} saturation={0.14} fade speed={0.2} />
      <Dust />
      <Moon />
      <Sparkles count={mobile ? 55 : 105} scale={[19, 11, 12]} size={1.4} speed={0.12} opacity={0.5} color="#b9c9e8" />
      <Lantern entered={entered} lit={lit} ascending={ascending} finished={celebration} onClick={onLanternClick} onComplete={onLaunchComplete} />
      <FireworkField active={celebration || ascending} />
      <CameraStory entered={entered} ascending={ascending} celebration={celebration} />
      <EffectComposer multisampling={mobile ? 0 : 2}>
        <Bloom luminanceThreshold={0.72} intensity={mobile ? 0.42 : 0.62} mipmapBlur />
      </EffectComposer>
    </Canvas>
  );
}
