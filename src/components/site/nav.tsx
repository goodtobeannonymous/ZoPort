import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Search } from "lucide-react";

import { navItems, profile } from "@/lib/content";
import { useSafeReducedMotion } from "@/lib/motion-helpers";
import { cn } from "@/lib/utils";
import { CommandPalette } from "./CommandPalette";
import { Logo } from "./primitives";

/**
 * Refined minimal top navigation & readable editorial mobile drawer:
 * - Clean Onest sans-serif typography (never overly condensed)
 * - Auto dark/paper surface adaptation
 * - Hide-on-scroll-down / reveal-on-scroll-up
 * - Elegant numbered menu with fine hairlines, hover shift, and active indicator
 */
export function SiteNav({ home = false }: { home?: boolean }) {
  const [open, setOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [active, setActive] = useState<string>("about");
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [progress, setProgress] = useState(0);
  const [tone, setTone] = useState<"dark" | "paper">("dark");
  const lastYRef = useRef(0);
  const reduced = useSafeReducedMotion();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrolled(y > 32);
        setProgress(max > 0 ? Math.min(1, y / max) : 0);

        if (y > 220 && y > lastYRef.current + 6 && !open) {
          setHidden(true);
        } else if (y < lastYRef.current - 6 || y < 120) {
          setHidden(false);
        }
        lastYRef.current = y;

        if (home) {
          const probe = document.querySelectorAll<HTMLElement>("[data-surface-tone]");
          let currentTone: "dark" | "paper" = "dark";
          for (const el of probe) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= 52 && rect.bottom >= 52) {
              currentTone = el.dataset["surfaceTone"] === "paper" ? "paper" : "dark";
              break;
            }
          }
          setTone(currentTone);
        }
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [home, open]);

  useEffect(() => {
    if (!home || typeof IntersectionObserver === "undefined") return;
    const sectionIds = [...navItems.map((item) => item.id), "journey", "interests", "languages"];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-38% 0px -50% 0px" },
    );
    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, [home]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isPaper = tone === "paper" && !open;

  const linkClass = (id: string) =>
    cn(
      "relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200",
      home && active === id
        ? isPaper
          ? "text-paper-ink"
          : "text-foreground"
        : isPaper
          ? "text-paper-muted hover:text-paper-ink"
          : "text-foreground/72 hover:text-foreground",
    );

  const menuLinks = home
    ? ([
        { id: "about", label: "About" },
        { id: "projects", label: "Projects" },
        { id: "journey", label: "Journey" },
        { id: "skills", label: "Skills" },
        { id: "interests", label: "Interests" },
        { id: "education", label: "Education" },
        { id: "contact", label: "Contact" },
        { id: "languages", label: "Languages" },
      ] as const)
    : navItems;

  return (
    <>
      <div
        className="no-print fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[#FF3B1D]"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden="true"
      />

      {/* Minimal vertical scroll progress rail on xl desktop */}
      {home ? (
        <div
          aria-hidden="true"
          className="no-print fixed top-1/2 right-4 z-30 hidden h-28 w-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-[#FF3B1D]/18 xl:block"
        >
          <div
            className="h-full w-full origin-top bg-[#FF3B1D]"
            style={{ transform: `scaleY(${Math.max(0.04, progress)})` }}
          />
        </div>
      ) : null}

      <header
        className={cn(
          "no-print fixed inset-x-0 top-0 z-50 transition-all duration-300",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
          scrolled || open
            ? isPaper
              ? "border-b border-paper-line bg-paper/92 backdrop-blur-md"
              : "border-b border-white/10 bg-[#08080A]/88 backdrop-blur-md"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-3.5 md:px-10">
          {/* Zone 1: Brand mark with clean readable sans-serif */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
            onClick={() => setOpen(false)}
          >
            <Logo className={cn("size-7 shrink-0", isPaper && "text-paper-ink")} />
            <span
              className={cn(
                "font-sans text-[15px] font-semibold tracking-[-0.015em] transition-colors",
                isPaper ? "text-paper-ink" : "text-foreground",
              )}
            >
              {profile.name}
            </span>
          </Link>

          {/* Zone 2: Clean readable single-line navigation links */}
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
            {navItems.map((item) => {
              const isCurrent = home && active === item.id;
              const inner = (
                <>
                  <span className="transition-colors duration-200">{item.label}</span>
                  {isCurrent ? (
                    <motion.span
                      layoutId="nav-active-rule"
                      transition={{ duration: reduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 -bottom-0.5 left-0 h-[1.5px] bg-[#FF3B1D]"
                    />
                  ) : null}
                </>
              );

              return home ? (
                <a key={item.id} href={`#${item.id}`} className={linkClass(item.id)}>
                  {inner}
                </a>
              ) : (
                <Link key={item.id} to="/" hash={item.id} className={linkClass(item.id)}>
                  {inner}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Quick nav trigger + Résumé + Mobile toggle */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open quick navigation (Command K)"
              aria-keyshortcuts="Meta+K Control+K"
              title="Quick navigation (⌘K)"
              className={cn(
                "inline-flex size-9 items-center justify-center rounded-sm border transition-colors",
                isPaper
                  ? "border-paper-line bg-paper/75 text-paper-muted hover:border-[#FF3B1D] hover:text-paper-ink"
                  : "border-white/15 bg-white/[0.04] text-foreground/85 hover:border-[#FF3B1D] hover:text-foreground",
              )}
            >
              <Search className="size-4" aria-hidden="true" />
            </button>

            <Link
              to="/resume"
              className={cn(
                "hidden shrink-0 items-center gap-1 rounded-sm px-3.5 py-2 text-xs font-semibold tracking-wide whitespace-nowrap transition-colors duration-200 sm:inline-flex",
                isPaper
                  ? "bg-paper-ink text-paper hover:bg-[#FF3B1D] hover:text-[#08080A]"
                  : "bg-paper text-paper-ink hover:bg-[#FF3B1D] hover:text-[#08080A]",
              )}
            >
              Résumé
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              className={cn(
                "relative flex size-10 flex-col items-center justify-center gap-1.5 rounded-sm border transition-colors hover:border-[#FF3B1D] lg:hidden",
                isPaper
                  ? "border-paper-line bg-paper/85 text-paper-ink"
                  : "border-white/18 bg-[#08080A]/85 text-foreground",
              )}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <span
                className={cn(
                  "block h-[1.5px] w-4.5 bg-current transition-transform duration-300",
                  open && "translate-y-[4.5px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "block h-[1.5px] w-4.5 bg-current transition-opacity duration-200",
                  open && "opacity-0",
                )}
              />
              <span
                className={cn(
                  "block h-[1.5px] w-4.5 bg-current transition-transform duration-300",
                  open && "-translate-y-[4.5px] -rotate-45",
                )}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Clean, readable, numbered editorial mobile drawer */}
      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation drawer"
            initial={reduced ? false : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: reduced ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="no-print fixed inset-0 z-40 flex flex-col overflow-y-auto bg-[#08080A]/98 px-6 pt-24 pb-8 backdrop-blur-xl lg:hidden"
          >
            <nav className="flex flex-col" aria-label="Mobile">
              {menuLinks.map((item, index) => {
                const isCurrent = home && active === item.id;
                const inner = (
                  <span className="flex w-full items-center justify-between gap-4">
                    <span className="flex items-baseline gap-4">
                      <span
                        className={cn(
                          "w-7 font-mono text-xs tabular-nums transition-colors",
                          isCurrent ? "text-[#FF3B1D]" : "text-[#BDB9B0]",
                        )}
                      >
                        0{index + 1}
                      </span>
                      <span
                        className={cn(
                          "font-sans text-[clamp(1.4rem,5.5vw,1.95rem)] font-semibold tracking-[-0.025em] transition-all duration-200 group-hover:translate-x-1.5 group-hover:text-terracotta-text",
                          isCurrent ? "text-[#FF3B1D]" : "text-[#F3F1EA]",
                        )}
                      >
                        {item.label}
                      </span>
                    </span>
                    <ArrowUpRight
                      className={cn(
                        "size-4 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF3B1D]",
                        isCurrent ? "text-[#FF3B1D]" : "text-white/70",
                      )}
                      aria-hidden="true"
                    />
                  </span>
                );
                const cls =
                  "group flex min-h-13 items-center border-b border-white/10 py-3.5 transition-colors";

                return (
                  <motion.div
                    key={item.id}
                    initial={reduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: reduced ? 0 : 0.04 * index,
                      duration: 0.32,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {home ? (
                      <a href={`#${item.id}`} className={cls} onClick={() => setOpen(false)}>
                        {inner}
                      </a>
                    ) : (
                      <Link to="/" hash={item.id} className={cls} onClick={() => setOpen(false)}>
                        {inner}
                      </Link>
                    )}
                  </motion.div>
                );
              })}
            </nav>

            <Link
              to="/resume"
              onClick={() => setOpen(false)}
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-[#FF3B1D] px-6 py-3 text-sm font-semibold text-[#08080A] transition-colors hover:bg-[#F3F1EA]"
            >
              View Résumé
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>

            <div className="mt-auto pt-8 text-xs text-[#BDB9B0]">
              <p className="font-medium text-[#F3F1EA]/80">{profile.name}</p>
              <p className="mt-1">
                {profile.location} · {profile.email}
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
