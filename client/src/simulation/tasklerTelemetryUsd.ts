/**
 * OpenUSD-Inspired Scene Graph & Asynchronous Biometric Telemetry Simulator
 * Maps typed scene prims and custom attributes directly to Three.js shader uniforms
 * without triggering React re-renders inside the 60fps render loop.
 */

export const USD_PRIM_PATHS = {
  ROOT: '/World/TasklerBand',
  CHASSIS: '/World/TasklerBand/Chassis',
  WOVEN_STRAP: '/World/TasklerBand/WovenStrap',
  EMISSIVE_V_CORE: '/World/TasklerBand/EmissiveVCore',
  OUTER_SHELL: '/World/TasklerBand/InternalStack/OuterShell',
  FLEX_PCB: '/World/TasklerBand/InternalStack/FlexPCB',
  CURVED_BATTERY: '/World/TasklerBand/InternalStack/CurvedBattery',
  BIOMETRIC_SENSOR_POD: '/World/TasklerBand/InternalStack/BiometricSensorPod',
  LIGHTING_RIG: '/World/LightingRig',
  ENERGY_ORBITS: '/World/FX/EnergyOrbits',
} as const;

export type UsdPrimPath = (typeof USD_PRIM_PATHS)[keyof typeof USD_PRIM_PATHS];

export type SleepStage = 'Deep Rest' | 'REM Ready' | 'Peak Awake' | 'Deep Focus';

export interface UsdTelemetryAttributes {
  'telemetry:heartRateBpm': number;
  'telemetry:hrvMs': number;
  'telemetry:focusScore': number;
  'telemetry:sleepStage': SleepStage;
  'telemetry:skinTempC': number;
  'device:explodedFactor': number;
  'device:emissiveIntensity': number;
  'device:sensorActive': number;
  'device:ppgSampleRateHz': number;
  'device:batteryArchitecture': string;
}

export interface UsdPrimDescriptor {
  path: UsdPrimPath;
  typeName: 'Xform' | 'Mesh' | 'Material' | 'DistantLight' | 'EffectRig';
  materialBinding: string;
  attributes: Partial<UsdTelemetryAttributes>;
}

export interface TasklerShaderUniformTargets {
  uPulsePhase: number;
  uFocusIntensity: number;
  uSensorActive: number;
  uExplodedFactor: number;
  uEmissiveIntensity: number;
}

export interface UsdStageSnapshot {
  stageTimeSec: number;
  assetPipelineUrl: string;
  rendererMode: 'WebGPU' | 'WebGL2';
  attributes: UsdTelemetryAttributes;
  prims: Record<UsdPrimPath, UsdPrimDescriptor>;
}

const DEFAULT_ATTRIBUTES: UsdTelemetryAttributes = {
  'telemetry:heartRateBpm': 64,
  'telemetry:hrvMs': 78,
  'telemetry:focusScore': 92,
  'telemetry:sleepStage': 'Deep Focus',
  'telemetry:skinTempC': 36.4,
  'device:explodedFactor': 0,
  'device:emissiveIntensity': 2.2,
  'device:sensorActive': 0.35,
  'device:ppgSampleRateHz': 100,
  'device:batteryArchitecture': 'Curved Li-Po Array Concept',
};

export class TasklerUsdTelemetryEngine {
  private attributes: UsdTelemetryAttributes = { ...DEFAULT_ATTRIBUTES };
  private shaderTargets: TasklerShaderUniformTargets = {
    uPulsePhase: 0,
    uFocusIntensity: 0.92,
    uSensorActive: 0.35,
    uExplodedFactor: 0,
    uEmissiveIntensity: 2.2,
  };
  private rendererMode: 'WebGPU' | 'WebGL2' = 'WebGL2';
  private assetUrl = '/models/taskler-band.glb';
  private startTime = typeof performance !== 'undefined' ? performance.now() : 0;
  private listeners = new Set<(snap: UsdStageSnapshot) => void>();
  private timerId: number | null = null;

