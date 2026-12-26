import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { ArrowUp, ArrowUpRight, Check, Copy, Send } from "lucide-react";
import { toast } from "sonner";

import { languages, navItems, profile, socials } from "@/lib/content";
import { prefersReducedMotion, registerGsap, useSafeReducedMotion } from "@/lib/motion-helpers";
import { cn } from "@/lib/utils";
import { FloatingParticles } from "./Atmosphere";
import {
  GsapTextReveal,
  LiquidTitle,
  Magnetic,
  ScrollRevealNumber,
  scrollPageToTop,
} from "./motion";
import { Logo, Reveal, Serif, SocialIcon } from "./primitives";

/**
 * Closing continuous finale: oversized liquid-metal headline, optimistic copy email,
 * smart-validated contact form (composes a clean mailto draft with zero fake backend),
 * magnetic social links, and a calm closing ZH monogram bar.
 */
const CLOUD_RIDGE_PATH =
  "M 0 12 A 105 95 0 0 1 112 68 A 42 40 0 0 1 182 82 A 36 34 0 0 1 244 80 A 102 92 0 0 1 430 102 A 46 44 0 0 1 508 92 A 72 70 0 0 1 642 94 A 38 36 0 0 1 704 82 A 115 106 0 0 1 916 58 A 40 36 0 0 1 980 56 A 92 86 0 0 1 1146 92 A 72 54 0 0 1 1266 108 A 66 62 0 0 1 1378 72 A 74 68 0 0 1 1440 26";

const CLOUD_FILL_PATH = `${CLOUD_RIDGE_PATH} L 1440 162 L 0 162 Z`;

