import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { prefersReducedMotion, registerGsap, useSafeReducedMotion } from "@/lib/motion-helpers";

/**
 * Controlled, silky Lenis smooth scrolling synchronized with GSAP ScrollTrigger.
 * Also handles in-page anchor links smoothly. Disabled under prefers-reduced-motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) return;
    registerGsap();

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.3,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const onAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest("a[href^='#']");
      if (!target) return;
      const hash = target.getAttribute("href");
      if (!hash || hash === "#") return;
      const dest = document.querySelector(hash);
      if (!dest) return;
      e.preventDefault();
      lenis.scrollTo(dest as HTMLElement, { offset: -76, duration: 1.05 });
    };

    document.addEventListener("click", onAnchorClick);

    // Expose a minimal helper for back-to-top and smooth programmatic jumps
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    return () => {
      document.removeEventListener("click", onAnchorClick);
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);

  return null;
}

/**
 * Smoothly scrolls to top using Lenis when available, falling back to native scroll.
 */
export function scrollPageToTop() {
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis) {
    lenis.scrollTo(0, { duration: 1.15 });
    return;
  }
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
}

/**
 * Refined GPU-accelerated ambient mouse glow + localized .glow-surface pointer lighting.
 * Uses pure requestAnimationFrame lerp (zero React re-renders per mouse frame),
 * matches warm coral / burnt orange / warm white palette, and disables cleanly on touch devices.
 */
export function MouseAmbientGlow() {
  const reduced = useSafeReducedMotion();
  const [mounted, setMounted] = useState(false);
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
    if (reduced || typeof window === "undefined") return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches) return;

    const el = glowRef.current;
    if (!el) return;

    let targetX = -500;
    let targetY = -500;
    let curX = -500;
    let curY = -500;
    let active = false;
    let raf = 0;

    const render = () => {
      raf = 0;
      if (!active) return;

      curX += (targetX - curX) * 0.14;
      curY += (targetY - curY) * 0.14;
      el.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = "1";

      if (Math.abs(targetX - curX) > 0.35 || Math.abs(targetY - curY) > 0.35) {
        raf = requestAnimationFrame(render);
      }
    };

    const startLoop = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!active) {
        curX = e.clientX;
        curY = e.clientY;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      active = true;
      startLoop();

      // Update localized hover glow coords on nearest .glow-surface or .card-side-glow element
      const surface = (e.target as HTMLElement | null)?.closest(
        ".glow-surface, .card-side-glow, .card-side-glow-paper",
      ) as HTMLElement | null;
      if (surface) {
        const rect = surface.getBoundingClientRect();
        surface.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(0)}px`);
        surface.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(0)}px`);
      }
    };

    const onLeave = () => {
      active = false;
      el.style.opacity = "0";
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced]);

  if (!mounted || reduced) return null;

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed top-0 left-0 z-[14] size-[440px] rounded-full opacity-0 transition-opacity duration-500 will-change-transform"
      style={{
        background:
          "radial-gradient(circle, rgba(255,91,64,0.13) 0%, rgba(255,59,29,0.06) 32%, rgba(243,241,234,0.025) 54%, transparent 72%)",
      }}
    />
  );
}

/**
 * Fluid desktop cursor ring + terracotta center dot that morphs over interactive targets.
 * Activates dynamically on the first real mouse move so iframe/hybrid devices always see it.
 */
export function CursorRing() {
  const reduced = useSafeReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [pressed, setPressed] = useState(false);

  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);
  const x = useSpring(rawX, { stiffness: 320, damping: 28, mass: 0.32 });
  const y = useSpring(rawY, { stiffness: 320, damping: 28, mass: 0.32 });
  const dotX = useSpring(rawX, { stiffness: 900, damping: 40, mass: 0.14 });
  const dotY = useSpring(rawY, { stiffness: 900, damping: 40, mass: 0.14 });

  useEffect(() => {
    setMounted(true);
    if (reduced) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest("[data-cursor-label]") as HTMLElement | null;
      const interactive = target?.closest(
        "a, button, input, textarea, select, [data-cursor='interactive']",
      );
      setActive(Boolean(interactive));
      setLabel(cursorEl?.dataset["cursorLabel"] ?? null);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") setPressed(true);
    };
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [rawX, rawY, reduced]);

  if (!mounted || reduced) return null;

  const ringSize = label ? 80 : active ? 48 : 30;

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="no-print pointer-events-none fixed top-0 left-0 z-[90] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-[width,height,border-color,background-color,opacity] duration-200"
        style={{
          x,
          y,
          opacity: visible ? 1 : 0,
          width: ringSize,
          height: ringSize,
          scale: pressed ? 0.84 : 1,
          borderColor: active || label ? "#FF3B1D" : "rgba(243, 241, 234, 0.55)",
          backgroundColor: label
            ? "rgba(255, 59, 29, 0.94)"
            : active
              ? "rgba(255, 59, 29, 0.14)"
              : "rgba(255, 59, 29, 0.03)",
          boxShadow: active || label ? "0 0 28px rgba(255, 59, 29, 0.3)" : "none",
        }}
      >
        {label ? (
          <span className="font-mono text-[10px] font-semibold tracking-wider text-[#08080A] uppercase">
            {label}
          </span>
        ) : null}
      </motion.div>
      <motion.div
        aria-hidden="true"
        className="no-print pointer-events-none fixed top-0 left-0 z-[91] size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-terracotta transition-opacity duration-150"
        style={{
          x: dotX,
          y: dotY,
          opacity: visible && !label ? 1 : 0,
          boxShadow: "0 0 12px rgba(255, 59, 29, 0.75)",
        }}
      />
    </>
  );
}

