#!/usr/bin/env python3
"""Copy the package to a clean temp directory and run the actual checks there.

It verifies:
- the independent tide oracle;
- the full pytest suite (including the real 36-second auto sweep);
- a local static server open of reference/ (not only file://).
"""
from __future__ import annotations

import functools
import platform
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
IGNORE = shutil.ignore_patterns(".git", "__pycache__", ".pytest_cache", "*.pyc")


def run(command: list[str], cwd: Path) -> subprocess.CompletedProcess[str]:
    return subprocess.run(command, cwd=cwd, text=True, capture_output=True, encoding="utf-8", errors="replace")


def free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args) -> None:  # noqa: D401
        return


def main() -> None:
    lines = [
        f"clean-run at {datetime.now(timezone.utc).isoformat()}",
        f"python {platform.python_version()} / {platform.platform()}",
    ]
    with tempfile.TemporaryDirectory(prefix="clawhunt11842-clean-") as raw:
        clean = Path(raw) / "project"
        shutil.copytree(ROOT, clean, ignore=IGNORE)
        oracle = run([sys.executable, "tests/oracle.py"], clean)
        lines.extend(["", "== oracle ==", oracle.stdout, oracle.stderr])
        tests = run([sys.executable, "-m", "pytest", "-q", "-p", "no:asyncio"], clean)
        lines.extend(["", "== pytest ==", tests.stdout, tests.stderr])
        lines.append(f"pytest returncode: {tests.returncode}")

        port = free_port()
        handler = functools.partial(QuietHandler, directory=str(clean))
        server = ThreadingHTTPServer(("127.0.0.1", port), handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            time.sleep(0.35)
            with sync_playwright() as p:
                browser = p.chromium.launch()
                context = browser.new_context(viewport={"width": 1440, "height": 900})
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda exc: errors.append(str(exc)))
                page.goto(f"http://127.0.0.1:{port}/reference/", wait_until="load")
                page.wait_for_function("window.__tideline")
                page.wait_for_timeout(300)
                server_state = page.evaluate("window.__tideline.getState()")
                title = page.title()
                context.close()
                browser.close()
            lines.extend(
                [
                    "",
                    f"== local static server http://127.0.0.1:{port}/reference/ ==",
                    f"title: {title}",
                    f"state: {server_state}",
                    f"pageerrors: {errors}",
                ]
            )
        finally:
            server.shutdown()
            server.server_close()
            thread.join(timeout=3)
        lines.append("")
        lines.append(f"CLEAN RUN {'PASS' if tests.returncode == 0 and not errors else 'FAIL'}")
    output = "\n".join(lines) + "\n"
    (ROOT / "evidence" / "clean-run.txt").write_text(output, encoding="utf-8", newline="\n")
    print(output)


if __name__ == "__main__":
    main()
