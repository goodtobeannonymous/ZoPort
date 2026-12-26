import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

import { prefersReducedMotion, registerGsap } from "@/lib/motion-helpers";
import { Logo } from "./primitives";

/**
 * Lightweight Canvas2D atmospheric particle field with smooth depth drift
 * and mouse parallax response. Automatically pauses when tab is hidden.
 */
export function FloatingParticles({
  count = 36,
  tone = "dark",
  className = "",
  densityScale = 1,
}: {
  count?: number;
  tone?: "dark" | "paper";
  className?: string;
  densityScale?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    let inView = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const isNarrow = window.innerWidth < 640;
    const total = Math.max(12, Math.round((isNarrow ? count * 0.55 : count) * densityScale));
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const particles = Array.from({ length: total }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -0.00009 - Math.random() * 0.00022,
      r: 0.75 + Math.random() * 2.1,
      z: 0.35 + Math.random() * 0.85,
      accent: i % 4 === 0,
      alpha: 0.16 + Math.random() * 0.44,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointer = (e: PointerEvent) => {
      if (!inView) return;
      pointer.tx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      pointer.ty = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    };

    const tick = () => {
      raf = 0;
      if (document.hidden || !inView) return;

      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -0.04) {
          p.y = 1.04;
          p.x = Math.random();
        }
        if (p.x < -0.04) p.x = 1.04;
        if (p.x > 1.04) p.x = -0.04;

        const px = p.x * width - pointer.x * 38 * p.z;
        const py = p.y * height - pointer.y * 24 * p.z;

        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        if (p.accent) {
          ctx.fillStyle =
            tone === "dark"
              ? `rgba(255, 59, 29, ${p.alpha})`
              : `rgba(198, 36, 11, ${p.alpha * 0.45})`;
        } else {
          ctx.fillStyle =
            tone === "dark"
              ? `rgba(243, 241, 234, ${p.alpha * 0.65})`
              : `rgba(8, 8, 10, ${p.alpha * 0.22})`;
        }
        ctx.fill();
      }

      raf = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (inView && !document.hidden) {
        if (!raf) raf = requestAnimationFrame(tick);
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    let io: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting);
          syncLoop();
        },
        { rootMargin: "120px 0px" },
      );
      io.observe(canvas);
    }

    resize();
    syncLoop();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", syncLoop);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", syncLoop);
    };
  }, [count, tone, densityScale]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}

/**
 * Global continuous upward-floating fiery sparks & glowing embers (matches attached reference):
 * Crisp directional hot sparks, soft radial ember bokeh, and a subtle warm burnt-orange
 * horizon glow along the bottom edge running smoothly across the whole website.
 * Pauses automatically when the tab is hidden or prefers-reduced-motion is enabled.
 */