/**
 * Magnetic attraction wrapper reacting to real mouse movement.
 */
export function Magnetic({
  children,
  className,
  strength = 0.25,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useSafeReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.32 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.32 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      {...(reduced ? {} : { style: { x: springX, y: springY } })}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...(className !== undefined ? { className } : {})}
    >
      {children}
    </motion.div>
  );
}

/**
 * Controlled 3D perspective tilt frame reacting to mouse movement.
 */
export function TiltFrame({
  children,
  className,
  maxTilt = 5,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useSafeReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 190, damping: 22 });
  const rotateY = useSpring(ry, { stiffness: 190, damping: 22 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rx.set(-py * maxTilt * 2);
    ry.set(px * maxTilt * 2);
  };

  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <div style={{ perspective: 1200 }} className={className}>
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        {...(reduced ? {} : { style: { rotateX, rotateY, transformStyle: "preserve-3d" } })}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Real numerical odometer triggered once when entering the viewport.
 */
export function OdometerNumber({
  value,
  padZero = false,
  className,
}: {
  value: number;
  padZero?: boolean;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      setDisplay(value);
      return;
    }

    let triggered = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !triggered) {
            triggered = true;
            const obj = { current: 0 };
            gsap.to(obj, {
              current: value,
              duration: 1.0,
              ease: "power3.out",
              onUpdate: () => setDisplay(Math.round(obj.current)),
            });
            observer.disconnect();
          }
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  const formatted = padZero && display < 10 ? `0${display}` : String(display);
  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {formatted}
    </span>
  );
}

/**
 * Smooth character-by-character entrance reveal for oversized display headlines.
 */
