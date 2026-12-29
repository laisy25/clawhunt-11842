#!/usr/bin/env python3
"""Run the full test suite and write a reproducible, versioned record.

The source fingerprint is the identify.py key; it is independent of this log
file, so adding only evidence never requires re-running to make a new version.
"""
from __future__ import annotations

import importlib.metadata
import platform
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def versions() -> dict[str, str]:
    with sync_playwright() as p:
        chromium_browser = p.chromium.launch()
        chromium = chromium_browser.version
        chromium_browser.close()
        firefox_browser = p.firefox.launch()
        firefox = firefox_browser.version
        firefox_browser.close()
    return {
        "python": platform.python_version(),
        "platform": platform.platform(),
        "pytest": importlib.metadata.version("pytest"),
        "playwright": importlib.metadata.version("playwright"),
        "chromium": chromium,
        "firefox": firefox,
    }


def code_key() -> str:
    result = subprocess.run(
        [sys.executable, "identify.py", "--json"],
        cwd=ROOT,
        text=True,
        capture_output=True,
        encoding="utf-8",
        check=True,
    )
    import json

    return json.loads(result.stdout)["key"]["combined"]


def main() -> None:
    env = versions()
    key = code_key()
    command = [sys.executable, "-m", "pytest", "-q", "-p", "no:asyncio"]
    result = subprocess.run(command, cwd=ROOT, text=True, capture_output=True, encoding="utf-8", errors="replace")
    stamp = datetime.now(timezone.utc).isoformat()
    header = [
        f"recorded: {stamp}",
        f"python: {env['python']} / {env['platform']}",
        f"pytest: {env['pytest']}",
        f"playwright: {env['playwright']}",
        f"chromium: {env['chromium']}",
        f"firefox: {env['firefox']}",
        f"code fingerprint (identify.py key): {key}",
        "command: python -m pytest -q -p no:asyncio",
        "Note: tests were run against the source tree with this fingerprint. The log file itself is evidence only.",
        "",
        "== pytest ==",
    ]
    body = "\n".join(header) + "\n" + result.stdout + result.stderr + f"\nreturncode: {result.returncode}\n"
    (ROOT / "evidence" / "tests.txt").write_text(body, encoding="utf-8", newline="\n")
    (ROOT / "evidence" / "env.txt").write_text(
        "\n".join(f"{name}: {value}" for name, value in {**env, "code_fingerprint": key}.items()) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    print(body)
    raise SystemExit(result.returncode)


if __name__ == "__main__":
    main()
