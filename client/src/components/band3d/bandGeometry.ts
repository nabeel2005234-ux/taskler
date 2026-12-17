import * as THREE from 'three';

export interface BandScrollState {
  rotX: number;
  rotY: number;
  rotZ: number;
  posY: number;
  scale: number;
  camX: number;
  camY: number;
  camZ: number;
  lookY: number;
  lookZ: number;
  explode: number; // 0 = assembled, 1 = 4-layer exploded stack
  amberIntensity: number;
  sensorActive: number;
  idleWeight: number;
  orbitOpacity: number;
  terrainOpacity: number;
  horizonGlow: number;
  actIndex: number; // 0..4 (5 acts)
}

export const INITIAL_BAND_STATE: BandScrollState = {
  rotX: 0.14,
  rotY: -0.62,
  rotZ: -0.04,
  posY: 0,
  scale: 1,
  camX: 0.25,
  camY: 0.35,
  camZ: 4.15,
  lookY: -0.05,
  lookZ: 0.05,
  explode: 0,
  amberIntensity: 2.8,
  sensorActive: 0.25,
  idleWeight: 1,
  orbitOpacity: 0.9,
  terrainOpacity: 1,
  horizonGlow: 0,
  actIndex: 0,
};

export interface JacquardTextureSet {
  bumpMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Generates paired 512x512 jacquard twill weave textures (bump, normal, roughness)
 * for realistic anisotropic fabric fibers on MeshPhysicalMaterial.
 */
export function createJacquardWeaveTextures(): JacquardTextureSet {
  const size = 512;
  const bumpCanvas = document.createElement('canvas');
  const normCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  bumpCanvas.width = normCanvas.width = roughCanvas.width = size;
  bumpCanvas.height = normCanvas.height = roughCanvas.height = size;

  const bCtx = bumpCanvas.getContext('2d');
  const nCtx = normCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  if (bCtx && nCtx && rCtx) {
    const bImg = bCtx.createImageData(size, size);
    const nImg = nCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);

    const heightField = new Float32Array(size * size);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const diagA = Math.sin((x + y * 0.85) * 0.38);
        const diagB = Math.cos((x * 0.85 - y) * 0.38);
        const warp = Math.sin(x * 1.15) * 0.16;
        const weft = Math.sin(y * 1.15) * 0.14;
        const microNoise = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) * 0.06;

        const h = Math.max(0, Math.min(1, 0.5 + diagA * 0.24 + diagB * 0.18 + warp + weft + microNoise));
        heightField[y * size + x] = h;

        const idx = (y * size + x) * 4;
        const bVal = Math.round(h * 255);
        bImg.data[idx] = bVal;
        bImg.data[idx + 1] = bVal;
        bImg.data[idx + 2] = bVal;
        bImg.data[idx + 3] = 255;

        const roughVal = Math.round((0.95 - h * 0.29) * 255);
        rImg.data[idx] = roughVal;
        rImg.data[idx + 1] = roughVal;
        rImg.data[idx + 2] = roughVal;
        rImg.data[idx + 3] = 255;
      }
    }

    const strength = 2.6;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const xm = (x - 1 + size) % size;
        const xp = (x + 1) % size;
        const ym = (y - 1 + size) % size;
        const yp = (y + 1) % size;

        const dX = (heightField[y * size + xp] - heightField[y * size + xm]) * strength;
        const dY = (heightField[yp * size + x] - heightField[ym * size + x]) * strength;
        const nx = -dX;
        const ny = -dY;
        const nz = 1.0;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz);

        const idx = (y * size + x) * 4;
        nImg.data[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
        nImg.data[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
        nImg.data[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
        nImg.data[idx + 3] = 255;
      }
    }

    bCtx.putImageData(bImg, 0, 0);
    nCtx.putImageData(nImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
  }

  const configureTex = (canvas: HTMLCanvasElement) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 3);
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    bumpMap: configureTex(bumpCanvas),
    normalMap: configureTex(normCanvas),
    roughnessMap: configureTex(roughCanvas),
  };
}

/**
 * Custom GLSL Additive Orbital Energy Ring Shader (Matching Hero & Finale Light Trails)
 */
export function createOrbitalArcShaderMaterial(amberHex = '#FF9A2E'): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.9 },
      uPulsePhase: { value: 0.5 },
      uColorCore: { value: new THREE.Color('#FFD27D') },
      uColorRim: { value: new THREE.Color(amberHex) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      uniform float uPulsePhase;
      uniform vec3 uColorCore;
      uniform vec3 uColorRim;
      varying vec2 vUv;

      void main() {
        float arcHead = fract(vUv.x - uTime * 0.22);
        float trail1 = smoothstep(0.0, 0.55, arcHead) * (1.0 - smoothstep(0.55, 0.72, arcHead));
        float arcHead2 = fract(vUv.x - uTime * 0.22 + 0.48);
        float trail2 = smoothstep(0.0, 0.35, arcHead2) * (1.0 - smoothstep(0.35, 0.48, arcHead2));

        float tubeSoft = 1.0 - abs(vUv.y - 0.5) * 2.0;
        tubeSoft = pow(clamp(tubeSoft, 0.0, 1.0), 1.6);

        float energy = (0.16 + trail1 * 1.45 + trail2 * 0.85) * tubeSoft;
        energy *= (0.9 + uPulsePhase * 0.28);

        vec3 col = mix(uColorRim, uColorCore, clamp(trail1 * 0.85, 0.0, 1.0));
        gl_FragColor = vec4(col * energy * 1.85, clamp(energy * uOpacity, 0.0, 1.0));
      }
    `,
  });
}

/**
 * Generates procedural displaced volcanic matte-slate terrain geometry beneath the upright band.
 */
export function createVolcanicTerrainGeometry(): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(18, 12, 72, 48);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const dist = Math.sqrt(x * x + z * z);

    const craterBlend = THREE.MathUtils.smoothstep(dist, 0.85, 2.8);
    const ridge =
      Math.sin(x * 1.35 + z * 0.75) * 0.16 +
      Math.cos(x * 2.7 - z * 2.1) * 0.08 +
      Math.sin(x * 5.2 + z * 4.7) * 0.035;
    const edgeDrop = Math.max(0, (dist - 5.2) * 0.12);

    pos.setY(i, ridge * craterBlend - edgeDrop);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}