export function SplitChars({
  text,
  className = "",
  charClassName = "",
  delay = 0,
  stagger = 0.036,
}: {
  text: string;
  className?: string;
  charClassName?: string;
  delay?: number;
  stagger?: number;
}) {
  const reduced = useSafeReducedMotion();
  const chars = Array.from(text);

  return (
    <span className={`inline-block ${className}`} aria-label={text}>
      {chars.map((char, index) => (
        <span
          key={`${char}-${index}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom"
        >
          <motion.span
            className={`inline-block ${charClassName}`}
            initial={reduced ? false : { y: "105%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{
              duration: reduced ? 0 : 0.78,
              delay: reduced ? 0 : delay + index * stagger,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/**
 * Interactive Text Pressure heading: letters subtly flex and lift on mouse proximity.
 */
export function TextPressure({
  text,
  className = "",
  charClassName = "",
}: {
  text: string;
  className?: string;
  charClassName?: string;
}) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const chars = Array.from(text);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion()) return;

    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-pressure-char]"));
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        for (const span of spans) {
          const rect = span.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
          const factor = Math.max(0, 1 - dist / 260);
          const scaleY = 1 + factor * 0.14;
          const scaleX = 1 + factor * 0.03;
          const lift = -factor * 10;
          span.style.transform = `translate3d(0, ${lift.toFixed(1)}px, 0) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
        }
      });
    };

    const onReset = () => {
      for (const span of spans) {
        span.style.transform = "translate3d(0, 0, 0) scale(1, 1)";
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onReset);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onReset);
    };
  }, []);

  return (
    <span ref={containerRef} className={`inline-block ${className}`} aria-label={text}>
      {chars.map((char, idx) => (
        <span
          key={`${char}-${idx}`}
          data-pressure-char
          aria-hidden="true"
          className={`inline-block origin-bottom transition-transform duration-200 ease-out ${charClassName}`}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}

/**
 * Subtle Text Scramble micro-interaction on hover for nav links and labels.
 */
export function TextScramble({ text, className = "" }: { text: string; className?: string }) {
  const [display, setDisplay] = useState(text);
  const frameRef = useRef<number | undefined>(undefined);
  const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  const trigger = () => {
    if (prefersReducedMotion()) return;
    window.cancelAnimationFrame(frameRef.current ?? 0);
    let iteration = 0;

    const step = () => {
      setDisplay(
        text
          .split("")
          .map((char, idx) => {
            if (char === " " || idx < iteration) return text[idx] ?? char;
            return glyphs[Math.floor(Math.random() * glyphs.length)] ?? char;
          })
          .join(""),
      );
      iteration += 0.42;
      if (iteration < text.length) {
        frameRef.current = window.requestAnimationFrame(step);
      } else {
        setDisplay(text);
      }
    };
    frameRef.current = window.requestAnimationFrame(step);
  };

  useEffect(() => () => window.cancelAnimationFrame(frameRef.current ?? 0), []);

  return (
    <span className={className} onMouseEnter={trigger} onFocus={trigger}>
      {display}
    </span>
  );
}

/**
 * Scroll-scrubbed light-up words effect: text progressively illuminates word-by-word
 * smoothly as it flows through the viewport.
 */
export function LightUpWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    registerGsap();

    const ctx = gsap.context(() => {
      const spans = el.querySelectorAll("[data-light-word]");
      gsap.fromTo(
        spans,
        { opacity: 0.2 },
        {
          opacity: 1,
          stagger: 0.07,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            end: "bottom 58%",
            scrub: 0.65,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [text]);

  return (
    <p ref={ref} className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} data-light-word className="inline">
          {word}
          {idx < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}

/**
 * Continuous color-flowing display title with subtle chromatic accent echo.
 */
export function LiquidTitle({
  text,
  tone = "dark",
  glitch = true,
  className = "",
}: {
  text: string;
  tone?: "dark" | "paper";
  glitch?: boolean;
  className?: string;
}) {
  return (
    <span className={`relative inline-block ${className}`}>
      <span className={tone === "paper" ? "liquid-metal-paper" : "name-color-animated"}>
        {text}
      </span>
      {glitch && tone === "dark" ? (
        <>
          <span
            aria-hidden="true"
            className="glitch-layer-warm pointer-events-none absolute inset-0 select-none text-terracotta/55"
          >
            {text}
          </span>
          <span
            aria-hidden="true"
            className="glitch-layer-cool pointer-events-none absolute inset-0 select-none text-[#f3f1ea]/30"
          >
            {text}
          </span>
        </>
      ) : null}
    </span>
  );
}

/**
 * Scroll-triggered upward mask reveal for numbers (section indices, years, counters).
 * Plays smoothly once on entry, respecting prefers-reduced-motion.
 */
export function ScrollRevealNumber({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    registerGsap();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          delay,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [delay]);

  return (
    <span className="inline-block overflow-hidden align-bottom">
      <span ref={ref} className={`inline-block tabular-nums ${className}`}>
        {children}
      </span>
    </span>
  );
}

/**
 * Scroll-triggered smooth editorial mask/upward reveal for headings and supporting copy.
 */
export function ScrollRevealText({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    registerGsap();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          delay,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * GSAP ScrollTrigger masked word-by-word text reveal.
 * Safe across SSR, tests, and fast scrolling: words start visible if already above
 * the fold or under prefers-reduced-motion, and smoothly rise out of clip masks on scroll.
 */
export function GsapTextReveal({
  text,
  className = "",
  wordClassName = "",
  delay = 0,
  stagger = 0.045,
}: {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    registerGsap();

    const spans = el.querySelectorAll<HTMLSpanElement>("[data-gsap-word]");
    if (spans.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        spans,
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          delay,
          stagger,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay, stagger]);

  return (
    <span ref={ref} className={`inline ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, idx) => (
          <span key={`${word}-${idx}`}>
            <span className="inline-block overflow-hidden align-bottom">
              <span data-gsap-word className={`inline-block ${wordClassName}`}>
                {word}
              </span>
            </span>
            {idx < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * Site-wide subtle GSAP ScrollTrigger motion orchestrator:
 * - Drives `[data-gsap-reveal]` blocks with crisp upward/opacity reveals.
 * - Drives `[data-scroll-parallax]` elements with continuous vertical/horizontal scrubbed depth.
 * - Drives subtle scrubbed progress line updates across sections.
 */
export function GlobalScrollMotion() {
  useEffect(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) return;
    registerGsap();

    const ctx = gsap.context(() => {
      // 1. Scroll-driven text & content reveals
      const reveals = gsap.utils.toArray<HTMLElement>("[data-gsap-reveal]");
      reveals.forEach((el) => {
        const delay = Number(el.dataset["gsapDelay"] ?? "0");
        gsap.fromTo(
          el,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.76,
            delay,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });

      // 2. Continuous scrubbed parallax elements
      const parallaxEls = gsap.utils.toArray<HTMLElement>("[data-scroll-parallax]");
      parallaxEls.forEach((el) => {
        const yAmt = Number(el.dataset["parallaxY"] ?? "-36");
        const xAmt = Number(el.dataset["parallaxX"] ?? "0");
        gsap.fromTo(
          el,
          { y: -yAmt * 0.5, x: -xAmt * 0.5 },
          {
            y: yAmt * 0.5,
            x: xAmt * 0.5,
            ease: "none",
            scrollTrigger: {
              trigger: el.closest("section") ?? el,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          },
        );
      });
    });

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, []);

  return null;
}
