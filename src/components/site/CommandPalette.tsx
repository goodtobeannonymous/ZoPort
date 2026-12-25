import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, FileText, MonitorSmartphone, Search, X } from "lucide-react";
import { toast } from "sonner";

import { navItems, profile, socials } from "@/lib/content";

interface CommandAction {
  id: string;
  label: string;
  group: "Navigate" | "Actions" | "Profiles";
  hint?: string;
  run: () => void;
}

/**
 * Lightweight, keyboard-accessible Command Palette (⌘K / Ctrl+K) for quick
 * section jumping, copying email, opening résumé, and visiting verified profiles.
 */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const actions = useMemo<CommandAction[]>(() => {
    const scrollTo = (id: string) => {
      onClose();
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
      } else {
        void navigate({ to: "/", hash: id === "top" ? "" : id });
      }
    };

    const navActions: CommandAction[] = [
      {
        id: "nav-about",
        label: "About",
        group: "Navigate",
        hint: "#about",
        run: () => scrollTo("about"),
      },
      {
        id: "nav-projects",
        label: "Projects",
        group: "Navigate",
        hint: "#projects",
        run: () => scrollTo("projects"),
      },
      {
        id: "nav-journey",
        label: "Development Journey",
        group: "Navigate",
        hint: "#journey",
        run: () => scrollTo("journey"),
      },
      {
        id: "nav-skills",
        label: "Skills",
        group: "Navigate",
        hint: "#skills",
        run: () => scrollTo("skills"),
      },
      {
        id: "nav-interests",
        label: "Interests & Curiosity",
        group: "Navigate",
        hint: "#interests",
        run: () => scrollTo("interests"),
      },
      {
        id: "nav-education",
        label: "Education",
        group: "Navigate",
        hint: "#education",
        run: () => scrollTo("education"),
      },
      {
        id: "nav-contact",
        label: "Contact",
        group: "Navigate",
        hint: "#contact",
        run: () => scrollTo("contact"),
      },
      {
        id: "nav-languages",
        label: "Languages",
        group: "Navigate",
        hint: "#languages",
        run: () => scrollTo("languages"),
      },
    ];

    const utilityActions: CommandAction[] = [
      {
        id: "act-resume",
        label: "View Résumé",
        group: "Actions",
        hint: "/resume",
        run: () => {
          onClose();
          void navigate({ to: "/resume" });
        },
      },
      {
        id: "act-email",
        label: copied ? "Email Copied" : "Copy Email Address",
        group: "Actions",
        hint: profile.email,
        run: () => {
          void navigator.clipboard?.writeText(profile.email).then(() => {
            setCopied(true);
            toast.success("Email address copied");
            window.setTimeout(() => {
              setCopied(false);
              onClose();
            }, 600);
          });
        },
      },
      {
        id: "act-preview",
        label: "Responsive Viewport Tester",
        group: "Actions",
        hint: "/preview",
        run: () => {
          onClose();
          void navigate({ to: "/preview" });
        },
      },
    ];

    const profileActions: CommandAction[] = socials.map((s) => ({
      id: `social-${s.id}`,
      label: s.label,
      group: "Profiles",
      hint: s.handle,
      run: () => {
        onClose();
        window.open(s.href, "_blank", "noopener,noreferrer");
      },
    }));

    return [...navActions, ...utilityActions, ...profileActions];
  }, [navigate, onClose, copied]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        (a.hint?.toLowerCase().includes(q) ?? false),
    );
  }, [actions, query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setSelected(0);
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => (filtered.length > 0 ? (s + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) => (filtered.length > 0 ? (s - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        filtered[selected]?.run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, selected, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation command palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="no-print fixed inset-0 z-[95] flex items-start justify-center bg-black/70 px-4 pt-[14vh] backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg overflow-hidden rounded-sm border border-white/15 bg-[#151311] text-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <Search className="size-4 shrink-0 text-terracotta-text" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to section, copy email, or open profile..."
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick navigation"
                className="rounded-xs p-1 text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="max-h-[54vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="px-3 py-8 text-center text-xs text-muted-foreground">
                  No matching destination for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <ul>
                  {filtered.map((action, idx) => {
                    const active = idx === selected;
                    return (
                      <li key={action.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setSelected(idx)}
                          onClick={action.run}
                          className={`flex w-full items-center justify-between gap-3 rounded-xs px-3 py-2.5 text-left text-sm transition-colors ${
                            active
                              ? "bg-terracotta/18 text-foreground"
                              : "text-foreground/78 hover:bg-white/[0.04]"
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            {action.id === "act-email" ? (
                              copied ? (
                                <Check className="size-3.5 text-terracotta-text" />
                              ) : (
                                <Copy className="size-3.5 text-muted-foreground" />
                              )
                            ) : action.id === "act-resume" ? (
                              <FileText className="size-3.5 text-muted-foreground" />
                            ) : action.id === "act-preview" ? (
                              <MonitorSmartphone className="size-3.5 text-muted-foreground" />
                            ) : (
                              <ArrowUpRight className="size-3.5 text-terracotta-text" />
                            )}
                            <span>{action.label}</span>
                          </span>
                          <span className="truncate font-mono text-[10px] text-muted-foreground">
                            {action.hint ?? action.group}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 font-mono text-[10px] text-muted-foreground">
              <span>Arrow keys · Enter to jump</span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
