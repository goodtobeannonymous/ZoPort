"""Renders the two résumé PDFs into public/resume from the HTML built by build-html.ts.

Usage (from the project root):
    bun scripts/resume/build-html.ts && python3 scripts/resume/build-pdf.py
"""
import asyncio
from pathlib import Path

from playwright.async_api import async_playwright

HERE = Path(__file__).parent
OUT = HERE.parent.parent / "public" / "resume"
JOBS = [("ats", "Zobayer-Hasan-Resume-ATS.pdf"), ("creative", "Zobayer-Hasan-Resume-Creative.pdf")]


async def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()
        for name, filename in JOBS:
            await page.goto((HERE / "out" / f"{name}.html").as_uri(), wait_until="load")
            await page.evaluate("document.fonts.ready")
            await page.pdf(path=str(OUT / filename), format="A4", print_background=True, prefer_css_page_size=True)
        await browser.close()


asyncio.run(main())
