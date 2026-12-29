#!/usr/bin/env python3
"""Write evidence/sha256sums.txt for the fixed deliverable files."""
from __future__ import annotations

import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "evidence" / "sha256sums.txt"
EXCLUDE_DIRS = {".git", ".pytest_cache", "__pycache__", "evidence", "node_modules"}
EXCLUDE_FILES = {".gitignore"}


def digest(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(131072), b""):
            h.update(block)
    return h.hexdigest()


def main() -> None:
    rows = []
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(ROOT)
        if any(part in EXCLUDE_DIRS for part in rel.parts) or path.name in EXCLUDE_FILES:
            continue
        rows.append((str(rel).replace("\\", "/"), digest(path)))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("".join(f"{value}  {name}\n" for name, value in rows), encoding="utf-8", newline="\n")
    print(f"{len(rows)} files hashed -> {OUT}")


if __name__ == "__main__":
    main()
