import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { OilMaterialsBundle } from "./studioEnv";

export interface EngineAssemblySystem {
  group: THREE.Group;
  isLoaded: () => boolean;
  update: (elapsed: number, scrollProgress: number) => void;
  dispose: () => void;
}

interface CylinderNodes {
  x: number;
  phase: number;
  piston: THREE.Object3D | null;
  conRod: THREE.Object3D | null;
  inValve: THREE.Object3D | null;
  exValve: THREE.Object3D | null;
}

const CYLINDER_CONFIG = [
  { idx: 1, x: -1.26, phase: 0 },
  { idx: 2, x: -0.42, phase: Math.PI },
  { idx: 3, x: 0.42, phase: Math.PI },
  { idx: 4, x: 1.26, phase: 0 },
];

const CRANK_CENTER_Y = -0.58;
const CRANK_RADIUS = 0.34;
const ROD_LENGTH = 0.96;

export function createEngineAssemblySystem(
  materials: OilMaterialsBundle,
  brushedTex: THREE.CanvasTexture,
  onLoaded?: () => void,
): EngineAssemblySystem {
  const group = new THREE.Group();
  group.name = "KaushalEngineAssembly";

  let loaded = false;
  let rootModel: THREE.Group | null = null;
  let crankshaft: THREE.Object3D | null = null;
  let gearIdler: THREE.Object3D | null = null;
  let camIntake: THREE.Object3D | null = null;
  let camExhaust: THREE.Object3D | null = null;
  let oilSumpMesh: THREE.Object3D | null = null;
  const cylinders: CylinderNodes[] = [];
  const oilFilmMeshes: THREE.Mesh[] = [];
  const createdMaterials: THREE.Material[] = [];
  const createdGeos: THREE.BufferGeometry[] = [];

  // Pressurized internal gallery fluid tracer filaments (inside transparent galleries)
  const FLOW_TRACERS = 44;
  const tracerGeo = new THREE.CapsuleGeometry(0.011, 0.055, 6, 12);
  tracerGeo.rotateZ(Math.PI / 2);
  createdGeos.push(tracerGeo);

  const tracerMat = materials.galleryOil.clone();
  createdMaterials.push(tracerMat);

  const tracerMesh = new THREE.InstancedMesh(tracerGeo, tracerMat, FLOW_TRACERS);
  tracerMesh.visible = false;
  group.add(tracerMesh);
  const tracerDummy = new THREE.Object3D();

  // Upgraded metallic engine materials
  const castAlloyMat = new THREE.MeshStandardMaterial({
    color: 0x1e222b,
    metalness: 0.8,
    roughness: 0.42,
    roughnessMap: brushedTex,
    bumpMap: brushedTex,
    bumpScale: 0.008,
    envMapIntensity: 1.45,
  });
  const machinedSteelMat = new THREE.MeshStandardMaterial({
    color: 0xc2cad6,
    metalness: 0.94,
    roughness: 0.16,
    roughnessMap: brushedTex,
    envMapIntensity: 2.0,
  });
  const forgedCrankMat = new THREE.MeshStandardMaterial({
    color: 0x5c6676,
    metalness: 0.9,
    roughness: 0.25,
    envMapIntensity: 1.85,
  });
  const chromeRingMat = new THREE.MeshStandardMaterial({
    color: 0xe6edf6,
    metalness: 0.98,
    roughness: 0.08,
    envMapIntensity: 2.2,
  });
  const bronzeBearingMat = new THREE.MeshStandardMaterial({
    color: 0xb97d36,
    metalness: 0.92,
    roughness: 0.22,
    envMapIntensity: 1.9,
  });

  const oilGalleryActiveMat = materials.galleryOil.clone();
  const sumpPoolMat = materials.surfaceOil.clone();
  createdMaterials.push(
    castAlloyMat,
    machinedSteelMat,
    forgedCrankMat,
    chromeRingMat,
    bronzeBearingMat,
    oilGalleryActiveMat,
    sumpPoolMat,
  );

  const loader = new GLTFLoader();
  loader.load(
    "/models/kaushal-engine.glb",
    (gltf) => {
      rootModel = gltf.scene;
      rootModel.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;

          const matName =
            !Array.isArray(obj.material) && obj.material?.name ? obj.material.name : "";

          if (matName === "HydrodynamicOilFilm" || matName === "OilGalleryStream") {
            obj.material = oilGalleryActiveMat;
            obj.castShadow = false;
            oilFilmMeshes.push(obj);
          } else if (matName === "SumpReservoirOil") {
            obj.material = sumpPoolMat;
            obj.castShadow = false;
            oilSumpMesh = obj;
          } else if (matName === "CastAlloyBlock") {
            obj.material = castAlloyMat;
          } else if (matName === "MachinedSteel") {
            obj.material = machinedSteelMat;
          } else if (matName === "ChromeRing") {
            obj.material = chromeRingMat;
          } else if (matName === "ForgedCrank") {
            obj.material = forgedCrankMat;
          } else if (matName === "BronzeBearing") {
            obj.material = bronzeBearingMat;
          }
        }
      });

      crankshaft = rootModel.getObjectByName("Crankshaft") ?? null;
      gearIdler = rootModel.getObjectByName("GearIdler") ?? null;
      camIntake = rootModel.getObjectByName("CamshaftIntake") ?? null;
      camExhaust = rootModel.getObjectByName("CamshaftExhaust") ?? null;

      cylinders.length = 0;
      for (const cfg of CYLINDER_CONFIG) {
        cylinders.push({
          x: cfg.x,
          phase: cfg.phase,
          piston: rootModel.getObjectByName(`Piston_${cfg.idx}`) ?? null,
          conRod: rootModel.getObjectByName(`ConRod_${cfg.idx}`) ?? null,
          inValve: rootModel.getObjectByName(`ValveHead_${cfg.idx}_In`) ?? null,
          exValve: rootModel.getObjectByName(`ValveHead_${cfg.idx}_Ex`) ?? null,
        });
      }

      group.add(rootModel);
      loaded = true;
      onLoaded?.();
    },
    undefined,
    (err) => {
      console.error("Failed to load kaushal-engine.glb:", err);
    },
  );

  const update = (elapsed: number, scrollProgress: number) => {
    if (!loaded || !rootModel) return;

    // Engine ramps up cleanly as lubrication arrives (always smoothly turning, accelerating in Scene 3)
    const lubricationPhase = THREE.MathUtils.smoothstep(scrollProgress, 0.36, 0.86);
    const rpmBoost = 1.0 + lubricationPhase * 2.2;
    const crankAngle = elapsed * 2.8 * rpmBoost + scrollProgress * Math.PI * 10;

    if (crankshaft) crankshaft.rotation.x = crankAngle;
    if (gearIdler) gearIdler.rotation.x = -crankAngle * 0.8235;
    if (camIntake) camIntake.rotation.x = crankAngle * 0.5;
    if (camExhaust) camExhaust.rotation.x = crankAngle * 0.5 + 0.65;

    // Exact slider-crank kinematics keeping ConRod big-end & small-end locked
    for (const cyl of cylinders) {
      const alpha = crankAngle + cyl.phase;
      const yPin = CRANK_CENTER_Y + CRANK_RADIUS * Math.cos(alpha);
      const zPin = CRANK_RADIUS * Math.sin(alpha);
      const dy = Math.sqrt(Math.max(0.01, ROD_LENGTH * ROD_LENGTH - zPin * zPin));
      const conRodTilt = Math.atan2(-zPin, dy);

      if (cyl.conRod) {
        cyl.conRod.position.set(cyl.x, yPin, zPin);
        cyl.conRod.rotation.x = conRodTilt;
      }
      if (cyl.piston) {
        cyl.piston.position.set(cyl.x, yPin + dy + 0.08, 0);
      }

      // Gentle synced cam-driven valve lift on intake / exhaust heads
      const camCycle = crankAngle * 0.5 + cyl.phase * 0.5;
      if (cyl.inValve) {
        const liftIn = Math.max(0, Math.sin(camCycle)) * 0.075;
        cyl.inValve.position.y = 1.07 - liftIn;
      }
      if (cyl.exValve) {
        const liftEx = Math.max(0, Math.sin(camCycle + 1.9)) * 0.075;
        cyl.exValve.position.y = 1.07 - liftEx;
      }
    }

    // Visual response of pressurized golden oil inside engine galleries & films
    oilGalleryActiveMat.emissiveIntensity = 0.08 + lubricationPhase * 0.35;
    for (const m of oilFilmMeshes) {
      m.visible = lubricationPhase > 0.14;
    }
    if (oilSumpMesh) {
      sumpPoolMat.emissiveIntensity = 0.05 + lubricationPhase * 0.18;
    }

    // Internal hydraulic flow filaments coursing along MainOilGallery & CamSprayBars
    const showTracers = scrollProgress >= 0.32;
    tracerMesh.visible = showTracers;
    if (showTracers) {
      const intensityScale = THREE.MathUtils.smoothstep(scrollProgress, 0.32, 0.58);
      for (let i = 0; i < FLOW_TRACERS; i++) {
        const lane = i % 3; // 0: MainOilGallery, 1: CamSprayBarIntake, 2: CamSprayBarExhaust
        const t = ((elapsed * 0.55 + i / FLOW_TRACERS) % 1);
        const x = THREE.MathUtils.lerp(1.62, -1.62, t);
        let y = -0.24;
        let z = -0.48;
        if (lane === 1) {
          y = 1.46;
          z = -0.3;
        } else if (lane === 2) {
          y = 1.46;
          z = 0.3;
        }
        tracerDummy.position.set(x, y, z);
        tracerDummy.rotation.set(0, 0, 0);
        tracerDummy.scale.setScalar(intensityScale * (0.85 + 0.3 * Math.sin(t * Math.PI)));
        tracerDummy.updateMatrix();
        tracerMesh.setMatrixAt(i, tracerDummy.matrix);
      }
      tracerMesh.instanceMatrix.needsUpdate = true;
    }
  };

  const dispose = () => {
    for (const m of createdMaterials) m.dispose();
    for (const g of createdGeos) g.dispose();
    if (rootModel) {
      rootModel.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
      });
    }
  };

  return { group, isLoaded: () => loaded, update, dispose };
}
