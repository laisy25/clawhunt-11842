#!/usr/bin/env python3
"""Compile the two human-readable inputs into browser-loadable data.

The reference page must open from file://, so it cannot fetch JSON. This script
is the one build step for data only; it writes plain JavaScript globals. The CSV
remains the unique source of tide heights and species.json the source of labels.
"""

from __future__ import annotations

import csv
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
REF_DATA = ROOT / "reference" / "data"


def clock_to_hour(label: str) -> float:
    hh, mm = label.split(":")
    return int(hh) + int(mm) / 60.0


def main() -> None:
    with (HERE / "tide.csv").open(encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        rows = []
        for row in reader:
            rows.append(
                {
                    "time": row["time"],
                    "hour": clock_to_hour(row["time"]),
                    "height": float(row["height_m"]),
                }
            )
    species = json.loads((HERE / "species.json").read_text(encoding="utf-8"))
    tide_payload = {
        "meta": {
            "title": "潮线以上",
            "museum": "盐雾自然史馆",
            "site": "望汐湾（虚构）",
            "notice": "37 条合成潮位；非实测数据，无随机源。",
            "source": "materials/tide.csv",
            "rate": {"start": 5.0, "end": 23.0, "autoSeconds": 36.0},
        },
        "rows": rows,
    }
    REF_DATA.mkdir(parents=True, exist_ok=True)
    (REF_DATA / "tide.js").write_text(
        "window.TIDELINE_TIDE = "
        + json.dumps(tide_payload, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
        newline="\n",
    )
    (REF_DATA / "species.js").write_text(
        "window.TIDELINE_SPECIES = "
        + json.dumps(species, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
        newline="\n",
    )
    print(f"compiled {len(rows)} tide rows and {len(species['species'])} species")


if __name__ == "__main__":
    main()
