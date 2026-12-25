import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight, RotateCcw } from "lucide-react";

import portrait from "@/assets/zobayer-cutout.webp.asset.json";
import { educationEntry, profile } from "@/lib/content";
import { prefersReducedMotion, registerGsap, useSafeReducedMotion } from "@/lib/motion-helpers";
import { Magnetic } from "./motion";
import { Logo, ResilientImage, Serif } from "./primitives";

/**
 * Helper to animate an SVG path stroke PLUS a real glowing pen-nib dot
 * mathematically pinned to getPointAtLength() so visitors watch
 * each pen draw the hero's icons, portrait ring, borders, and typography.
 */
function attachPenTween(
  tl: gsap.core.Timeline,
  path: SVGPathElement | null,
  nib: SVGCircleElement | null,
  startAt: number,
  duration: number,
) {
  if (!path) return;
  const hasGeo = typeof path.getTotalLength === "function";
  const len = hasGeo ? path.getTotalLength() : 400;

  path.style.strokeDasharray = `${len}`;
  path.style.strokeDashoffset = `${len}`;
  path.style.opacity = "1";

  const proxy = { progress: 0 };

  tl.to(
    proxy,
    {
      progress: 1,
      duration,
      ease: "power2.inOut",
      onStart: () => {
        if (nib) nib.style.opacity = "1";
      },
      onUpdate: () => {
        const p = proxy.progress;
        path.style.strokeDashoffset = `${(len * (1 - p)).toFixed(2)}`;
        if (nib && hasGeo && typeof path.getPointAtLength === "function") {
          const pt = path.getPointAtLength(Math.min(len, p * len));
          nib.setAttribute("cx", pt.x.toFixed(1));
          nib.setAttribute("cy", pt.y.toFixed(1));
        }
      },
      onComplete: () => {
        if (nib) {
          gsap.to(nib, { opacity: 0, duration: 0.25, ease: "power2.out" });
        }
      },
    },
    startAt,
  );
}

/**
 * Big, Portrait-Leading Cinematic Hero with:
 * 1. Generous full-head framing cleared below the fixed navbar so Zobayer leads the frame.
 * 2. 4.6-second Six-Pen SVG Drawing Intro (playable on load + Replay button).
 * 3. Symbiotic Liquid Curve effect anchored along the bottom edge of Hero:
 *    - Moving the mouse inside Hero pulls elastic glowing coral/obsidian symbiotic tendrils
 *      from the bottom curve directly onto the mouse cursor.
 *    - Leaving Hero smoothly springs and releases the mouse back into the bottom curve.
 */
