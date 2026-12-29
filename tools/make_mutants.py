#!/usr/bin/env python3
"""Build five deliberate defects for the negative-control suite.

Each mutant is a copy of the reference plus one change. The tests assert that
the relevant check catches it; the mutants are never shipped in the task package.
"""
from __future__ import annotations

import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REFERENCE = ROOT / "reference"

MUTANTS = {
    "linear": {
        "check": "Q2",
        "description": "replace PCHIP with linear interpolation",
    },
    "threshold": {
        "check": "Q4/F5",
        "description": "move the barnacle threshold from 2.05 to 2.10 m",
    },
    "keyboard": {
        "check": "F7",
        "description": "render species controls as non-focusable divs",
    },
    "license": {
        "check": "S2",
        "description": "remove LICENSE-CONTENT.md from the package",
    },
    "boil": {
        "check": "V3",
        "description": "freeze the line-boil frame at zero",
    },
}


def build_browser_mutant(name: str, dest: Path) -> Path:
    """Copy reference/ and apply one browser-visible defect."""
    if name not in MUTANTS or name == "license":
        raise ValueError(f"not a browser mutant: {name}")
    target = dest / "reference"
    shutil.copytree(REFERENCE, target)
    if name == "linear":
        index = target / "index.html"
        html = index.read_text(encoding="utf-8")
        override = """
  <script>
    (function () {
      var rows = window.TIDELINE_TIDE.rows;
      window.TideMath.heightAt = function (hour) {
        if (hour <= rows[0].hour) return rows[0].height;
        if (hour >= rows[rows.length - 1].hour) return rows[rows.length - 1].height;
        for (var i = 0; i < rows.length - 1; i += 1) {
          if (hour >= rows[i].hour && hour <= rows[i + 1].hour) {
            var t = (hour - rows[i].hour) / (rows[i + 1].hour - rows[i].hour);
            return rows[i].height + t * (rows[i + 1].height - rows[i].height);
          }
        }
        return rows[rows.length - 1].height;
      };
    })();
  </script>
"""
        if "window.TideMath.heightAt" in html:
            raise RuntimeError("linear mutant already applied")
        index.write_text(html.replace("</body>", override + "\n</body>"), encoding="utf-8", newline="\n")
    elif name == "threshold":
        species = target / "data" / "species.js"
        text = species.read_text(encoding="utf-8")
        if '"threshold": 2.05' not in text:
            raise RuntimeError("barnacle threshold marker not found")
        species.write_text(text.replace('"threshold": 2.05', '"threshold": 2.10', 1), encoding="utf-8", newline="\n")
    elif name == "keyboard":
        app = target / "src" / "app.js"
        text = app.read_text(encoding="utf-8")
        marker = 'var button = document.createElement("button");'
        if marker not in text:
            raise RuntimeError("species button marker not found")
        app.write_text(
            text.replace(marker, 'var button = document.createElement("div");'),
            encoding="utf-8",
            newline="\n",
        )
    elif name == "boil":
        app = target / "src" / "app.js"
        text = app.read_text(encoding="utf-8")
        marker = "lastBoil = (lastBoil + 1) % 3;"
        if marker not in text:
            raise RuntimeError("boil marker not found")
        app.write_text(text.replace(marker, "lastBoil = 0;"), encoding="utf-8", newline="\n")
    return target


def build_license_mutant(root: Path, dest: Path) -> Path:
    """A package copy with the content licence removed."""
    target = dest
    target.mkdir(parents=True, exist_ok=True)
    for name in ("SOURCES.md", "LICENSE"):
        shutil.copy2(root / name, target / name)
    return target


if __name__ == "__main__":
    import tempfile

    with tempfile.TemporaryDirectory() as raw:
        base = Path(raw)
        for name in MUTANTS:
            if name == "license":
                build_license_mutant(ROOT, base / name)
            else:
                build_browser_mutant(name, base / name)
            print(f"built {name}: {MUTANTS[name]['check']} — {MUTANTS[name]['description']}")
