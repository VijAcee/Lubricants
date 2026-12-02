import * as THREE from "three";
import type { OilMaterialsBundle } from "./studioEnv";

const IMPACT_X = 0.26;
const IMPACT_Z = 0.14;
const DECK_Y = 2.26;

const STREAM_SEGS = 72;
const STREAM_RADIAL = 24;

const POOL_NX = 104;
const POOL_NZ = 68;
const POOL_X_MIN = -0.34;
const POOL_X_MAX = 1.38;
const POOL_Z_MIN = -0.38;
const POOL_Z_MAX = 0.66;

const CASCADE_SEGS_U = 36;
const CASCADE_SEGS_V = 18;

const SPLASH_COUNT = 32;

export interface OilFluidSystem {
  group: THREE.Group;
  update: (elapsed: number, scrollProgress: number) => void;
  dispose: () => void;
}

/**
 * Returns the CNC-machined metal deck height at (x, z), including recessed
 * lubrication feed channel and subtle linear tool grooves for visible oil refraction.
 */
function getDeckMetalY(x: number, z: number): number {
  const cz = z - IMPACT_Z;
  const halfWidth = 0.34;
  const wallBlend = THREE.MathUtils.smoothstep(Math.abs(cz), halfWidth - 0.08, halfWidth + 0.04);
  const troughDepth = (1 - wallBlend) * 0.038;
  const slope = Math.max(0, x - 0.15) * 0.022;
  const microRibs = (1 - wallBlend) * Math.sin(cz * 48.0) * 0.0025;
  return DECK_Y - troughDepth - slope + microRibs;
}

