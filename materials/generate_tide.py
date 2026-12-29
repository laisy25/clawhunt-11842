#!/usr/bin/env python3
"""Generate the synthetic 37-row tide table used by ClawHunt #11842.

The site, museum and observations are fictional. The series is deterministic:
no random source, no external data, no measured values. Values are rounded to
two decimals; time runs from 05:00 through 23:00 at 30-minute intervals.
"""

from __future__ import annotations

import csv
import math
from pathlib import Path

START_HOUR = 5.0
END_HOUR = 23.0
STEP_HOURS = 0.5


def height_at(hour: float) -> float:
    """Deterministic synthetic tide height in metres at a clock hour."""
    h = (
        1.38
        + 0.92 * math.cos(2 * math.pi * (hour - 11.8) / 12.4)
        + 0.11 * math.cos(2 * math.pi * (hour - 6.2) / 24.0)
        + 0.05 * math.sin(2 * math.pi * hour / 6.2)
        + 0.04 * math.sin(2 * math.pi * hour / 3.1)
    )
    return round(h, 2)


def main() -> None:
    out = Path(__file__).resolve().parent / "tide.csv"
    rows = []
    i = 0
    while True:
        hour = START_HOUR + i * STEP_HOURS
        if hour > END_HOUR + 1e-9:
            break
        minutes = int(round((hour % 1) * 60))
        label = f"{int(hour):02d}:{minutes:02d}"
        rows.append((label, f"{height_at(hour):.2f}"))
        i += 1
    with out.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.writer(handle, lineterminator="\n")
        writer.writerow(["time", "height_m"])
        writer.writerows(rows)
    print(f"wrote {out} ({len(rows)} rows)")


if __name__ == "__main__":
    main()
