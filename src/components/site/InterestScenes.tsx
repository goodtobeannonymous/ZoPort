import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Lenis from "lenis";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { interests } from "@/lib/content";
import { prefersReducedMotion, useSafeReducedMotion } from "@/lib/motion-helpers";
import { cn } from "@/lib/utils";
import { InterestVisual } from "./InterestVisuals";
import { GsapTextReveal, ScrollRevealNumber } from "./motion";
import { Serif } from "./primitives";

/**
 * Normal-Flow Editorial Showcase: "What keeps me curious."
 *
 * - Mobile/tablet (< lg): compact sticky visual preview pinned right below the top bar
 *   with Prev/Next controls and pop transitions so every tap or scroll change is
 *   immediately unmistakable right where the user is looking.
 * - Desktop (lg+): spacious 2-column layout with sticky right showcase panel.
 * - Hover adds subtle glow ONLY and NEVER overrides the active item.
 */
export function Interests() {
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const lockUntilRef = useRef(0);
  const [active, setActive] = useState(0);
  const reduced = useSafeReducedMotion();

  // Sync active topic naturally as visitor scrolls through the 9 curiosity rows
  useEffect(() => {
    const items = itemRefs.current.filter((el): el is HTMLLIElement => Boolean(el));
    if (items.length === 0 || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lockUntilRef.current) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = items.indexOf(entry.target as HTMLLIElement);
            if (idx >= 0) setActive(idx);
          }
        }
      },
      { rootMargin: "-42% 0px -42% 0px", threshold: 0.05 },
    );

    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const handleSelect = (idx: number, shouldScrollDesktop = true) => {
    const safeIdx = ((idx % interests.length) + interests.length) % interests.length;
    setActive(safeIdx);
    lockUntilRef.current = Date.now() + 650;
    const el = itemRefs.current[safeIdx];
    if (!shouldScrollDesktop || !el || typeof window === "undefined" || window.innerWidth < 1024) {
      return;
    }
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (lenis) {
      lenis.scrollTo(el, { offset: -220, duration: 0.7 });
    }
  };

  const current = interests[active] ?? interests[0]!;
  const progress = ((active + 1) / interests.length) * 100;

  return (
    <section
      id="interests"
      data-surface-tone="dark"
      aria-label="Interests and Creative Focus"
      className="relative bg-[#08080A] py-20 text-foreground md:py-28"
    >
      {/* Ambient coral lighting with subtle scroll-linked drift */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          data-scroll-parallax
          data-parallax-y="-42"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 58% 48% at 72% 45%, rgba(255,59,29,0.14) 0%, transparent 72%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 md:px-10">
        {/* Chapter Header */}
        <header className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-white/14 pb-5 md:mb-12">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.14em] text-terracotta-text uppercase tabular-nums">
              <ScrollRevealNumber>05.</ScrollRevealNumber>
              <span className="h-px w-8 bg-white/20" aria-hidden="true" />
              <span className="text-[#C4C0B8]">Creative Interests</span>
            </p>
            <h2 className="type-depth mt-2.5 font-display text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.04] font-semibold tracking-[-0.035em]">
              <GsapTextReveal text="What keeps me" />{" "}
              <Serif className="font-normal text-terracotta-text">curious</Serif>.
            </h2>
          </div>

          <div className="font-mono text-xs text-[#C8C4BC] tabular-nums">
            <span className="font-semibold text-terracotta-text">
              {String(active + 1).padStart(2, "0")}
            </span>{" "}
            / {String(interests.length).padStart(2, "0")}
          </div>
        </header>

        {/* Main 2-column layout: sticky top preview on mobile/tablet, sticky right panel on desktop */}
        <div className="grid items-start gap-5 lg:grid-cols-12 lg:gap-12">
          {/* Sticky visual showcase panel */}
          <div className="sticky top-[3.75rem] z-30 order-1 -mx-1 bg-[#08080A]/92 px-1 pb-2 backdrop-blur-md lg:top-24 lg:order-2 lg:col-span-6 lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:backdrop-blur-none xl:col-span-7">
            <div className="card-side-glow overflow-hidden rounded-2xl border border-[#FF5B40]/45 bg-[#101014]">
              <div className="relative h-[148px] w-full overflow-hidden border-b border-white/12 bg-[#0B0B0F] sm:h-[195px] lg:h-[380px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={reduced ? false : { opacity: 0.2, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.15, scale: 1.03 }}
                    transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <InterestVisual index={active} />
                  </motion.div>
                </AnimatePresence>

                <span className="absolute top-2.5 left-3 z-20 rounded-xs border border-[#FF5B40]/45 bg-[#08080A]/90 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-terracotta-text uppercase tabular-nums sm:top-3.5 sm:left-4 sm:px-2.5 sm:py-1">
                  0{active + 1} · {current.name}
                </span>

                {/* Mobile/tablet quick switch arrows right on the preview */}
                <div className="absolute right-2.5 bottom-2.5 z-20 flex items-center gap-1 lg:hidden">
                  <button
                    type="button"
                    aria-label="Previous interest"
                    onClick={() => handleSelect(active - 1, false)}
                    className="inline-flex size-7 items-center justify-center rounded-sm border border-white/25 bg-[#08080A]/90 text-[#F3F1EA] transition-colors hover:border-[#FF5B40]"
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next interest"
                    onClick={() => handleSelect(active + 1, false)}
                    className="inline-flex size-7 items-center justify-center rounded-sm border border-white/25 bg-[#08080A]/90 text-[#F3F1EA] transition-colors hover:border-[#FF5B40]"
                  >
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="p-3.5 sm:p-4 lg:p-6">
                <div aria-live="polite" className="min-h-[3.2rem] lg:min-h-[4.5rem]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.name}
                      initial={reduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: reduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <h3 className="font-display text-lg font-semibold tracking-[-0.025em] text-[#F3F1EA] sm:text-xl lg:text-2xl">
                        {current.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#D4D0C8] sm:text-[13px] lg:mt-2 lg:line-clamp-none lg:text-[15px]">
                        {current.body}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Progress rail */}
                <div className="mt-3 flex items-center gap-3 border-t border-white/12 pt-2.5 lg:mt-5 lg:pt-3.5">
                  <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/14">
                    <div
                      className={cn(
                        "h-full origin-left bg-gradient-to-r from-[#FF3B1D] via-[#FF8459] to-[#F3F1EA]",
                        !prefersReducedMotion() && "transition-[width] duration-300 ease-out",
                      )}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="shrink-0 font-mono text-[10px] font-medium tracking-[0.08em] text-[#BDB9B0] uppercase tabular-nums">
                    {String(active + 1).padStart(2, "0")} /{" "}
                    {String(interests.length).padStart(2, "0")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* All 9 interactive curiosity rows — hover glow ONLY, never overrides active */}
          <div className="order-2 pt-1 lg:order-1 lg:col-span-6 lg:pt-0 xl:col-span-5">
            <ul
              aria-label="Curiosity topics"
              className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 lg:gap-2.5"
            >
              {interests.map((interest, idx) => {
                const selected = idx === active;
                return (
                  <li
                    key={interest.name}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                  >
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSelect(idx)}
                      className={cn(
                        "glow-surface relative flex w-full items-start gap-3 overflow-hidden rounded-xl border p-3.5 text-left transition-all duration-200 sm:p-4",
                        selected
                          ? "card-side-glow border-[#FF5B40]/90 bg-[#181314]"
                          : "border-white/14 bg-[#0E0E12] hover:border-white/30",
                      )}
                    >
                      {selected ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-2.5 left-0 w-[3px] rounded-r-full bg-[#FF4526]"
                        />
                      ) : null}
                      <span
                        className={cn(
                          "mt-0.5 shrink-0 font-mono text-xs font-semibold tabular-nums transition-colors",
                          selected ? "text-terracotta-text" : "text-white/70",
                        )}
                      >
                        0{idx + 1}
                      </span>
                      <span className="min-w-0">
                        <span
                          className={cn(
                            "block font-display text-[15px] font-semibold tracking-[-0.02em] transition-colors sm:text-base lg:text-lg",
                            selected ? "text-[#F3F1EA]" : "text-[#C8C4BC]",
                          )}
                        >
                          {interest.name}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-[#C4C0B8] sm:text-[13px]">
                          {interest.body}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Single-topic export preserved for unit tests. */
export function InterestTopicScene({
  index,
}: {
  index: number;
  onPrev?: () => void;
  onNext?: () => void;
  onSelectTopic?: (idx: number) => void;
}) {
  const topic = interests[index] ?? interests[0];
  return (
    <section aria-label={`Interest ${index + 1}: ${topic.name}`}>
      <h3>{topic.name}</h3>
      <p>{topic.body}</p>
    </section>
  );
}
