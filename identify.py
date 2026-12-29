#!/usr/bin/env python3
"""Fingerprint the task statement, data and reference entry points."""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TRACKED = [
    "brief/brief.md",
    "materials/tide.csv",
    "materials/species.json",
    "materials/scene-spec.json",
    "materials/art-direction.md",
    "reference/index.html",
    "reference/styles.css",
    "reference/src/tide.js",
    "reference/src/scene.js",
    "reference/src/app.js",
    "reference/data/tide.js",
    "reference/data/species.js",
    "rubric/RUBRIC.md",
]


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(131072), b""):
            digest.update(block)
    return digest.hexdigest()


def digest_for(paths: list[str]) -> str:
    digest = hashlib.sha256()
    for name in sorted(paths):
        digest.update(name.encode("utf-8"))
        digest.update(b"\0")
        digest.update((ROOT / name).read_bytes())
        digest.update(b"\0")
    return digest.hexdigest()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    entries = {name: sha256(ROOT / name) for name in TRACKED}
    payload = {
        "task": "潮线以上 · ClawHunt #11842",
        "files": entries,
        "key": {
            "brief": sha256(ROOT / "brief/brief.md"),
            "tide": sha256(ROOT / "materials/tide.csv"),
            "species": sha256(ROOT / "materials/species.json"),
            "combined": digest_for(TRACKED),
        },
    }
    if args.json:
        print(json.dumps(payload, ensure_ascii=False, indent=2))
    else:
        print(payload["task"])
        for key, value in payload["key"].items():
            print(f"{key:8s} {value}")
        print(f"files    {len(entries)}")


if __name__ == "__main__":
    main()
