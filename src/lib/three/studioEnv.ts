import * as THREE from "three";

/**
 * Generates an anisotropic brushed-metal bump/roughness texture procedurally
 * so cylinder-head decks and machined channels show crisp linear milling grain.
 */
export function createBrushedMetalTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, width, height);

    for (let y = 0; y < height; y++) {
      const shade = 114 + Math.floor(Math.sin(y * 0.55) * 18 + (Math.random() - 0.5) * 36);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, width, 1);
    }

    for (let i = 0; i < 1200; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const len = 40 + Math.random() * 150;
      const v = 90 + Math.floor(Math.random() * 100);
      ctx.fillStyle = `rgba(${v},${v},${v},0.28)`;
      ctx.fillRect(x, y, len, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.needsUpdate = true;
  return tex;
}

/**
 * High-contrast automotive studio softbox environment map (PMREM).
 * Sharp bright softbox strips over a deep obsidian surround give real engine oil
 * its crisp wet mirror specular streaks and translucent golden refraction.
 */
export function createOilStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x020305);

  const addLightPanel = (
    w: number,
    h: number,
    colorHex: number,
    intensity: number,
    pos: [number, number, number],
    lookAt: [number, number, number],
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
  };

  // Sharp overhead cool-white studio strip -> keeps CNC aluminum cool while oil shines amber
  addLightPanel(22, 2.4, 0xf8fafc, 8.8, [0.4, 10.8, 3.0], [0, 1, 0]);
  // Crisp parallel side softbox -> outlines glass-like liquid meniscus edges
  addLightPanel(16, 2.0, 0xe2e8f0, 6.2, [-8.5, 7.2, 5.5], [0, 1.5, 0]);
  // Focused warm amber transmission card behind stream for true honey-gold refraction
  addLightPanel(9, 5.5, 0xf59e0b, 1.85, [0.25, 3.1, -6.8], [0.2, 2.4, 0.2]);
  // Subtle industrial orange Kaushal rim accent
  addLightPanel(11, 2.0, 0xff6b1a, 3.8, [9.2, 4.8, -4.8], [0, 1.2, 0]);
  // Lower cool-silver bounce strip for crankshaft & piston crowns
  addLightPanel(14, 2.0, 0xe2e8f0, 2.0, [2.5, -6.5, 8.5], [0, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.015);
  pmrem.dispose();
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    }
  });

  return rt.texture;
}

export interface OilMaterialsBundle {
  nozzleSteel: THREE.MeshStandardMaterial;
  nozzleCollar: THREE.MeshStandardMaterial;
  deckMetal: THREE.MeshStandardMaterial;
  pourOil: THREE.MeshPhysicalMaterial;
  surfaceOil: THREE.MeshPhysicalMaterial;
  splashMicroDroplet: THREE.MeshPhysicalMaterial;
  galleryOil: THREE.MeshPhysicalMaterial;
}

/**
 * Physically-based optical oil shaders: zero waxy emissive haze, near-zero roughness,
 * crisp IOR 1.48 Fresnel reflection + golden-amber Beer-Lambert transmission.
 */
export function createOilMaterials(brushedTex: THREE.CanvasTexture): OilMaterialsBundle {
  const nozzleSteel = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    metalness: 0.96,
    roughness: 0.16,
    roughnessMap: brushedTex,
    bumpMap: brushedTex,
    bumpScale: 0.008,
    envMapIntensity: 2.3,
  });

  const nozzleCollar = new THREE.MeshStandardMaterial({
    color: 0xff6b1a,
    metalness: 0.74,
    roughness: 0.24,
    envMapIntensity: 1.8,
  });

  // Deep machined gunmetal-titanium CNC deck so translucent golden oil gleams over dark steel
  const deckMetal = new THREE.MeshStandardMaterial({
    color: 0x262c36,
    metalness: 0.92,
    roughness: 0.2,
    roughnessMap: brushedTex,
    bumpMap: brushedTex,
    bumpScale: 0.016,
    envMapIntensity: 2.2,
  });

  const pourOil = new THREE.MeshPhysicalMaterial({
    color: 0xfff5d6,
    metalness: 0.0,
    roughness: 0.008,
    transmission: 0.96,
    ior: 1.48,
    thickness: 0.34,
    attenuationColor: new THREE.Color(0xe6840a),
    attenuationDistance: 0.44,
    emissive: new THREE.Color(0x522102),
    emissiveIntensity: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.008,
    specularIntensity: 1.0,
    envMapIntensity: 3.6,
    transparent: false,
  });

  const surfaceOil = new THREE.MeshPhysicalMaterial({
    color: 0xfff3cc,
    metalness: 0.0,
    roughness: 0.008,
    transmission: 0.97,
    ior: 1.48,
    thickness: 0.18,
    attenuationColor: new THREE.Color(0xd97706),
    attenuationDistance: 0.32,
    emissive: new THREE.Color(0x4a1d02),
    emissiveIntensity: 0.03,
    clearcoat: 1.0,
    clearcoatRoughness: 0.008,
    specularIntensity: 1.0,
    envMapIntensity: 3.8,
    transparent: false,
  });

  const splashMicroDroplet = new THREE.MeshPhysicalMaterial({
    color: 0xfff7db,
    metalness: 0.0,
    roughness: 0.006,
    transmission: 0.95,
    ior: 1.48,
    thickness: 0.07,
    attenuationColor: new THREE.Color(0xf59e0b),
    attenuationDistance: 0.28,
    emissive: new THREE.Color(0x78350f),
    emissiveIntensity: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.006,
    envMapIntensity: 3.6,
    transparent: false,
  });

  const galleryOil = new THREE.MeshPhysicalMaterial({
    color: 0xffefc2,
    metalness: 0.0,
    roughness: 0.018,
    transmission: 0.92,
    ior: 1.48,
    thickness: 0.2,
    attenuationColor: new THREE.Color(0xe6840a),
    attenuationDistance: 0.36,
    emissive: new THREE.Color(0x78350f),
    emissiveIntensity: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.015,
    envMapIntensity: 3.0,
    transparent: false,
  });

  return {
    nozzleSteel,
    nozzleCollar,
    deckMetal,
    pourOil,
    surfaceOil,
    splashMicroDroplet,
    galleryOil,
  };
}
