import { useEffect, useRef } from "react";

import { prefersReducedMotion } from "@/lib/motion-helpers";

/** 01 — Artificial Intelligence: Bright responsive neural network Canvas with ResizeObserver */
function NeuralNetworkVisual() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = prefersReducedMotion();
    let raf = 0;
    let w = 480;
    let h = 320;
    let inView = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const nodes = Array.from({ length: 24 }, (_, i) => ({
      x: 0.1 + ((i * 37) % 80) / 100,
      y: 0.14 + ((i * 53) % 72) / 100,
      vx: Math.sin(i * 1.9) * 0.0005,
      vy: Math.cos(i * 2.3) * 0.0005,
      hub: i % 5 === 0,
    }));

    const draw = (t: number) => {
      raf = 0;
      if (w <= 0 || h <= 0) return;
      ctx.clearRect(0, 0, w, h);

      // Subtle atmospheric center glow
      const bg = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        10,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.6,
      );
      bg.addColorStop(0, "rgba(255, 59, 29, 0.18)");
      bg.addColorStop(1, "rgba(13, 13, 16, 0)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (!reduced) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0.07 || n.x > 0.93) n.vx *= -1;
          if (n.y < 0.1 || n.y > 0.9) n.vy *= -1;
        }
      }

      const maxDist = Math.min(w, h) * 0.44;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]!;
        const ax = a.x * w;
        const ay = a.y * h;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]!;
          const bx = b.x * w;
          const by = b.y * h;
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist < maxDist) {
            const strength = 1 - dist / maxDist;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.strokeStyle =
              a.hub || b.hub
                ? `rgba(255, 91, 64, ${0.18 + strength * 0.58})`
                : `rgba(243, 241, 234, ${0.1 + strength * 0.34})`;
            ctx.lineWidth = a.hub || b.hub ? 1.6 : 1;
            ctx.stroke();
          }
        }
      }

      nodes.forEach((n, idx) => {
        const pulse = reduced ? 1 : 0.88 + 0.24 * Math.sin(t * 0.0022 + idx);
        const px = n.x * w;
        const py = n.y * h;
        if (n.hub) {
          ctx.beginPath();
          ctx.arc(px, py, 12 * pulse, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 59, 29, 0.22)";
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(px, py, (n.hub ? 5.2 : 3.2) * pulse, 0, Math.PI * 2);
        ctx.fillStyle = n.hub ? "#FF5B40" : "#F3F1EA";
        ctx.fill();
      });

      if (!reduced && inView && !document.hidden) {
        raf = requestAnimationFrame(draw);
      }
    };

    const syncLoop = () => {
      if (reduced) return;
      if (inView && !document.hidden) {
        if (!raf) raf = requestAnimationFrame(draw);
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(120, rect.width || canvas.parentElement?.clientWidth || 480);
      h = Math.max(120, rect.height || canvas.parentElement?.clientHeight || 320);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(0);
    };

    resize();
    syncLoop();

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(resize);
      ro.observe(canvas);
    }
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
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", syncLoop);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", syncLoop);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="block h-full w-full" />;
}

