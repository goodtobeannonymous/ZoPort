import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowUpRight, FileText, Printer } from "lucide-react";

import { SiteFooter } from "@/components/site/contact";
import { Magnetic } from "@/components/site/motion";
import { SiteNav } from "@/components/site/nav";
import { Serif, SocialIcon } from "@/components/site/primitives";
import {
  educationEntry,
  experiments,
  featuredProjects,
  interests,
  journey,
  profile,
  resumeFiles,
  SITE_URL,
  skillGroups,
  socials,
} from "@/lib/content";

const title = "Résumé — Zobayer Hasan";
const description =
  "Résumé of Zobayer Hasan, vibe coder and creative technologist: skills, selected projects, education and independent development experience. Download as PDF.";

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "profile" },
      { property: "og:url", content: `${SITE_URL}/resume` },
      { property: "og:image", content: `${SITE_URL}/images/shot-zaily.webp` },
      { property: "og:image:alt", content: "Zobayer Hasan Résumé" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: `${SITE_URL}/images/shot-zaily.webp` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/resume` }],
  }),
  component: ResumePage,
});

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-paper-line pt-6">
      <h2 className="mb-4 text-xs font-semibold tracking-[0.12em] text-terracotta-ink uppercase">
        {label}
      </h2>
      {children}
    </section>
  );
}

function ResumePage() {
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <SiteNav />
      <main className="relative z-10 px-5 pt-28 pb-20 md:px-10 md:pt-36">
        <div className="mx-auto max-w-6xl">
          <header className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.1em] text-terracotta-text uppercase">
                Curriculum Vitae
              </p>
              <h1 className="mt-3 font-display text-[clamp(2.8rem,8vw,5.8rem)] leading-[0.94] font-bold tracking-[-0.04em]">
                {profile.firstName}{" "}
                <Serif className="font-normal text-paper">{profile.lastName}</Serif>
              </h1>
              <p className="mt-4 font-display text-xl font-medium tracking-[-0.02em] text-foreground/90 md:text-2xl">
                Vibe Coder &amp; <Serif className="text-[1.1em]">Creative Technologist</Serif>
              </p>
            </div>

            <div className="no-print flex flex-wrap gap-3">
              <Magnetic>
                <a
                  href={resumeFiles.creative}
                  download
                  className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-terracotta px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-terracotta-text"
                >
                  <ArrowDownToLine className="size-4" aria-hidden="true" />
                  Creative PDF
                </a>
              </Magnetic>
              <a
                href={resumeFiles.ats}
                download
                className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-line-strong bg-card px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-terracotta hover:text-terracotta-text"
              >
                <FileText className="size-4" aria-hidden="true" />
                ATS-friendly PDF
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-line-strong bg-card px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-terracotta hover:text-terracotta-text"
              >
                <Printer className="size-4" aria-hidden="true" />
                Print
              </button>
            </div>
          </header>

          {/* Warm off-white editorial sheet */}
          <div className="mt-10 rounded-sm border border-paper-line bg-paper p-6 text-paper-ink md:p-12">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
              <aside className="space-y-9">
                <Block label="Contact">
                  <ul className="space-y-3 text-sm">
                    <li className="text-paper-muted">{profile.location}</li>
                    <li>
                      <a
                        href={`mailto:${profile.email}`}
                        className="inline-flex min-w-0 items-center gap-2.5 break-all text-paper-ink transition-colors hover:text-terracotta-ink"
                      >
                        <SocialIcon id="email" />
                        {profile.email}
                      </a>
                    </li>
                    {socials.map((social) => (
                      <li key={social.id}>
                        <a
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2.5 text-paper-ink transition-colors hover:text-terracotta-ink"
                        >
                          <SocialIcon id={social.id} />
                          <span>
                            {social.label}
                            <span className="text-paper-muted"> · {social.handle}</span>
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </Block>

                <Block label="Technical skills">
                  <div className="space-y-5">
                    {skillGroups.map((group) => (
                      <div key={group.id}>
                        <h3 className="font-display text-sm font-semibold text-paper-ink">
                          {group.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-paper-muted">
                          {group.skills.join(" · ")}
                        </p>
                      </div>
                    ))}
                  </div>
                </Block>

                <Block label="Education">
                  <h3 className="font-display text-base font-semibold text-paper-ink">
                    {educationEntry.qualification}
                  </h3>
                  <p className="mt-1 text-sm text-paper-muted">
                    {educationEntry.status} · {educationEntry.place}
                  </p>
                </Block>

                <Block label="Areas of interest">
                  <p className="text-sm leading-relaxed text-paper-muted">
                    {interests.map((interest) => interest.name).join(" · ")}
                  </p>
                </Block>
              </aside>

              <div className="space-y-10">
                <Block label="Profile">
                  <p className="font-display text-lg leading-relaxed font-medium tracking-[-0.01em] text-paper-ink md:text-xl">
                    {profile.summary}
                  </p>
                </Block>

                <Block label="Selected projects">
                  <div className="space-y-8">
                    {featuredProjects.map((project) => (
                      <article key={project.id}>
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                          <h3 className="font-display text-2xl font-semibold tracking-[-0.025em] text-paper-ink">
                            {project.name}
                          </h3>
                          <p className="text-xs text-paper-muted">
                            {project.status} · {project.statusNote}
                          </p>
                        </div>
                        <p className="mt-1 text-xs font-medium tracking-wide text-terracotta-ink uppercase">
                          {project.kind}
                        </p>
                        <p className="mt-2.5 text-sm leading-relaxed text-paper-muted">
                          {project.short}
                        </p>
                        <ul className="mt-3 space-y-1.5">
                          {project.features.slice(0, 3).map((feature) => (
                            <li
                              key={feature}
                              className="grid grid-cols-[1rem_minmax(0,1fr)] items-baseline gap-2 text-sm text-paper-ink/85"
                            >
                              <span className="text-xs text-terracotta-ink" aria-hidden="true">
                                —
                              </span>
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-3 text-xs text-paper-muted">
                          <span className="font-semibold text-paper-ink">Stack:</span>{" "}
                          {project.tech.join(" / ")}
                        </p>
                        <p className="no-print mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                          {project.live ? (
                            <a
                              href={project.live}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="editorial-underline inline-flex items-center gap-1 font-medium text-paper-ink hover:text-terracotta-ink"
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
                              className="editorial-underline inline-flex items-center gap-1 font-medium text-paper-ink hover:text-terracotta-ink"
                            >
                              GitHub repository
                              <ArrowUpRight className="size-3.5" aria-hidden="true" />
                            </a>
                          ) : null}
                        </p>
                      </article>
                    ))}
                  </div>
                </Block>

                <Block label="Other experiments">
                  <ul className="space-y-3">
                    {experiments.map((project) => (
                      <li key={project.id} className="text-sm leading-relaxed">
                        <span className="font-semibold text-paper-ink">{project.name}</span>
                        <span className="text-paper-muted"> · {project.tech.join(", ")}</span>
                        <br />
                        <span className="text-paper-muted">{project.short}</span>
                      </li>
                    ))}
                  </ul>
                </Block>

                <Block label="Independent development experience">
                  <ol className="space-y-5">
                    {journey.map((step) => (
                      <li
                        key={step.title}
                        className="grid gap-1 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-5"
                      >
                        <p className="pt-1 text-xs font-semibold tracking-[0.06em] text-terracotta-ink uppercase tabular-nums">
                          {step.when}
                        </p>
                        <div>
                          <h3 className="font-display text-base font-semibold text-paper-ink">
                            {step.title}
                          </h3>
                          <p className="mt-1 text-sm leading-relaxed text-paper-muted">
                            {step.body}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </Block>
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
