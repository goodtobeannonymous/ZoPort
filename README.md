# Zobayer Hasan — Portfolio

Personal portfolio and résumé for Zobayer Hasan, Vibe Coder & Creative Technologist.

## What's inside

- `/` — the portfolio: hero, about, skills, featured projects, development journey, education, interests, contact.
- `/resume` — the on-screen creative résumé, with downloads for both PDF versions.
- `public/resume/` — the two downloadable PDFs (creative and ATS-friendly).

## Editing content

All text lives in one file: `src/lib/content.ts` (profile, skills, projects, journey, interests, social links).
The site and both résumé PDFs read from it. After changing it, rebuild the PDFs:

```bash
bun scripts/resume/build-html.ts && python3 scripts/resume/build-pdf.py
```

(The PDF step needs Python with Playwright and Chromium installed.)

## Stack

TanStack Start (React 19, TypeScript, Vite) with Tailwind CSS v4. Design tokens are in `src/styles.css`.

## Run locally

```bash
bun install
bun run dev
```

## Deployment

This is a server-rendered React app. The simplest route is publishing from Lovable and pointing a
custom domain at it. It can also be built with `bun run build` for a host that runs JavaScript on the
server (the default target is Cloudflare Workers).

It will not run on plain shared PHP hosting (such as InfinityFree), because that kind of hosting only
serves PHP and static files and cannot run the server part of this app.

Images (portrait and project screenshots) are stored on Lovable's asset storage and referenced by the
small `*.asset.json` files in `src/assets/`. They load when the site is hosted on Lovable; on another
host, replace those references with your own image files.
