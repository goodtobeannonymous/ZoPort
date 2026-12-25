import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ImgHTMLAttributes,
  type ReactNode,
} from "react";
import { Facebook, Github, Globe, Instagram, Mail } from "lucide-react";

import { cn } from "@/lib/utils";
import type { SocialId } from "@/lib/content";

/**
 * Reveals below-the-fold editorial blocks on scroll using compositor-only
 * transform and opacity. Above-the-fold content remains immediately visible.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<"visible" | "pending" | "in">("visible");

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.94) return;

    setState("pending");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setState("in");
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.04 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const motionStyle: CSSProperties =
    state === "pending"
      ? {
          opacity: 0,
          transform: "translate3d(0, 20px, 0)",
        }
      : state === "in"
        ? {
            opacity: 1,
            transform: "translate3d(0, 0, 0)",
            transition: `opacity 0.7s var(--ease-editorial) ${delay}ms, transform 0.7s var(--ease-editorial) ${delay}ms`,
          }
        : {};

  return (
    <Tag ref={ref} className={className} style={motionStyle}>
      {children}
    </Tag>
  );
}

/**
 * Resilient image frame that never renders a broken image box if loading fails.
 */
export function ResilientImage({
  fallbackTitle,
  className,
  alt,
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & { fallbackTitle?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle || "Visual preview"}
        className={cn(
          "flex flex-col items-center justify-center border border-line bg-card p-6 text-center",
          className,
        )}
      >
        <span className="font-serif text-2xl italic text-terracotta-text">
          {fallbackTitle ?? "Preview"}
        </span>
        <span className="mt-1 text-xs text-muted-foreground">Visual preview unavailable</span>
      </div>
    );
  }

  return (
    <img
      {...props}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

/** Zobayer's ZH monogram vector mark. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="228 -28 1050 1050"
      className={cn("size-8 text-foreground", className)}
      role="img"
      aria-label="ZH monogram"
      fill="currentColor"
    >
      <path d="M385 105h715L415 890H278l609-688H305Z" />
      <path
        d="M805 540h330V350l93-65v588h-93V635H722Z"
        className="text-terracotta"
        fill="currentColor"
      />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.17h1.7L7.4 4.74H5.58l11.09 14.43Z" />
    </svg>
  );
}

export function SocialIcon({ id, className }: { id: SocialId; className?: string }) {
  const cls = cn("size-4 shrink-0", className);
  switch (id) {
    case "github":
      return <Github className={cls} aria-hidden="true" />;
    case "instagram":
      return <Instagram className={cls} aria-hidden="true" />;
    case "facebook":
      return <Facebook className={cls} aria-hidden="true" />;
    case "x":
      return <XIcon className={cls} />;
    case "email":
      return <Mail className={cls} aria-hidden="true" />;
    case "portfolio":
      return <Globe className={cls} aria-hidden="true" />;
  }
}

/** Numbered editorial chapter header shared across portfolio sections. */
export function SectionHeader({
  index,
  label,
  children,
  aside,
  tone = "dark",
}: {
  index: string;
  label: string;
  children: ReactNode;
  aside?: ReactNode;
  tone?: "dark" | "paper";
}) {
  const isPaper = tone === "paper";

  return (
    <header className="mb-12 md:mb-16">
      <Reveal className="flex items-center gap-3.5">
        <span
          className={cn(
            "text-xs font-semibold tracking-[0.12em] uppercase tabular-nums",
            isPaper ? "text-terracotta-ink" : "text-terracotta-text",
          )}
        >
          {index}.
        </span>
        <span
          className={cn("h-px w-8", isPaper ? "bg-paper-line" : "bg-line-strong")}
          aria-hidden="true"
        />
        <span
          className={cn(
            "text-xs font-medium tracking-[0.08em] uppercase",
            isPaper ? "text-paper-muted" : "text-muted-foreground",
          )}
        >
          {label}
        </span>
      </Reveal>
      <div className="mt-5 grid gap-6 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] md:items-end md:gap-12">
        <Reveal
          as="h2"
          delay={60}
          className="font-display text-[clamp(2.2rem,5.4vw,4.5rem)] leading-[0.98] font-semibold tracking-[-0.035em] text-balance"
        >
          {children}
        </Reveal>
        {aside ? (
          <Reveal
            delay={120}
            className={cn(
              "max-w-md text-base leading-relaxed",
              isPaper ? "text-paper-muted" : "text-muted-foreground",
            )}
          >
            {aside}
          </Reveal>
        ) : null}
      </div>
    </header>
  );
}

export function Serif({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <em className={cn("font-serif font-normal tracking-[-0.01em] italic", className)}>
      {children}
    </em>
  );
}
