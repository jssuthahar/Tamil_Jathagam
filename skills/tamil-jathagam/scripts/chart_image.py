#!/usr/bin/env python3
"""Shareable jathagam image: rasi and navamsa South Indian charts with a short overview.

  python chart_image.py chart.json --out chart.svg              # SVG (always works)
  python chart_image.py chart.json --out chart.png              # PNG via Chrome/Chromium if installed
  python chart_image.py chart.json --out card.png --only rasi    # one chart

The SVG uses the Noto Sans Tamil font when it is installed; the PNG needs Chrome or Chromium.
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from html import escape
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import jathagam_core as jc  # noqa: E402

RED, TUR, INK, CELL, MUTE = "#a3122a", "#f4b400", "#1d1013", "#fffdf6", "#6b5a5d"
GRID = [[11, 0, 1, 2], [10, -1, -1, 3], [9, -1, -1, 4], [8, 7, 6, 5]]
SHORT = {"Lagna": "ல", "Sun": "சூரி", "Moon": "சந்", "Mars": "செவ்", "Mercury": "புத", "Jupiter": "குரு",
         "Venus": "சுக்", "Saturn": "சனி", "Rahu": "ராகு", "Ketu": "கேது"}
FONT = "'Noto Sans Tamil','Latha','Nirmala UI',sans-serif"


def kattam(x: float, y: float, size: float, chart: dict, key: str, title: str, name: str) -> str:
    c = size / 4
    cells: dict[int, list[str]] = {}
    for p in chart["planets"]:
        s = p["sign"] if key == "sign" else p["navamsa"]
        lab = ("லக்னம்" if p["name"] == "Lagna" else jc.PLANET_TA[p["name"]]) + (" (வ)" if p.get("retro") else "")
        cells.setdefault(s, []).append(lab)
    lag = next(p for p in chart["planets"] if p["name"] == "Lagna")
    lag_sign = lag["sign"] if key == "sign" else lag["navamsa"]
    out = [f'<rect x="{x}" y="{y}" width="{size}" height="{size}" fill="{RED}"/>']
    for r, row in enumerate(GRID):
        for col, s in enumerate(row):
            if s < 0:
                continue
            cx, cy = x + col * c, y + r * c
            out.append(f'<rect x="{cx + 1.5}" y="{cy + 1.5}" width="{c - 3}" height="{c - 3}" fill="{CELL}"/>')
            if s == lag_sign:
                out.append(f'<line x1="{cx + 1.5}" y1="{cy + c - 1.5}" x2="{cx + c - 1.5}" y2="{cy + 1.5}" stroke="{RED}" stroke-width="2"/>')
            out.append(f'<text x="{cx + 8}" y="{cy + 20}" font-size="{c * 0.11:.1f}" fill="{MUTE}">{jc.RASI_TA[s]}</text>')
            items = cells.get(s, [])
            fs = c * (0.15 if len(items) <= 3 else 0.12)
            for i, it in enumerate(reversed(items)):
                out.append(f'<text x="{cx + 8}" y="{cy + c - 10 - i * fs * 1.25:.1f}" font-size="{fs:.1f}" font-weight="700" '
                           f'fill="{RED if it == "லக்னம்" else INK}">{escape(it)}</text>')
    out.append(f'<rect x="{x + c + 1.5}" y="{y + c + 1.5}" width="{2 * c - 3}" height="{2 * c - 3}" fill="#fff4cc"/>')
    out.append(f'<text x="{x + 2 * c}" y="{y + 2 * c}" font-size="{c * 0.28:.1f}" font-weight="800" fill="{RED}" text-anchor="middle">{title}</text>')
    out.append(f'<text x="{x + 2 * c}" y="{y + 2 * c + c * 0.25:.1f}" font-size="{c * 0.12:.1f}" fill="{MUTE}" text-anchor="middle">{escape(name)}</text>')
    return "\n".join(out)


def build_svg(chart: dict, only: str | None = None) -> str:
    i, L, R, N, D = chart["input"], chart["lagna"], chart["rasi"], chart["nakshatra"], chart["dasa"]
    name = i.get("name") or "ஜாதகம்"
    size, pad, top = 560, 40, 190
    n = 1 if only else 2
    W = pad * 2 + size * n + (pad if n == 2 else 0)
    H = top + size + 110
    cur = D.get("current") or {}
    now = f"{cur['dasa']['ta']} தசை, {cur['bhukti']['ta']} புக்தி" if cur.get("dasa") else ""
    born = f"{i['date']} {i['time']} • {i.get('place', '')}".strip(" •")
    facts = [("லக்னம்", L["ta"]), ("ராசி", R["ta"]), ("நட்சத்திரம்", f"{N['ta']} {N['pada']}"), ("இப்போது", now)]
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="{FONT}">',
           f'<rect width="{W}" height="{H}" fill="#ffffff"/>',
           f'<rect width="{W}" height="12" fill="{RED}"/><rect y="12" width="{W}" height="{top - 32}" fill="{TUR}"/>',
           f'<text x="{pad}" y="72" font-size="40" font-weight="800" fill="{INK}">{escape(name)} ஜாதகம்</text>',
           f'<text x="{pad}" y="108" font-size="19" fill="{INK}">{escape(born)}</text>']
    fx = pad
    for k, v in facts:
        if not v:
            continue
        w = 10.5 * (len(k) + 2 + len(v)) + 30
        out.append(f'<rect x="{fx}" y="122" width="{w:.0f}" height="34" rx="17" fill="#fff8dc" stroke="{RED}"/>')
        out.append(f'<text x="{fx + 14}" y="145" font-size="16" fill="{INK}"><tspan fill="{MUTE}">{k}: </tspan><tspan font-weight="700">{escape(v)}</tspan></text>')
        fx += w + 10
    charts = [("sign", "ராசி"), ("navamsa", "நவாம்சம்")]
    if only:
        charts = [c for c in charts if c[0] == ("sign" if only == "rasi" else "navamsa")]
    for k, (key, title) in enumerate(charts):
        out.append(kattam(pad + k * (size + pad), top, size, chart, key, title, name))
    out.append(f'<text x="{pad}" y="{top + size + 40}" font-size="16" fill="{MUTE}">திருக்கணித முறை, லஹிரி அயனாம்சம் • மூலைவிட்டக் கோடு = லக்னம் • (வ) = வக்ரம்</text>')
    out.append(f'<rect y="{H - 46}" width="{W}" height="46" fill="{TUR}"/><rect y="{H - 46}" width="{W}" height="6" fill="{RED}"/>')
    out.append(f'<text x="{pad}" y="{H - 16}" font-size="16" fill="{INK}">Tamil Jathagam • jssuthahar.github.io/Tamil_Jathagam</text>')
    out.append("</svg>")
    return "\n".join(out)


def find_chrome():
    for c in ("google-chrome", "chromium", "chromium-browser", "chrome", "msedge"):
        if shutil.which(c):
            return shutil.which(c)
    for p in ("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
              "C:/Program Files/Google/Chrome/Application/chrome.exe", "/opt/pw-browsers/chromium"):
        if Path(p).exists():
            return p
    return None


def to_png(svg: str, out: Path) -> bool:
    chrome = find_chrome()
    if not chrome:
        return False
    import re
    w, h = (int(v) for v in re.search(r'width="(\d+)" height="(\d+)"', svg).groups())
    with tempfile.TemporaryDirectory() as d:
        html = Path(d) / "c.html"
        html.write_text(f'<!doctype html><meta charset="utf-8"><style>body{{margin:0}}</style>{svg}', encoding="utf-8")
        subprocess.run([chrome, "--headless=new", "--no-sandbox", "--hide-scrollbars", f"--window-size={w},{h}",
                        "--force-device-scale-factor=2", f"--screenshot={out.resolve()}", html.as_uri()],
                       check=True, capture_output=True, timeout=120)
    return out.exists()


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("chart", help="chart JSON from jathagam.py --format json")
    ap.add_argument("--out", required=True, help=".svg or .png")
    ap.add_argument("--only", choices=["rasi", "navamsa"])
    a = ap.parse_args(argv)
    chart = json.loads(Path(a.chart).read_text(encoding="utf-8"))
    svg = build_svg(chart, a.only)
    out = Path(a.out)
    if out.suffix.lower() == ".png":
        if to_png(svg, out):
            print(f"wrote {out}")
            return
        out = out.with_suffix(".svg")
        print("Chrome/Chromium not found; writing SVG instead", file=sys.stderr)
    out.write_text(svg, encoding="utf-8")
    print(f"wrote {out}")


if __name__ == "__main__":
    main()
