#!/usr/bin/env python3
"""Capture the final screenshots referenced by the visual review."""
from __future__ import annotations

import json
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PAGE = (ROOT / "reference" / "index.html").as_uri()
OUT = ROOT / "evidence" / "screenshots"


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    report = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        desktop = browser.new_context(viewport={"width": 1440, "height": 900}, offline=True, device_scale_factor=1)
        page = desktop.new_page()
        page.goto(PAGE, wait_until="load")
        page.wait_for_function("window.__tideline")
        page.wait_for_timeout(550)
        for hour, name in ((5.0, "desktop-0500.png"), (12.0, "desktop-1200.png"), (18.0, "desktop-1800.png"), (23.0, "desktop-2300.png")):
            page.evaluate("h => window.__tideline.setTime(h)", hour)
            page.wait_for_timeout(550)
            page.screenshot(path=str(OUT / name), full_page=False)
            report.append({"file": name, "viewport": [1440, 900], "hour": hour})
        page.evaluate("window.__tideline.setTime(18.25)")
        page.wait_for_timeout(550)
        page.screenshot(path=str(OUT / "desktop-1815.png"), full_page=False)
        report.append({"file": "desktop-1815.png", "viewport": [1440, 900], "hour": 18.25})

        tablet = browser.new_context(viewport={"width": 1024, "height": 768}, offline=True, device_scale_factor=1)
        tpage = tablet.new_page()
        tpage.goto(PAGE, wait_until="load")
        tpage.wait_for_function("window.__tideline")
        tpage.wait_for_timeout(550)
        tpage.screenshot(path=str(OUT / "tablet-1815-full.png"), full_page=True)
        report.append({"file": "tablet-1815-full.png", "viewport": [1024, 768], "fullPage": True, "hour": 18.25})

        mobile = browser.new_context(viewport={"width": 390, "height": 844}, offline=True, device_scale_factor=1)
        mpage = mobile.new_page()
        mpage.goto(PAGE, wait_until="load")
        mpage.wait_for_function("window.__tideline")
        mpage.wait_for_timeout(550)
        mpage.screenshot(path=str(OUT / "mobile-1815.png"), full_page=True)
        report.append({"file": "mobile-1815.png", "viewport": [390, 844], "fullPage": True, "hour": 18.25})
        mpage.evaluate("window.__tideline.setTime(12.0)")
        mpage.wait_for_timeout(550)
        mpage.locator('[data-species-id="mullet"]').click()
        mpage.wait_for_timeout(100)
        mpage.screenshot(path=str(OUT / "mobile-1200-mullet.png"), full_page=True)
        report.append({"file": "mobile-1200-mullet.png", "viewport": [390, 844], "fullPage": True, "hour": 12.0, "selected": "mullet"})

        reduced = browser.new_context(viewport={"width": 1440, "height": 900}, offline=True, device_scale_factor=1, reduced_motion="reduce")
        rpage = reduced.new_page()
        rpage.goto(PAGE, wait_until="load")
        rpage.wait_for_function("window.__tideline")
        rpage.wait_for_timeout(700)
        rpage.screenshot(path=str(OUT / "desktop-reduced-motion.png"), full_page=False)
        report.append({"file": "desktop-reduced-motion.png", "viewport": [1440, 900], "reducedMotion": True, "autoDisabled": rpage.locator("#auto-button").is_disabled()})

        for context in (desktop, tablet, mobile, reduced):
            context.close()
        browser.close()
    (ROOT / "evidence" / "screenshot-manifest.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