export function FireEmbers() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const palette: ReadonlyArray<[number, number, number]> = [
      [255, 198, 92], // hot gold-amber spark
      [255, 128, 42], // bright ember orange
      [255, 69, 30], // deep coral fire
      [255, 224, 158], // white-hot spark core
      [226, 54, 18], // burnt crimson spark
    ];

    const getCount = () => {
      const w = window.innerWidth;
      if (w < 480) return 30;
      if (w < 960) return 48;
      return 70;
    };

    type Ember = {
      x: number;
      y: number;
      size: number;
      vy: number;
      vx: number;
      length: number;
      streak: boolean;
      driftAmp: number;
      driftFreq: number;
      phase: number;
      baseAlpha: number;
      color: [number, number, number];
      flickerSpeed: number;
    };

    const spawn = (randomY: boolean): Ember => {
      const color = palette[Math.floor(Math.random() * palette.length)] ?? palette[0]!;
      const isStreak = Math.random() < 0.62;
      const vy = isStreak ? 0.72 + Math.random() * 1.45 : 0.32 + Math.random() * 0.65;
      return {
        x: Math.random() * Math.max(1, width),
        y: randomY ? Math.random() * Math.max(1, height) : height + 12 + Math.random() * 90,
        size: isStreak ? 0.8 + Math.random() * 1.5 : 1.0 + Math.random() * 2.2,
        vy,
        vx: (Math.random() - 0.42) * 0.34,
        length: isStreak ? 7 + Math.random() * 17 : 2,
        streak: isStreak,
        driftAmp: 10 + Math.random() * 26,
        driftFreq: 0.004 + Math.random() * 0.008,
        phase: Math.random() * Math.PI * 2,
        baseAlpha: 0.3 + Math.random() * 0.58,
        color,
        flickerSpeed: 0.02 + Math.random() * 0.04,
      };
    };

    let embers: Ember[] = [];

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = getCount();
      if (embers.length === 0) {
        embers = Array.from({ length: target }, () => spawn(true));
      } else if (embers.length < target) {
        while (embers.length < target) embers.push(spawn(true));
      } else if (embers.length > target) {
        embers = embers.slice(0, target);
      }
    };

    let tickCount = 0;
    const tick = () => {
      raf = 0;
      if (document.hidden) return;
      tickCount += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i]!;
        const sway = Math.sin(e.y * e.driftFreq + e.phase) * e.driftAmp * 0.028;
        const dx = e.vx + sway;
        const dy = -e.vy;
        e.x += dx;
        e.y += dy;

        // Brighter near lower 40% furnace horizon, fading gracefully toward top
        const progress = 1 - Math.max(0, Math.min(1, e.y / height));
        const horizonBoost = progress < 0.35 ? 1.15 : 1 - (progress - 0.35) * 0.35;
        const edgeFade =
          progress < 0.08 ? progress / 0.08 : progress > 0.88 ? (1 - progress) / 0.12 : 1;
        const flicker = 0.68 + 0.32 * Math.sin(tickCount * e.flickerSpeed + e.phase);
        const alpha = Math.min(1, e.baseAlpha * horizonBoost * edgeFade * flicker);

        if (e.y < -28 || e.x < -36 || e.x > width + 36) {
          embers[i] = spawn(false);
          continue;
        }

        if (alpha <= 0.015) continue;

        const [r, g, b] = e.color;

        // Soft ambient ember glow halo
        const glowRadius = e.size * (e.streak ? 3.8 : 4.6);
        const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, glowRadius);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${Math.min(0.85, alpha * 0.82)})`);
        grad.addColorStop(0.38, `rgba(${r}, ${g}, ${b}, ${alpha * 0.28})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(e.x, e.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        if (e.streak) {
          // Directional glowing spark tail aligned with motion
          const mag = Math.max(0.01, Math.hypot(dx, dy));
          const tailX = e.x - (dx / mag) * e.length;
          const tailY = e.y - (dy / mag) * e.length;
          const tailGrad = ctx.createLinearGradient(e.x, e.y, tailX, tailY);
          tailGrad.addColorStop(0, `rgba(255, 244, 214, ${Math.min(0.95, alpha * 1.05)})`);
          tailGrad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${alpha * 0.85})`);
          tailGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

          ctx.strokeStyle = tailGrad;
          ctx.lineWidth = Math.max(0.9, e.size * 0.95);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        } else {
          // Hot bokeh ember center
          ctx.fillStyle = `rgba(255, 242, 218, ${Math.min(0.95, alpha * 1.05)})`;
          ctx.beginPath();
          ctx.arc(e.x, e.y, Math.max(0.6, e.size * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (!document.hidden) {
        if (!raf) raf = requestAnimationFrame(tick);
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    resize();
    if (!document.hidden) raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-x-0 bottom-0 z-[14] h-36"
        style={{
          background:
            "linear-gradient(to top, rgba(255,69,24,0.16) 0%, rgba(255,118,40,0.06) 44%, transparent 100%)",
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 z-[15] h-full w-full"
      />
    </>
  );
}

/**
 * Clean, anti-aliased, scroll-scrubbed organic Bézier liquid wave transition.
 * Zero feTurbulence displacement, zero jagged segments, zero seams at any viewport size.
 * Uses high-resolution 1440×180 viewBox + vectorEffect non-scaling-stroke for a razor-smooth coral edge.
 */
export function LiquidScrollEdge({
  fromTone,
  toTone,
  variant = 0,
  idSuffix,
}: {
  fromTone: "dark" | "paper";
  toTone: "dark" | "paper";
  variant?: 0 | 1 | 2;
  idSuffix: string;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const fillPathRef = useRef<SVGPathElement | null>(null);
  const strokePathRef = useRef<SVGPathElement | null>(null);
  const glowPathRef = useRef<SVGPathElement | null>(null);

  // Smooth single-wave cubic Bézier curves with matching control point structure for seamless morphing
  const waveCurves: ReadonlyArray<{ start: string; end: string }> = [
    {
      start: "M -20 132 C 320 120, 620 144, 960 122 C 1180 108, 1340 128, 1460 120",
      end: "M -20 96 C 280 20, 560 156, 860 58 C 1110 -12, 1300 108, 1460 66",
    },
    {
      start: "M -20 124 C 300 142, 640 112, 980 134 C 1200 146, 1340 118, 1460 126",
      end: "M -20 62 C 290 152, 580 14, 900 72 C 1140 118, 1320 26, 1460 80",
    },
    {
      start: "M -20 130 C 310 114, 610 146, 940 118 C 1170 98, 1330 132, 1460 122",
      end: "M -20 88 C 300 10, 590 146, 910 54 C 1140 -6, 1310 102, 1460 72",
    },
  ];

  const chosen = waveCurves[variant] ?? waveCurves[0]!;
  const closeSuffix = " L 1460 220 L -20 220 Z";

  useEffect(() => {
    const wrap = wrapRef.current;
    const fillEl = fillPathRef.current;
    const strokeEl = strokePathRef.current;
    const glowEl = glowPathRef.current;
    if (!wrap || !fillEl || !strokeEl || !glowEl || prefersReducedMotion()) return;

    registerGsap();

    const ctx = gsap.context(() => {
      const morphTargets = [
        { el: fillEl, start: chosen.start + closeSuffix, end: chosen.end + closeSuffix },
        { el: strokeEl, start: chosen.start, end: chosen.end },
        { el: glowEl, start: chosen.start, end: chosen.end },
      ];

      for (const t of morphTargets) {
        gsap.fromTo(
          t.el,
          { attr: { d: t.start } },
          {
            attr: { d: t.end },
            ease: "none",
            scrollTrigger: {
              trigger: wrap,
              start: "top bottom",
              end: "bottom 25%",
              scrub: 0.6,
            },
          },
        );
      }
    }, wrap);

    return () => ctx.revert();
  }, [chosen.end, chosen.start]);

  const bgColor = fromTone === "paper" ? "#F3F1EA" : "#08080A";
  const fillColor = toTone === "paper" ? "#F3F1EA" : "#08080A";
  const gradId = `liquid-rim-grad-${idSuffix}`;

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none relative z-10 -mt-px -mb-px h-24 w-full overflow-hidden sm:h-32 md:h-44"
      style={{ backgroundColor: bgColor }}
    >
      <svg
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        shapeRendering="geometricPrecision"
        className="block h-[calc(100%+2px)] w-full"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF3B1D" stopOpacity="0.28" />
            <stop offset="32%" stopColor="#FF5B40" stopOpacity="0.92" />
            <stop offset="68%" stopColor="#FF8459" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#FF3B1D" stopOpacity="0.28" />
          </linearGradient>
        </defs>

        {/* Soft diffused outer coral glow stroke along the smooth curve */}
        <path
          ref={glowPathRef}
          d={chosen.end}
          fill="none"
          stroke="#FF3B1D"
          strokeOpacity="0.22"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />

        {/* Crisp solid section fill covering the full lower region seamlessly */}
        <path ref={fillPathRef} d={chosen.end + closeSuffix} fill={fillColor} />

        {/* Anti-aliased continuous coral edge */}
        <path
          ref={strokePathRef}
          d={chosen.end}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

/**
 * Refined click ripple layer for tactile feedback across desktop and touch.
 */
export function ClickFeedbackLayer() {
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const idRef = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const onDown = (e: PointerEvent) => {
      const id = ++idRef.current;
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 620);
    };

    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  return (
    <div aria-hidden="true" className="no-print pointer-events-none fixed inset-0 z-[85]">
      {ripples.map((r) => (
        <span
          key={r.id}
          style={{ left: r.x, top: r.y }}
          className="animate-click-ripple absolute size-10 rounded-full border border-terracotta/75"
        />
      ))}
    </div>
  );
}

/**
 * Scene 01 — Cinematic Preloader:
 * Minimal ZH monogram, animated 0–100% progress counter, crisp typography reveal,
 * and smooth curtain lift that triggers `onComplete` so hero entrance animations
 * play right as the canvas opens. Click/tap/Esc to skip instantly.
 */
export function LogoIntro({ onComplete }: { onComplete?: () => void }) {
  const [done, setDone] = useState(false);
  const [pct, setPct] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const doneRef = useRef(onComplete);
  doneRef.current = onComplete;

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDone(true);
      doneRef.current?.();
      return;
    }

    const root = rootRef.current;
    const bar = barRef.current;
    const content = contentRef.current;
    if (!root || !bar || !content) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let completed = false;
    const fireComplete = () => {
      if (completed) return;
      completed = true;
      document.body.style.overflow = prevOverflow;
      doneRef.current?.();
    };

    const counter = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        fireComplete();
        setDone(true);
      },
    });

    tl.fromTo(
      content,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.48, ease: "power3.out" },
    )
      .to(
        counter,
        {
          value: 100,
          duration: 1.05,
          ease: "power2.inOut",
          onUpdate: () => setPct(Math.round(counter.value)),
        },
        0.1,
      )
      .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1.05, ease: "power2.inOut" }, 0.1)
      .call(fireComplete, [], "-=0.22")
      .to(content, { y: -28, opacity: 0, duration: 0.38, ease: "power2.in" }, ">")
      .to(
        root,
        {
          clipPath: "inset(0 0 100% 0)",
          duration: 0.62,
          ease: "power4.inOut",
        },
        "-=0.14",
      );

    const skip = () => {
      tl.progress(1);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") skip();
    };

    root.addEventListener("click", skip);
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      root.removeEventListener("click", skip);
      window.removeEventListener("keydown", onKey);
      tl.kill();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      aria-label="Loading Zobayer Hasan portfolio"
      className="no-print fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-[#08080A] px-6"
      style={{ clipPath: "inset(0 0 0% 0)" }}
    >
      <div ref={contentRef} className="flex w-full max-w-sm flex-col items-center text-center">
        <Logo className="size-16 text-[#F3F1EA] sm:size-20" />
        <p className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-[#F3F1EA] sm:text-3xl">
          Zobayer Hasan
        </p>
        <p className="mt-1 font-serif text-lg italic text-[#FF3B1D]">
          Creative Web &amp; Digital Experiences
        </p>

        <div className="mt-8 w-full">
          <div className="mb-2 flex items-center justify-between font-mono text-xs text-[#BDB9B0] tabular-nums">
            <span>Loading</span>
            <span className="text-[#F3F1EA]">{String(pct).padStart(2, "0")}%</span>
          </div>
          <div className="h-[1.5px] w-full overflow-hidden bg-white/10">
            <div ref={barRef} className="h-full w-full origin-left bg-[#FF3B1D]" />
          </div>
        </div>
      </div>
    </div>
  );
}
