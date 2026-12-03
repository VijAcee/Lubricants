"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ChevronDown, Droplets, Gauge, Layers, ShieldCheck, Sparkles } from "lucide-react";
import {
  createBrushedMetalTexture,
  createOilMaterials,
  createOilStudioEnvironment,
} from "@/lib/three/studioEnv";
import { createOilFluidSystem } from "@/lib/three/oilFluidSystem";
import { createEngineAssemblySystem } from "@/lib/three/engineAssembly";
import type { ProductDTO } from "@/lib/catalog";

gsap.registerPlugin(ScrollTrigger);

interface ScrollStageMeta {
  id: string;
  tag: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  metric: string;
  progressTarget: number;
}

const STAGES: ScrollStageMeta[] = [
  {
    id: "pouring",
    tag: "KAUSHAL LUBRICANTS",
    shortLabel: "01 Pouring",
    title: "KEEP YOUR ENGINE RUNNING SMOOTHLY.",
    subtitle: "Premium Lubrication. Reliable Performance.",
    metric: "Pure Golden-Amber Viscosity • Gravity-Fed Fluidity",
    progressTarget: 0.0,
  },
  {
    id: "flowing",
    tag: "02 • HYDRODYNAMIC FLOW",
    shortLabel: "02 Flow",
    title: "LOW-FRICTION SURFACE SPREAD.",
    subtitle:
      "Engineered molecular film spreads rapidly across machined metal surfaces with high shear stability and clean thermal dispersion.",
    metric: "High-Shear Film Strength • Rapid Wetting Coverage",
    progressTarget: 0.25,
  },
  {
    id: "channels",
    tag: "03 • PRESSURIZED GALLERIES",
    shortLabel: "03 Channels",
    title: "DIRECTED THROUGH EVERY OIL GALLERY.",
    subtitle:
      "Follow the continuous amber oil flow down overhead spray bars and main oil galleries directly toward critical moving clearances.",
    metric: "Cam Spray Bars → Main Oil Gallery → Crank Journals",
    progressTarget: 0.52,
  },
  {
    id: "engine",
    tag: "04 • ACTIVE ENGINE PROTECTION",
    shortLabel: "04 Engine",
    title: "WORKING ENGINE. ZERO DRY CONTACT.",
    subtitle:
      "Crankshaft journals, bronze bearings, connecting rods, and cylinder skirts operate on a protective hydrodynamic oil cushion.",
    metric: "Wear Control • Deposit Cleanliness • Thermal Guard",
    progressTarget: 0.74,
  },
  {
    id: "showcase",
    tag: "05 • PRODUCT SHOWCASE",
    shortLabel: "05 Products",
    title: "GENUINE LUBRICANTS FOR EVERY MACHINE.",
    subtitle:
      "Authorized supply for passenger cars, two-wheelers, commercial diesel fleets, agricultural machinery, and Makarpura GIDC plants.",
    metric: "Castrol • Shell • Mobil • Servo • HP • MAK • Gulf • Veedol • SKF",
    progressTarget: 0.96,
  },
];

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface ScrollOilHeroExperienceProps {
  featuredProducts?: ProductDTO[];
}

