import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, useGLTF } from '@react-three/drei';
import { createJacquardWeaveTextures } from './bandGeometry';
import type { BandScrollState } from './bandGeometry';
import { tasklerUsdEngine } from '../../simulation/tasklerTelemetryUsd';

interface TasklerModelProps {
  scrollStateRef: React.MutableRefObject<BandScrollState>;
  strapColor?: string;
  accentColor?: string;
  activeAct: number;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion?: boolean;
}

export const TasklerModel: React.FC<TasklerModelProps> = ({
  scrollStateRef,
  strapColor = '#14161B',
  accentColor = '#FF8C1A',
  activeAct,
  pointerRef,
  reducedMotion = false,
}) => {
  const gltf = useGLTF('/models/taskler-band.glb');

  const rootRef = useRef<THREE.Group>(null);
  const strapGroupRef = useRef<THREE.Group>(null);
  const outerShellRef = useRef<THREE.Group>(null);
  const flexPcbRef = useRef<THREE.Group>(null);
  const batteryRef = useRef<THREE.Group>(null);
  const sensorPodRef = useRef<THREE.Group>(null);

  const weaveTextures = useMemo(() => createJacquardWeaveTextures(), []);

  const {
    strapNode,
    outerShellNode,
    flexPcbNode,
    batteryNode,
    sensorPodNode,
    amberMats,
    starMats,
    ppgGreenMats,
    ppgIrMats,
    strapPhysicalMat,
    disposableMaterials,
  } = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    const ambers: THREE.MeshStandardMaterial[] = [];
    const stars: THREE.MeshStandardMaterial[] = [];
    const greens: THREE.MeshStandardMaterial[] = [];
    const irs: THREE.MeshStandardMaterial[] = [];
    const toDispose: THREE.Material[] = [];
    let physicalStrap: THREE.MeshPhysicalMaterial | null = null;

    cloned.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const orig = mesh.material as THREE.MeshStandardMaterial;
      if (!orig) return;

      if (orig.name === 'Mat_JacquardNylonSheen' || mesh.name === 'woven_strap_mesh') {
        const phys = new THREE.MeshPhysicalMaterial({
          name: 'Mat_JacquardNylonSheen_PBR',
          color: new THREE.Color(strapColor),
          roughness: 0.88,
          metalness: 0.05,
          bumpMap: weaveTextures.bumpMap,
          bumpScale: 0.022,
          normalMap: weaveTextures.normalMap,
          normalScale: new THREE.Vector2(0.85, 0.85),
          roughnessMap: weaveTextures.roughnessMap,
          sheen: 0.72,
          sheenRoughness: 0.62,
          sheenColor: new THREE.Color('#3b404c'),
          anisotropy: 0.45,
        });
        mesh.material = phys;
        physicalStrap = phys;
        toDispose.push(phys);
        return;
      }

      const mat = orig.clone();
      mesh.material = mat;
      toDispose.push(mat);

      if (mat.name === 'Shader_AmberVLightPipe') {
        mat.toneMapped = false;
        ambers.push(mat);
      } else if (mat.name === 'Shader_StarCrest') {
        mat.toneMapped = false;
        stars.push(mat);
      } else if (mat.name === 'Shader_OpticalPPGGreen') {
        mat.toneMapped = false;
        greens.push(mat);
      } else if (mat.name === 'Shader_OpticalPPGRedIR') {
        mat.toneMapped = false;
        irs.push(mat);
      } else if (mat.name === 'Mat_DLC_ObsidianTitanium') {
        const dlcPhys = new THREE.MeshPhysicalMaterial({
          name: 'Mat_DLC_ObsidianTitanium_PBR',
          color: mat.color,
          metalness: mat.metalness,
          roughness: mat.roughness,
          clearcoat: 0.38,
          clearcoatRoughness: 0.18,
        });
        mesh.material = dlcPhys;
        toDispose.push(dlcPhys);
      }
    });

    return {
      strapNode: cloned.getObjectByName('WovenStrapGroup') || null,
      outerShellNode: cloned.getObjectByName('OuterShellGroup') || null,
      flexPcbNode: cloned.getObjectByName('FlexPCBGroup') || null,
      batteryNode: cloned.getObjectByName('CurvedBatteryGroup') || null,
      sensorPodNode: cloned.getObjectByName('BiometricSensorPodGroup') || null,
      amberMats: ambers,
      starMats: stars,
      ppgGreenMats: greens,
      ppgIrMats: irs,
      strapPhysicalMat: physicalStrap as THREE.MeshPhysicalMaterial | null,
      disposableMaterials: toDispose,
    };
  }, [gltf.scene, weaveTextures, strapColor]);

  // Synchronize strap finish & accent colors smoothly
  useEffect(() => {
    if (strapPhysicalMat) {
      strapPhysicalMat.color.set(strapColor);
    }
    const accent = new THREE.Color(accentColor);
    amberMats.forEach((m) => {
      m.color.copy(accent);
      m.emissive.copy(accent);
    });
  }, [strapColor, accentColor, strapPhysicalMat, amberMats]);

  // Clean GPU disposal on unmount
  useEffect(() => {
    return () => {
      weaveTextures.bumpMap.dispose();
      weaveTextures.normalMap.dispose();
      weaveTextures.roughnessMap.dispose();
      disposableMaterials.forEach((m) => m.dispose());
    };
  }, [weaveTextures, disposableMaterials]);

  // Frame-accurate scroll damping + biometric USD shader coupling (zero React setState)
  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const dt = Math.min(delta, 0.05);
    const s = scrollStateRef.current;
    const t = state.clock.getElapsedTime();

    const uniforms = tasklerUsdEngine.sampleUniformsAtFrame(t);
    tasklerUsdEngine.setActDeviceDrivers({
      explodedFactor: s.explode,
      emissiveIntensity: s.amberIntensity,
      sensorActive: s.sensorActive,
    });

    const parallaxX = reducedMotion ? 0 : pointerRef.current.y * 0.08 * s.idleWeight;
    const parallaxY = reducedMotion ? 0 : pointerRef.current.x * 0.12 * s.idleWeight;
    const idleFloat = reducedMotion ? 0 : Math.sin(t * 1.4) * 0.032 * s.idleWeight;
    const idleSway = reducedMotion ? 0 : Math.sin(t * 0.65) * 0.06 * s.idleWeight;

    root.rotation.x = THREE.MathUtils.damp(root.rotation.x, s.rotX + parallaxX, 6.5, dt);
    root.rotation.y = THREE.MathUtils.damp(root.rotation.y, s.rotY + parallaxY + idleSway, 6.5, dt);
    root.rotation.z = THREE.MathUtils.damp(root.rotation.z, s.rotZ, 6.5, dt);
    root.position.y = THREE.MathUtils.damp(root.position.y, s.posY + idleFloat, 6.5, dt);

    const nextScale = THREE.MathUtils.damp(root.scale.x, s.scale, 6.5, dt);
    root.scale.setScalar(nextScale);

    // 4-Layer Exploded Hardware Stack separation along radial (+Z) normal axis (Act 4)
    const ex = s.explode;
    if (outerShellRef.current) {
      outerShellRef.current.position.set(0, ex * 0.06, ex * 1.15);
    }
    if (flexPcbRef.current) {
      flexPcbRef.current.position.set(0, ex * 0.03, ex * 0.76);
    }
    if (batteryRef.current) {
      batteryRef.current.position.set(0, 0, ex * 0.38);
    }
    if (sensorPodRef.current) {
      sensorPodRef.current.position.set(0, -ex * 0.02, ex * 0.05);
    }
    if (strapGroupRef.current) {
      strapGroupRef.current.position.set(0, -ex * 0.04, -ex * 0.32);
    }

    // Bind HDR emissive intensities directly to live biometric focus & cardiac phase uniforms
    const breathe = 0.82 + uniforms.uPulsePhase * 0.34 + uniforms.uFocusIntensity * 0.22;
    amberMats.forEach((m) => {
      m.emissiveIntensity = s.amberIntensity * breathe;
    });
    starMats.forEach((m) => {
      m.emissiveIntensity = (s.amberIntensity + 0.45) * (0.88 + uniforms.uPulsePhase * 0.38);
    });

    const ppgDrive = 0.9 + s.sensorActive * 2.2 * (0.45 + uniforms.uPulsePhase * 0.85);
    ppgGreenMats.forEach((m) => {
      m.emissiveIntensity = ppgDrive;
    });
    ppgIrMats.forEach((m) => {
      m.emissiveIntensity = 0.65 + s.sensorActive * 1.65 * (0.4 + uniforms.uPulsePhase * 0.6);
    });
  });

  const showExplodedCallouts = activeAct === 3;
  const showSensorCallout = activeAct === 2;

  return (
    <group ref={rootRef} name="World_TasklerBand" dispose={null}>
      <group ref={strapGroupRef} name="Prim_WovenStrap">
        {strapNode && <primitive object={strapNode} />}
        {showExplodedCallouts && (
          <Html position={[-0.78, -0.46, -0.45]} center distanceFactor={6.5}>
            <div className="pointer-events-none select-none flex items-center gap-2 whitespace-nowrap">
              <span className="px-2.5 py-1 rounded-md bg-[#050507]/90 border border-white/20 text-[10px] font-mono uppercase tracking-wider text-[#D9DCE2] shadow-lg">
                Jacquard Nylon Loop
              </span>
              <span className="w-5 h-px bg-white/40" />
            </div>
          </Html>
        )}
      </group>

      <group ref={sensorPodRef} name="Prim_BiometricSensorPod">
        {sensorPodNode && <primitive object={sensorPodNode} />}
        {(showExplodedCallouts || showSensorCallout) && (
          <Html
            position={showSensorCallout ? [0.64, -0.04, 0.72] : [-0.66, 0.34, 0.65]}
            center
            distanceFactor={6.2}
          >
            <div className="pointer-events-none select-none flex items-center gap-2 whitespace-nowrap">
              <span className="px-2.5 py-1 rounded-md bg-[#050507]/92 border border-emerald-400/60 text-[10px] font-mono uppercase tracking-wider text-emerald-300 shadow-lg">
                3× PPG Array · 100 Hz
              </span>
              <span className="w-5 h-px bg-emerald-400/70" />
            </div>
          </Html>
        )}
      </group>

      <group ref={batteryRef} name="Prim_CurvedBattery">
        {batteryNode && <primitive object={batteryNode} />}
        {showExplodedCallouts && (
          <Html position={[0.68, -0.34, 0.85]} center distanceFactor={6.5}>
            <div className="pointer-events-none select-none flex items-center gap-2 whitespace-nowrap">
              <span className="w-5 h-px bg-[#FF9A2E]/75" />
              <span className="px-2.5 py-1 rounded-md bg-[#050507]/92 border border-[#FF9A2E]/60 text-[10px] font-mono uppercase tracking-wider text-[#FFD27D] shadow-lg">
                Curved Li-Po Cell
              </span>
            </div>
          </Html>
        )}
      </group>

      <group ref={flexPcbRef} name="Prim_FlexPCB">
        {flexPcbNode && <primitive object={flexPcbNode} />}
        {showExplodedCallouts && (
          <Html position={[-0.68, 0.44, 0.92]} center distanceFactor={6.5}>
            <div className="pointer-events-none select-none flex items-center gap-2 whitespace-nowrap">
              <span className="px-2.5 py-1 rounded-md bg-[#050507]/92 border border-amber-300/45 text-[10px] font-mono uppercase tracking-wider text-amber-200 shadow-lg">
                Flex-PCB + Haptic Engine
              </span>
              <span className="w-5 h-px bg-amber-300/60" />
            </div>
          </Html>
        )}
      </group>

      <group ref={outerShellRef} name="Prim_OuterShell">
        {outerShellNode && <primitive object={outerShellNode} />}
        {showExplodedCallouts && (
          <Html position={[0.68, 0.42, 0.95]} center distanceFactor={6.5}>
            <div className="pointer-events-none select-none flex items-center gap-2 whitespace-nowrap">
              <span className="w-5 h-px bg-[#FF9A2E]/85" />
              <span className="px-2.5 py-1 rounded-md bg-[#050507]/92 border border-[#FF9A2E]/75 text-[10px] font-mono uppercase tracking-wider text-white shadow-lg">
                DLC Titanium V-Crest
              </span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};

useGLTF.preload('/models/taskler-band.glb');
