import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Lenis from "lenis";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Github } from "lucide-react";

import crChat from "@/assets/cr-chat.webp.asset.json";
import crHome from "@/assets/cr-home.webp.asset.json";
import crInsights from "@/assets/cr-insights.webp.asset.json";
import shotPortfolio from "@/assets/shot-oldportfolio.webp.asset.json";
import shotZaily from "@/assets/shot-zaily.webp.asset.json";
import shotZailyProto from "@/assets/shot-zailyproto.webp.asset.json";
import { experiments, featuredProjects, type Project } from "@/lib/content";
import { cn } from "@/lib/utils";
import { isFinePointer, prefersReducedMotion, useSafeReducedMotion } from "@/lib/motion-helpers";
import { GsapTextReveal, Magnetic, ScrollRevealNumber } from "./motion";
import { ResilientImage, Reveal, Serif } from "./primitives";

/* ---------- Real Project Previews (always visible, crisp contrast) ---------- */

function BrowserShowcase({ src, alt, url }: { src: string; alt: string; url: string }) {
  return (
    <div
      data-cursor-label="Inspect"
      className="card-side-glow group min-w-0 overflow-hidden rounded-xl border border-white/18 bg-[#0B0B0E] transition-colors duration-300 hover:border-[#FF5B40]/60"
    >
      <div className="flex items-center justify-between border-b border-white/14 bg-[#17171C] px-4 py-2 text-xs">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-[#FF4526]" />
          <span className="size-2.5 rounded-full bg-white/35" />
          <span className="size-2.5 rounded-full bg-white/35" />
        </div>
        <span className="truncate font-mono text-[11px] text-[#D4D0C8]">{url}</span>
        <span className="w-8" aria-hidden="true" />
      </div>
      <div className="overflow-hidden bg-[#0E0E11]">
        <ResilientImage
          src={src}
          alt={alt}
          fallbackTitle="Zaily"
          width={1440}
          height={900}
          loading="eager"
          decoding="async"
          className="block max-h-[250px] w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.025] sm:max-h-[310px] lg:max-h-[370px]"
        />
      </div>
    </div>
  );
}

function PhoneTriptych() {
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number>(1);
  const activeIdx = hovered ?? selected;

  const screens = [
    {
      src: crChat.url,
      alt: "ChatReverse chat reader screen",
      label: "Chat Reader",
      meta: "Conversation view",
      detail:
        "Reads back imported WhatsApp TXT and Meta JSON exports with original senders, message order, and timestamps preserved.",
    },
    {
      src: crHome.url,
      alt: "ChatReverse archive overview screen",
      label: "Archive Overview",
      meta: "On-device library",
      detail:
        "Organizes read-only exported conversations in a calm, browsable interface with themes and glass appearance controls.",
    },
    {
      src: crInsights.url,
      alt: "ChatReverse insights screen",
      label: "Activity Insights",
      meta: "Conversation stats",
      detail:
        "Displays messaging activity over time and summary conversation patterns directly on the device.",
    },
  ];

  const active = screens[activeIdx] ?? screens[1]!;

  return (
    <div
      data-cursor-label="Explore"
      onMouseLeave={() => setHovered(null)}
      className="card-side-glow relative min-w-0 overflow-hidden rounded-xl border border-white/18 bg-[#0D0D11] p-3 sm:p-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 h-44 w-44 rounded-full opacity-25 blur-3xl transition-all duration-500"
        style={{
          background: "radial-gradient(circle, #FF4526 0%, transparent 70%)",
          left: activeIdx === 0 ? "6%" : activeIdx === 1 ? "34%" : "62%",
        }}
      />

      <div className="relative z-10 flex flex-col gap-2 border-b border-white/14 pb-2.5 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <span className="font-semibold text-[#F3F1EA]">App Screenshots (3/3)</span>
        <div className="flex flex-wrap gap-1" role="tablist" aria-label="ChatReverse screens">
          {screens.map((screen, i) => {
            const isCurrent = activeIdx === i;
            return (
              <button
                key={screen.label}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onMouseEnter={() => setHovered(i)}
                onFocus={() => setSelected(i)}
                onClick={() => setSelected(i)}
                className={cn(
                  "min-h-7 rounded-xs px-2 text-[10px] font-medium transition-colors duration-200 sm:text-[11px]",
                  isCurrent
                    ? "bg-[#FF4526]/24 text-terracotta-text"
                    : "text-[#C4C0B8] hover:text-[#F3F1EA]",
                )}
              >
                {screen.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* All 3 real screenshots fit side-by-side cleanly on 320px+ with zero clipping */}
      <div className="relative z-10 mt-3.5 grid grid-cols-3 items-end gap-1.5 sm:mt-4 sm:gap-3.5">
        {screens.map((screen, index) => {
          const isCurrent = activeIdx === index;
          return (
            <button
              key={screen.src}
              type="button"
              onMouseEnter={() => setHovered(index)}
              onFocus={() => setSelected(index)}
              onClick={() => setSelected(index)}
              aria-label={`Focus ${screen.alt}`}
              aria-pressed={selected === index}
              className={cn(
                "group relative min-w-0 w-full overflow-hidden rounded-lg border bg-[#08080A] p-0.5 text-left transition-all duration-350 ease-out focus-visible:ring-2 focus-visible:ring-[#FF5B40]",
                isCurrent
                  ? "z-20 -translate-y-1.5 scale-[1.03] border-[#FF5B40] shadow-[0_14px_38px_rgba(0,0,0,0.82),0_0_18px_rgba(255,69,38,0.22)]"
                  : "z-10 border-white/18 opacity-85 hover:opacity-100",
              )}
            >
              <div className="relative aspect-[9/19] w-full overflow-hidden rounded-md bg-[#111114]">
                <ResilientImage
                  src={screen.src}
                  alt={screen.alt}
                  fallbackTitle={screen.label}
                  width={600}
                  height={1353}
                  loading="eager"
                  decoding="async"
                  className="block size-full object-cover object-top"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute right-1 bottom-1 rounded-xs px-1 py-0.5 font-mono text-[8px] font-semibold tabular-nums sm:right-1.5 sm:bottom-1.5 sm:text-[9px]",
                    isCurrent ? "bg-[#FF4526] text-[#08080A]" : "bg-[#08080A]/85 text-[#F3F1EA]",
                  )}
                >
                  0{index + 1}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div
        aria-live="polite"
        className="relative z-10 mt-3.5 min-w-0 border-t border-white/14 pt-2.5"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <p className="shrink-0 text-xs font-semibold text-[#F3F1EA]">
            {active.label}
            <span className="ml-2 font-mono text-[10px] font-medium text-terracotta-text">
              {active.meta}
            </span>
          </p>
          <p className="min-w-0 text-[11px] leading-relaxed text-[#C8C4BC] sm:max-w-xs sm:text-right">
            {active.detail}
          </p>
        </div>
      </div>
    </div>
  );
}

/** Realistic desktop workspace mockup representing DroidDesk v1.1. */
function DroidDeskDiagram() {
  const [navTab, setNavTab] = useState<"Library" | "Favorites" | "Recent" | "Windows" | "Control">(
    "Library",
  );
  const [selectedApp, setSelectedApp] = useState(0);

  const mockApps = [
    { name: "Messages", pkg: "com.android.messaging", mode: "Virtual display" },
    { name: "Camera", pkg: "com.android.camera2", mode: "Compatibility" },
    { name: "Notes", pkg: "org.zaily.notes", mode: "Virtual display" },
    { name: "Files", pkg: "com.android.documentsui", mode: "Virtual display" },
    { name: "Browser", pkg: "com.android.chrome", mode: "Virtual display" },
    { name: "Gallery", pkg: "com.android.gallery3d", mode: "Compatibility" },
  ];

  const activeApp = mockApps[selectedApp] ?? mockApps[0]!;

  return (
    <figure data-cursor-label="Preview" className="relative min-w-0">
      <div className="card-side-glow relative overflow-hidden rounded-xl border border-white/18 bg-[#0E0E11]">
        <div className="flex items-center gap-3 border-b border-white/14 bg-[#17171C] px-3 py-2">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-[#FF5F56]" />
            <span className="size-2.5 rounded-full bg-[#FFBD2E]" />
            <span className="size-2.5 rounded-full bg-[#27C93F]" />
          </div>

          <div className="mx-auto flex min-w-0 max-w-xs flex-1 items-center justify-center gap-2 rounded-sm border border-white/16 bg-[#0B0B0D] px-2.5 py-0.5 font-mono text-[10px] text-[#D4D0C8]">
            <span className="size-1.5 shrink-0 rounded-full bg-[#FF4526]" aria-hidden="true" />
            <span className="truncate">droiddesk · interactive ui mockup (v1.1)</span>
          </div>

          <span className="hidden shrink-0 font-mono text-[10px] text-terracotta-text uppercase sm:inline">
            Mockup · ADB + scrcpy
          </span>
        </div>

        <div className="grid grid-cols-1 bg-[#0B0B0E] sm:grid-cols-[112px_minmax(0,1fr)]">
          <aside className="flex flex-row gap-1 overflow-x-auto border-b border-white/14 bg-[#121216] p-1.5 sm:flex-col sm:border-r sm:border-b-0 sm:p-2.5">
            {(["Library", "Favorites", "Recent", "Windows", "Control"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setNavTab(item)}
                className={cn(
                  "shrink-0 rounded-sm px-2 py-1 text-left text-[10px] font-medium whitespace-nowrap transition-colors sm:text-[11px]",
                  navTab === item
                    ? "bg-[#FF4526]/24 text-[#F3F1EA]"
                    : "text-[#C4C0B8] hover:bg-white/[0.06] hover:text-[#F3F1EA]",
                )}
              >
                {item}
              </button>
            ))}
          </aside>

          <div className="flex flex-col justify-between p-3.5 sm:p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#F3F1EA]">{navTab}</p>
                <span className="font-mono text-[10px] font-medium text-terracotta-text">
                  {activeApp.mode}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {mockApps.map((app, idx) => {
                  const isActive = idx === selectedApp;
                  return (
                    <button
                      key={app.name}
                      type="button"
                      onClick={() => setSelectedApp(idx)}
                      className={cn(
                        "flex flex-col items-start rounded-sm border p-2 text-left transition-colors duration-200",
                        isActive
                          ? "border-[#FF5B40] bg-[#FF4526]/18"
                          : "border-white/14 bg-[#141418] hover:border-white/30",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-4 rounded-xs",
                          isActive ? "bg-[#FF4526]" : "bg-white/25",
                        )}
                      />
                      <span className="mt-1.5 text-[11px] font-medium text-[#F3F1EA]">
                        {app.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/14 pt-2 font-mono text-[9px] text-[#C4C0B8] sm:text-[10px]">
              <span className="truncate">
                scrcpy --start-app={activeApp.pkg}{" "}
                {activeApp.mode === "Virtual display" ? "--new-display" : ""}
              </span>
              <span className="hidden shrink-0 text-[#F3F1EA]/90 sm:inline">USB / Wi-Fi</span>
            </div>
          </div>
        </div>
      </div>

      <figcaption className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#C4C0B8]">
        <span>
          <strong className="font-mono text-[10px] text-terracotta-text uppercase">
            Conceptual Mockup:
          </strong>{" "}
          Interactive UI reflecting the DroidDesk PowerShell WinForms workflow — not a live
          screenshot.
        </span>
      </figcaption>
    </figure>
  );
}

/** Interactive layout mockup of the TV launcher based on its Java Canvas source code. */
function MicomSketch() {
  const [selectedTile, setSelectedTile] = useState(1);
  const [editMode, setEditMode] = useState(false);

  return (
    <figure
      data-cursor-label="Inspect"
      className="card-side-glow min-w-0 rounded-xl border border-white/18 bg-[#0D0D11] p-3 sm:p-4"
    >
      <div className="relative overflow-hidden rounded-lg border border-white/14 bg-[#08080A] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-[#C4C0B8] uppercase">
          <span>MICOM TV · CONCEPTUAL UI MOCKUP</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              aria-pressed={editMode}
              className={cn(
                "rounded-xs border px-2 py-0.5 text-[9px] tracking-[0.1em] transition-colors",
                editMode
                  ? "border-[#FF5B40] bg-[#FF4526]/20 text-terracotta-text"
                  : "border-white/20 bg-white/[0.04] text-[#D4D0C8] hover:border-white/35",
              )}
            >
              {editMode ? "Edit Mode: On" : "Menu: Edit Mode"}
            </button>
            <span className="tracking-normal text-[#F3F1EA] tabular-nums">
              9:41 PM · Thu, 24 Dec
            </span>
          </div>
        </div>
        <p className="mt-3 font-display text-lg font-semibold tracking-tight text-[#F3F1EA] sm:text-2xl">
          Your screen. Your apps.
        </p>
        <p className="mt-0.5 text-[11px] text-[#C4C0B8] sm:text-xs">
          Adaptive 3–6 column D-pad grid ·{" "}
          {editMode
            ? "Select tiles to toggle hidden/visible state (concept)"
            : "Click any tile to preview remote focus"}
        </p>
        <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-2.5">
          {Array.from({ length: 8 }, (_, index) => {
            const active = selectedTile === index;
            return (
              <button
                key={index}
                type="button"
                onClick={() => setSelectedTile(index)}
                aria-label={`Preview TV app tile ${index + 1}`}
                className={cn(
                  "flex aspect-[5/4] flex-col justify-between rounded-sm border p-1.5 transition-all duration-200",
                  active
                    ? "scale-[1.03] border-[#FF5B40] bg-[#FF4526]/22"
                    : "border-white/16 bg-[#141418] hover:border-white/35",
                )}
              >
                <span className="font-mono text-[8px] text-[#BDB9B0] tabular-nums">
                  {editMode ? (active ? "HIDE" : "SHOW") : `0${index + 1}`}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1.5 w-2/3 rounded-full",
                    active ? "bg-[#FF785C]" : "bg-white/25",
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>
      <figcaption className="mt-2.5 text-[11px] text-[#C4C0B8]">
        <strong className="font-mono text-[10px] text-terracotta-text uppercase">
          Conceptual Mockup:
        </strong>{" "}
        Interactive layout sketch based on the launcher&apos;s Java Canvas source code — not a
        screenshot.
      </figcaption>
    </figure>
  );
}

function ProjectVisual({ id }: { id: string }) {
  switch (id) {
    case "zaily":
      return (
        <BrowserShowcase
          src={shotZaily.url}
          alt="Zaily product website showing the Android app showcase"
          url="zaily.gt.tc"
        />
      );
    case "chatreverse":
      return <PhoneTriptych />;
    case "droiddesk":
      return <DroidDeskDiagram />;
    default:
      return <MicomSketch />;
  }
}

/* ---------- Project Links ---------- */

function ProjectActions({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {project.live ? (
        <Magnetic strength={0.18}>
          <a
            href={project.live}
            target="_blank"
            rel="noopener noreferrer"
            className="glow-surface inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-paper px-4 py-2 text-xs font-semibold tracking-wide text-paper-ink transition-colors duration-200 hover:bg-terracotta hover:text-primary-foreground"
            aria-label={`${project.name}: open ${project.liveLabel ?? "live site"}`}
          >
            <span className="relative z-10">{project.liveLabel ?? "Live site"}</span>
            <ArrowUpRight className="relative z-10 size-3.5" aria-hidden="true" />
          </a>
        </Magnetic>
      ) : null}
      {project.github ? (
        <Magnetic strength={0.16}>
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="glow-surface inline-flex min-h-10 items-center gap-2 rounded-sm border border-line-strong bg-card px-4 py-2 text-xs font-semibold tracking-wide text-foreground transition-colors duration-200 hover:border-terracotta hover:text-terracotta-text"
            aria-label={`${project.name}: view repository on GitHub`}
          >
            <Github className="relative z-10 size-3.5" aria-hidden="true" />
            <span className="relative z-10">GitHub</span>
          </a>
        </Magnetic>
      ) : null}
    </div>
  );
}

/* ---------- Physical Overlapping Stacked Card ---------- */

const deckSurfaces = ["bg-[#121216]", "bg-[#15151B]", "bg-[#181820]", "bg-[#1B1B24]"] as const;

function StackedProjectCard({
  project,
  index,
  isCurrent,
  setCardRef,
}: {
  project: Project;
  index: number;
  isCurrent: boolean;
  setCardRef: (el: HTMLElement | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const reduced = useSafeReducedMotion();
  const panelId = `stacked-overview-${project.id}`;
  const surface = deckSurfaces[index] ?? deckSurfaces[0];

  return (
    <article
      ref={setCardRef}
      data-stacked-project
      aria-label={`Project ${index + 1}: ${project.name}`}
      style={{
        top: `calc(4.75rem + ${index * 1.45}rem)`,
        zIndex: index + 1,
        transformOrigin: "50% 0%",
      }}
      className={cn(
        "glow-surface card-side-glow sticky overflow-x-clip rounded-2xl border p-4 transition-[border-color,box-shadow] duration-300 will-change-transform sm:p-7 lg:p-8",
        surface,
        isCurrent ? "border-[#FF5B40]/85" : "border-white/18",
      )}
    >
      {/* Prominent peeking deck header strip visible when stacked */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/14 pb-3 text-[11px] sm:mb-5">
        <div className="flex min-w-0 items-center gap-2 text-[#D6D2C9] sm:gap-2.5">
          <span className="shrink-0 font-mono font-semibold text-terracotta-text tabular-nums">
            0{index + 1} / 0{featuredProjects.length}
          </span>
          <span aria-hidden="true" className="text-white/70">
            ·
          </span>
          <span className="truncate font-semibold text-[#F3F1EA]">{project.name}</span>
          <span className="hidden text-[#BDB9B0] sm:inline">— {project.kind}</span>
        </div>
        <span className="font-mono text-[10px] font-medium tracking-[0.1em] text-[#E6E2DA] uppercase">
          {project.status} · {project.statusNote}
        </span>
      </div>

      {/* Alternating desktop editorial grid while remaining visual-first on mobile */}
      <div className="grid items-center gap-5 sm:gap-6 lg:grid-cols-12 lg:gap-9">
        <div className={cn("min-w-0 lg:col-span-7", index % 2 === 1 && "lg:order-2")}>
          <ProjectVisual id={project.id} />
        </div>

        <div className={cn("flex min-w-0 flex-col lg:col-span-5", index % 2 === 1 && "lg:order-1")}>
          <h3 className="type-depth font-display text-[clamp(1.65rem,3.5vw,2.7rem)] leading-[1.03] font-semibold tracking-[-0.03em] text-[#F3F1EA]">
            {project.name}
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-[#D8D4CC] sm:text-[15px]">
            {project.short}
          </p>

          <ul className="mt-4 space-y-1.5">
            {project.features.slice(0, 3).map((feature) => (
              <li
                key={feature}
                className="grid grid-cols-[0.85rem_minmax(0,1fr)] items-baseline gap-2 text-xs leading-relaxed text-[#C4C0B8] sm:text-[13px]"
              >
                <span className="font-mono text-terracotta-text" aria-hidden="true">
                  —
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          <p className="mt-4 text-xs text-[#C8C4BC]">
            <span className="font-semibold text-[#F3F1EA]">Stack:</span> {project.tech.join(" · ")}
          </p>

          <div className="mt-3.5">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((v) => !v)}
              className="editorial-underline inline-flex min-h-8 items-center gap-1.5 text-xs font-semibold text-[#F3F1EA] transition-colors hover:text-terracotta-text"
            >
              {open ? "Hide technical notes" : "Read technical overview"}
              <ChevronDown
                className={cn("size-3.5 transition-transform duration-200", open && "rotate-180")}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence initial={false}>
              {open ? (
                <motion.div
                  id={panelId}
                  initial={reduced ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: reduced ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="pt-2.5 text-xs leading-relaxed text-[#D6D2C9] sm:text-[13px]">
                    {project.overview}
                  </p>
                  {project.features.length > 3 ? (
                    <ul className="mt-2.5 space-y-1 border-t border-white/10 pt-2">
                      {project.features.slice(3).map((extra) => (
                        <li
                          key={extra}
                          className="grid grid-cols-[0.85rem_minmax(0,1fr)] items-baseline gap-2 text-xs leading-relaxed text-[#C4C0B8]"
                        >
                          <span className="font-mono text-terracotta-text" aria-hidden="true">
                            +
                          </span>
                          <span>{extra}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {project.sourceNote ? (
                    <p className="mt-2 border-t border-white/14 pt-2 text-[11px] text-[#BDB9B0]">
                      {project.sourceNote}
                    </p>
                  ) : null}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <div className="mt-5 border-t border-white/14 pt-4">
            <ProjectActions project={project} />
          </div>
        </div>
      </div>
    </article>
  );
}

/* ---------- Other Experiments Archive ---------- */

const experimentThumbs: Record<string, { src: string; alt: string } | undefined> = {
  "zaily-core": { src: shotZailyProto.url, alt: "Zaily Core Prototype interface" },
  portfolio: { src: shotPortfolio.url, alt: "Zobayer Hasan live personal portfolio site" },
  "zaily-site": { src: shotZaily.url, alt: "Zaily product website" },
};

function ExperimentRow({
  project,
  index,
  onHover,
}: {
  project: Project;
  index: number;
  onHover: (id: string | null) => void;
}) {
  const thumb = experimentThumbs[project.id];
  return (
    <Reveal
      as="li"
      delay={index * 50}
      className="group grid gap-5 border-t border-line py-7 transition-colors duration-200 hover:bg-surface md:grid-cols-[8.5rem_minmax(0,1fr)_minmax(0,1.35fr)_auto] md:items-start md:gap-8 md:px-4"
    >
      <div
        onMouseEnter={() => onHover(project.id)}
        onMouseLeave={() => onHover(null)}
        className="aspect-[16/10] w-36 overflow-hidden rounded-sm border border-line bg-card md:w-full"
      >
        {thumb ? (
          <ResilientImage
            src={thumb.src}
            alt={thumb.alt}
            fallbackTitle={project.name}
            width={1440}
            height={900}
            loading="lazy"
            decoding="async"
            className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        ) : null}
      </div>

      <div
        className="min-w-0"
        onMouseEnter={() => onHover(project.id)}
        onMouseLeave={() => onHover(null)}
      >
        <p className="text-xs font-semibold tracking-[0.06em] text-terracotta-text uppercase">
          {project.kind}
        </p>
        <h4 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.025em] text-foreground">
          {project.name}
        </h4>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {project.status} · {project.statusNote}
        </p>
      </div>

      <div className="min-w-0">
        <p className="text-sm leading-relaxed text-[#D4D0C8]">{project.short}</p>
        <p className="mt-2.5 text-xs font-medium text-foreground">{project.tech.join(" · ")}</p>
        {project.sourceNote ? (
          <p className="mt-1.5 text-xs text-dim">{project.sourceNote}</p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2 md:flex-col md:items-end">
        {project.live ? (
          <a
            href={project.live}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.name}: open ${project.liveLabel ?? "live site"}`}
            className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-line-strong px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-terracotta hover:bg-terracotta hover:text-primary-foreground"
          >
            {project.liveLabel ?? "Live"}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        ) : null}
        {project.github ? (
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.name}: view repository on GitHub`}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-line-strong px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-terracotta hover:text-terracotta-text"
          >
            <Github className="size-3.5" aria-hidden="true" />
            GitHub
          </a>
        ) : null}
      </div>
    </Reveal>
  );
}

/* ---------- Section 2: Tactile Stacked Cards Projects Section ---------- */

export function Projects() {
  const stackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [canPreview, setCanPreview] = useState(false);

  useEffect(() => {
    setCanPreview(isFinePointer() && !prefersReducedMotion());
  }, []);

  // Native rAF stacked card depth physics (scales buried cards cleanly while keeping sharp contrast)
  const updateDeckPhysics = useCallback(() => {
    const cards = cardRefs.current;
    const reduced = prefersReducedMotion();
    let currentIdx = 0;

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      if (!card) continue;
      const rect = card.getBoundingClientRect();
      const stickyTop = 76 + i * 23;

      // Determine how much the next card has risen over this card
      const nextCard = cards[i + 1];
      let buriedProgress = 0;
      if (nextCard) {
        const nextRect = nextCard.getBoundingClientRect();
        const overlapStart = stickyTop + rect.height * 0.85;
        const overlapEnd = stickyTop + 40;
        buriedProgress = Math.max(
          0,
          Math.min(1, (overlapStart - nextRect.top) / Math.max(1, overlapStart - overlapEnd)),
        );
      }

      if (!reduced) {
        const scale = 1 - buriedProgress * 0.045;
        card.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(3)})`;
      } else {
        card.style.transform = "none";
      }

      if (rect.top <= stickyTop + 140) {
        currentIdx = i;
      }
    }

    setActiveIndex(currentIdx);
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          updateDeckPhysics();
        });
      }
    };

    updateDeckPhysics();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [updateDeckPhysics]);

  const jumpToCard = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(featuredProjects.length - 1, idx));
    setActiveIndex(safeIdx);
    const el = cardRefs.current[safeIdx];
    if (!el || typeof window === "undefined") return;
    const targetY = el.getBoundingClientRect().top + window.scrollY - (84 + safeIdx * 23);
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 0.72 });
    } else {
      window.scrollTo({ top: targetY, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  };

  const hoveredThumb = hoveredId ? experimentThumbs[hoveredId] : undefined;

  return (
    <section
      id="projects"
      data-surface-tone="dark"
      aria-label="Featured Projects — Stacked Cards"
      className="relative bg-[#08080A] py-20 text-foreground md:py-28"
    >
      {/* Ambient lighting behind the stacked deck with scroll-linked drift */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          data-scroll-parallax
          data-parallax-y="-52"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 65% 42% at 50% 24%, rgba(255,69,38,0.13) 0%, transparent 72%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-5 md:px-10">
        {/* Chapter header + interactive project tabs */}
        <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-white/16 pb-6 md:mb-14">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.14em] text-terracotta-text uppercase tabular-nums">
              <ScrollRevealNumber>02.</ScrollRevealNumber>
              <span className="h-px w-8 bg-white/28" aria-hidden="true" />
              <span className="text-[#C8C4BC]">Featured Projects · Stacked Cards</span>
            </p>
            <h2 className="type-depth mt-3 font-display text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.04] font-semibold tracking-[-0.03em] text-[#F3F1EA]">
              <GsapTextReveal text="Things I've" />{" "}
              <Serif className="font-normal text-terracotta-text">actually</Serif>{" "}
              <GsapTextReveal text="built." delay={0.12} />
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Select project"
          >
            {featuredProjects.map((proj, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={proj.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => jumpToCard(idx)}
                  className={cn(
                    "rounded-sm border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors",
                    selected
                      ? "border-[#FF4526] bg-[#FF4526] font-semibold text-[#08080A]"
                      : "border-white/20 bg-[#121216] text-[#D4D0C8] hover:border-white/40 hover:text-[#F3F1EA]",
                  )}
                >
                  0{idx + 1}
                  <span className="ml-1.5 hidden sm:inline">{proj.name.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Physical Overlapping Stacked Cards Deck */}
        <div ref={stackRef} className="relative space-y-12 pb-16 sm:space-y-16 md:space-y-24">
          {featuredProjects.map((project, index) => (
            <StackedProjectCard
              key={project.id}
              project={project}
              index={index}
              isCurrent={index === activeIndex}
              setCardRef={(el) => {
                cardRefs.current[index] = el;
              }}
            />
          ))}
        </div>
      </div>

      {/* Preserved Other Experiments Archive */}
      <div
        className="relative mx-auto mt-10 max-w-7xl border-t border-line px-5 pt-20 pb-8 md:mt-16 md:px-10 md:pt-24"
        onPointerMove={(e) => {
          if (canPreview) setPointer({ x: e.clientX, y: e.clientY });
        }}
      >
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <h3 className="font-display text-[clamp(1.75rem,3.8vw,2.8rem)] leading-none font-semibold tracking-[-0.03em] text-[#F3F1EA]">
            <GsapTextReveal text="Other" />{" "}
            <Serif className="font-normal text-terracotta-text">experiments</Serif>
          </h3>
          <a
            href="https://github.com/goodtobeannonymous"
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-underline inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-foreground uppercase hover:text-terracotta-text"
          >
            All repositories
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </Reveal>

        <ul className="mt-8 border-b border-line">
          {experiments.map((project, index) => (
            <ExperimentRow
              key={project.id}
              project={project}
              index={index}
              onHover={setHoveredId}
            />
          ))}
        </ul>

        {canPreview && hoveredThumb ? (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed z-40 hidden w-64 overflow-hidden rounded-sm border border-terracotta/60 bg-card shadow-2xl lg:block"
            style={{
              left: pointer.x + 24,
              top: pointer.y - 80,
            }}
          >
            <img
              src={hoveredThumb.src}
              alt=""
              className="block aspect-[16/10] w-full object-cover object-top"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ---------- Legacy scene exports kept for compatibility ---------- */

export function FeaturedProjectScene({
  project,
  index,
  total,
  onPrev,
  onNext,
}: {
  project: Project;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onSelectProject: (idx: number) => void;
}) {
  return (
    <section aria-label={`Featured project: ${project.name}`} className="bg-background p-8">
      <p>
        0{index + 1} / 0{total}
      </p>
      <h2>{project.name}</h2>
      <p>{project.short}</p>
      <ProjectActions project={project} />
      <button type="button" onClick={onPrev}>
        <ArrowLeft className="size-4" />
      </button>
      <button type="button" onClick={onNext}>
        <ArrowRight className="size-4" />
      </button>
    </section>
  );
}

export function ExperimentsArchiveScene({
  onPrev,
  onNext,
}: {
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <section aria-label="Other experiments" className="bg-background p-8">
      <h2>Other experiments</h2>
      <button type="button" onClick={onPrev}>
        Prev
      </button>
      <button type="button" onClick={onNext}>
        Next
      </button>
    </section>
  );
}