export function createOilFluidSystem(materials: OilMaterialsBundle): OilFluidSystem {
  const group = new THREE.Group();
  group.name = "OilPouringAndSurfaceFlow";

  const disposableGeos: THREE.BufferGeometry[] = [];
  const registerGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };

  // ---------------------------------------------------------------------------
  // 1. Machined Stainless-Steel Oil Pouring Nozzle (fully visible in Scene 1)
  // ---------------------------------------------------------------------------
  const nozzleGroup = new THREE.Group();
  nozzleGroup.position.set(-0.64, 3.48, IMPACT_Z);
  // Positive Z rotation tilts -Y outlet toward +X (down-right toward pouring arc)
  nozzleGroup.rotation.z = 0.58;

  const outerPoints = [
    new THREE.Vector2(0.068, -0.52),
    new THREE.Vector2(0.082, -0.512),
    new THREE.Vector2(0.088, -0.43),
    new THREE.Vector2(0.102, -0.15),
    new THREE.Vector2(0.14, 0.08),
    new THREE.Vector2(0.168, 0.25),
    new THREE.Vector2(0.175, 0.62),
    new THREE.Vector2(0.165, 0.78),
    new THREE.Vector2(0.105, 0.78),
    new THREE.Vector2(0.084, 0.26),
    new THREE.Vector2(0.066, -0.42),
    new THREE.Vector2(0.064, -0.52),
  ];
  const nozzleGeo = registerGeo(new THREE.LatheGeometry(outerPoints, 48));
  const nozzleMesh = new THREE.Mesh(nozzleGeo, materials.nozzleSteel);
  nozzleMesh.castShadow = true;
  nozzleMesh.receiveShadow = true;
  nozzleGroup.add(nozzleMesh);

  // Industrial orange anodized precision band around pouring nozzle barrel
  const collarGeo = registerGeo(new THREE.CylinderGeometry(0.178, 0.178, 0.08, 48, 1, true));
  const collarMesh = new THREE.Mesh(collarGeo, materials.nozzleCollar);
  collarMesh.position.y = 0.3;
  nozzleGroup.add(collarMesh);

  // Thin wetted oil meniscus hugging nozzle outlet lip
  const lipOilGeo = registerGeo(new THREE.TorusGeometry(0.067, 0.011, 14, 36));
  lipOilGeo.rotateX(Math.PI / 2);
  const lipOilMesh = new THREE.Mesh(lipOilGeo, materials.pourOil);
  lipOilMesh.position.y = -0.515;
  nozzleGroup.add(lipOilMesh);

  group.add(nozzleGroup);

  // ---------------------------------------------------------------------------
  // 2. Machined Aluminum Cylinder-Head Deck & Oil Feed Trough
  // ---------------------------------------------------------------------------
  const deckGroup = new THREE.Group();

  const shoulderGeo = registerGeo(new THREE.BoxGeometry(2.1, 0.14, 0.44));
  const shoulderBack = new THREE.Mesh(shoulderGeo, materials.deckMetal);
  shoulderBack.position.set(0.45, DECK_Y - 0.052, IMPACT_Z - 0.56);
  shoulderBack.receiveShadow = true;
  shoulderBack.castShadow = true;
  deckGroup.add(shoulderBack);

  const shoulderFront = new THREE.Mesh(shoulderGeo, materials.deckMetal);
  shoulderFront.position.set(0.45, DECK_Y - 0.052, IMPACT_Z + 0.56);
  shoulderFront.receiveShadow = true;
  shoulderFront.castShadow = true;
  deckGroup.add(shoulderFront);

  // Precision milled recessed trough bed
  const troughBedGeo = registerGeo(new THREE.PlaneGeometry(1.96, 0.92, 72, 28));
  troughBedGeo.rotateX(-Math.PI / 2);
  const bedPos = troughBedGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < bedPos.count; i++) {
    const lx = bedPos.getX(i) + 0.45;
    const lz = bedPos.getZ(i) + IMPACT_Z;
    bedPos.setX(i, lx);
    bedPos.setZ(i, lz);
    bedPos.setY(i, getDeckMetalY(lx, lz));
  }
  troughBedGeo.computeVertexNormals();
  const troughBed = new THREE.Mesh(troughBedGeo, materials.deckMetal);
  troughBed.receiveShadow = true;
  deckGroup.add(troughBed);

  // Solid underside plate closing deck thickness
  const subDeckGeo = registerGeo(new THREE.BoxGeometry(1.98, 0.12, 0.92));
  const subDeck = new THREE.Mesh(subDeckGeo, materials.deckMetal);
  subDeck.position.set(0.45, DECK_Y - 0.115, IMPACT_Z);
  deckGroup.add(subDeck);

  // Machined oil intake chute funneling cascade directly down onto CamSprayBars
  const chuteShape = registerGeo(new THREE.BoxGeometry(0.18, 0.36, 0.24));
  const chuteBack = new THREE.Mesh(chuteShape, materials.deckMetal);
  chuteBack.position.set(1.48, DECK_Y - 0.24, IMPACT_Z - 0.36);
  deckGroup.add(chuteBack);

  const chuteFront = new THREE.Mesh(chuteShape, materials.deckMetal);
  chuteFront.position.set(1.48, DECK_Y - 0.24, IMPACT_Z + 0.36);
  deckGroup.add(chuteFront);

  // Machined hex fasteners along outer cylinder-head rails
  const boltGeo = registerGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.032, 6));
  const boltCoords: [number, number][] = [
    [-0.38, IMPACT_Z - 0.56],
    [0.24, IMPACT_Z - 0.56],
    [0.86, IMPACT_Z - 0.56],
    [1.36, IMPACT_Z - 0.56],
    [-0.38, IMPACT_Z + 0.56],
    [0.24, IMPACT_Z + 0.56],
    [0.86, IMPACT_Z + 0.56],
    [1.36, IMPACT_Z + 0.56],
  ];
  for (const [bx, bz] of boltCoords) {
    const bolt = new THREE.Mesh(boltGeo, materials.nozzleSteel);
    bolt.position.set(bx, DECK_Y + 0.025, bz);
    deckGroup.add(bolt);
  }

  group.add(deckGroup);

  // ---------------------------------------------------------------------------
  // 3. Continuous Gravity-Driven Pouring Oil Stream (ballistic laminar column)
  // ---------------------------------------------------------------------------
  const streamVertCount = (STREAM_SEGS + 1) * (STREAM_RADIAL + 1);
  const streamPositions = new Float32Array(streamVertCount * 3);
  const streamUvs = new Float32Array(streamVertCount * 2);
  const streamIndices: number[] = [];

  for (let i = 0; i <= STREAM_SEGS; i++) {
    for (let j = 0; j <= STREAM_RADIAL; j++) {
      const idx = i * (STREAM_RADIAL + 1) + j;
      streamUvs[idx * 2] = j / STREAM_RADIAL;
      streamUvs[idx * 2 + 1] = i / STREAM_SEGS;
      if (i < STREAM_SEGS && j < STREAM_RADIAL) {
        const a = idx;
        const b = idx + STREAM_RADIAL + 1;
        const c = b + 1;
        const d = a + 1;
        streamIndices.push(a, b, d, b, c, d);
      }
    }
  }

  const streamGeo = registerGeo(new THREE.BufferGeometry());
  const streamPosAttr = new THREE.BufferAttribute(streamPositions, 3);
  streamPosAttr.setUsage(THREE.DynamicDrawUsage);
  streamGeo.setAttribute("position", streamPosAttr);
  streamGeo.setAttribute("uv", new THREE.BufferAttribute(streamUvs, 2));
  streamGeo.setIndex(streamIndices);

  const streamMesh = new THREE.Mesh(streamGeo, materials.pourOil);
  streamMesh.castShadow = true;
  streamMesh.frustumCulled = false;
  group.add(streamMesh);

  // ---------------------------------------------------------------------------
  // 4. Spreading Oil Sheet & 2D Capillary Wave Puddle Mesh
  // ---------------------------------------------------------------------------
  const poolVertCount = (POOL_NX + 1) * (POOL_NZ + 1);
  const poolPositions = new Float32Array(poolVertCount * 3);
  const poolUvs = new Float32Array(poolVertCount * 2);
  const poolIndices: number[] = [];

  for (let ix = 0; ix <= POOL_NX; ix++) {
    for (let iz = 0; iz <= POOL_NZ; iz++) {
      const idx = ix * (POOL_NZ + 1) + iz;
      poolUvs[idx * 2] = ix / POOL_NX;
      poolUvs[idx * 2 + 1] = iz / POOL_NZ;
      if (ix < POOL_NX && iz < POOL_NZ) {
        const a = idx;
        const b = idx + POOL_NZ + 1;
        const c = b + 1;
        const d = a + 1;
        poolIndices.push(a, d, b, d, c, b);
      }
    }
  }

  const poolGeo = registerGeo(new THREE.BufferGeometry());
  const poolPosAttr = new THREE.BufferAttribute(poolPositions, 3);
  poolPosAttr.setUsage(THREE.DynamicDrawUsage);
  poolGeo.setAttribute("position", poolPosAttr);
  poolGeo.setAttribute("uv", new THREE.BufferAttribute(poolUvs, 2));
  poolGeo.setIndex(poolIndices);

  const poolMesh = new THREE.Mesh(poolGeo, materials.surfaceOil);
  poolMesh.frustumCulled = false;
  group.add(poolMesh);

  // ---------------------------------------------------------------------------
  // 5. Cascade Ribbon pouring off machined deck into engine cam spray bars
  // ---------------------------------------------------------------------------
  const casVertCount = (CASCADE_SEGS_U + 1) * (CASCADE_SEGS_V + 1);
  const casPositions = new Float32Array(casVertCount * 3);
  const casUvs = new Float32Array(casVertCount * 2);
  const casIndices: number[] = [];

  for (let iu = 0; iu <= CASCADE_SEGS_U; iu++) {
    for (let iv = 0; iv <= CASCADE_SEGS_V; iv++) {
      const idx = iu * (CASCADE_SEGS_V + 1) + iv;
      casUvs[idx * 2] = iv / CASCADE_SEGS_V;
      casUvs[idx * 2 + 1] = iu / CASCADE_SEGS_U;
      if (iu < CASCADE_SEGS_U && iv < CASCADE_SEGS_V) {
        const a = idx;
        const b = idx + CASCADE_SEGS_V + 1;
        const c = b + 1;
        const d = a + 1;
        casIndices.push(a, b, d, b, c, d);
      }
    }
  }

  const cascadeGeo = registerGeo(new THREE.BufferGeometry());
  const cascadePosAttr = new THREE.BufferAttribute(casPositions, 3);
  cascadePosAttr.setUsage(THREE.DynamicDrawUsage);
  cascadeGeo.setAttribute("position", cascadePosAttr);
  cascadeGeo.setAttribute("uv", new THREE.BufferAttribute(casUvs, 2));
  cascadeGeo.setIndex(casIndices);

  const cascadeMesh = new THREE.Mesh(cascadeGeo, materials.pourOil);
  cascadeMesh.frustumCulled = false;
  group.add(cascadeMesh);

  // ---------------------------------------------------------------------------
  // 6. Microscopic Corona Splash Beads right at impact rim
  // ---------------------------------------------------------------------------
  const splashGeo = registerGeo(new THREE.SphereGeometry(0.0075, 10, 8));
  const splashInstanced = new THREE.InstancedMesh(
    splashGeo,
    materials.splashMicroDroplet,
    SPLASH_COUNT,
  );
  const splashSeeds = Array.from({ length: SPLASH_COUNT }, (_, i) => ({
    angle: (i / SPLASH_COUNT) * Math.PI * 2 + (i % 3) * 0.21,
    speed: 0.45 + ((i * 37) % 19) * 0.025,
    phase: ((i * 53) % 100) / 100,
    scale: 0.55 + ((i * 29) % 10) * 0.08,
  }));
  const dummy = new THREE.Object3D();
  group.add(splashInstanced);

  const center = new THREE.Vector3();
  const nextCenter = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const upVec = new THREE.Vector3(0, 0, 1);

  const updateStream = (elapsed: number, streamOpacityFade: number) => {
    // Anchor stream origin directly inside the rotated nozzle bore so there is zero gap
    nozzleGroup.updateMatrixWorld();
    const boreLocal = new THREE.Vector3(0, -0.44, 0).applyMatrix4(nozzleGroup.matrixWorld);
    const p0x = boreLocal.x;
    const p0y = boreLocal.y;
    const tFlight = 0.44;
    const grav = 4.6;
    const vx0 = (IMPACT_X - p0x) / tFlight;
    const vy0 = (DECK_Y - 0.04 - p0y + 0.5 * grav * tFlight * tFlight) / tFlight;
    const vStart = Math.hypot(vx0, vy0);
    const rExit = 0.056 * streamOpacityFade;

    const evalPoint = (s: number, target: THREE.Vector3) => {
      const t = s * tFlight;
      const sway =
        Math.sin(s * 11 - elapsed * 9.5) * 0.008 * Math.sin(s * Math.PI) +
        Math.cos(s * 19 - elapsed * 13.0) * 0.003 * s;
      const x = p0x + vx0 * t + sway;
      const y = p0y + vy0 * t - 0.5 * grav * t * t;
      const z = IMPACT_Z + Math.sin(s * 14 - elapsed * 10.5) * 0.004 * Math.sin(s * Math.PI);
      target.set(x, y, z);
    };

    for (let i = 0; i <= STREAM_SEGS; i++) {
      const s = i / STREAM_SEGS;
      const t = s * tFlight;
      evalPoint(s, center);
      evalPoint(Math.min(1, s + 0.015), nextCenter);
      tangent.subVectors(nextCenter, center).normalize();
      if (tangent.lengthSq() < 1e-6) tangent.set(0, -1, 0);

      normal.crossVectors(tangent, upVec).normalize();
      if (normal.lengthSq() < 1e-6) normal.set(1, 0, 0);
      binormal.crossVectors(tangent, normal).normalize();

      const vy = vy0 - grav * t;
      const speed = Math.hypot(vx0, vy);
      const continuityRadius = rExit * Math.sqrt(vStart / Math.max(0.45, speed));
      const capillaryWave =
        1.0 +
        0.036 * Math.sin(s * 28 - elapsed * 15.0) +
        0.02 * Math.cos(s * 46 - elapsed * 21.0);
      const baseFlare = 1.0 + THREE.MathUtils.smoothstep(s, 0.82, 1.0) * 2.25;
      const radius = continuityRadius * capillaryWave * baseFlare;

      for (let j = 0; j <= STREAM_RADIAL; j++) {
        const theta = (j / STREAM_RADIAL) * Math.PI * 2;
        const twistMod = 1.0 + 0.032 * Math.sin(theta * 2 + s * 18 - elapsed * 11.0);
        const rad = radius * twistMod;
        const cosT = Math.cos(theta) * rad;
        const sinT = Math.sin(theta) * rad;

        const idx = i * (STREAM_RADIAL + 1) + j;
        streamPositions[idx * 3] = center.x + normal.x * cosT + binormal.x * sinT;
        streamPositions[idx * 3 + 1] = center.y + normal.y * cosT + binormal.y * sinT;
        streamPositions[idx * 3 + 2] = center.z + normal.z * cosT + binormal.z * sinT;
      }
    }

    streamPosAttr.needsUpdate = true;
    streamGeo.computeVertexNormals();
  };

  const updatePool = (elapsed: number, scrollProgress: number) => {
    const flowPhase = THREE.MathUtils.clamp(scrollProgress / 0.4, 0, 1);
    const maxForwardX = THREE.MathUtils.lerp(0.68, 1.37, flowPhase);

    for (let ix = 0; ix <= POOL_NX; ix++) {
      const u = ix / POOL_NX;
      const x = THREE.MathUtils.lerp(POOL_X_MIN, POOL_X_MAX, u);

      for (let iz = 0; iz <= POOL_NZ; iz++) {
        const v = iz / POOL_NZ;
        const z = THREE.MathUtils.lerp(POOL_Z_MIN, POOL_Z_MAX, v);
        const idx = ix * (POOL_NZ + 1) + iz;

        const metalY = getDeckMetalY(x, z);
        const dx = x - IMPACT_X;
        const dz = z - IMPACT_Z;
        const rImpact = Math.hypot(dx, dz);

        const ang = Math.atan2(dz, dx);
        const lobeNoise =
          0.028 * Math.sin(ang * 3 + elapsed * 1.4) +
          0.018 * Math.cos(ang * 5 - elapsed * 2.1 + x * 4.0);

        const upstreamReach = 0.44 + lobeNoise;
        const channelHalfSpan =
          0.32 +
          0.032 * Math.sin(x * 7.5 - elapsed * 3.8) +
          0.02 * Math.cos(x * 11.0 - elapsed * 5.2);

        let normDist: number;
        if (x < IMPACT_X) {
          normDist = rImpact / upstreamReach;
        } else {
          const xNorm = THREE.MathUtils.clamp(
            (x - IMPACT_X) / Math.max(0.28, maxForwardX - IMPACT_X),
            0,
            1.4,
          );
          const zNorm = Math.abs(dz) / (channelHalfSpan * (1 - 0.1 * xNorm));
          normDist = Math.max(xNorm, zNorm);
        }

        if (normDist >= 1.02) {
          poolPositions[idx * 3] = x;
          poolPositions[idx * 3 + 1] = metalY - 0.004;
          poolPositions[idx * 3 + 2] = z;
          continue;
        }

        const edgeMask = 1.0 - THREE.MathUtils.smoothstep(normDist, 0.72, 1.02);
        const meniscusEdge = THREE.MathUtils.smoothstep(normDist, 0.72, 0.94) * 0.007 * edgeMask;

        const crater = -0.015 * Math.exp(-(rImpact * rImpact) / 0.006);
        const hydraulicJump = 0.022 * Math.exp(-Math.pow(rImpact - 0.11, 2) / 0.0038);

        const ripples =
          Math.cos(rImpact * 36.0 - elapsed * 12.0) * 0.0085 * Math.exp(-rImpact * 2.2);

        const channelWave =
          x > IMPACT_X
            ? Math.sin(x * 18.0 - elapsed * 8.5 + Math.cos(z * 14.0) * 0.7) * 0.005
            : 0;

        const baseFilm = 0.024 * edgeMask;
        const heightOffset = Math.max(
          -0.004,
          baseFilm + meniscusEdge + (crater + hydraulicJump + ripples + channelWave) * edgeMask,
        );

        poolPositions[idx * 3] = x;
        poolPositions[idx * 3 + 1] = metalY + heightOffset;
        poolPositions[idx * 3 + 2] = z;
      }
    }

    poolPosAttr.needsUpdate = true;
    poolGeo.computeVertexNormals();
  };

  const updateCascade = (elapsed: number, scrollProgress: number) => {
    const cascadeAmount = THREE.MathUtils.smoothstep(scrollProgress, 0.16, 0.44);
    cascadeMesh.visible = cascadeAmount > 0.02;
    if (!cascadeMesh.visible) return;

    const pStart = new THREE.Vector3(1.34, getDeckMetalY(1.34, IMPACT_Z) + 0.025, IMPACT_Z);
    const widthBase = 0.24 * cascadeAmount;

    for (let iu = 0; iu <= CASCADE_SEGS_U; iu++) {
      const s = (iu / CASCADE_SEGS_U) * Math.min(1, cascadeAmount * 1.15);
      const t = s * 0.44;
      const cx = pStart.x + 0.55 * t;
      const cy = pStart.y - 0.16 * t - 4.3 * t * t;
      const wHalf = widthBase * (1.0 - s * 0.26) * (1 + 0.06 * Math.sin(s * 14 - elapsed * 12));

      for (let iv = 0; iv <= CASCADE_SEGS_V; iv++) {
        const vNorm = iv / CASCADE_SEGS_V - 0.5;
        const ribbonWave = Math.sin(s * 24 - elapsed * 15 + vNorm * 5) * 0.008;
        const idx = iu * (CASCADE_SEGS_V + 1) + iv;
        casPositions[idx * 3] = cx + ribbonWave;
        casPositions[idx * 3 + 1] = cy;
        casPositions[idx * 3 + 2] = pStart.z + vNorm * 2 * wHalf;
      }
    }

    cascadePosAttr.needsUpdate = true;
    cascadeGeo.computeVertexNormals();
  };

  const updateSplashCorona = (elapsed: number) => {
    const ringRadius = 0.085;
    for (let i = 0; i < SPLASH_COUNT; i++) {
      const seed = splashSeeds[i];
      const cycle = (elapsed * 1.65 + seed.phase) % 1;
      const r = ringRadius + seed.speed * 0.3 * cycle;
      const x = IMPACT_X + Math.cos(seed.angle) * r;
      const z = IMPACT_Z + Math.sin(seed.angle) * r;
      const y = DECK_Y - 0.015 + 0.42 * cycle - 1.02 * cycle * cycle;

      if (y < DECK_Y - 0.035) {
        dummy.scale.setScalar(0);
      } else {
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, -seed.angle, 0);
        dummy.scale.set(seed.scale * 1.35, seed.scale * 0.78, seed.scale * 0.78);
      }
      dummy.updateMatrix();
      splashInstanced.setMatrixAt(i, dummy.matrix);
    }
    splashInstanced.instanceMatrix.needsUpdate = true;
  };

  const update = (elapsed: number, scrollProgress: number) => {
    const streamActive = 1.0 - THREE.MathUtils.smoothstep(scrollProgress, 0.75, 0.92) * 0.35;
    updateStream(elapsed, streamActive);
    updatePool(elapsed, scrollProgress);
    updateCascade(elapsed, scrollProgress);
    updateSplashCorona(elapsed);
  };

  const dispose = () => {
    for (const g of disposableGeos) g.dispose();
  };

  return { group, update, dispose };
}