export function Hero() {
  const rootRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);
  const copyWrapRef = useRef<HTMLDivElement | null>(null);
  const titleWrapRef = useRef<HTMLHeadingElement | null>(null);
  const glowTextRef = useRef<HTMLSpanElement | null>(null);

  // Symbiotic bottom curve SVG refs
  const symSvgRef = useRef<SVGSVGElement | null>(null);
  const symTendrilBodyRef = useRef<SVGPathElement | null>(null);
  const symTendrilRimRef = useRef<SVGPathElement | null>(null);
  const symFilamentARef = useRef<SVGPathElement | null>(null);
  const symFilamentBRef = useRef<SVGPathElement | null>(null);
  const symNodeRef = useRef<SVGCircleElement | null>(null);
  const symHaloRef = useRef<SVGCircleElement | null>(null);

  // Six pen paths & their traveling luminous nib dots
  const logoZPathRef = useRef<SVGPathElement | null>(null);
  const logoHPathRef = useRef<SVGPathElement | null>(null);
  const logoNibRef = useRef<SVGCircleElement | null>(null);

  const eyebrowPathRef = useRef<SVGPathElement | null>(null);
  const eyebrowNibRef = useRef<SVGCircleElement | null>(null);

  const ringOuterRef = useRef<SVGPathElement | null>(null);
  const ringNibRef = useRef<SVGCircleElement | null>(null);

  const nameStrokeTextRef = useRef<SVGTextElement | null>(null);
  const nameSweepPathRef = useRef<SVGPathElement | null>(null);
  const nameNibRef = useRef<SVGCircleElement | null>(null);

  const taglinePathRef = useRef<SVGPathElement | null>(null);
  const taglineNibRef = useRef<SVGCircleElement | null>(null);

  const ctaPrimaryRectRef = useRef<SVGPathElement | null>(null);
  const ctaSecondaryRectRef = useRef<SVGPathElement | null>(null);
  const ctaNibRef = useRef<SVGCircleElement | null>(null);

  const introTlRef = useRef<gsap.core.Timeline | null>(null);
  const [introRun, setIntroRun] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const reduced = useSafeReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const normX = useSpring(rawX, { stiffness: 75, damping: 22, mass: 0.7 });
  const normY = useSpring(rawY, { stiffness: 75, damping: 22, mass: 0.7 });

  const portraitX = useTransform(normX, (v) => v * 14);
  const portraitY = useTransform(normY, (v) => v * 9);
  const haloX = useTransform(normX, (v) => -v * 26);
  const haloY = useTransform(normY, (v) => -v * 16);
  const textX = useTransform(normX, (v) => -v * 6);
  const textY = useTransform(normY, (v) => -v * 4);

  const replayIntro = useCallback(() => {
    setIntroDone(false);
    setIntroRun((n) => n + 1);
  }, []);

  // Symbiotic Liquid Curve physics attached to mouse inside Hero & released on exit
  useEffect(() => {
    const section = rootRef.current;
    const svg = symSvgRef.current;
    const bodyEl = symTendrilBodyRef.current;
    const rimEl = symTendrilRimRef.current;
    const filA = symFilamentARef.current;
    const filB = symFilamentBRef.current;
    const nodeEl = symNodeRef.current;
    const haloEl = symHaloRef.current;

    if (!section || !svg || !bodyEl || !rimEl || !filA || !filB || !nodeEl || !haloEl) return;
    if (prefersReducedMotion()) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches) return;

    let attached = false;
    let width = section.clientWidth || 1200;
    let height = section.clientHeight || 760;

    // Anchor along bottom curve and spring-driven tip tracking cursor
    let targetX = width * 0.5;
    let targetY = height - 40;
    let tipX = width * 0.5;
    let tipY = height - 34;
    let anchorX = width * 0.5;
    let pull = 0; // 0 = retracted cleanly in bottom curve, 1 = attached to cursor
    let raf = 0;
    let phase = 0;

    const updateBounds = () => {
      const rect = section.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(320, rect.height);
      svg.setAttribute("viewBox", `0 0 ${width.toFixed(0)} ${height.toFixed(0)}`);
    };

    const drawSymbiosis = () => {
      phase += 0.045;
      const targetPull = attached ? 1 : 0;
      pull += (targetPull - pull) * (attached ? 0.14 : 0.11);

      const baseLineY = height - 22;
      const activeTargetX = attached ? targetX : anchorX;
      const activeTargetY = attached ? targetY : baseLineY;

      anchorX += (activeTargetX - anchorX) * 0.1;
      tipX += (activeTargetX - tipX) * (attached ? 0.2 : 0.15);
      tipY += (activeTargetY - tipY) * (attached ? 0.2 : 0.15);

      const ax = Math.max(60, Math.min(width - 60, anchorX));
      const tx = tipX;
      const ty = baseLineY + (tipY - baseLineY) * pull;
      const reach = Math.max(0, baseLineY - ty);

      if (pull < 0.015 && !attached) {
        bodyEl.setAttribute("d", "");
        rimEl.setAttribute("d", "");
        filA.setAttribute("d", "");
        filB.setAttribute("d", "");
        nodeEl.style.opacity = "0";
        haloEl.style.opacity = "0";
        raf = 0;
        return;
      }

      // Organic liquid funnel width along the curve beneath Hero
      const funnel = 74 + Math.min(95, reach * 0.28);
      const midX = (ax + tx) * 0.5 + Math.sin(phase) * (8 * pull);
      const midY = baseLineY - reach * 0.48;
      const tipRadius = 5.5 + 3.5 * pull;

      // Symbiotic viscous body attached to bottom curve
      const bodyD = [
        `M ${(ax - funnel).toFixed(1)} ${height + 8}`,
        `C ${(ax - funnel * 0.35).toFixed(1)} ${(baseLineY - reach * 0.08).toFixed(1)}, ${(midX - 18).toFixed(1)} ${(midY + 12).toFixed(1)}, ${(tx - tipRadius).toFixed(1)} ${ty.toFixed(1)}`,
        `A ${tipRadius.toFixed(1)} ${tipRadius.toFixed(1)} 0 0 1 ${(tx + tipRadius).toFixed(1)} ${ty.toFixed(1)}`,
        `C ${(midX + 18).toFixed(1)} ${(midY + 12).toFixed(1)}, ${(ax + funnel * 0.35).toFixed(1)} ${(baseLineY - reach * 0.08).toFixed(1)}, ${(ax + funnel).toFixed(1)} ${height + 8}`,
        "Z",
      ].join(" ");

      // Glowing outer coral membrane along both sides of the strand
      const rimD = [
        `M ${(ax - funnel).toFixed(1)} ${baseLineY.toFixed(1)}`,
        `C ${(ax - funnel * 0.35).toFixed(1)} ${(baseLineY - reach * 0.08).toFixed(1)}, ${(midX - 18).toFixed(1)} ${(midY + 12).toFixed(1)}, ${(tx - tipRadius).toFixed(1)} ${ty.toFixed(1)}`,
        `A ${tipRadius.toFixed(1)} ${tipRadius.toFixed(1)} 0 0 1 ${(tx + tipRadius).toFixed(1)} ${ty.toFixed(1)}`,
        `C ${(midX + 18).toFixed(1)} ${(midY + 12).toFixed(1)}, ${(ax + funnel * 0.35).toFixed(1)} ${(baseLineY - reach * 0.08).toFixed(1)}, ${(ax + funnel).toFixed(1)} ${baseLineY.toFixed(1)}`,
      ].join(" ");

      // Secondary delicate symbiotic filaments curling around the core strand
      const swayA = Math.sin(phase * 1.25) * 16 * pull;
      const swayB = Math.cos(phase * 1.1) * 18 * pull;
      const filAD = `M ${(ax - funnel * 0.62).toFixed(1)} ${baseLineY.toFixed(1)} Q ${(midX - 38 + swayA).toFixed(1)} ${(midY - 8).toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
      const filBD = `M ${(ax + funnel * 0.62).toFixed(1)} ${baseLineY.toFixed(1)} Q ${(midX + 38 + swayB).toFixed(1)} ${(midY + 6).toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;

      bodyEl.setAttribute("d", bodyD);
      rimEl.setAttribute("d", rimD);
      rimEl.style.opacity = `${Math.min(0.95, 0.25 + pull * 0.72).toFixed(2)}`;
      filA.setAttribute("d", filAD);
      filA.style.opacity = `${(pull * 0.62).toFixed(2)}`;
      filB.setAttribute("d", filBD);
      filB.style.opacity = `${(pull * 0.56).toFixed(2)}`;

      nodeEl.setAttribute("cx", tx.toFixed(1));
      nodeEl.setAttribute("cy", ty.toFixed(1));
      nodeEl.setAttribute("r", (3 + pull * 5.2).toFixed(1));
      nodeEl.style.opacity = `${(pull * 0.96).toFixed(2)}`;

      haloEl.setAttribute("cx", tx.toFixed(1));
      haloEl.setAttribute("cy", ty.toFixed(1));
      haloEl.setAttribute("r", (14 + pull * 16 + Math.sin(phase * 2) * 2).toFixed(1));
      haloEl.style.opacity = `${(pull * 0.34).toFixed(2)}`;

      raf = requestAnimationFrame(drawSymbiosis);
    };

    const ensureLoop = () => {
      if (!raf) raf = requestAnimationFrame(drawSymbiosis);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = section.getBoundingClientRect();
      // Only stay attached while cursor is vertically inside Hero section
      if (e.clientY < rect.top || e.clientY > rect.bottom) {
        attached = false;
        ensureLoop();
        return;
      }
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      attached = true;
      ensureLoop();
    };

    const onLeave = () => {
      attached = false;
      ensureLoop();
    };

    const onScrollRelease = () => {
      const rect = section.getBoundingClientRect();
      if (rect.bottom < window.innerHeight * 0.38) {
        attached = false;
        ensureLoop();
      }
    };

    updateBounds();
    window.addEventListener("resize", updateBounds);
    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScrollRelease, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateBounds);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScrollRelease);
    };
  }, []);

  // Coordinated 4.6-second Six-Pen Drawing Performance (ALWAYS visible on initial load!)
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof window === "undefined") return;

    const allNibs = [
      logoNibRef.current,
      eyebrowNibRef.current,
      ringNibRef.current,
      nameNibRef.current,
      taglineNibRef.current,
      ctaNibRef.current,
    ];

    if (prefersReducedMotion()) {
      allNibs.forEach((n) => {
        if (n) n.style.opacity = "0";
      });
      setIntroDone(true);
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          introTlRef.current = null;
          setIntroDone(true);
        },
      });
      introTlRef.current = tl;

      gsap.set("[data-hero-monogram-fill]", { opacity: 0 });
      gsap.set("[data-hero-eyebrow-text]", { opacity: 0, clipPath: "inset(0 100% 0 0)" });
      gsap.set("[data-hero-portrait]", { y: 34, scale: 0.95, opacity: 0 });
      gsap.set("[data-hero-name-solid]", { opacity: 0 });
      gsap.set("[data-hero-tagline-text]", { opacity: 0, y: 12 });
      gsap.set("[data-hero-intro-text]", { opacity: 0, y: 10 });
      gsap.set("[data-hero-cta-fill]", { opacity: 0 });
      gsap.set("[data-hero-footer]", { opacity: 0, y: 8 });
      if (nameStrokeTextRef.current) {
        gsap.set(nameStrokeTextRef.current, {
          opacity: 1,
          strokeDasharray: 720,
          strokeDashoffset: 720,
        });
      }

      // ── PEN 1 (0.10s -> 0.85s): Draw the inline ZH Monogram Icon strokes ──
      attachPenTween(tl, logoZPathRef.current, logoNibRef.current, 0.1, 0.42);
      attachPenTween(tl, logoHPathRef.current, logoNibRef.current, 0.45, 0.4);
      tl.to("[data-hero-monogram-fill]", { opacity: 1, duration: 0.32, ease: "power2.out" }, 0.7);
      tl.to(
        [logoZPathRef.current, logoHPathRef.current].filter(Boolean),
        { opacity: 0.2, duration: 0.38, ease: "power2.out" },
        0.9,
      );

      // ── PEN 2 (0.60s -> 1.45s): Draw Eyebrow border & reveal text ──
      attachPenTween(tl, eyebrowPathRef.current, eyebrowNibRef.current, 0.6, 0.78);
      tl.to(
        "[data-hero-eyebrow-text]",
        {
          opacity: 1,
          clipPath: "inset(0 0% 0 0)",
          duration: 0.76,
          ease: "power2.inOut",
        },
        0.74,
      );
      tl.to(eyebrowPathRef.current, { opacity: 0.42, duration: 0.4 }, 1.5);

      // ── PEN 3 (1.05s -> 2.40s): Draw Portrait Halo Ring as Portrait rises ──
      attachPenTween(tl, ringOuterRef.current, ringNibRef.current, 1.05, 1.32);
      tl.to(
        "[data-hero-portrait]",
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 1.05,
          ease: "power3.out",
          clearProps: "transform",
        },
        1.18,
      );
      tl.to(ringOuterRef.current, { opacity: 0.28, duration: 0.55 }, 2.38);

      // ── PEN 4 (1.72s -> 3.40s): Draw ZOBAYER HASAN letter outlines & sweep ──
      if (nameStrokeTextRef.current) {
        tl.to(
          nameStrokeTextRef.current,
          {
            strokeDashoffset: 0,
            duration: 1.5,
            ease: "power2.inOut",
          },
          1.72,
        );
      }
      attachPenTween(tl, nameSweepPathRef.current, nameNibRef.current, 1.82, 1.4);
      tl.to("[data-hero-name-solid]", { opacity: 1, duration: 0.55, ease: "power2.out" }, 2.9);
      if (nameStrokeTextRef.current) {
        tl.to(nameStrokeTextRef.current, { opacity: 0, duration: 0.45 }, 3.22);
      }
      tl.to(nameSweepPathRef.current, { opacity: 0, duration: 0.4 }, 3.3);

      // ── PEN 5 (2.92s -> 3.92s): Draw Tagline flourish & reveal tagline + intro ──
      attachPenTween(tl, taglinePathRef.current, taglineNibRef.current, 2.92, 0.9);
      tl.to(
        "[data-hero-tagline-text]",
        { opacity: 1, y: 0, duration: 0.62, ease: "power3.out" },
        3.02,
      );
      tl.to(
        "[data-hero-intro-text]",
        { opacity: 1, y: 0, duration: 0.56, ease: "power3.out" },
        3.28,
      );
      tl.to(taglinePathRef.current, { opacity: 0.24, duration: 0.45 }, 3.8);

      // ── PEN 6 (3.52s -> 4.60s): Draw CTA frames & footer controls ──
      attachPenTween(tl, ctaPrimaryRectRef.current, ctaNibRef.current, 3.52, 0.55);
      attachPenTween(tl, ctaSecondaryRectRef.current, ctaNibRef.current, 3.88, 0.52);
      tl.to("[data-hero-cta-fill]", { opacity: 1, duration: 0.48, ease: "power2.out" }, 3.92);
      tl.to("[data-hero-footer]", { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }, 4.14);
      tl.to(
        [ctaPrimaryRectRef.current, ctaSecondaryRectRef.current].filter(Boolean),
        { opacity: 0, duration: 0.4, ease: "power2.out" },
        4.32,
      );
    }, el);

    const onSkipKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") introTlRef.current?.progress(1);
    };
    const onSkipClick = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button")) return;
      introTlRef.current?.progress(1);
    };

    window.addEventListener("keydown", onSkipKey);
    el.addEventListener("pointerdown", onSkipClick);

    return () => {
      window.removeEventListener("keydown", onSkipKey);
      el.removeEventListener("pointerdown", onSkipClick);
      ctx.revert();
    };
  }, [introRun]);

  // Outgoing Hero scroll-scrubbed depth recession + subtle soft blur
  useEffect(() => {
    const el = rootRef.current;
    const stage = stageRef.current;
    const pWrap = portraitWrapRef.current;
    const cWrap = copyWrapRef.current;
    if (!el || prefersReducedMotion()) return;
    registerGsap();

    const ctx = gsap.context(() => {
      if (stage) {
        gsap.to(stage, {
          scale: 0.96,
          filter: "blur(4px)",
          opacity: 0.48,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom top",
            scrub: 0.45,
          },
        });
      }

      if (pWrap) {
        gsap.to(pWrap, {
          yPercent: 9,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom top",
            scrub: 0.45,
          },
        });
      }

      if (cWrap) {
        gsap.to(cWrap, {
          yPercent: -7,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom 25%",
            scrub: 0.45,
          },
        });
      }

      ScrollTrigger.refresh();
    }, el);

    return () => ctx.revert();
  }, []);

  // Mouse-following localized coral spotlight across ZOBAYER HASAN
  useEffect(() => {
    const section = rootRef.current;
    const titleWrap = titleWrapRef.current;
    const glowLayer = glowTextRef.current;
    if (!section || !titleWrap || !glowLayer || prefersReducedMotion()) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches) return;

    let targetX = 50;
    let targetY = 50;
    let curX = 50;
    let curY = 50;
    let active = false;
    let raf = 0;

    const tick = () => {
      curX += (targetX - curX) * 0.14;
      curY += (targetY - curY) * 0.14;
      glowLayer.style.setProperty("--gx", `${curX.toFixed(2)}%`);
      glowLayer.style.setProperty("--gy", `${curY.toFixed(2)}%`);
      glowLayer.style.opacity = active ? "1" : "0";
      if (active || Math.abs(targetX - curX) > 0.15 || Math.abs(targetY - curY) > 0.15) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const startLoop = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = titleWrap.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      targetY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
      active = true;
      startLoop();
    };

    const onLeave = () => {
      active = false;
      startLoop();
    };

    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const updateParallax = (clientX: number, clientY: number) => {
    if (reduced) return;
    rawX.set(clientX / Math.max(1, window.innerWidth) - 0.5);
    rawY.set(clientY / Math.max(1, window.innerHeight) - 0.5);
  };

  const resetParallax = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <section
      id="top"
      ref={rootRef}
      data-surface-tone="dark"
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") updateParallax(e.clientX, e.clientY);
      }}
      onPointerLeave={resetParallax}
      aria-label="Introduction"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#08080A] pt-18 text-foreground select-none sm:pt-20"
    >
      {/* Rich centered volumetric coral + ember atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 34%, rgba(255,69,38,0.2) 0%, rgba(20,14,14,0.56) 44%, #08080A 84%)",
        }}
      />

      {/* Symbiotic Elastic Liquid Tendril SVG Layer anchored to Hero bottom curve */}
      <svg
        ref={symSvgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id="symbiotic-body-grad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#14090A" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#42120B" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#FF4526" stopOpacity="0.92" />
          </linearGradient>
          <filter id="symbiotic-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path ref={symTendrilBodyRef} fill="url(#symbiotic-body-grad)" />
        <path
          ref={symTendrilRimRef}
          fill="none"
          stroke="#FF5B40"
          strokeWidth="2.1"
          strokeLinecap="round"
          filter="url(#symbiotic-glow)"
          style={{ opacity: 0 }}
        />
        <path
          ref={symFilamentARef}
          fill="none"
          stroke="#FF8459"
          strokeWidth="1.2"
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
        <path
          ref={symFilamentBRef}
          fill="none"
          stroke="#FF4526"
          strokeWidth="1.1"
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
        <circle
          ref={symHaloRef}
          r="20"
          fill="#FF4526"
          filter="url(#symbiotic-glow)"
          style={{ opacity: 0 }}
        />
        <circle ref={symNodeRef} r="6" fill="#FFF7EE" style={{ opacity: 0 }} />
      </svg>

      {/* Main unified portrait-leading centered composition */}
      <div
        ref={stageRef}
        className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-start px-5 pt-1 text-center will-change-transform sm:justify-center md:px-10"
      >
        {/* ── PEN 1 + PEN 2 Combined Top Row: ZH Monogram + Drawn Eyebrow Badge ── */}
        <div className="mb-2 flex items-center justify-center gap-2.5 sm:mb-3">
          <div className="relative flex size-8 shrink-0 items-center justify-center">
            <div
              data-hero-monogram-fill
              className="flex size-8 items-center justify-center rounded-full border border-white/18 bg-[#111114]"
            >
              <Logo className="size-4.5 text-foreground" />
            </div>

            <svg
              viewBox="228 -28 1050 1050"
              aria-hidden="true"
              className="hero-stroke-glow pointer-events-none absolute inset-0 m-auto size-5 overflow-visible"
            >
              <path
                ref={logoZPathRef}
                d="M385 105h715L415 890H278l609-688H305Z"
                fill="none"
                stroke="#F3F1EA"
                strokeWidth="46"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ opacity: 0 }}
              />
              <path
                ref={logoHPathRef}
                d="M805 540h330V350l93-65v588h-93V635H722Z"
                fill="none"
                stroke="#FF5B40"
                strokeWidth="46"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ opacity: 0 }}
              />
              <circle
                ref={logoNibRef}
                cx="385"
                cy="105"
                r="42"
                fill="#FFF7EE"
                className="hero-pen-nib"
                style={{ opacity: 0 }}
              />
            </svg>
          </div>

          <div className="relative inline-flex items-center justify-center px-3.5 py-1">
            <p
              data-hero-eyebrow-text
              className="text-[10px] font-medium tracking-[0.15em] text-[#E4E0D8] uppercase tabular-nums sm:text-[11px]"
            >
              {educationEntry.status} · {profile.location} · Class of {educationEntry.expectedYear}
            </p>
            <svg
              viewBox="0 0 440 36"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="hero-stroke-glow pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            >
              <path
                ref={eyebrowPathRef}
                d="M 18 2 H 422 Q 438 2 438 18 Q 438 34 422 34 H 18 Q 2 34 2 18 Q 2 2 18 2 Z"
                fill="none"
                stroke="#FF6B4A"
                strokeWidth="1.6"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                style={{ opacity: 0 }}
              />
              <circle
                ref={eyebrowNibRef}
                cx="18"
                cy="2"
                r="3.2"
                fill="#FFF7EE"
                className="hero-pen-nib"
                style={{ opacity: 0 }}
              />
            </svg>
          </div>
        </div>

        {/* Leading Big Portrait Frame (never clipped at top!) */}
        <div className="relative flex w-full flex-col items-center">
          {/* ── PEN 3: Drawn Portrait Ring + Dominant Portrait Rise ── */}
          <div
            ref={portraitWrapRef}
            className="relative flex h-[clamp(260px,45dvh,470px)] w-full max-w-[540px] items-end justify-center sm:h-[clamp(300px,48dvh,540px)] lg:h-[clamp(340px,52dvh,600px)]"
          >
            <motion.div
              aria-hidden="true"
              {...(reduced ? {} : { style: { x: haloX, y: haloY } })}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div
                className="animate-volumetric size-[clamp(240px,42vw,460px)] rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 50% 44%, rgba(255,69,38,0.4) 0%, rgba(255,120,76,0.16) 36%, rgba(243,241,234,0.06) 58%, transparent 78%)",
                  filter: "blur(44px)",
                }}
              />
            </motion.div>

            {/* Drawn Circular Ring Path with Glowing Pen Nib */}
            <svg
              viewBox="0 0 360 360"
              aria-hidden="true"
              className="hero-stroke-glow pointer-events-none absolute top-1/2 left-1/2 size-[clamp(240px,42dvh,480px)] -translate-x-1/2 -translate-y-1/2 overflow-visible"
            >
              <path
                ref={ringOuterRef}
                d="M 180 12 A 168 168 0 1 1 179.9 12"
                fill="none"
                stroke="#FF5B40"
                strokeWidth="2.2"
                strokeLinecap="round"
                style={{ opacity: 0 }}
              />
              <circle
                ref={ringNibRef}
                cx="180"
                cy="12"
                r="5.5"
                fill="#FFF7EE"
                className="hero-pen-nib"
                style={{ opacity: 0 }}
              />
            </svg>

            <motion.div
              data-hero-portrait
              {...(reduced ? {} : { style: { x: portraitX, y: portraitY } })}
              className="group relative flex h-full w-full items-start justify-center"
            >
              <ResilientImage
                src={portrait.url}
                alt="Portrait of Zobayer Hasan, HSC student and creative web developer"
                fallbackTitle={profile.name}
                width={1000}
                height={1250}
                fetchPriority="high"
                decoding="async"
                className="block h-full w-auto max-w-full object-contain object-top drop-shadow-[0_28px_68px_rgba(0,0,0,0.95)] transition-[filter] duration-500 [filter:contrast(1.07)_brightness(1.04)] [mask-image:linear-gradient(to_bottom,black_82%,transparent_100%)] group-hover:[filter:contrast(1.09)_brightness(1.06)_drop-shadow(0_0_26px_rgba(255,91,64,0.24))]"
              />
            </motion.div>
          </div>

          {/* ── PEN 4: Real SVG Stroke-Drawn ZOBAYER HASAN Wordmark + Solid Fill ── */}
          <motion.div
            ref={copyWrapRef}
            {...(reduced ? {} : { style: { x: textX, y: textY } })}
            className="relative z-20 -mt-9 flex w-full flex-col items-center sm:-mt-12 md:-mt-16"
          >
            <h1
              ref={titleWrapRef}
              className="type-depth-hero font-poster relative inline-block leading-[0.88] tracking-[0.025em] uppercase"
            >
              <span
                data-hero-name-solid
                className="block text-[clamp(2.55rem,8.6vw,6.7rem)] text-[#F3F1EA] sm:whitespace-nowrap"
              >
                ZOBAYER HASAN
              </span>

              <svg
                viewBox="0 0 1120 140"
                aria-hidden="true"
                className="hero-stroke-glow pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <text
                  ref={nameStrokeTextRef}
                  x="560"
                  y="112"
                  textAnchor="middle"
                  fill="transparent"
                  stroke="#FF6B4A"
                  strokeWidth="2.8"
                  fontSize="126"
                  className="hero-stroke-wordmark"
                  style={{ opacity: 0 }}
                >
                  ZOBAYER HASAN
                </text>
                <path
                  ref={nameSweepPathRef}
                  d="M 40 128 C 290 114, 830 114, 1080 128"
                  fill="none"
                  stroke="#FFF2E5"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  style={{ opacity: 0 }}
                />
                <circle
                  ref={nameNibRef}
                  cx="40"
                  cy="128"
                  r="6"
                  fill="#FFF7EE"
                  className="hero-pen-nib"
                  style={{ opacity: 0 }}
                />
              </svg>

              <span
                ref={glowTextRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 block text-[clamp(2.55rem,8.6vw,6.7rem)] transition-opacity duration-500 sm:whitespace-nowrap"
                style={{
                  opacity: 0,
                  backgroundImage:
                    "radial-gradient(240px circle at var(--gx, 50%) var(--gy, 50%), #FFF7EE 0%, #FF8B5E 28%, #FF3B1D 58%, transparent 82%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                ZOBAYER HASAN
              </span>
            </h1>

            {/* ── PEN 5: Tagline Flourish + Supporting Copy ── */}
            <div className="relative mt-2.5 inline-block pb-1.5 sm:mt-3">
              <p
                data-hero-tagline-text
                className="type-depth font-serif text-[clamp(1.2rem,2.5vw,1.95rem)] leading-snug text-[#F3F1EA]/95 italic"
              >
                Turning Ideas Into{" "}
                <Serif className="text-terracotta-text">Digital Experiences</Serif>.
              </p>
              <svg
                viewBox="0 0 560 18"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="hero-stroke-glow pointer-events-none absolute right-0 bottom-0 left-0 h-3.5 w-full overflow-visible"
              >
                <path
                  ref={taglinePathRef}
                  d="M 8 10 Q 180 2, 280 9 T 552 8"
                  fill="none"
                  stroke="#FF5B40"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  style={{ opacity: 0 }}
                />
                <circle
                  ref={taglineNibRef}
                  cx="8"
                  cy="10"
                  r="4"
                  fill="#FFF7EE"
                  className="hero-pen-nib"
                  style={{ opacity: 0 }}
                />
              </svg>
            </div>

            <p
              data-hero-intro-text
              className="mt-1.5 max-w-lg text-xs leading-relaxed text-[#C8C4BC] sm:text-sm"
            >
              Creative web development, thoughtful UI/UX, and AI-assisted workflows — learning every
              day by shipping real projects from Bogura.
            </p>

            {/* ── PEN 6: Drawn CTA Button Frames ── */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:mt-5">
              <Magnetic strength={0.22}>
                <div className="relative inline-flex">
                  <a
                    href="#projects"
                    data-hero-cta-fill
                    data-cursor-label="View"
                    className="glow-surface group inline-flex min-h-10 items-center gap-2 rounded-sm bg-[#FF4526] px-5 py-2 text-xs font-semibold tracking-wide text-[#08080A] whitespace-nowrap transition-all duration-200 hover:bg-[#F3F1EA] hover:shadow-[0_0_28px_rgba(255,69,38,0.45)] sm:min-h-11 sm:px-6 sm:text-sm"
                  >
                    <span className="relative z-10">Explore Work</span>
                    <ArrowUpRight
                      className="relative z-10 size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                  <svg
                    viewBox="0 0 164 46"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="hero-stroke-glow pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                  >
                    <path
                      ref={ctaPrimaryRectRef}
                      d="M 4 2 H 160 A 2 2 0 0 1 162 4 V 42 A 2 2 0 0 1 160 44 H 4 A 2 2 0 0 1 2 42 V 4 A 2 2 0 0 1 4 2 Z"
                      fill="none"
                      stroke="#FF8459"
                      strokeWidth="2.2"
                      vectorEffect="non-scaling-stroke"
                      style={{ opacity: 0 }}
                    />
                    <circle
                      ref={ctaNibRef}
                      cx="4"
                      cy="2"
                      r="3.8"
                      fill="#FFF7EE"
                      className="hero-pen-nib"
                      style={{ opacity: 0 }}
                    />
                  </svg>
                </div>
              </Magnetic>

              <Magnetic strength={0.18}>
                <div className="relative inline-flex">
                  <a
                    href="#contact"
                    data-hero-cta-fill
                    className="glow-surface card-side-glow glass-panel inline-flex min-h-10 items-center rounded-sm px-5 py-2 text-xs font-medium tracking-wide text-[#F3F1EA] whitespace-nowrap transition-all duration-200 hover:border-[#FF4526]/80 hover:text-terracotta-text sm:min-h-11 sm:px-6 sm:text-sm"
                  >
                    <span className="relative z-10">Contact</span>
                  </a>
                  <svg
                    viewBox="0 0 116 46"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="hero-stroke-glow pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                  >
                    <path
                      ref={ctaSecondaryRectRef}
                      d="M 4 2 H 112 A 2 2 0 0 1 114 4 V 42 A 2 2 0 0 1 112 44 H 4 A 2 2 0 0 1 2 42 V 4 A 2 2 0 0 1 4 2 Z"
                      fill="none"
                      stroke="#F3F1EA"
                      strokeWidth="2"
                      vectorEffect="non-scaling-stroke"
                      style={{ opacity: 0 }}
                    />
                  </svg>
                </div>
              </Magnetic>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom baseline bar + permanent glowing liquid horizon curve anchoring symbiotic tendrils */}
      <div className="relative z-20 w-full">
        <div
          data-hero-footer
          className="relative z-20 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 pt-2 pb-7 text-[11px] text-[#C8C4BC] sm:text-xs md:px-10 md:pb-9"
        >
          <div className="flex items-center gap-4">
            <span className="font-mono tracking-[0.12em] uppercase">{profile.location}</span>
            {introDone ? (
              <button
                type="button"
                onClick={replayIntro}
                className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.1em] text-[#C8C4BC] uppercase transition-colors hover:text-terracotta-text"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                Replay Intro
              </button>
            ) : null}
          </div>
          <a
            href="#intro"
            className="inline-flex items-center gap-2 font-mono tracking-[0.14em] text-[#F3F1EA]/90 uppercase transition-colors hover:text-[#FF4526]"
          >
            <span>Scroll</span>
            <ArrowDown className="animate-scroll-cue size-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Resting curved obsidian horizon beneath Hero (source curve for the symbiotic mouse tendril) */}
        <svg
          viewBox="0 0 1440 44"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none block h-8 w-full sm:h-10"
        >
          <path d="M 0 18 Q 360 36, 720 18 T 1440 18 L 1440 44 L 0 44 Z" fill="#08080A" />
          <path
            d="M 0 18 Q 360 36, 720 18 T 1440 18"
            fill="none"
            stroke="#FF4526"
            strokeOpacity="0.68"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    </section>
  );
}
