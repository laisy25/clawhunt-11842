#!/usr/bin/env python3
"""Re-render the three 800x1000 input plates from the reference implementation.

The plates are original input material, not third-party artwork. They are
produced locally from the same source code that ships with the reference page.
Requires Playwright + Chromium. No network access is used.
"""
from __future__ import annotations

import struct
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PAGE = ROOT / "reference" / "index.html"
STYLE = HERE / "style-board.html"
OUT = HERE


def png_size(path: Path) -> tuple[int, int]:
    data = path.read_bytes()[:24]
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError(f"not PNG: {path}")
    return struct.unpack(">II", data[16:24])


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 800, "height": 1000}, device_scale_factor=1)
        page = context.new_page()
        for hour, name in ((5.0, "plate-0500.png"), (12.0, "plate-1200.png")):
            page.goto(PAGE.as_uri() + "?plate=1", wait_until="load")
            page.wait_for_function("window.__tideline")
            page.evaluate("h => window.__tideline.setTime(h)", hour)
            page.wait_for_timeout(800)
            page.screenshot(path=str(OUT / name), full_page=False)
        page.goto(STYLE.as_uri(), wait_until="load")
        page.wait_for_timeout(350)
        page.screenshot(path=str(OUT / "plate-style.png"), full_page=False)
        context.close()
        browser.close()
    for name in ("plate-0500.png", "plate-1200.png", "plate-style.png"):
        path = OUT / name
        print(f"{name}: {png_size(path)} {path.stat().st_size} bytes")


if __name__ == "__main__":
    main()
