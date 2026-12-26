import { createFileRoute } from "@tanstack/react-router";

import portrait from "@/assets/zobayer-cutout.webp.asset.json";
import { LiquidScrollEdge } from "@/components/site/Atmosphere";
import { FinaleScene } from "@/components/site/contact";
import { Hero } from "@/components/site/hero";
import { Interests } from "@/components/site/InterestScenes";
import { Journey } from "@/components/site/JourneyTimeline";
import { GlobalScrollMotion } from "@/components/site/motion";
import { SiteNav } from "@/components/site/nav";
import { Projects } from "@/components/site/projects";
import { About, Education, Intro, Skills, SpeedMarquee } from "@/components/site/sections";
import { educationEntry, languages, profile, SITE_URL, socials } from "@/lib/content";

const title = "Zobayer Hasan — Creative Web Developer & HSC Student";
const description =
  "Portfolio of Zobayer Hasan, an HSC Science student at Bogura Government College (expected 2027), building creative web experiences, Android apps, and AI-assisted projects including Zaily and ChatReverse.";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: profile.name,
      jobTitle: educationEntry.status,
      description,
      url: SITE_URL,
      email: `mailto:${profile.email}`,
      image: `${SITE_URL}${portrait.url}`,
      alumniOf: {
        "@type": "EducationalOrganization",
        name: educationEntry.institution,
      },
      address: { "@type": "PostalAddress", addressLocality: "Bogura", addressCountry: "BD" },
      knowsLanguage: languages.map((lang) => ({
        "@type": "Language",
        name: lang.name,
        alternateName: lang.native,
      })),
      sameAs: socials.filter((social) => social.id !== "portfolio").map((social) => social.href),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: `${profile.name} — Portfolio`,
      url: SITE_URL,
      description,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: SITE_URL },
      { property: "og:image", content: `${SITE_URL}/images/shot-zaily.webp` },
      {
        property: "og:image:alt",
        content: "Zobayer Hasan portfolio and Zaily Android showcase preview",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: `${SITE_URL}/images/shot-zaily.webp` },
    ],
    links: [
      { rel: "canonical", href: SITE_URL },
      { rel: "preload", as: "image", href: portrait.url, fetchPriority: "high" },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(structuredData) }],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#08080A] text-foreground">
      <GlobalScrollMotion />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-sm focus:bg-terracotta focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <SiteNav home />

      <main id="main" className="relative z-10 w-full">
        {/* Hero with big leading portrait, Six-Stroke Intro & Symbiotic Bottom Curve */}
        <Hero />

        {/* Editorial Introduction flowing directly out of Hero's symbiotic bottom curve */}
        <Intro />

        {/* Seamless organic wave: deep charcoal -> warm white */}
        <LiquidScrollEdge fromTone="dark" toTone="paper" variant={0} idSuffix="intro-about" />

        {/* About Me — Stacked Editorial Cards */}
        <About />

        {/* Seamless organic wave: warm white -> deep charcoal */}
        <LiquidScrollEdge fromTone="paper" toTone="dark" variant={1} idSuffix="about-projects" />

        {/* Featured Projects — GPU-safe Cards Cascade + Experiments Archive */}
        <Projects />

        {/* Kinetic ribbon bridging Projects into the Vertical Timeline */}
        <SpeedMarquee />

        {/* Vertical Development Journey Timeline */}
        <Journey />

        {/* Seamless organic wave: deep charcoal -> warm white */}
        <LiquidScrollEdge fromTone="dark" toTone="paper" variant={2} idSuffix="journey-skills" />

        {/* Skills & Technologies */}
        <Skills />

        {/* Seamless organic wave: warm white -> deep charcoal */}
        <LiquidScrollEdge fromTone="paper" toTone="dark" variant={0} idSuffix="skills-interests" />

        {/* What Keeps Me Curious — Scroll-driven Showcase */}
        <Interests />

        {/* Seamless organic wave: deep charcoal -> warm white */}
        <LiquidScrollEdge
          fromTone="dark"
          toTone="paper"
          variant={1}
          idSuffix="interests-education"
        />

        {/* Layered Closing Finale: Education recedes subtly while Contact/Footer rises over it */}
        <div className="relative bg-paper">
          <Education />
          <FinaleScene />
        </div>
      </main>
    </div>
  );
}