/** 02 — Web Development: Crisp layered browser architecture mockup */
function BrowserAssemblyVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center p-5 sm:p-8"
    >
      <div className="relative w-full max-w-md rounded-xl border border-white/15 bg-[#131317] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#FF3B1D]" />
            <span className="size-2.5 rounded-full bg-white/30" />
            <span className="size-2.5 rounded-full bg-white/30" />
          </div>
          <span className="rounded-xs border border-white/10 bg-black/40 px-2.5 py-0.5 font-mono text-[10px] text-[#B8B4AC]">
            semantic · responsive · fast
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="col-span-2 flex flex-col justify-between rounded-md border border-white/12 bg-white/[0.04] p-3.5">
            <div className="h-2.5 w-3/4 rounded-full bg-[#F3F1EA]/85" />
            <div className="mt-2.5 h-2 w-full rounded-full bg-white/25" />
            <div className="mt-1.5 h-2 w-2/3 rounded-full bg-white/20" />
            <div className="mt-4 h-6 w-24 rounded-xs bg-[#FF3B1D]" />
          </div>
          <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-[#FF3B1D]/50 bg-[#FF3B1D]/12 p-3">
            <span className="font-mono text-[10px] font-semibold tracking-wider text-terracotta-text uppercase">
              UI
            </span>
            <span className="size-9 rounded-full border-2 border-[#FF5B40]/80 bg-[#FF3B1D]/25" />
          </div>
          {["HTML", "CSS", "JS"].map((tag, i) => (
            <div
              key={tag}
              className={`rounded-md border px-2.5 py-3 text-center font-mono text-xs font-semibold ${
                i === 2
                  ? "border-[#FF5B40]/60 bg-[#FF3B1D]/16 text-[#F3F1EA]"
                  : "border-white/12 bg-white/[0.03] text-[#C8C4BC]"
              }`}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** 03 — Creative Coding: Luminous generative harmonic ribbon canvas */
function CreativeCodingVisual() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = prefersReducedMotion();
    let raf = 0;
    let w = 480;
    let h = 320;
    let inView = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const draw = (t: number) => {
      raf = 0;
      if (w <= 0 || h <= 0) return;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const rad = Math.min(w, h) * 0.37;
      const phase = reduced ? 0.8 : t * 0.00075;

      const bg = ctx.createRadialGradient(cx, cy, 8, cx, cy, rad * 1.35);
      bg.addColorStop(0, "rgba(255, 91, 64, 0.2)");
      bg.addColorStop(1, "rgba(13, 13, 16, 0)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      for (let layer = 0; layer < 5; layer++) {
        ctx.beginPath();
        const a = 3 + (layer % 2);
        const b = 2 + (layer % 3);
        const steps = 160;
        for (let i = 0; i <= steps; i++) {
          const theta = (i / steps) * Math.PI * 2;
          const rMod = 0.7 + 0.3 * Math.sin(theta * a + phase + layer * 0.55);
          const x = cx + Math.cos(theta) * rad * rMod * (0.58 + layer * 0.11);
          const y =
            cy + Math.sin(theta + Math.cos(theta * b + phase) * 0.24) * rad * (0.58 + layer * 0.11);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle =
          layer === 2
            ? "#FF5B40"
            : layer === 4
              ? "rgba(243, 241, 234, 0.65)"
              : `rgba(243, 241, 234, ${0.24 + layer * 0.08})`;
        ctx.lineWidth = layer === 2 ? 2.4 : 1.25;
        ctx.stroke();
      }

      if (!reduced && inView && !document.hidden) {
        raf = requestAnimationFrame(draw);
      }
    };

    const syncLoop = () => {
      if (reduced) return;
      if (inView && !document.hidden) {
        if (!raf) raf = requestAnimationFrame(draw);
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(120, rect.width || canvas.parentElement?.clientWidth || 480);
      h = Math.max(120, rect.height || canvas.parentElement?.clientHeight || 320);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(0);
    };

    resize();
    syncLoop();

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(resize);
      ro.observe(canvas);
    }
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
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", syncLoop);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", syncLoop);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="block h-full w-full" />;
}

/** 04 — UI/UX Design: Clean stacked design planes (immediately visible, zero clipping) */
function UiLayersVisual() {
  const layers = [
    { label: "01 · Grid & Hierarchy", offset: "translate-y-7 translate-x-5", accent: false },
    { label: "02 · Interaction Flow", offset: "translate-y-0 translate-x-0", accent: false },
    { label: "03 · Visual Craft", offset: "-translate-y-7 -translate-x-5", accent: true },
  ];

  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center p-6 sm:p-10"
    >
      <div className="relative h-44 w-full max-w-[300px] sm:h-52 sm:max-w-[340px]">
        {layers.map((layer) => (
          <div
            key={layer.label}
            className={`absolute inset-0 flex flex-col justify-between rounded-xl border p-4 shadow-[0_18px_40px_rgba(0,0,0,0.55)] ${layer.offset} ${
              layer.accent ? "border-[#FF5B40]/80 bg-[#1B1312]" : "border-white/18 bg-[#121216]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-[0.1em] text-terracotta-text uppercase">
                {layer.label}
              </span>
              <span
                className={`size-2 rounded-full ${layer.accent ? "bg-[#FF3B1D]" : "bg-white/30"}`}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="h-8 rounded-xs border border-white/12 bg-white/[0.06]" />
              <div
                className={`col-span-2 h-8 rounded-xs border ${
                  layer.accent
                    ? "border-[#FF3B1D]/50 bg-[#FF3B1D]/18"
                    : "border-white/12 bg-white/[0.06]"
                }`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 05 — Digital Product Development: Crisp 2x2 shipping lifecycle grid */
function ProductBlocksVisual() {
  const blocks = [
    { step: "01", label: "Idea", desc: "Problem & goal" },
    { step: "02", label: "Prototype", desc: "Shape & flow" },
    { step: "03", label: "Build", desc: "Working code" },
    { step: "04", label: "Release", desc: "Real users" },
  ];

  return (
    <div aria-hidden="true" className="flex h-full w-full items-center justify-center p-5 sm:p-8">
      <div className="grid w-full max-w-md grid-cols-2 gap-3.5">
        {blocks.map((block, idx) => (
          <div
            key={block.label}
            className={`flex flex-col justify-between rounded-xl border p-4 sm:p-5 ${
              idx === 3 ? "border-[#FF5B40]/75 bg-[#FF3B1D]/16" : "border-white/14 bg-[#141418]"
            }`}
          >
            <span className="font-mono text-xs font-semibold text-terracotta-text tabular-nums">
              {block.step}
            </span>
            <div className="mt-4">
              <p className="font-display text-lg font-semibold text-[#F3F1EA] sm:text-xl">
                {block.label}
              </p>
              <p className="mt-0.5 text-xs text-[#A3A19B]">{block.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 06 — Modern Website Experiences: Balanced kinetic typographic ribbons */
function KineticTypeVisual() {
  const strips = ["FAST", "RESPONSIVE", "CONSIDERED", "CINEMATIC"];
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full flex-col justify-center gap-2.5 overflow-hidden px-4 py-6"
    >
      {strips.map((word, idx) => (
        <div
          key={word}
          className={`flex items-center justify-between border-y border-white/12 px-3 py-2 font-display text-[clamp(1.25rem,3vw,2.1rem)] font-bold tracking-[-0.03em] whitespace-nowrap ${
            idx === 2
              ? "border-[#FF3B1D]/55 bg-[#FF3B1D]/12 text-[#FF7B57]"
              : idx === 1
                ? "text-[#F3F1EA]/85"
                : "text-[#F3F1EA]/42"
          }`}
        >
          <span>{word}</span>
          <span className="font-mono text-[10px] tracking-[0.14em] text-white/70 uppercase">
            0{idx + 1}
          </span>
        </div>
      ))}
    </div>
  );
}

/** 07 — Technology Exploration: Razor-sharp SVG multi-axis orbital geometry */
function OrbitalVisual() {
  return (
    <div aria-hidden="true" className="flex h-full w-full items-center justify-center p-4 sm:p-6">
      <svg viewBox="0 0 320 260" className="h-full max-h-[260px] w-full max-w-[320px]">
        <defs>
          <radialGradient id="orbital-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF5B40" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FF3B1D" stopOpacity="0.1" />
          </radialGradient>
        </defs>
        <circle
          cx="160"
          cy="130"
          r="96"
          fill="none"
          stroke="rgba(243,241,234,0.12)"
          strokeDasharray="4 6"
        />
        <ellipse
          cx="160"
          cy="130"
          rx="126"
          ry="48"
          fill="none"
          stroke="rgba(243,241,234,0.42)"
          strokeWidth="1.5"
          transform="rotate(-22 160 130)"
        />
        <ellipse
          cx="160"
          cy="130"
          rx="120"
          ry="46"
          fill="none"
          stroke="#FF5B40"
          strokeWidth="1.6"
          transform="rotate(26 160 130)"
        />
        <circle cx="160" cy="130" r="34" fill="url(#orbital-core)" />
        <circle cx="160" cy="130" r="14" fill="#FF3B1D" stroke="#F3F1EA" strokeWidth="2" />
        <circle cx="56" cy="94" r="6" fill="#F3F1EA" />
        <circle cx="262" cy="168" r="6" fill="#FF8459" />
        <circle cx="195" cy="54" r="4.5" fill="#F3F1EA" />
      </svg>
    </div>
  );
}

/** 08 — Prompt Engineering: Crisp structured prompt architecture */
function PromptMorphVisual() {
  const tokens = ["Context", "Intent", "Constraint", "Structure", "Output"];

  return (
    <div aria-hidden="true" className="flex h-full w-full flex-col justify-center gap-3 p-5 sm:p-8">
      <div className="rounded-md border border-[#FF3B1D]/45 bg-[#161312] px-4 py-3 font-mono text-xs text-[#E4DFD6]">
        <span className="mr-2 font-bold text-terracotta-text">&gt;</span>
        turn a rough idea into a clean working system
      </div>
      <div className="space-y-2">
        {tokens.map((token, idx) => (
          <div
            key={token}
            className="flex items-center justify-between rounded-xs border-b border-white/14 px-2 py-1.5"
            style={{ marginLeft: `${idx * 12}px` }}
          >
            <span className="font-display text-sm font-semibold text-[#F3F1EA]">{token}</span>
            <span className="font-mono text-[11px] font-semibold text-terracotta-text tabular-nums">
              0{idx + 1}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 09 — AI-Assisted Workflows: High-contrast interconnected pipeline SVG */
function WorkflowVisual() {
  const nodes = [
    { x: 46, y: 110, label: "Spark", accent: false },
    { x: 180, y: 44, label: "Prototype", accent: false },
    { x: 180, y: 110, label: "AI Loop", accent: true },
    { x: 180, y: 176, label: "Debug", accent: false },
    { x: 314, y: 110, label: "Ship", accent: true },
  ];

  return (
    <div aria-hidden="true" className="flex h-full w-full items-center justify-center p-4 sm:p-8">
      <svg viewBox="0 0 360 220" className="h-full max-h-[240px] w-full max-w-md">
        <path
          d="M 46 110 C 105 110, 105 44, 180 44 S 255 110, 314 110"
          fill="none"
          stroke="#FF5B40"
          strokeWidth="2.4"
          className="animate-signal"
        />
        <path
          d="M 46 110 C 105 110, 105 176, 180 176 S 255 110, 314 110"
          fill="none"
          stroke="rgba(243,241,234,0.55)"
          strokeWidth="1.8"
          className="animate-signal"
        />
        <path d="M 46 110 L 314 110" fill="none" stroke="rgba(243,241,234,0.3)" strokeWidth="1.4" />

        {nodes.map((node, i) => (
          <g key={node.label}>
            {node.accent ? (
              <circle cx={node.x} cy={node.y} r="20" fill="rgba(255,59,29,0.18)" />
            ) : null}
            <circle
              cx={node.x}
              cy={node.y}
              r={i === 2 ? 12 : 9}
              fill="#141418"
              stroke={node.accent ? "#FF5B40" : "#F3F1EA"}
              strokeWidth="2"
            />
            <text
              x={node.x}
              y={node.y + (i === 1 ? -20 : 28)}
              textAnchor="middle"
              fill="#F3F1EA"
              fontSize="12"
              fontWeight="600"
              fontFamily="ui-monospace, monospace"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

/** Dispatches a bold, immediately visible bespoke visual for each of the 9 interests. */
export function InterestVisual({ index }: { index: number }) {
  switch (index) {
    case 0:
      return <NeuralNetworkVisual />;
    case 1:
      return <BrowserAssemblyVisual />;
    case 2:
      return <CreativeCodingVisual />;
    case 3:
      return <UiLayersVisual />;
    case 4:
      return <ProductBlocksVisual />;
    case 5:
      return <KineticTypeVisual />;
    case 6:
      return <OrbitalVisual />;
    case 7:
      return <PromptMorphVisual />;
    default:
      return <WorkflowVisual />;
  }
}
