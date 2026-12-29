"""Small reusable package checks, also used by the negative-control tests."""
from __future__ import annotations

from pathlib import Path

REQUIRED_FILES = (
    "SOURCES.md",
    "LICENSE",
    "LICENSE-CONTENT.md",
)


def license_ok(root: Path) -> bool:
    """Mirror the S2 minimum: three licence/source files and the stated rights."""
    if not all((root / name).is_file() for name in REQUIRED_FILES):
        return False
    sources = (root / "SOURCES.md").read_text(encoding="utf-8")
    content = (root / "LICENSE-CONTENT.md").read_text(encoding="utf-8")
    code = (root / "LICENSE").read_text(encoding="utf-8")
    if "MIT License" not in code:
        return False
    for text in (sources, content):
        if "训练" not in text or "改写" not in text:
            return False
    for term in ("虚构", "AI", "合成", "没有真实"):
        if term not in sources:
            return False
    return True