  public start(): void {
    if (this.timerId !== null || typeof window === 'undefined') return;
    this.probeExternalUsdOrGlbAsset();
    this.timerId = window.setInterval(() => {
      this.stepSimulation(Date.now() / 1000);
      this.notifyListeners();
    }, 650);
  }

  public stop(): void {
    if (this.timerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public subscribe(fn: (snap: UsdStageSnapshot) => void): () => void {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => {
      this.listeners.delete(fn);
    };
  }

  public setRendererBackend(mode: 'WebGPU' | 'WebGL2'): void {
    this.rendererMode = mode;
    this.notifyListeners();
  }

  public setActDeviceDrivers(opts: {
    explodedFactor: number;
    emissiveIntensity: number;
    sensorActive: number;
  }): void {
    this.attributes['device:explodedFactor'] = opts.explodedFactor;
    this.attributes['device:emissiveIntensity'] = opts.emissiveIntensity;
    this.attributes['device:sensorActive'] = opts.sensorActive;
    this.shaderTargets.uExplodedFactor = opts.explodedFactor;
    this.shaderTargets.uEmissiveIntensity = opts.emissiveIntensity;
    this.shaderTargets.uSensorActive = opts.sensorActive;
  }

  /**
   * Called inside R3F useFrame at 60fps with zero allocations or React state updates.
   */
  public sampleUniformsAtFrame(elapsedSec: number): TasklerShaderUniformTargets {
    const bpm = this.attributes['telemetry:heartRateBpm'];
    const freq = bpm / 60;
    // Double-peak realistic cardiac PPG envelope mapped cleanly to [0, 1]
    const phase = (elapsedSec * freq) % 1;
    const systole = Math.exp(-Math.pow((phase - 0.18) / 0.08, 2));
    const diastole = 0.45 * Math.exp(-Math.pow((phase - 0.38) / 0.11, 2));
    this.shaderTargets.uPulsePhase = Math.min(1, systole + diastole);
    this.shaderTargets.uFocusIntensity = this.attributes['telemetry:focusScore'] / 100;
    return this.shaderTargets;
  }

  private stepSimulation(tSec: number): void {
    const heartWave = Math.sin(tSec * 0.42) * 3.5 + Math.cos(tSec * 0.19) * 2.0;
    const hr = Math.round(64 + heartWave);
    const hrv = Math.round(78 + Math.sin(tSec * 0.27) * 6);
    const focus = Math.min(99, Math.max(82, Math.round(92 + Math.sin(tSec * 0.15) * 4)));
    const temp = Number((36.4 + Math.sin(tSec * 0.11) * 0.15).toFixed(1));

    this.attributes['telemetry:heartRateBpm'] = hr;
    this.attributes['telemetry:hrvMs'] = hrv;
    this.attributes['telemetry:focusScore'] = focus;
    this.attributes['telemetry:skinTempC'] = temp;
    this.attributes['telemetry:sleepStage'] =
      focus >= 91 ? 'Deep Focus' : focus >= 86 ? 'Peak Awake' : 'REM Ready';
  }

  private async probeExternalUsdOrGlbAsset(): Promise<void> {
    try {
      const res = await fetch('/models/taskler-band.glb', { method: 'HEAD' });
      if (res.ok) {
        this.assetUrl = '/models/taskler-band.glb';
      }
    } catch {
      // Keep default model path
    }
  }

  public getSnapshot(): UsdStageSnapshot {
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    const attr = this.attributes;
    return {
      stageTimeSec: Number(((now - this.startTime) / 1000).toFixed(1)),
      assetPipelineUrl: this.assetUrl,
      rendererMode: this.rendererMode,
      attributes: { ...attr },
      prims: {
        [USD_PRIM_PATHS.ROOT]: {
          path: USD_PRIM_PATHS.ROOT,
          typeName: 'Xform',
          materialBinding: 'TasklerStageRoot',
          attributes: {},
        },
        [USD_PRIM_PATHS.CHASSIS]: {
          path: USD_PRIM_PATHS.CHASSIS,
          typeName: 'Mesh',
          materialBinding: 'Mat_DLC_ObsidianTitanium',
          attributes: {
            'telemetry:focusScore': attr['telemetry:focusScore'],
          },
        },
        [USD_PRIM_PATHS.WOVEN_STRAP]: {
          path: USD_PRIM_PATHS.WOVEN_STRAP,
          typeName: 'Mesh',
          materialBinding: 'Mat_JacquardNylonSheen',
          attributes: {},
        },
        [USD_PRIM_PATHS.EMISSIVE_V_CORE]: {
          path: USD_PRIM_PATHS.EMISSIVE_V_CORE,
          typeName: 'Mesh',
          materialBinding: 'Shader_AmberVLightPipe',
          attributes: {
            'device:emissiveIntensity': attr['device:emissiveIntensity'],
            'telemetry:focusScore': attr['telemetry:focusScore'],
          },
        },
        [USD_PRIM_PATHS.OUTER_SHELL]: {
          path: USD_PRIM_PATHS.OUTER_SHELL,
          typeName: 'Mesh',
          materialBinding: 'Mat_ClearcoatVShield',
          attributes: {
            'device:explodedFactor': attr['device:explodedFactor'],
          },
        },
        [USD_PRIM_PATHS.FLEX_PCB]: {
          path: USD_PRIM_PATHS.FLEX_PCB,
          typeName: 'Mesh',
          materialBinding: 'Mat_FlexPCB_Gold',
          attributes: {
            'device:explodedFactor': attr['device:explodedFactor'],
          },
        },
        [USD_PRIM_PATHS.CURVED_BATTERY]: {
          path: USD_PRIM_PATHS.CURVED_BATTERY,
          typeName: 'Mesh',
          materialBinding: 'Mat_CurvedLiPoFoil',
          attributes: {
            'device:batteryArchitecture': attr['device:batteryArchitecture'],
          },
        },
        [USD_PRIM_PATHS.BIOMETRIC_SENSOR_POD]: {
          path: USD_PRIM_PATHS.BIOMETRIC_SENSOR_POD,
          typeName: 'Mesh',
          materialBinding: 'Shader_OpticalPPGArray',
          attributes: {
            'telemetry:heartRateBpm': attr['telemetry:heartRateBpm'],
            'telemetry:hrvMs': attr['telemetry:hrvMs'],
            'telemetry:skinTempC': attr['telemetry:skinTempC'],
            'device:sensorActive': attr['device:sensorActive'],
            'device:ppgSampleRateHz': attr['device:ppgSampleRateHz'],
          },
        },
        [USD_PRIM_PATHS.LIGHTING_RIG]: {
          path: USD_PRIM_PATHS.LIGHTING_RIG,
          typeName: 'DistantLight',
          materialBinding: 'HDR_StudioSoftbox',
          attributes: {},
        },
        [USD_PRIM_PATHS.ENERGY_ORBITS]: {
          path: USD_PRIM_PATHS.ENERGY_ORBITS,
          typeName: 'EffectRig',
          materialBinding: 'Shader_OrbitalAmberArc',
          attributes: {},
        },
      },
    };
  }

  private notifyListeners(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }
}

export const tasklerUsdEngine = new TasklerUsdTelemetryEngine();

export async function probeRendererBackend(): Promise<'WebGPU' | 'WebGL2'> {
  try {
    const nav = navigator as Navigator & {
      gpu?: { requestAdapter: () => Promise<unknown | null> };
    };
    if (nav.gpu) {
      const adapter = await nav.gpu.requestAdapter();
      if (adapter) {
        return 'WebGPU';
      }
    }
  } catch {
    // Fallback gracefully to WebGL2
  }
  return 'WebGL2';
}
