import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import gsap from "gsap";

import crHome from "@/assets/cr-home.webp.asset.json";
import shotPortfolio from "@/assets/shot-oldportfolio.webp.asset.json";
import shotZaily from "@/assets/shot-zaily.webp.asset.json";
import portrait from "@/assets/zobayer-cutout.webp.asset.json";
import { educationEntry, profile, skillGroups } from "@/lib/content";
import { prefersReducedMotion, registerGsap, useSafeReducedMotion } from "@/lib/motion-helpers";
import { cn } from "@/lib/utils";
import { FloatingParticles } from "./Atmosphere";
import {
  GsapTextReveal,
  LightUpWords,
  LiquidTitle,
  ScrollRevealNumber,
  ScrollRevealText,
} from "./motion";
import { ResilientImage, Reveal, Serif } from "./primitives";

export { Interests } from "./InterestScenes";

/* ---------- Continuous Speed Marquee Ribbon ---------- */

export function SpeedMarquee({
  items = [
    "Creative Web Development",
    "UI/UX Design",
    "AI-Assisted Workflows",
    "Prompt Engineering",
    "Vibe Coding",
    "Digital Experiences",
  ],
}: {
  items?: string[];
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const repeated = [...items, ...items, ...items];

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track || prefersReducedMotion()) return;
    registerGsap();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        track,
        { xPercent: 0 },
        {
          xPercent: -14,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.45,
          },
        },
      );
    }, wrap);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="relative overflow-hidden border-y border-white/14 bg-[#111113] py-5 text-[#F3F1EA]/75 md:py-6"
    >
      <div ref={trackRef} className="will-change-transform">
        <div className="animate-marquee flex w-max items-center gap-12 whitespace-nowrap">
          {repeated.map((item, idx) => (
            <span key={`${item}-${idx}`} className="flex items-center gap-12">
              <span
                className={cn(
                  "text-2xl tracking-[-0.02em] md:text-3xl",
                  idx % 2 === 1
                    ? "font-serif text-terracotta-text italic"
                    : "font-display font-semibold",
                )}
              >
                {item}
              </span>
              <span className="size-1.5 rounded-full bg-[#FF4526]" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Editorial Introduction (flows smoothly out of Hero) ---------- */

export function Intro() {
  return (
    <section
      id="intro"
      data-surface-tone="dark"
      className="relative bg-[#08080A] py-20 text-foreground md:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="text-xs font-medium tracking-[0.14em] text-terracotta-text uppercase">
              Introduction
            </p>
            <LightUpWords
              text="I'm a student from Bogura who learns by building real things on the web, pairing clean interfaces with AI-assisted workflows to turn curiosity into working digital experiences."
              className="mt-5 font-display text-[clamp(1.6rem,3.6vw,2.75rem)] leading-[1.22] font-semibold tracking-[-0.025em] text-[#F3F1EA]"
            />
          </div>

          <Reveal delay={120} className="lg:col-span-4 lg:border-l lg:border-white/14 lg:pl-8">
            <div data-gsap-reveal data-gsap-delay="0.08">
              <p className="font-serif text-2xl leading-snug text-[#F3F1EA]/90 italic">
                &ldquo;{profile.secondary}&rdquo;
              </p>
              <p className="mt-3 font-mono text-[11px] tracking-[0.12em] text-[#BDB9B0] uppercase">
                {educationEntry.institution} · {educationEntry.expectedYear}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- EFFECT 03 — STACKED EDITORIAL CARDS (01 About Me) ---------- */

export function About() {
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const [activeCard, setActiveCard] = useState(0);

  const editorialCards = [
    {
      index: "01",
      tag: "Who I Am",
      title: "Curious by nature, based in Bogura",
      body: profile.about[0],
      image: portrait.url,
      imageAlt: "Portrait of Zobayer Hasan",
      objectPos: "object-top",
      meta: `${profile.location} · ${educationEntry.status}`,
      bg: "bg-[#EAE5DB]",
    },
    {
      index: "02",
      tag: "How I Learn",
      title: "Learning fastest by shipping real work",
      body: profile.about[1],
      image: shotZaily.url,
      imageAlt: "Zaily product website showcase",
      objectPos: "object-top",
      meta: "Web · Android · UI/UX · AI Workflows",
      bg: "bg-[#EFECE4]",
    },
    {
      index: "03",
      tag: "Craft & Honesty",
      title: "How it works and how it looks",
      body: profile.about[2],
      image: crHome.url,
      imageAlt: "ChatReverse Android archive interface",
      objectPos: "object-top",
      meta: "Independent builds · Honest progress",
      bg: "bg-[#F7F4ED]",
    },
    {
      index: "04",
      tag: "At a Glance",
      title: "Verified facts & direction",
      body: null,
      image: shotPortfolio.url,
      imageAlt: "Personal portfolio snapshot",
      objectPos: "object-top",
      meta: `Expected HSC ${educationEntry.expectedYear}`,
      bg: "bg-[#FFFFFF]",
    },
  ];

  // Native rAF sticky-stack depth physics (smooth, zero GSAP offset drift)
  useEffect(() => {
    let raf = 0;

    const updateStack = () => {
      raf = 0;
      const cards = cardRefs.current;
      const reduced = prefersReducedMotion();
      let current = 0;

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        if (!card) continue;
        const rect = card.getBoundingClientRect();
        const stickyTop = 84 + i * 24;

        const nextCard = cards[i + 1];
        let buried = 0;
        if (nextCard) {
          const nextRect = nextCard.getBoundingClientRect();
          const overlapStart = stickyTop + rect.height * 0.88;
          const overlapEnd = stickyTop + 36;
          buried = Math.max(
            0,
            Math.min(1, (overlapStart - nextRect.top) / Math.max(1, overlapStart - overlapEnd)),
          );
        }

        if (!reduced) {
          const scale = 1 - buried * 0.048;
          card.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(3)})`;
        } else {
          card.style.transform = "none";
        }

        if (rect.top <= stickyTop + 120) {
          current = i;
        }
      }

      setActiveCard(current);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateStack);
    };

    updateStack();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const scrollToCard = (idx: number) => {
    const el = cardRefs.current[idx];
    if (!el || typeof window === "undefined") return;
    setActiveCard(idx);
    const stickyTop = 84 + idx * 24;
    const rect = el.getBoundingClientRect();
    const targetY = Math.max(0, window.scrollY + rect.top - stickyTop);
    window.scrollTo({
      top: targetY,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="about"
      data-surface-tone="paper"
      aria-label="About Me — Stacked Editorial Cards"
      className="relative bg-paper py-20 text-paper-ink md:py-32"
    >
      <FloatingParticles count={12} tone="paper" className="opacity-35" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 md:px-10">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left sticky editorial heading */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.14em] text-terracotta-ink uppercase tabular-nums">
              <ScrollRevealNumber>01.</ScrollRevealNumber>
              <span className="h-px w-8 bg-paper-line" aria-hidden="true" />
              <span className="text-paper-muted">About me · Editorial Stack</span>
            </p>

            <h2 className="type-depth-paper mt-5 font-display text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">
              <GsapTextReveal text="Curious by nature." />{" "}
              <Serif className="font-normal">
                <LiquidTitle text="Building" tone="paper" glitch={false} />
              </Serif>{" "}
              <GsapTextReveal text="to understand." delay={0.1} />
            </h2>

            <Reveal delay={90} className="mt-8 border-t border-paper-line pt-6">
              <p className="text-sm leading-relaxed text-paper-muted">
                Currently studying in the {educationEntry.group} at {educationEntry.institution}{" "}
                (expected HSC {educationEntry.expectedYear}), spending free hours exploring web
                development, UI/UX, and creative coding.
              </p>

              {/* Interactive Story Stack progress + quick-jump controls */}
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {editorialCards.map((card, idx) => {
                  const selected = idx === activeCard;
                  return (
                    <button
                      key={card.index}
                      type="button"
                      onClick={() => scrollToCard(idx)}
                      aria-current={selected ? "step" : undefined}
                      className={cn(
                        "rounded-sm border px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.06em] uppercase tabular-nums transition-all duration-200",
                        selected
                          ? "border-terracotta-ink bg-terracotta-ink text-paper shadow-sm"
                          : "border-paper-line bg-paper text-paper-muted hover:border-paper-ink/40 hover:text-paper-ink",
                      )}
                    >
                      {card.index} · {card.tag}
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 font-mono text-[11px] tracking-[0.1em] text-terracotta-ink uppercase">
                Scroll to stack story cards · {String(activeCard + 1).padStart(2, "0")} /{" "}
                {String(editorialCards.length).padStart(2, "0")}
              </p>
            </Reveal>
          </div>

          {/* Right: True physical overlapping Stacked Editorial Cards */}
          <div className="relative flex flex-col gap-12 pb-16 sm:gap-16 sm:pb-24 lg:col-span-7 lg:gap-20 lg:pb-28">
            {editorialCards.map((card, idx) => {
              const isCurrent = idx === activeCard;
              return (
                <article
                  key={card.index}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  data-stacked-card
                  style={{
                    top: `calc(5rem + ${idx * 1.6}rem)`,
                    transformOrigin: "50% 0%",
                    zIndex: idx + 1,
                  }}
                  className={cn(
                    "card-side-glow-paper sticky rounded-2xl border p-5 transition-[border-color,box-shadow] duration-300 will-change-transform sm:p-7 md:p-8",
                    card.bg,
                    isCurrent ? "border-terracotta-ink/55" : "border-paper-ink/15",
                  )}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-paper-line pb-3 text-[11px]">
                    <span className="font-mono font-semibold tracking-[0.12em] text-terracotta-ink uppercase tabular-nums">
                      {card.index} · {card.tag}
                    </span>
                    <span className="truncate font-mono text-[10px] text-paper-muted">
                      {card.meta}
                    </span>
                  </div>

                  <div className="mt-5 grid items-center gap-5 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <div className="overflow-hidden rounded-xl border border-paper-ink/10 bg-[#08080A]">
                        <ResilientImage
                          src={card.image}
                          alt={card.imageAlt}
                          fallbackTitle={card.title}
                          width={640}
                          height={480}
                          loading="lazy"
                          decoding="async"
                          className={cn(
                            "block aspect-[4/3] w-full object-cover",
                            card.objectPos,
                            idx === 0 && "bg-[#111113] object-contain pt-2",
                          )}
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-7">
                      <h3 className="font-display text-xl leading-[1.15] font-semibold tracking-[-0.025em] text-paper-ink sm:text-2xl">
                        {card.title}
                      </h3>

                      {card.body ? (
                        <p className="mt-3 text-sm leading-[1.68] text-paper-ink/82 sm:text-[15px]">
                          {card.body}
                        </p>
                      ) : (
                        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                          {profile.facts.map((fact) => (
                            <div key={fact.label} className="border-t border-paper-line pt-2.5">
                              <dt className="text-[10px] font-semibold tracking-[0.1em] text-terracotta-ink uppercase">
                                {fact.label}
                              </dt>
                              <dd className="mt-0.5 text-xs font-medium text-paper-ink sm:text-sm">
                                {fact.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 04 Skills & Technologies (NO Fake Percentages) ---------- */

export function Skills() {
  const [activeId, setActiveId] = useState<string>(skillGroups[0].id);
  const current = skillGroups.find((g) => g.id === activeId) ?? skillGroups[0];
  const reduced = useSafeReducedMotion();

  return (
    <section
      id="skills"
      data-surface-tone="paper"
      className="relative bg-paper py-20 text-paper-ink md:py-32"
    >
      <FloatingParticles count={14} tone="paper" className="opacity-35" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 md:px-10">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6 border-b border-paper-line pb-7">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.14em] text-terracotta-ink uppercase tabular-nums">
              <ScrollRevealNumber>04.</ScrollRevealNumber>
              <span className="h-px w-8 bg-paper-line" aria-hidden="true" />
              <span className="text-paper-muted">Skills &amp; technologies</span>
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.2rem,4.8vw,3.85rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">
              <GsapTextReveal text="A toolkit shaped by" />{" "}
              <Serif className="font-normal">
                <LiquidTitle text="shipping" tone="paper" glitch={false} />
              </Serif>
              .
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-paper-muted">
            Practical tools and AI-assisted workflows I use in real builds. No invented percentages
            or expertise claims.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-1 border-b border-paper-line lg:col-span-5" role="tablist">
            {skillGroups.map((group, idx) => {
              const selected = group.id === activeId;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(group.id)}
                  onMouseEnter={() => setActiveId(group.id)}
                  className={cn(
                    "flex w-full items-baseline gap-4 border-t border-paper-line py-5 text-left transition-all duration-200",
                    selected
                      ? "translate-x-2 text-paper-ink"
                      : "text-paper-muted hover:text-paper-ink",
                  )}
                >
                  <span
                    className={cn(
                      "font-serif text-3xl italic tabular-nums",
                      selected ? "text-terracotta-ink" : "text-paper-ink/25",
                    )}
                  >
                    0{idx + 1}
                  </span>
                  <span>
                    <span className="block font-display text-xl font-semibold tracking-[-0.02em] sm:text-2xl">
                      {group.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-paper-muted">{group.note}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <motion.div
              key={current.id}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="glass-panel-paper card-side-glow-paper rounded-sm p-6 sm:p-10"
            >
              <p className="font-mono text-xs tracking-[0.12em] text-terracotta-ink uppercase">
                {current.title}
              </p>

              <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-5">
                {current.skills.map((skill, sIdx) => (
                  <li
                    key={skill}
                    className={cn(
                      "border-b border-paper-line pb-2 text-[clamp(1.35rem,2.9vw,2.2rem)] leading-tight text-paper-ink",
                      sIdx % 2 === 1
                        ? "font-serif font-medium italic"
                        : "font-display font-semibold tracking-[-0.02em]",
                    )}
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </motion.div>

            <p className="mt-5 text-xs text-paper-muted">
              Focus areas: HTML · CSS · JavaScript · PHP · UI/UX · AI Tools · Prompt Engineering ·
              Vibe Coding
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 06 Education (Bogura Government College · Science · HSC 2027) ---------- */

export function Education() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;
    if (!section || !content || prefersReducedMotion()) return;
    registerGsap();

    // Subtle crisp parallax only (zero dark shade or blur) as the scalloped footer rises over Education
    const ctx = gsap.context(() => {
      gsap.to(content, {
        scale: 0.975,
        y: 22,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "bottom 96%",
          end: "bottom 18%",
          scrub: 0.45,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="education"
      ref={sectionRef}
      data-surface-tone="paper"
      className="relative z-0 overflow-hidden bg-paper pt-20 pb-36 text-paper-ink md:pt-32 md:pb-52"
    >
      <FloatingParticles count={12} tone="paper" className="opacity-35" />

      <div
        ref={contentRef}
        className="relative z-10 mx-auto max-w-6xl px-5 will-change-transform md:px-10"
      >
        <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.14em] text-terracotta-ink uppercase tabular-nums">
          <ScrollRevealNumber>06.</ScrollRevealNumber>
          <span className="h-px w-8 bg-paper-line" aria-hidden="true" />
          <span className="text-paper-muted">Education</span>
        </div>

        <div className="mt-8 grid items-end gap-10 border-y border-paper-line py-12 lg:grid-cols-12">
          <ScrollRevealText className="lg:col-span-8">
            <h2 className="font-display text-[clamp(2.2rem,5vw,4.2rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance text-paper-ink">
              <GsapTextReveal text={educationEntry.qualification} />
            </h2>

            <p className="mt-4 font-serif text-3xl text-terracotta-ink italic sm:text-4xl">
              {educationEntry.institution}
            </p>
          </ScrollRevealText>

          <ScrollRevealText
            delay={0.08}
            className="space-y-5 lg:col-span-4 lg:border-l lg:border-paper-line lg:pl-8"
          >
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-paper-muted uppercase">
                Academic Group
              </p>
              <p className="mt-1 font-display text-lg font-semibold tracking-[-0.015em] text-paper-ink">
                {educationEntry.group}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-paper-muted uppercase">
                Status &amp; Expected Year
              </p>
              <p className="mt-1 font-display text-lg font-semibold tracking-[-0.015em] text-terracotta-ink tabular-nums">
                {educationEntry.status} ·{" "}
                <ScrollRevealNumber>{educationEntry.expectedYear}</ScrollRevealNumber>
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-paper-muted uppercase">
                Location
              </p>
              <p className="mt-1 text-sm font-medium text-paper-ink">{educationEntry.place}</p>
            </div>
          </ScrollRevealText>
        </div>

        <ScrollRevealText delay={0.12}>
          <p className="mt-8 max-w-2xl text-sm leading-relaxed text-paper-muted sm:text-base">
            {educationEntry.note}
          </p>
        </ScrollRevealText>
      </div>
    </section>
  );
}