export function ScrollOilHeroExperience({ featuredProducts = [] }: ScrollOilHeroExperienceProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollStateRef = useRef({ progress: 0 });
  const stageIndexRef = useRef(0);

  const [activeStage, setActiveStage] = useState(0);
  const [webglReady, setWebglReady] = useState(true);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );

  useEffect(() => {
    if (prefersReducedMotion) return;

    const host = canvasHostRef.current;
    const wrapper = wrapperRef.current;
    if (!host || !wrapper) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
      });
    } catch {
      queueMicrotask(() => setWebglReady(false));
      return;
    }

    const initialWidth = host.clientWidth || window.innerWidth;
    const initialHeight = host.clientHeight || window.innerHeight;
    const isMobileInitial = initialWidth < 768;
    const initialAspect = initialWidth / Math.max(initialHeight, 1);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileInitial ? 1.35 : 1.75));
    renderer.setSize(initialWidth, initialHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Scales internal refraction buffer cleanly for 60 FPS on mobile & integrated GPUs
    renderer.transmissionResolutionScale = isMobileInitial ? 0.45 : 0.65;

    host.innerHTML = "";
    host.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = "pan-y";

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060709);
    scene.fog = new THREE.FogExp2(0x060709, 0.055);

    const envTexture = createOilStudioEnvironment(renderer);
    scene.environment = envTexture;

    const getResponsiveFov = (aspect: number) =>
      aspect < 1 ? THREE.MathUtils.clamp(38 / Math.pow(aspect, 0.56), 42, 62) : 38;

    const camera = new THREE.PerspectiveCamera(
      getResponsiveFov(initialAspect),
      initialAspect,
      0.05,
      40,
    );

    // Cool white key light so brushed steel deck reads metallic while golden oil stands out
    const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.6);
    keyLight.position.set(1.6, 7.8, 4.4);
    keyLight.castShadow = true;
    const shadowRes = isMobileInitial ? 512 : 1024;
    keyLight.shadow.mapSize.set(shadowRes, shadowRes);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -3;
    scene.add(keyLight);

    // Seamless radial warm-amber studio glow behind oil column (blends invisibly into #060709)
    const haloCanvas = document.createElement("canvas");
    haloCanvas.width = 256;
    haloCanvas.height = 256;
    const hctx = haloCanvas.getContext("2d");
    if (hctx) {
      const grad = hctx.createRadialGradient(128, 128, 10, 128, 128, 128);
      grad.addColorStop(0, "#4a2206");
      grad.addColorStop(0.5, "#1f1005");
      grad.addColorStop(1, "#060709");
      hctx.fillStyle = grad;
      hctx.fillRect(0, 0, 256, 256);
    }
    const studioHaloTex = new THREE.CanvasTexture(haloCanvas);
    const studioBackdropGeo = new THREE.PlaneGeometry(8.5, 5.5);
    const studioBackdropMat = new THREE.MeshBasicMaterial({
      map: studioHaloTex,
      depthWrite: false,
    });
    const studioBackdrop = new THREE.Mesh(studioBackdropGeo, studioBackdropMat);
    studioBackdrop.position.set(0.15, 2.75, -2.5);
    scene.add(studioBackdrop);

    const orangeRim = new THREE.SpotLight(0xff6b1a, 24, 18, Math.PI / 3.5, 0.65, 1.1);
    orangeRim.position.set(4.5, 4.2, -2.2);
    orangeRim.target.position.set(0.1, 1.4, 0);
    scene.add(orangeRim);
    scene.add(orangeRim.target);

    const coolFill = new THREE.DirectionalLight(0xdbeafe, 1.35);
    coolFill.position.set(-4.5, 3.4, 4.2);
    scene.add(coolFill);

    const brushedTex = createBrushedMetalTexture();
    const materials = createOilMaterials(brushedTex);
    const fluidSystem = createOilFluidSystem(materials);
    const engineSystem = createEngineAssemblySystem(materials, brushedTex);

    scene.add(fluidSystem.group);
    scene.add(engineSystem.group);

    // Smooth cinematic spline connecting Scene 1 -> Scene 2 -> Scene 3 -> Product Reveal
    const camPosCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 3.12, 2.98), // 01: Full steel nozzle + pouring amber stream + dark CNC deck
      new THREE.Vector3(0.26, 2.66, 1.42),  // 02: Macro zoom onto splash ripples & brushed-metal oil spread
      new THREE.Vector3(0.76, 2.58, 1.34),  // 03: Camera follows spreading oil meniscus along CNC channel
      new THREE.Vector3(1.62, 1.78, 2.15),  // 04: Cascades down into engine cylinder head & spray galleries
      new THREE.Vector3(0.86, 0.42, 3.3),   // 05: Working cutaway engine + crankshaft/piston oil protection
      new THREE.Vector3(1.82, 0.86, 4.42),  // 06: Hero reveal framed cleanly for Product Showcase
    ]);

    const camTargetCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.44, 2.8, 0.14),
      new THREE.Vector3(0.22, 2.28, 0.14),
      new THREE.Vector3(0.82, 2.2, 0.14),
      new THREE.Vector3(0.45, 0.95, 0.0),
      new THREE.Vector3(-0.38, 0.02, 0.0),
      new THREE.Vector3(-1.02, 0.18, 0.0),
    ]);

    const camPos = new THREE.Vector3();
    const camTarget = new THREE.Vector3();

    const getStageFromProgress = (p: number) => {
      if (p < 0.14) return 0;
      if (p < 0.35) return 1;
      if (p < 0.56) return 2;
      if (p < 0.77) return 3;
      return 4;
    };

    const viewportState = {
      aspect: initialAspect,
      isVisible: true,
    };

    ScrollTrigger.config({ ignoreMobileResize: true });

    const st = ScrollTrigger.create({
      trigger: wrapper,
      start: () => (window.innerWidth >= 1024 ? "top 134px" : "top 100px"),
      end: "bottom bottom",
      scrub: 0.35,
      onUpdate: (self) => {
        const p = self.progress;
        scrollStateRef.current.progress = p;

        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${Math.max(2, p * 100)}%`;
        }

        const nextStage = getStageFromProgress(p);
        if (nextStage !== stageIndexRef.current) {
          stageIndexRef.current = nextStage;
          setActiveStage(nextStage);
        }
      },
    });

    const handleResize = () => {
      if (!host || !renderer) return;
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      const aspect = w / Math.max(h, 1);
      const isMob = w < 768;
      viewportState.aspect = aspect;
      camera.aspect = aspect;
      camera.fov = getResponsiveFov(aspect);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMob ? 1.35 : 1.75));
      renderer.transmissionResolutionScale = isMob ? 0.45 : 0.65;
      renderer.setSize(w, h);
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      if (!viewportState.isVisible || !renderer) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);

      const elapsed = (now - startTime) * 0.001;
      const p = THREE.MathUtils.clamp(scrollStateRef.current.progress, 0, 1);

      camPosCurve.getPointAt(p, camPos);
      camTargetCurve.getPointAt(p, camTarget);

      // On portrait mobile screens, center framing horizontally and pull back slightly so nozzle/splash/engine never crop
      const portraitBlend = THREE.MathUtils.clamp((0.9 - viewportState.aspect) / 0.38, 0, 1);
      if (portraitBlend > 0) {
        camTarget.x = THREE.MathUtils.lerp(camTarget.x, 0.08, portraitBlend * 0.85);
        camPos.x = THREE.MathUtils.lerp(camPos.x, 0.35, portraitBlend * 0.55);
        camPos.z += portraitBlend * 0.65;
        camPos.y -= portraitBlend * 0.08;
      }

      // Subtle optical handheld breathing that fades cleanly under fast scroll
      const breathe = 0.01 * Math.sin(elapsed * 0.9);
      camera.position.set(camPos.x + breathe, camPos.y + breathe * 0.5, camPos.z);
      camera.lookAt(camTarget);

      fluidSystem.update(elapsed, p);
      engineSystem.update(elapsed, p);

      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        viewportState.isVisible = entry.isIntersecting;
        if (entry.isIntersecting && rafId === 0) {
          rafId = requestAnimationFrame(animate);
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(wrapper);

    rafId = requestAnimationFrame(animate);

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      st.kill();
      fluidSystem.dispose();
      engineSystem.dispose();
      studioHaloTex.dispose();
      studioBackdropGeo.dispose();
      studioBackdropMat.dispose();
      brushedTex.dispose();
      envTexture.dispose();
      Object.values(materials).forEach((m) => m.dispose());
      renderer?.dispose();
      if (renderer?.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [prefersReducedMotion]);

  const jumpToStage = (progressTarget: number) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const wrapperTop = window.scrollY + rect.top;
    const headerOffset = window.innerWidth >= 1024 ? 134 : 100;
    const startY = Math.max(0, wrapperTop - headerOffset);
    const endY = Math.max(startY, wrapperTop + wrapper.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: startY + (endY - startY) * progressTarget,
      behavior: "smooth",
    });
  };

  const currentStage = STAGES[activeStage] ?? STAGES[0];
  const showcaseVisible = activeStage === 4;

  // Accessible static view for reduced-motion or non-WebGL browsers
  if (prefersReducedMotion || !webglReady) {
    return (
      <section className="relative flex min-h-[560px] items-center overflow-hidden border-b border-zinc-800/80 bg-[#060709]">
        <img
          src="/images/hero-poster.jpg"
          alt="Kaushal Lubricants engine lubrication backdrop"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060709]/92 via-[#060709]/68 to-transparent" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 space-y-6">
          <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.28em] text-white">
            <Droplets className="h-4 w-4 text-[#C8102E]" />
            KAUSHAL LUBRICANTS
          </p>
          <h1 className="max-w-2xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            KEEP YOUR ENGINE RUNNING SMOOTHLY.
          </h1>
          <p className="max-w-xl text-lg text-zinc-200">
            Premium Lubrication. Reliable Performance.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-xl bg-[#C8102E] px-7 py-3.5 text-sm font-extrabold uppercase tracking-wider text-white hover:bg-[#8B0000] transition-colors"
            >
              SHOP NOW <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-600 bg-[#13151B]/85 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-white hover:border-[#C8102E] hover:bg-[#C8102E] transition-colors"
            >
              EXPLORE PRODUCTS
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={wrapperRef}
      aria-label="Interactive 3D Engine Oil Pouring and Lubrication Experience"
      className="relative w-full h-[360vh] sm:h-[400vh] bg-[#060709] border-b border-zinc-800/80"
    >
      <div
        style={{ touchAction: "pan-y" }}
        className="sticky top-[100px] sm:top-[112px] lg:top-[134px] h-[calc(100dvh-100px)] sm:h-[calc(100dvh-112px)] lg:h-[calc(100vh-134px)] min-h-[460px] sm:min-h-[540px] w-full overflow-hidden"
      >
        {/* Live 3D WebGL Canvas */}
        <div
          ref={canvasHostRef}
          style={{ touchAction: "pan-y" }}
          className="absolute inset-0 h-full w-full"
        />

        {/* Subtle editorial left & vertical dark contrast vignettes */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060709]/90 via-[#060709]/45 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060709]/92 via-transparent to-[#060709]/40" />

        {/* Foreground Synchronized Editorial Story & CTA Overlay */}
        <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-between px-3.5 py-3.5 sm:px-6 sm:py-8 pointer-events-none">
          <div className="mt-1 sm:mt-6 mb-auto max-w-xl space-y-2.5 sm:space-y-5 pointer-events-auto">
            <div className="inline-flex items-center gap-2 sm:gap-2.5 rounded-full border border-[#C8102E]/80 bg-[#0B0D12]/85 px-3 py-1 sm:px-3.5 sm:py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#C8102E] animate-pulse" />
              <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-white">
                {currentStage.tag}
              </span>
            </div>

            {activeStage === 0 ? (
              <h1 className="text-2xl min-[380px]:text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08] drop-shadow">
                {currentStage.title}
              </h1>
            ) : (
              <h2 className="text-xl min-[380px]:text-2xl font-extrabold tracking-tight text-white sm:text-5xl leading-[1.1] drop-shadow">
                {currentStage.title}
              </h2>
            )}

            <p className="text-xs min-[380px]:text-sm sm:text-xl font-medium text-zinc-200 leading-relaxed drop-shadow-sm">
              {currentStage.subtitle}
            </p>

            <div className="inline-flex max-w-full items-center gap-2 rounded-lg border border-[#C8102E]/60 bg-[#0D1017]/85 px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-white backdrop-blur-sm">
              {activeStage === 0 && <Droplets className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#C8102E]" />}
              {activeStage === 1 && <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#C8102E]" />}
              {activeStage === 2 && <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#C8102E]" />}
              {activeStage === 3 && <Gauge className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#C8102E]" />}
              {activeStage === 4 && <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#C8102E]" />}
              <span className="leading-snug">{currentStage.metric}</span>
            </div>

            {/* Stage 5 compact integrated Product Showcase cards on final beat */}
            {showcaseVisible && featuredProducts.length > 0 && (
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2 sm:gap-2.5 pt-0.5 sm:pt-1 max-w-lg">
                {featuredProducts.slice(0, 2).map((prod) => (
                  <Link
                    key={prod.id}
                    href={`/products/${prod.slug}`}
                    className="group flex items-center gap-2.5 sm:gap-3 rounded-xl border border-zinc-700/80 bg-[#10131A]/90 p-2 sm:p-2.5 backdrop-blur-md hover:border-[#FF6B1A]/80 transition-colors"
                  >
                    {prod.images[0] ? (
                      <div className="h-10 w-10 sm:h-12 sm:w-12 shrink-0 rounded-lg bg-white p-1 flex items-center justify-center overflow-hidden">
                        <img
                          src={prod.images[0]}
                          alt={prod.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ) : null}
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-bold uppercase tracking-wider text-[#FF6B1A]">
                        {prod.brand.name}
                      </p>
                      <p className="truncate text-xs font-bold text-white group-hover:text-[#FF6B1A] transition-colors">
                        {prod.name}
                      </p>
                      <p className="text-[10px] sm:text-[11px] font-semibold text-zinc-400">
                        {prod.viscosityGrade || prod.packSize}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 pt-0.5 sm:pt-1">
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-[#C8102E] px-4 py-2.5 sm:px-6 sm:py-3.5 text-xs sm:text-base font-extrabold uppercase tracking-wider text-white shadow-lg shadow-[#C8102E]/25 hover:bg-[#8B0000] transition-all"
              >
                SHOP NOW
                <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl border border-zinc-600/80 bg-[#13151B]/85 px-4 py-2.5 sm:px-6 sm:py-3.5 text-xs sm:text-base font-bold uppercase tracking-wider text-white backdrop-blur-sm hover:border-[#C8102E] hover:bg-[#C8102E] hover:text-white transition-colors"
              >
                EXPLORE PRODUCTS
              </Link>
            </div>
          </div>

          {/* Bottom Interactive Scroll Progress Bar & Chapter Navigation */}
          <div className="pointer-events-auto flex flex-col gap-2 sm:gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-zinc-800/80 pt-2.5 sm:pt-3.5 pr-0 sm:pr-48">
            <div className="flex flex-wrap items-center gap-1 sm:gap-2">
              {STAGES.map((st, idx) => {
                const isActive = idx === activeStage;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => jumpToStage(st.progressTarget)}
                    className={`rounded-lg px-2 py-1 sm:px-2.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#C8102E] text-white shadow-md shadow-[#C8102E]/25"
                        : "border border-zinc-800 bg-[#0D1017]/80 text-zinc-400 hover:border-[#C8102E]/70 hover:text-white"
                    }`}
                  >
                    {st.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between sm:justify-start gap-3">
              <div className="h-1.5 flex-1 sm:flex-none sm:w-44 overflow-hidden rounded-full bg-zinc-800/90">
                <div
                  ref={progressBarRef}
                  style={{ width: "2%" }}
                  className="h-full rounded-full bg-gradient-to-r from-[#FF6B1A] to-amber-300 transition-[width] duration-75"
                />
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-widest text-zinc-400">
                Scroll <ChevronDown className="h-3.5 w-3.5 text-[#FF6B1A] animate-bounce" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
