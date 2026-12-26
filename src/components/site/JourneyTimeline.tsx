import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { ChevronDown, ChevronUp } from "lucide-react";

import { journey } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/motion-helpers";
import { cn } from "@/lib/utils";
import { GsapTextReveal, ScrollRevealNumber } from "./motion";
import { Serif } from "./primitives";

/**
 * Cinema Rack-Focus Development Journey (Section 4).
 *
 * Bulletproof native scroll tracking (immune to Lenis/iframe/offsetParent drift):
 * - A sticky viewport stage keeps ALL 6 milestones lined up beside one glowing vertical line.
 * - As you scroll down, the luminous coral line glides downward continuously (01 -> 06).
 * - The CURRENT milestone pops forward in a crisp, sharp elevated focus card
 *   (bigger, crystal-clear, bright #F3F1EA text, glowing coral node & full description).
 * - Other milestones softly scale down & subtly blur (remaining readable, never washed out).
 * - Clicking any milestone OR Prev/Next buttons calculates exact document Y via
 *   getBoundingClientRect().top + window.scrollY and immediately snaps focus smoothly.
 */
export function Journey() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressLineRef = useRef<HTMLDivElement | null>(null);
  const travelOrbRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<Array<HTMLLIElement | null>>([]);
  const nodeRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const topProgressRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(0);
  const lockUntilRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const applyFocus = useCallback((rawP: number, forcedIdx?: number) => {
    const total = journey.length;
    const p = Math.max(0, Math.min(1, rawP));
    const focusPos = forcedIdx !== undefined ? forcedIdx : p * (total - 1);
    const linePct = (focusPos / Math.max(1, total - 1)) * 100;

    if (progressLineRef.current) {
      progressLineRef.current.style.transform = `scaleY(${Math.max(0.03, focusPos / Math.max(1, total - 1)).toFixed(4)})`;
    }
    if (travelOrbRef.current) {
      travelOrbRef.current.style.top = `${linePct.toFixed(2)}%`;
    }
    if (topProgressRef.current) {
      topProgressRef.current.style.transform = `scaleX(${Math.max(0.08, (focusPos + 1) / total).toFixed(4)})`;
    }

    const reduced = prefersReducedMotion();

    rowRefs.current.forEach((row, idx) => {
      if (!row) return;
      const dist = Math.abs(idx - focusPos);
      const focusAmount = Math.max(0, 1 - Math.min(1, dist));

      if (reduced) {
        row.style.transform = "scale(1)";
        row.style.opacity = focusAmount > 0.5 ? "1" : "0.78";
        row.style.filter = "none";
      } else {
        // Active card grows crisp & prominent; others shrink gently & softly blur (still readable!)
        const scale = 0.92 + focusAmount * 0.11; // 0.92 -> 1.03
        const opacity = Math.max(0.5, 1 - dist * 0.2);
        const blurPx = dist < 0.22 ? 0 : Math.min(2.6, (dist - 0.22) * 1.45);
        row.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(3)})`;
        row.style.opacity = opacity.toFixed(3);
        row.style.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : "none";
      }
      row.style.zIndex = focusAmount > 0.5 ? "20" : "2";

      const node = nodeRefs.current[idx];
      if (node) {
        const isReached = idx <= focusPos + 0.15;
        const isCurrent = focusAmount > 0.52;
        node.style.transform = `scale(${(isCurrent ? 1.35 : isReached ? 1.06 : 0.88).toFixed(2)})`;
        node.style.backgroundColor = isCurrent ? "#FF4526" : isReached ? "#FF8A65" : "#3B3B44";
        node.style.boxShadow = isCurrent
          ? "0 0 0 6px rgba(255,69,38,0.28), 0 0 22px rgba(255,69,38,0.85)"
          : isReached
            ? "0 0 10px rgba(255,120,92,0.45)"
            : "none";
      }
    });

    const nextIdx = forcedIdx !== undefined ? forcedIdx : Math.min(total - 1, Math.round(focusPos));
    if (nextIdx !== activeRef.current) {
      activeRef.current = nextIdx;
      setActiveIndex(nextIdx);
    }
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let raf = 0;

    const updateFromScroll = () => {
      raf = 0;
      if (Date.now() < lockUntilRef.current) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const rawP = -rect.top / scrollable;
      applyFocus(rawP);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateFromScroll);
    };

    // Initial sync
    applyFocus(0);
    updateFromScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [applyFocus]);

  const jumpToMilestone = (idx: number) => {
    const total = journey.length;
    const safeIdx = Math.max(0, Math.min(total - 1, idx));

    // Immediately show crisp popup focus on the clicked milestone
    activeRef.current = safeIdx;
    setActiveIndex(safeIdx);
    lockUntilRef.current = Date.now() + 720;
    applyFocus(safeIdx / Math.max(1, total - 1), safeIdx);

    const track = trackRef.current;
    if (!track || typeof window === "undefined") return;
    const rect = track.getBoundingClientRect();
    const trackTopDoc = rect.top + window.scrollY;
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    const targetY = trackTopDoc + (safeIdx / Math.max(1, total - 1)) * scrollable;

    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 0.65 });
    } else {
      window.scrollTo({
        top: targetY,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    }
  };

  return (
    <section
      id="journey"
      data-surface-tone="dark"
      aria-label="Development Journey"
      className="relative bg-[#08080A] text-foreground"
    >
      {/* Calibrated scroll track driving continuous focus-pull down the spine */}
      <div ref={trackRef} className="relative h-[275vh] sm:h-[300vh] lg:h-[325vh]">
        <div className="sticky top-0 flex min-h-[100dvh] w-full flex-col justify-center overflow-y-auto px-4 pt-16 pb-6 sm:px-6 sm:py-14 md:px-10">
          {/* Ambient radial glow centered softly */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 56% 42% at 50% 50%, rgba(255,69,38,0.13) 0%, transparent 72%)",
            }}
          />

          <div className="relative z-10 mx-auto w-full max-w-5xl">
            {/* Compact high-contrast header with Prev / Next popup controls */}
            <header className="mb-3.5 flex flex-wrap items-end justify-between gap-2.5 border-b border-white/16 pb-3 sm:mb-7 sm:gap-3 sm:pb-3.5">
              <div>
                <p className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-terracotta-text uppercase tabular-nums sm:text-xs">
                  <ScrollRevealNumber>03.</ScrollRevealNumber>
                  <span className="h-px w-6 bg-white/28 sm:w-8" aria-hidden="true" />
                  <span className="text-[#C8C4BC]">Development Journey</span>
                </p>
                <h2 className="type-depth mt-1 font-display text-[clamp(1.45rem,3.8vw,2.9rem)] leading-[1.04] font-semibold tracking-[-0.03em] text-[#F3F1EA]">
                  <GsapTextReveal text="Learning, one" />{" "}
                  <Serif className="font-normal text-terracotta-text">build</Serif>{" "}
                  <GsapTextReveal text="at a time." delay={0.1} />
                </h2>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-semibold text-[#E8E4DC] tabular-nums">
                  <span className="text-terracotta-text">
                    {String(activeIndex + 1).padStart(2, "0")}
                  </span>{" "}
                  / {String(journey.length).padStart(2, "0")}
                </span>

                <div className="h-[3px] w-14 overflow-hidden rounded-full bg-white/16 sm:w-24">
                  <div
                    ref={topProgressRef}
                    className="h-full w-full origin-left bg-gradient-to-r from-[#FF4526] via-[#FF8A65] to-[#F3F1EA]"
                    style={{ transform: "scaleX(0.16)" }}
                  />
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous milestone"
                    disabled={activeIndex === 0}
                    onClick={() => jumpToMilestone(activeIndex - 1)}
                    className="inline-flex size-8 items-center justify-center rounded-sm border border-white/22 bg-[#141418] text-[#F3F1EA] transition-colors hover:border-[#FF5B40] disabled:opacity-40"
                  >
                    <ChevronUp className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next milestone"
                    disabled={activeIndex === journey.length - 1}
                    onClick={() => jumpToMilestone(activeIndex + 1)}
                    className="inline-flex size-8 items-center justify-center rounded-sm border border-white/22 bg-[#141418] text-[#F3F1EA] transition-colors hover:border-[#FF5B40] disabled:opacity-40"
                  >
                    <ChevronDown className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </header>

            {/* Rack-Focus Vertical Spine with popup elevated active card */}
            <div className="relative py-1 sm:py-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-6 bottom-6 left-[17px] w-[2px] bg-white/18 sm:left-[158px] md:left-[186px]"
              >
                <div
                  ref={progressLineRef}
                  className="h-full w-full origin-top bg-gradient-to-b from-[#FF4526] via-[#FF8A65] to-[#F3F1EA]"
                  style={{
                    transform: "scaleY(0.03)",
                    boxShadow: "0 0 18px rgba(255,69,38,0.65)",
                  }}
                />
                <div
                  ref={travelOrbRef}
                  className="absolute left-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#08080A] bg-[#FFF7EE]"
                  style={{
                    top: "0%",
                    boxShadow: "0 0 0 5px rgba(255,69,38,0.3), 0 0 22px rgba(255,69,38,0.95)",
                  }}
                />
              </div>

              <ol aria-label="Journey stages" className="relative space-y-1.5 sm:space-y-3">
                {journey.map((step, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <li
                      key={step.title}
                      ref={(el) => {
                        rowRefs.current[idx] = el;
                      }}
                      className="relative grid grid-cols-[34px_minmax(0,1fr)] items-center gap-2.5 transition-[transform,opacity,filter] duration-300 ease-out will-change-transform sm:grid-cols-[140px_36px_minmax(0,1fr)] sm:gap-5 md:grid-cols-[166px_40px_minmax(0,1fr)] md:gap-6"
                      style={{
                        transformOrigin: "20% 50%",
                        transform: idx === 0 ? "scale(1.03)" : "scale(0.92)",
                        opacity: idx === 0 ? 1 : 0.56,
                        filter: idx === 0 ? "none" : "blur(1.6px)",
                      }}
                    >
                      {/* Date label (sm+ left of line) */}
                      <div className="hidden text-right sm:block">
                        <p
                          className={cn(
                            "font-mono text-[11px] font-semibold tracking-[0.14em] uppercase tabular-nums",
                            isActive ? "text-terracotta-text" : "text-[#B5B1A8]",
                          )}
                        >
                          0{idx + 1}
                        </p>
                        <p
                          className={cn(
                            "font-serif text-base leading-tight italic md:text-lg",
                            isActive ? "text-[#F3F1EA]" : "text-[#C8C4BC]",
                          )}
                        >
                          {step.when}
                        </p>
                      </div>

                      {/* Spine node dot */}
                      <div className="relative flex justify-center">
                        <span
                          ref={(el) => {
                            nodeRefs.current[idx] = el;
                          }}
                          aria-hidden="true"
                          className="relative z-10 block size-3 rounded-full border-2 border-[#08080A] bg-[#3B3B44] transition-transform duration-250"
                        />
                      </div>

                      {/* Elevated popup focus button card */}
                      <button
                        type="button"
                        onClick={() => jumpToMilestone(idx)}
                        aria-pressed={isActive}
                        className={cn(
                          "glow-surface group w-full rounded-xl border text-left transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[#FF5B40]",
                          isActive
                            ? "card-side-glow border-[#FF5B40]/90 bg-[#161418] px-3.5 py-2.5 sm:px-5 sm:py-4"
                            : "border-white/14 bg-[#0E0E12]/80 px-3 py-1.5 hover:border-white/30 hover:bg-[#141418] sm:px-4 sm:py-2.5",
                        )}
                      >
                        <span className="mb-0.5 flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.12em] text-terracotta-text uppercase sm:hidden">
                          <span>0{idx + 1}</span>
                          <span className="text-[#D4D0C8]">{step.when}</span>
                        </span>

                        <h3
                          className={cn(
                            "font-display leading-[1.15] font-semibold tracking-[-0.025em] transition-colors",
                            isActive
                              ? "text-[clamp(1.1rem,2.5vw,1.8rem)] text-[#F3F1EA]"
                              : "text-[clamp(0.95rem,1.8vw,1.25rem)] text-[#DCD8D0] group-hover:text-[#F3F1EA]",
                          )}
                        >
                          {step.title}
                        </h3>

                        {isActive ? (
                          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#E2DED6] sm:mt-1.5 sm:text-sm md:text-[15px]">
                            {step.body}
                          </p>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <p className="mt-3.5 font-mono text-[10px] tracking-[0.1em] text-[#BDB9B0] uppercase sm:mt-5 sm:text-[11px]">
              Scroll to move the glowing line · Click any milestone or arrow to focus
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Single milestone export preserved for component unit tests.
 */
export function JourneyMilestoneScene({
  index,
}: {
  index: number;
  direction?: 1 | -1;
  onSelectMilestone?: (idx: number) => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const step = journey[index] ?? journey[0];
  return (
    <section aria-label={`Milestone ${index + 1}: ${step.title}`} className="p-8">
      <p>{step.when}</p>
      <h3>{step.title}</h3>
      <p>{step.body}</p>
    </section>
  );
}