export function FinaleScene({ onNavigate }: { onNavigate?: (anchor: string) => void }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cloudWrapRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [activeLang, setActiveLang] = useState(0);
  const reduced = useSafeReducedMotion();
  const currentLang = languages[activeLang] ?? languages[0]!;

  // Smooth GSAP scalloped cloud overlay rising over Education (zero dark scrim)
  useEffect(() => {
    const section = sectionRef.current;
    const cloudWrap = cloudWrapRef.current;
    const inner = innerRef.current;
    if (!section || !inner || prefersReducedMotion()) return;
    registerGsap();

    const ctx = gsap.context(() => {
      if (cloudWrap) {
        gsap.fromTo(
          cloudWrap,
          { y: 42, scaleY: 0.88 },
          {
            y: 0,
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 98%",
              end: "top 38%",
              scrub: 0.45,
            },
          },
        );
      }

      gsap.fromTo(
        inner,
        { y: 48, opacity: 0.82 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 95%",
            end: "top 32%",
            scrub: 0.5,
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      toast.success("Email address copied");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Couldn't copy. The address is " + profile.email);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMsg) {
      setError("Please fill in your name, email, and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError(null);
    const subject = encodeURIComponent(`Portfolio message from ${trimmedName}`);
    const body = encodeURIComponent(`${trimmedMsg}\n\n— ${trimmedName} (${trimmedEmail})`);
    setSent(true);
    toast.success("Opening your email client");
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    window.setTimeout(() => setSent(false), 3500);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      data-surface-tone="dark"
      aria-label="Contact and closing finale"
      className="relative z-20 -mt-12 bg-[#08080A] px-5 pt-10 pb-10 text-foreground sm:-mt-16 md:px-10 md:pt-14"
    >
      {/* Cloud-scalloped overlapping-circles top overlay rising over Education in coral-to-obsidian */}
      <div
        ref={cloudWrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-[74px] z-30 h-[76px] origin-bottom overflow-hidden sm:-top-[114px] sm:h-[116px] md:-top-[142px] md:h-[144px] lg:-top-[164px] lg:h-[166px]"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="block h-full w-full drop-shadow-[0_-14px_32px_rgba(255,69,38,0.22)]"
        >
          <defs>
            <linearGradient id="footer-cloud-fill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF7552" />
              <stop offset="22%" stopColor="#E0381C" />
              <stop offset="52%" stopColor="#5C160C" />
              <stop offset="82%" stopColor="#190B0B" />
              <stop offset="100%" stopColor="#08080A" />
            </linearGradient>
            <linearGradient id="footer-cloud-rim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF9675" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#FF5232" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FF9675" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <path d={CLOUD_FILL_PATH} fill="url(#footer-cloud-fill)" />
          <path
            d={CLOUD_RIDGE_PATH}
            fill="none"
            stroke="url(#footer-cloud-rim)"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Subtle clipped ambient backdrop layer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <FloatingParticles count={28} tone="dark" />
        <div
          className="absolute inset-x-0 bottom-0 h-[55vh]"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 50% 100%, rgba(192,96,64,0.2) 0%, rgba(192,96,64,0.04) 48%, transparent 78%)",
          }}
        />
      </div>

      <div ref={innerRef} className="relative z-10 mx-auto max-w-7xl pt-2 will-change-transform">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-xs font-medium tracking-[0.14em] text-terracotta-text uppercase tabular-nums">
            <ScrollRevealNumber>07</ScrollRevealNumber> · Contact
          </p>

          <h2 className="mt-4 font-display text-[clamp(2.4rem,6vw,4.8rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance">
            <LiquidTitle text="Have an idea?" tone="dark" glitch={false} />{" "}
            <span className="mt-1 block font-serif font-normal text-paper italic">
              <GsapTextReveal text="Let's make it real." delay={0.08} />
            </span>
          </h2>
        </motion.div>

        <div className="mt-14 grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Direct outreach + socials */}
          <div className="space-y-8 lg:col-span-5">
            <p className="max-w-md text-base leading-relaxed text-foreground/78">
              I&apos;m always open to talking about projects, ideas, and things worth building.
              Email is the best way to reach me.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Magnetic strength={0.2}>
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex min-h-11 min-w-0 items-center gap-2 rounded-sm bg-terracotta px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-terracotta-text"
                >
                  <span className="truncate">{profile.email}</span>
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                </a>
              </Magnetic>

              <button
                type="button"
                onClick={copyEmail}
                className="glass-panel inline-flex min-h-11 items-center gap-2 rounded-sm px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-terracotta hover:text-terracotta-text"
              >
                {copied ? (
                  <Check className="size-4 text-terracotta-text" aria-hidden="true" />
                ) : (
                  <Copy className="size-4" aria-hidden="true" />
                )}
                {copied ? "Copied" : "Copy email"}
              </button>
            </div>

            <ul className="grid gap-2.5 sm:grid-cols-2">
              {socials.map((social, idx) => (
                <motion.li
                  key={social.id}
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                >
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-2 border-b border-white/12 py-3 text-sm transition-colors hover:border-terracotta"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <SocialIcon id={social.id} className="size-4 text-terracotta-text" />
                      <span className="truncate font-medium text-foreground">{social.label}</span>
                    </span>
                    <ArrowUpRight
                      className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-terracotta-text"
                      aria-hidden="true"
                    />
                  </a>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Smart-validated mailto composer */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="glass-panel card-side-glow space-y-5 rounded-xl p-6 sm:p-8 lg:col-span-7"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Name
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Your name"
                  className="w-full rounded-sm border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-terracotta focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Email
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="you@example.com"
                  className="w-full rounded-sm border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-terracotta focus:outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Message
              </span>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Tell me about the idea or project..."
                className="w-full resize-none rounded-sm border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-terracotta focus:outline-none"
              />
            </label>

            {error ? (
              <p role="alert" className="text-xs font-medium text-terracotta-text">
                {error}
              </p>
            ) : sent ? (
              <p role="status" className="text-xs font-medium text-[#E8E4DC]">
                Opening a pre-filled draft in your email app — nothing is stored on a server.
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-muted-foreground">
                Composes a pre-filled draft in your default email app.
              </p>

              <Magnetic strength={0.18}>
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-paper px-5 py-2.5 text-xs font-semibold tracking-wide text-paper-ink transition-colors hover:bg-terracotta hover:text-primary-foreground sm:text-sm"
                >
                  {sent ? (
                    <>
                      <Check className="size-4" aria-hidden="true" />
                      Draft Ready
                    </>
                  ) : (
                    <>
                      <Send className="size-3.5" aria-hidden="true" />
                      Send Message
                    </>
                  )}
                </button>
              </Magnetic>
            </div>
          </form>
        </div>

        {/* Compact Interactive Multilingual Gallery Showcase (all 5 scripts, zero wasted height) */}
        <section
          id="languages"
          aria-label="Languages spoken and read"
          className="mt-12 border-t border-white/14 pt-9 md:mt-14 md:pt-11"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-terracotta-text uppercase tabular-nums">
                <ScrollRevealNumber>08</ScrollRevealNumber> · Languages
              </p>
              <h3 className="mt-1 font-display text-[clamp(1.35rem,2.6vw,1.95rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#F3F1EA]">
                <GsapTextReveal text="Five scripts," />{" "}
                <Serif className="font-normal text-terracotta-text">one voice</Serif>.
              </h3>
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-[#C4C0B8]">
              Reading and writing comfortably across South Asian, English, and Arabic scripts (LTR
              &amp; RTL).
            </p>
          </div>

          {/* Sleek Compact Active Specimen Strip */}
          <div className="card-side-glow relative mt-4 overflow-hidden rounded-xl border border-[#FF5B40]/45 bg-[#101014] px-4 py-3.5 sm:px-6 sm:py-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentLang.name}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="rounded-xs border border-[#FF5B40]/55 bg-[#FF4526]/16 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.12em] text-terracotta-text uppercase">
                      {currentLang.name}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.08em] text-[#C4C0B8] uppercase">
                      {currentLang.script}
                    </span>
                  </div>
                  <p
                    lang={currentLang.code}
                    dir={currentLang.dir}
                    className={cn(
                      "text-lg leading-snug font-semibold text-[#F3F1EA] sm:text-xl",
                      currentLang.dir === "rtl" && "font-serif sm:text-left",
                    )}
                  >
                    {currentLang.greeting}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#C4C0B8]">
                    &ldquo;{currentLang.transliteration}&rdquo; — {currentLang.meaning}
                  </p>
                </div>

                <div className="shrink-0 border-t border-white/12 pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6 sm:text-right">
                  <p className="font-mono text-[9px] tracking-[0.12em] text-[#BDB9B0] uppercase">
                    Featured word
                  </p>
                  <p
                    lang={currentLang.code}
                    dir={currentLang.dir}
                    className="mt-0.5 font-serif text-2xl leading-tight text-terracotta-text italic sm:text-[1.7rem]"
                  >
                    {currentLang.sampleWord}
                  </p>
                  <p className="text-[11px] font-medium text-[#C8C4BC]">
                    {currentLang.sampleMeaning}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Compact 5-Script Switcher Strip */}
          <div
            role="tablist"
            aria-label="Languages spoken"
            className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"
          >
            {languages.map((lang, idx) => {
              const selected = idx === activeLang;
              return (
                <button
                  key={lang.name}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={lang.name}
                  onMouseEnter={() => setActiveLang(idx)}
                  onFocus={() => setActiveLang(idx)}
                  onClick={() => setActiveLang(idx)}
                  className={cn(
                    "glow-surface group relative flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-all duration-250",
                    selected
                      ? "card-side-glow border-[#FF5B40] bg-[#181314]"
                      : "border-white/14 bg-[#0E0E12] hover:border-white/30",
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#F3F1EA]">{lang.name}</p>
                    <p className="truncate font-mono text-[10px] text-[#BDB9B0]">
                      {lang.dir.toUpperCase()} · {lang.script}
                    </p>
                  </div>
                  <span
                    lang={lang.code}
                    dir={lang.dir}
                    className={cn(
                      "shrink-0 font-serif text-xl leading-none transition-colors",
                      selected
                        ? "text-terracotta-text"
                        : "text-[#D4D0C8] group-hover:text-[#F3F1EA]",
                    )}
                  >
                    {lang.native}
                  </span>

                  {selected ? (
                    <motion.span
                      layoutId="footer-lang-indicator"
                      transition={{ duration: reduced ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-2.5 bottom-0 left-2.5 h-[2px] rounded-full bg-[#FF4526]"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>

        {/* Cinematic Footer with tight proportional logo spacing */}
        <footer className="mt-12 border-t border-white/14 pt-8">
          {/* Compact, proportionate brand lockup — zero wasted empty gap around logo */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-8 py-10 md:flex-row md:items-center md:justify-between"
          >
            <div className="flex items-center gap-4">
              <motion.div
                initial={reduced ? false : { scale: 0.84, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="shrink-0"
              >
                <Logo className="size-11 text-paper" />
              </motion.div>
              <div>
                <p className="name-color-animated font-poster text-[clamp(1.75rem,3.6vw,2.75rem)] leading-none tracking-[0.025em] uppercase">
                  {profile.name}
                </p>
                <p className="mt-1 text-sm text-[#C4C0B8]">{profile.tagline}</p>
              </div>
            </div>

            <nav aria-label="Footer quick links" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="editorial-underline text-[#C4C0B8] transition-colors hover:text-[#F3F1EA]"
                >
                  {item.label}
                </a>
              ))}
              <Link
                to="/resume"
                className="editorial-underline text-[#C4C0B8] transition-colors hover:text-terracotta-text"
              >
                Résumé
              </Link>
            </nav>
          </motion.div>

          {/* Bottom baseline bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5 text-xs text-[#BDB9B0]">
            <span suppressHydrationWarning>
              © {new Date().getFullYear()} {profile.name} · {profile.location}
            </span>

            <button
              type="button"
              onClick={() => {
                if (onNavigate) {
                  onNavigate("top");
                } else {
                  scrollPageToTop();
                }
              }}
              className="group inline-flex min-h-9 items-center gap-2 font-medium tracking-[0.08em] text-[#F3F1EA] uppercase transition-colors hover:text-terracotta-text"
            >
              Back to top
              <span className="flex size-7 items-center justify-center rounded-sm border border-white/15 transition-colors group-hover:border-[#FF3B1D]">
                <ArrowUp className="size-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}

/* ---------- Standalone Contact & Footer (kept for /resume route and tests) ---------- */

export function Contact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      toast.success("Email address copied");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Couldn't copy. The address is " + profile.email);
    }
  };

  return (
    <section
      id="contact"
      className="relative border-t border-paper-line bg-paper py-20 text-paper-ink md:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <Reveal className="flex items-center gap-3.5">
          <span className="text-xs font-semibold tracking-[0.12em] text-terracotta-ink uppercase tabular-nums">
            07.
          </span>
          <span className="h-px w-8 bg-paper-line" aria-hidden="true" />
          <span className="text-xs font-medium tracking-[0.08em] text-paper-muted uppercase">
            Contact
          </span>
        </Reveal>

        <Reveal
          as="h2"
          delay={60}
          className="mt-6 font-display text-[clamp(2.5rem,7.8vw,6.4rem)] leading-[0.94] font-bold tracking-[-0.04em] text-balance text-paper-ink"
        >
          Have an idea?
          <br />
          <Serif className="font-normal text-terracotta-ink">Let&apos;s make it real.</Serif>
        </Reveal>

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-14">
          <Reveal delay={100} className="lg:col-span-5">
            <p className="max-w-md text-base leading-relaxed text-paper-muted md:text-lg">
              I&apos;m always open to talking about projects, ideas, and things worth building.
              Email is the best way to reach me.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <a
                  href={`mailto:${profile.email}`}
                  className="group inline-flex min-h-11 min-w-0 items-center gap-2 rounded-sm bg-paper-ink px-6 py-3.5 text-sm font-semibold text-paper transition-colors duration-200 hover:bg-terracotta hover:text-primary-foreground"
                >
                  <span className="truncate">{profile.email}</span>
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                </a>
              </Magnetic>

              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-paper-line bg-paper px-5 py-3.5 text-sm font-semibold text-paper-ink transition-colors duration-200 hover:border-terracotta hover:text-terracotta-ink"
              >
                {copied ? (
                  <Check className="size-4 text-terracotta-ink" aria-hidden="true" />
                ) : (
                  <Copy className="size-4" aria-hidden="true" />
                )}
                {copied ? "Copied" : "Copy email"}
              </button>
            </div>
          </Reveal>

          <Reveal delay={160} className="lg:col-span-7">
            <ul className="border-b border-paper-line">
              {socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-t border-paper-line py-4 transition-colors duration-200 hover:bg-paper-ink/[0.03] md:px-3"
                  >
                    <span className="flex size-10 items-center justify-center rounded-sm border border-paper-line text-paper-ink transition-colors duration-200 group-hover:border-terracotta group-hover:bg-terracotta group-hover:text-primary-foreground">
                      <SocialIcon id={social.id} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-lg font-semibold tracking-[-0.02em] text-paper-ink">
                        {social.label}
                      </span>
                      <span className="block truncate font-mono text-xs text-paper-muted">
                        {social.handle}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="size-4 text-paper-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-terracotta-ink"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ home = false }: { home?: boolean }) {
  return (
    <footer className="no-print relative border-t border-line bg-background pt-14 pb-10 text-foreground">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)_minmax(0,1fr)] md:gap-8 lg:gap-12">
          <div>
            <div className="flex items-center gap-3.5">
              <Logo className="size-10" />
              <div>
                <p className="font-display text-lg font-semibold tracking-[-0.02em]">
                  {profile.name}
                </p>
                <p className="text-xs text-muted-foreground">{profile.title}</p>
              </div>
            </div>
            <p className="mt-5 max-w-xs font-serif text-xl leading-snug italic text-foreground/85">
              {profile.tagline}
            </p>
          </div>

          <nav aria-label="Footer">
            <p className="eyebrow mb-4">Navigate</p>
            <ul className="space-y-2.5 text-sm">
              {navItems.map((item) => (
                <li key={item.id}>
                  {home ? (
                    <a
                      href={`#${item.id}`}
                      className="text-foreground/80 transition-colors hover:text-terracotta-text"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      to="/"
                      hash={item.id}
                      className="text-foreground/80 transition-colors hover:text-terracotta-text"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
              <li>
                <Link
                  to="/resume"
                  className="text-foreground/80 transition-colors hover:text-terracotta-text"
                >
                  Résumé
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="eyebrow mb-4">Elsewhere</p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-foreground/80 transition-colors hover:text-terracotta-text"
                  >
                    <SocialIcon id={social.id} className="size-3.5" />
                    {social.label}
                  </a>
                </li>
              ))}
              <li className="col-span-2 border-t border-white/10 pt-2">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 text-foreground/85 transition-colors hover:text-terracotta-text"
                >
                  <SocialIcon id="email" className="size-3.5" />
                  {profile.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="text-xs text-muted-foreground" suppressHydrationWarning>
            © {new Date().getFullYear()} {profile.name} · {profile.location}
          </p>
          <button
            type="button"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "auto"
                  : "smooth",
              })
            }
            className="group inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.08em] text-foreground uppercase transition-colors hover:text-terracotta-text"
          >
            Back to top
            <span className="flex size-8 items-center justify-center rounded-sm border border-line-strong transition-colors group-hover:border-terracotta">
              <ArrowUp className="size-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
