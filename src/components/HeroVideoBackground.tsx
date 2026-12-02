"use client";

import React, { useSyncExternalStore } from "react";

function subscribeMediaQuery(query: string, callback: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mql = window.matchMedia(query);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getMediaQuerySnapshot(query: string) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(query).matches;
}

function subscribeConnection(callback: () => void) {
  if (typeof navigator === "undefined") return () => {};
  const nav = navigator as Navigator & {
    connection?: EventTarget & { saveData?: boolean; effectiveType?: string };
  };
  if (!nav.connection?.addEventListener) return () => {};
  nav.connection.addEventListener("change", callback);
  return () => nav.connection?.removeEventListener("change", callback);
}

function getSlowConnectionSnapshot() {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const conn = nav.connection;
  if (!conn) return false;
  return Boolean(conn.saveData) || conn.effectiveType === "slow-2g" || conn.effectiveType === "2g";
}

export function HeroVideoBackground() {
  const prefersReducedMotion = useSyncExternalStore(
    (cb) => subscribeMediaQuery("(prefers-reduced-motion: reduce)", cb),
    () => getMediaQuerySnapshot("(prefers-reduced-motion: reduce)"),
    () => false,
  );

  const isMobile = useSyncExternalStore(
    (cb) => subscribeMediaQuery("(max-width: 767px)", cb),
    () => getMediaQuerySnapshot("(max-width: 767px)"),
    () => false,
  );

  const isSlowConnection = useSyncExternalStore(
    subscribeConnection,
    getSlowConnectionSnapshot,
    () => false,
  );

  const disableVideo = prefersReducedMotion || isSlowConnection;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#09090B]">
      {/* Static dark metallic fallback for initial paint, slow networks, and reduced motion */}
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#09090B] via-[#12141B] to-[#1A1109]" />
      <img
        src="/images/hero-poster.jpg"
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 z-[1] h-full w-full object-cover object-center opacity-90 ${
          disableVideo ? "block" : "hidden motion-reduce:block"
        }`}
      />

      {!disableVideo && (
        <video
          key={isMobile ? "mobile" : "desktop"}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/images/hero-poster.jpg"
          aria-hidden="true"
          tabIndex={-1}
          className="absolute inset-0 z-[2] h-full w-full object-cover object-center motion-reduce:hidden"
        >
          {isMobile ? (
            <source src="/videos/hero-engine-mobile.mp4" type="video/mp4" />
          ) : (
            <>
              <source src="/videos/hero-engine.webm" type="video/webm" />
              <source src="/videos/hero-engine.mp4" type="video/mp4" />
            </>
          )}
        </video>
      )}

      {/* Subtle dark contrast overlays above video so hero typography stays sharp */}
      <div className="absolute inset-0 z-[3] bg-gradient-to-r from-[#09090B]/80 via-[#09090B]/40 to-transparent" />
      <div className="absolute inset-0 z-[4] bg-gradient-to-t from-[#09090B]/85 via-transparent to-[#09090B]/45" />
    </div>
  );
}
