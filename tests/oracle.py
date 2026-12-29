#!/usr/bin/env python3
"""Independent tide oracle for #11842.

This module reads only materials/tide.csv and materials/species.json. It does
not import, evaluate or call the reference browser code.
"""
from __future__ import annotations

import csv
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TIDE_CSV = ROOT / "materials" / "tide.csv"
SPECIES_JSON = ROOT / "materials" / "species.json"


def load_tide() -> list[tuple[float, str, float]]:
    with TIDE_CSV.open(encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        rows = []
        for row in reader:
            hh, mm = row["time"].split(":")
            hour = int(hh) + int(mm) / 60.0
            rows.append((hour, row["time"], float(row["height_m"])))
    return rows


def load_species() -> list[dict]:
    return json.loads(SPECIES_JSON.read_text(encoding="utf-8"))["species"]


def _endpoint(h0: float, h1: float, d0: float, d1: float) -> float:
    m = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1)
    if m * d0 <= 0:
        return 0.0
    if d0 * d1 < 0 and abs(m) > 3 * abs(d0):
        return 3 * d0
    return m


def _slopes(xs: list[float], ys: list[float]) -> tuple[list[float], list[float]]:
    n = len(xs)
    h = [xs[i + 1] - xs[i] for i in range(n - 1)]
    d = [(ys[i + 1] - ys[i]) / h[i] for i in range(n - 1)]
    m = [0.0] * n
    m[0] = _endpoint(h[0], h[1], d[0], d[1])
    m[-1] = _endpoint(h[-2], h[-3], d[-2], d[-3])
    for i in range(1, n - 1):
        if d[i - 1] * d[i] <= 0:
            m[i] = 0.0
        else:
            w1 = 2 * h[i] + h[i - 1]
            w2 = h[i] + 2 * h[i - 1]
            m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    return h, m


def height_at(hour: float) -> float:
    rows = load_tide()
    xs = [r[0] for r in rows]
    ys = [r[2] for r in rows]
    h, m = _slopes(xs, ys)
    if hour <= xs[0]:
        return ys[0]
    if hour >= xs[-1]:
        return ys[-1]
    lo = 0
    hi = len(xs) - 1
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if xs[mid] <= hour:
            lo = mid
        else:
            hi = mid
    step = xs[lo + 1] - xs[lo]
    s = (hour - xs[lo]) / step
    s2 = s * s
    s3 = s2 * s
    return (
        (2 * s3 - 3 * s2 + 1) * ys[lo]
        + (s3 - 2 * s2 + s) * step * m[lo]
        + (-2 * s3 + 3 * s2) * ys[lo + 1]
        + (s3 - s2) * step * m[lo + 1]
    )


def water_y(height: float) -> float:
    return 900.0 - 190.0 * (height - 0.35)


def active(species: dict, height: float) -> bool:
    rule = species["rule"]
    if rule["operator"] == "lte":
        return height <= rule["threshold"]
    return height >= rule["threshold"]


def extrema() -> tuple[tuple[float, str, float], tuple[float, str, float]]:
    rows = load_tide()
    return min(rows, key=lambda row: row[2]), max(rows, key=lambda row: row[2])


def report() -> str:
    rows = load_tide()
    low = min(rows, key=lambda row: row[2])
    high = max(rows, key=lambda row: row[2])
    lines = [
        f"rows={len(rows)} range={rows[0][1]}..{rows[-1][1]}",
        f"min={low[2]:.2f}@{low[1]} max={high[2]:.2f}@{high[1]}",
    ]
    for hour in (5.0, 6.0, 7.5, 10.75, 12.0, 13.25, 15.5, 17.0, 18.0, 18.25, 21.25, 23.0):
        h = height_at(hour)
        lines.append(f"{hour:05.2f} h={h:.4f} waterY={water_y(h):.2f}")
    for sp in load_species():
        states = []
        for hour in (5.0, 12.0, 18.0, 18.25, 23.0):
            states.append("1" if active(sp, height_at(hour)) else "0")
        lines.append(f"{sp['id']}: {'/'.join(states)}")
    return "\n".join(lines)


if __name__ == "__main__":
    print(report())
