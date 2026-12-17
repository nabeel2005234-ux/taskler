import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import { Bloom, EffectComposer, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { TasklerModel } from './TasklerModel';
import {
  createOrbitalArcShaderMaterial,
  createVolcanicTerrainGeometry,
} from './bandGeometry';
import type { BandScrollState } from './bandGeometry';
import { probeRendererBackend, tasklerUsdEngine } from '../../simulation/tasklerTelemetryUsd';

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

const StudioRigAndEffects: React.FC<{
  scrollStateRef: React.MutableRefObject<BandScrollState>;
  accentColor: string;
  reducedMotion: boolean;
  onSlowFrameSpike: () => void;
}> = ({ scrollStateRef, accentColor, reducedMotion, onSlowFrameSpike }) => {
  const rimLightRef = useRef<THREE.PointLight>(null);
  const terrainMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const horizonMeshRef = useRef<THREE.Mesh>(null);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  const terrainGeo = useMemo(() => createVolcanicTerrainGeometry(), []);
  const orbitShaderPrimary = useMemo(
    () => createOrbitalArcShaderMaterial(accentColor),
    [accentColor]
  );
  const orbitShaderSecondary = useMemo(
    () => createOrbitalArcShaderMaterial('#FFD27D'),
    []
  );

  const slowFrameCount = useRef(0);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      orbitShaderPrimary.dispose();
      orbitShaderSecondary.dispose();
    };
  }, [terrainGeo, orbitShaderPrimary, orbitShaderSecondary]);

  useFrame((state, delta) => {
    // Automatic performance guardrail: disable heavy bloom if sustained >34ms frames
    if (delta > 0.034) {
      slowFrameCount.current += 1;
      if (slowFrameCount.current > 28) {
        onSlowFrameSpike();
      }
    } else {
      slowFrameCount.current = Math.max(0, slowFrameCount.current - 1);
    }

    const dt = Math.min(delta, 0.05);
    const s = scrollStateRef.current;
    const cam = state.camera;

    cam.position.x = THREE.MathUtils.damp(cam.position.x, s.camX, 5.5, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, s.camY, 5.5, dt);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, s.camZ, 5.5, dt);

    lookTarget.set(0, s.lookY, s.lookZ);
    cam.lookAt(lookTarget);

    const t = state.clock.getElapsedTime();
    const uniforms = tasklerUsdEngine.sampleUniformsAtFrame(t);

    if (rimLightRef.current) {
      const sweep = reducedMotion ? 0.5 : t * 0.45;
      rimLightRef.current.position.set(
        Math.cos(sweep) * 2.8,
        0.95 + Math.sin(sweep * 0.8) * 0.35,
        Math.sin(sweep) * 2.6 + 0.8
      );
      rimLightRef.current.intensity = 3.2 + s.amberIntensity * 0.55;
    }

    orbitShaderPrimary.uniforms.uTime.value = reducedMotion ? 0.2 : t;
    orbitShaderPrimary.uniforms.uOpacity.value = s.orbitOpacity;
    orbitShaderPrimary.uniforms.uPulsePhase.value = uniforms.uPulsePhase;

    orbitShaderSecondary.uniforms.uTime.value = reducedMotion ? 0.8 : t * 0.72 + 1.4;
    orbitShaderSecondary.uniforms.uOpacity.value = s.orbitOpacity * 0.65;
    orbitShaderSecondary.uniforms.uPulsePhase.value = uniforms.uPulsePhase;

    if (terrainMatRef.current) {
      terrainMatRef.current.opacity = s.terrainOpacity;
    }

    if (horizonMeshRef.current) {
      const hMat = horizonMeshRef.current.material as THREE.MeshBasicMaterial;
      hMat.opacity = s.horizonGlow * 0.48;
    }
  });

  return (
    <>
      <color attach="background" args={['#050507']} />
      <fog attach="fog" args={['#050507', 6.5, 16]} />

      <ambientLight intensity={0.28} color="#D9DCE2" />
      <directionalLight
        position={[4.2, 5.6, 5.0]}
        intensity={2.4}
        color="#FFFFFF"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-4.5, 2.5, -3.2]} intensity={1.35} color="#B8C4D8" />
      <pointLight
        ref={rimLightRef}
        position={[2.4, 1.0, 2.2]}
        intensity={3.6}
        distance={10}
        color={accentColor}
      />

      {/* Custom Studio Softbox HDRI Lightformers */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#FFFFFF"
          position={[0, 4.5, 3.8]}
          scale={[7, 1.4, 1]}
          rotation={[Math.PI / 3, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FF9A2E"
          position={[-3.8, 1.2, 1.5]}
          scale={[4.5, 2.2, 1]}
          rotation={[0, Math.PI / 2.2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#FFD27D"
          position={[3.8, 0.8, 1.2]}
          scale={[4.2, 1.8, 1]}
          rotation={[0, -Math.PI / 2.2, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.35}
          color="#D9DCE2"
          position={[0, 2.2, -4.5]}
          scale={[4, 4, 1]}
        />
      </Environment>

      {/* Subtle Procedural Volcanic Matte-Slate Ground Terrain */}
      <mesh
        geometry={terrainGeo}
        position={[0, -1.24, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          ref={terrainMatRef}
          color="#090A0E"
          roughness={0.94}
          metalness={0.14}
          transparent
          opacity={1}
        />
      </mesh>

      {/* Oblique Glowing Orbital Light-Streak Rings (/World/FX/EnergyOrbits) */}
      <mesh
        rotation={[Math.PI / 2.35, 0.24, 0.12]}
        position={[0, -0.05, 0]}
        material={orbitShaderPrimary}
      >
        <torusGeometry args={[1.64, 0.011, 8, 128]} />
      </mesh>

      <mesh
        rotation={[Math.PI / 1.9, -0.28, 0.4]}
        position={[0, 0.12, -0.1]}
        material={orbitShaderSecondary}
      >
        <torusGeometry args={[1.92, 0.007, 8, 128]} />
      </mesh>

      {/* Dramatic Act 5 Amber Horizon Arc */}
      <mesh ref={horizonMeshRef} position={[0, -1.15, -3.6]} rotation={[0.18, 0, 0]}>
        <torusGeometry args={[4.4, 0.045, 16, 120, Math.PI]} />
        <meshBasicMaterial color="#FF9A2E" transparent opacity={0} toneMapped={false} />
      </mesh>
    </>
  );
};

interface ProductSceneProps {
  scrollStateRef: React.MutableRefObject<BandScrollState>;
  strapColor: string;
  accentColor: string;
  activeAct: number;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}

export const ProductScene: React.FC<ProductSceneProps> = ({
  scrollStateRef,
  strapColor,
  accentColor,
  activeAct,
  pointerRef,
  reducedMotion,
}) => {
  const [webglSupported, setWebglSupported] = useState(true);
  const [enableBloom, setEnableBloom] = useState(true);

  useEffect(() => {
    setWebglSupported(detectWebGL());
    probeRendererBackend().then((mode) => {
      tasklerUsdEngine.setRendererBackend(mode);
    });
  }, []);

  const fallbackView = (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#050507]">
      <img
        src="/images/product/angled.png"
        onError={(e) => {
          e.currentTarget.src = '/images/taskler-band.jpg';
        }}
        alt="Taskler Band inverted-V wearable hardware"
        className="max-h-[400px] w-auto object-contain rounded-2xl border border-white/10 shadow-[0_24px_80px_rgba(255,140,26,0.18)]"
      />
      <p className="mt-4 text-xs font-mono uppercase tracking-[0.18em] text-[#D9DCE2]/70">
        Hardware Fallback · Optimized Static View
      </p>
    </div>
  );

  if (!webglSupported) {
    return fallbackView;
  }

  return (
    <CanvasErrorBoundary fallback={fallbackView}>
      <div className="w-full h-full relative">
        <Canvas
          shadows
          dpr={enableBloom ? [1, 2] : [1, 1.5]}
          camera={{ fov: 35, near: 0.1, far: 45, position: [0.25, 0.35, 4.15] }}
          gl={{
            antialias: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.NoToneMapping,
          }}
        >
          <StudioRigAndEffects
            scrollStateRef={scrollStateRef}
            accentColor={accentColor}
            reducedMotion={reducedMotion}
            onSlowFrameSpike={() => setEnableBloom(false)}
          />

          <Suspense fallback={null}>
            <TasklerModel
              scrollStateRef={scrollStateRef}
              strapColor={strapColor}
              accentColor={accentColor}
              activeAct={activeAct}
              pointerRef={pointerRef}
              reducedMotion={reducedMotion}
            />
          </Suspense>

          {!reducedMotion && (
            <Sparkles
              count={36}
              scale={[5.2, 3.2, 4.0]}
              size={1.7}
              speed={0.18}
              opacity={0.42}
              color="#FFD27D"
            />
          )}

          <ContactShadows
            position={[0, -1.21, 0]}
            frames={1}
            resolution={256}
            opacity={0.68}
            scale={6.5}
            blur={2.1}
            far={2.8}
            color="#000000"
          />

          {enableBloom && !reducedMotion && (
            <EffectComposer multisampling={0}>
              <Bloom
                luminanceThreshold={1.0}
                mipmapBlur
                intensity={0.78}
                radius={0.62}
              />
              <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            </EffectComposer>
          )}
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
};
