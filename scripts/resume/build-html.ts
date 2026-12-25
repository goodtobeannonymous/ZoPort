import { mkdirSync, writeFileSync } from "node:fs";

mkdirSync(new URL("./out/", import.meta.url), { recursive: true });
import {
  profile,
  socials,
  skillGroups,
  featuredProjects,
  experiments,
  journey,
  educationEntry,
  interests,
} from "../../src/lib/content.ts";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const contactLinks = [
  `<a href="mailto:${profile.email}">${profile.email}</a>`,
  ...socials.map(
    (s) =>
      `<a href="${s.href}">${s.href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a>`,
  ),
];

/* ---------- ATS ---------- */
const ats = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Zobayer Hasan - Resume</title>
<style>
@page{size:A4;margin:13mm 15mm}
*{box-sizing:border-box}
body{font-family:Arial,Helvetica,sans-serif;font-size:9.6pt;line-height:1.36;color:#111;margin:0}
h1{font-size:23pt;margin:0;letter-spacing:-.3pt}
.title{font-size:11.5pt;margin:2pt 0 6pt;color:#333}
.contact{font-size:9.4pt;color:#222}
a{color:#111;text-decoration:none}
h2{font-size:10.5pt;text-transform:uppercase;letter-spacing:1.2pt;border-bottom:1pt solid #111;padding-bottom:2.5pt;margin:10pt 0 5pt}
h3{font-size:10.6pt;margin:0}
p{margin:0 0 4pt}
ul{margin:3pt 0 0;padding-left:14pt}
li{margin-bottom:1.5pt}
.item{margin-bottom:6pt;break-inside:avoid}
.meta{font-size:9.4pt;color:#333}
.row{display:flex;justify-content:space-between;gap:10pt;align-items:baseline}
</style></head><body>
<h1>${profile.name}</h1>
<p class="title">${esc(profile.title)}</p>
<p class="contact">${profile.location} | ${contactLinks.join(" | ")}</p>

<h2>Professional Summary</h2>
<p>${esc(profile.summary)}</p>

<h2>Technical Skills</h2>
${skillGroups.map((g) => `<p><strong>${esc(g.title)}:</strong> ${g.skills.map(esc).join(", ")}</p>`).join("")}

<h2>Selected Projects</h2>
${featuredProjects
  .map(
    (p) => `<div class="item">
<div class="row"><h3>${esc(p.name)} - ${esc(p.kind)}</h3><span class="meta">${p.status} (${esc(p.statusNote)})</span></div>
<p>${esc(p.short)}</p>
<ul>${p.features
      .slice(0, 3)
      .map((f) => `<li>${esc(f)}</li>`)
      .join("")}</ul>
<p class="meta" style="margin-top:3pt"><strong>Technologies:</strong> ${p.tech.join(", ")}</p>
<p class="meta">${[p.live ? `Live: <a href="${p.live}">${p.live}</a>` : "", p.github ? `Repository: <a href="${p.github}">${p.github}</a>` : ""].filter(Boolean).join(" | ")}</p>
</div>`,
  )
  .join("")}

<h2>Additional Projects</h2>
<ul>${experiments.map((p) => `<li><strong>${esc(p.name)}</strong> (${p.tech.join(", ")}): ${esc(p.short)}</li>`).join("")}</ul>

<h2>Independent Development Experience</h2>
<p class="meta">Self-directed personal projects; not formal employment.</p>
<ul>${journey.map((j) => `<li><strong>${esc(j.title)}</strong> (${esc(j.when)}): ${esc(j.body)}</li>`).join("")}</ul>

<h2>Education</h2>
<div class="row"><h3>${esc(educationEntry.qualification)}</h3><span class="meta">${educationEntry.status}</span></div>
<p class="meta">${educationEntry.place}</p>

<h2>Areas of Interest</h2>
<p>${interests.map((i) => esc(i.name)).join(", ")}</p>
</body></html>`;
writeFileSync(new URL("./out/ats.html", import.meta.url), ats);

/* ---------- Creative ---------- */
const creative = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Zobayer Hasan - Creative Resume</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Geist:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap">
<style>
@page{size:A4;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
:root{--bg:#0c0c14;--fg:#f2f0e8;--mut:#b2b0bf;--dim:#7d7b8c;--volt:#c6f24a;--aqua:#6fd7ee;--iris:#9a6bff;--line:rgba(255,255,255,.12)}
html,body{margin:0;background:var(--bg)}
body{font-family:Geist,sans-serif;color:var(--fg);font-size:8.6pt;line-height:1.5}
.page{width:210mm;height:297mm;padding:13mm 15mm 13mm;position:relative;overflow:hidden;break-after:page;background:
 radial-gradient(90mm 70mm at 0% 0%,rgba(154,107,255,.32),transparent 70%),
 radial-gradient(80mm 70mm at 100% 18%,rgba(111,215,238,.16),transparent 70%),
 radial-gradient(90mm 60mm at 40% 100%,rgba(198,242,74,.09),transparent 70%),var(--bg)}
.page:last-child{break-after:auto}
a{color:inherit;text-decoration:none}
.eyebrow{font-family:"JetBrains Mono",monospace;font-size:6.4pt;letter-spacing:.22em;text-transform:uppercase;color:var(--mut)}
.volt{color:var(--volt)}
h1{font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-size:50pt;line-height:.86;letter-spacing:-.06em;text-transform:uppercase;margin:5mm 0 0}
h1 span{color:var(--volt)}
.role{font-family:"Bricolage Grotesque",sans-serif;font-size:14pt;font-weight:500;letter-spacing:-.02em;margin-top:5mm}
.role em,.serif{font-family:"Instrument Serif",serif;font-style:italic;font-weight:400}
.role em{font-size:16.5pt}
.tag{font-family:"Instrument Serif",serif;font-style:italic;font-size:13pt;color:var(--mut);margin-top:1.5mm}
.top{display:flex;justify-content:space-between;align-items:flex-start}
.grid{display:grid;grid-template-columns:58mm 1fr;gap:10mm;margin-top:7mm}
h2{font-family:"JetBrains Mono",monospace;font-size:6.6pt;letter-spacing:.22em;text-transform:uppercase;color:var(--volt);font-weight:500;border-top:1px solid var(--line);padding-top:3.5mm;margin:0 0 3.5mm}
section{margin-bottom:6mm}
h3{font-family:"Bricolage Grotesque",sans-serif;font-size:10pt;font-weight:600;letter-spacing:-.01em;margin:0}
p{margin:0}
.mut{color:var(--mut)}.dim{color:var(--dim)}
.chips{display:flex;flex-wrap:wrap;gap:1.2mm;margin:1.6mm 0 2.8mm}
.chip{font-family:"JetBrains Mono",monospace;font-size:6.3pt;border:1px solid var(--line);background:rgba(255,255,255,.04);border-radius:1.2mm;padding:.7mm 1.6mm}
.contact li{list-style:none;margin-bottom:1.6mm;word-break:break-all}
ul{margin:0;padding:0}
.summary{font-family:"Bricolage Grotesque",sans-serif;font-size:10.4pt;line-height:1.5;font-weight:500;letter-spacing:-.005em}
.proj{margin-bottom:5.5mm;break-inside:avoid}
.proj .head{display:flex;justify-content:space-between;align-items:baseline;gap:4mm}
.proj h3{font-size:14pt;letter-spacing:-.03em}
.mono{font-family:"JetBrains Mono",monospace;font-size:6.3pt}
.feat li{list-style:none;padding-left:5mm;position:relative;margin-top:.8mm;color:#dedce6}
.feat li:before{content:"";position:absolute;left:0;top:2.1mm;width:3mm;height:1px;background:var(--volt)}
.step{display:grid;grid-template-columns:27mm 1fr;gap:4mm;margin-bottom:3.4mm;break-inside:avoid}
.foot{position:absolute;left:15mm;right:15mm;bottom:8mm;display:flex;justify-content:space-between}
.glass{border:1px solid var(--line);background:linear-gradient(150deg,rgba(255,255,255,.08),rgba(255,255,255,.02));border-radius:5mm;padding:6mm}
</style></head><body>
<div class="page">
 <div class="top"><span class="eyebrow"><span class="volt">●</span>&nbsp; Résumé — 2026</span><span class="eyebrow">${profile.location}</span></div>
 <h1><span>Zobayer</span><br>Hasan<span>.</span></h1>
 <p class="role">Vibe Coder &amp; <em>Creative Technologist</em></p>
 <p class="tag">${esc(profile.tagline)}</p>
 <div class="grid">
  <aside>
   <section><h2>Contact</h2><ul class="contact">
     <li><a href="mailto:${profile.email}">${profile.email}</a></li>
     ${socials.map((s) => `<li><span class="dim">${s.label}</span> &nbsp;<a href="${s.href}">${esc(s.handle)}</a></li>`).join("")}
   </ul></section>
   <section><h2>Technical skills</h2>
     ${skillGroups.map((g) => `<h3>${esc(g.title)}</h3><div class="chips">${g.skills.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>`).join("")}
   </section>
   <section><h2>Education</h2><h3>${esc(educationEntry.qualification)}</h3><p class="mut">${educationEntry.status} · ${educationEntry.place}</p></section>
  </aside>
  <div>
   <section><h2>Profile</h2><p class="summary">${esc(profile.summary)}</p></section>
   <section><h2>Selected projects</h2>
    ${featuredProjects.slice(0, 2).map(projectHtml).join("")}
   </section>
  </div>
 </div>
 <div class="foot"><span class="eyebrow">${profile.name}</span><span class="eyebrow">01 / 02</span></div>
</div>
<div class="page">
 <div class="top"><span class="eyebrow"><span class="volt">●</span>&nbsp; ${profile.name}</span><span class="eyebrow">Projects &amp; journey</span></div>
 <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:8mm">
  <div>
   <section><h2>Selected projects, continued</h2>${featuredProjects.slice(2).map(projectHtml).join("")}</section>
   <section><h2>Other experiments</h2>
    ${experiments.map((p) => `<div style="margin-bottom:3mm;break-inside:avoid"><h3>${esc(p.name)} <span class="mono dim" style="font-weight:400">&nbsp;${p.tech.join(" / ")}</span></h3><p class="mut">${esc(p.short)}</p></div>`).join("")}
   </section>
  </div>
  <div>
   <section><h2>Independent development experience</h2>
    ${journey.map((j) => `<div class="step"><span class="eyebrow" style="padding-top:.6mm">${esc(j.when)}</span><div><h3>${esc(j.title)}</h3><p class="mut">${esc(j.body)}</p></div></div>`).join("")}
   </section>
   <section><h2>Areas of interest</h2><div class="chips">${interests.map((i) => `<span class="chip">${esc(i.name)}</span>`).join("")}</div></section>
   <div class="glass"><p class="serif" style="font-size:15pt;line-height:1.2">“${esc(profile.secondary)}”</p><p class="eyebrow" style="margin-top:3mm">github.com/goodtobeannonymous</p></div>
  </div>
 </div>
 <div class="foot"><span class="eyebrow">${profile.email}</span><span class="eyebrow">02 / 02</span></div>
</div>
</body></html>`;
function projectHtml(p: (typeof featuredProjects)[number]) {
  return `<div class="proj"><div class="head"><h3>${esc(p.name)}</h3><span class="mono dim">${p.status} · ${esc(p.statusNote)}</span></div>
  <p class="volt" style="font-size:7.6pt;margin:.6mm 0 1.4mm">${esc(p.kind)}</p>
  <p class="mut">${esc(p.short)}</p>
  <ul class="feat">${p.features
    .slice(0, 3)
    .map((f) => `<li>${esc(f)}</li>`)
    .join("")}</ul>
  <p class="mono" style="margin-top:1.8mm;color:#cfcdd8">${p.tech.join(" / ")}</p>
  <p class="mono dim" style="margin-top:1mm">${[p.live, p.github]
    .filter(Boolean)
    .map((u) => `<a href="${u}">${u!.replace(/^https?:\/\//, "")}</a>`)
    .join(" &nbsp;·&nbsp; ")}</p></div>`;
}
writeFileSync(new URL("./out/creative.html", import.meta.url), creative);
