#!/usr/bin/env python3
"""File-level duplicate check against another public task package.

This can only show identical content hashes in the supplied directories. It
does not prove that two semantically similar prompts are different; the title,
scene, data and mechanism must be reviewed by a person.
"""
from __future__ import annotations

import argparse
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXTS = {".md", ".html", ".css", ".js", ".json", ".csv", ".py", ".txt"}
SKIP = {".git", "evidence", "node_modules", "__pycache__", ".pytest_cache"}


def digest(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(131072), b""):
            h.update(block)
    return h.hexdigest()


def files_in(root: Path) -> dict[str, str]:
    found = {}
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        if any(part in SKIP for part in path.relative_to(root).parts):
            continue
        if path.suffix.lower() not in EXTS:
            continue
        found[str(path.relative_to(root)).replace("\\", "/")] = digest(path)
    return found


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("other", type=Path, help="another package directory")
    parser.add_argument("--label", default="other", help="label for evidence output")
    parser.add_argument("--out", type=Path, default=None)
    args = parser.parse_args()
    ours = files_in(ROOT)
    theirs = files_in(args.other)
    by_hash: dict[str, list[str]] = {}
    for name, value in theirs.items():
        by_hash.setdefault(value, []).append(name)
    matches = []
    for name, value in ours.items():
        if value in by_hash:
            matches.append((name, by_hash[value]))
    lines = [
        f"ours files: {len(ours)}",
        f"other files: {len(theirs)}",
        f"other: {args.label}",
        f"identical content files: {len(matches)}",
    ]
    for name, others in matches:
        lines.append(f"MATCH {name} == {', '.join(others)}")
    text = "\n".join(lines) + "\n"
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(text, encoding="utf-8", newline="\n")
    print(text, end="")


if __name__ == "__main__":
    main()
